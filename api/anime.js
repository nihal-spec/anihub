const mediaFields = `
  id
  idMal
  title { romaji english native }
  coverImage { large extraLarge }
  startDate { year }
  episodes
  duration
  format
  status
  averageScore
  popularity
  genres
  description(asHtml: false)
  isAdult
  studios { nodes { id name } }
  trailer { id site }
`

const queries = {
  home: `
    query {
      trending: Page(perPage: 10) {
        media(type: ANIME, sort: TRENDING_DESC) { ${mediaFields} }
      }
      popular: Page(perPage: 10) {
        media(type: ANIME, sort: POPULARITY_DESC) { ${mediaFields} }
      }
      topRated: Page(perPage: 10) {
        media(type: ANIME, sort: SCORE_DESC) { ${mediaFields} }
      }
    }
  `,
  details: `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        ${mediaFields}
        characters(sort: ROLE, page: 1, perPage: 20) {
          edges {
            role
            node { id name { full } image { large } }
          }
        }
      }
    }
  `,
  search: `
    query ($search: String, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, search: $search, sort: SEARCH_MATCH) { ${mediaFields} }
      }
    }
  `,
}

const json = (res, status, body, headers = {}) => {
  res.statusCode = status
  res.setHeader("Content-Type", "application/json; charset=utf-8")
  Object.entries(headers).forEach(([name, value]) => res.setHeader(name, value))
  res.end(JSON.stringify(body))
}

const boundedInteger = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10)
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET")
    return json(res, 405, { error: "Method not allowed" })
  }

  const params = new URL(req.url, `http://${req.headers.host || "localhost"}`).searchParams
  const operation = params.get("op")
  const variables = {}
  let query

  if (operation === "home") {
    query = queries.home
  } else if (operation === "list") {
    const sort = params.get("sort")
    if (!["TRENDING_DESC", "POPULARITY_DESC", "SCORE_DESC"].includes(sort)) {
      return json(res, 400, { error: "Invalid anime list sort" })
    }

    query = `
      query ($page: Int, $perPage: Int) {
        Page(page: $page, perPage: $perPage) {
          media(type: ANIME, sort: ${sort}) { ${mediaFields} }
        }
      }
    `
    variables.page = boundedInteger(params.get("page"), 1, 100)
    variables.perPage = boundedInteger(params.get("perPage"), 25, 25)
  } else if (operation === "details") {
    const id = boundedInteger(params.get("id"), 0, Number.MAX_SAFE_INTEGER)
    if (!id) return json(res, 400, { error: "A valid anime ID is required" })
    query = queries.details
    variables.id = id
  } else if (operation === "search") {
    const search = params.get("search")?.trim()
    if (!search || search.length > 100) {
      return json(res, 400, { error: "A search term between 1 and 100 characters is required" })
    }
    query = queries.search
    variables.search = search
    variables.page = boundedInteger(params.get("page"), 1, 100)
    variables.perPage = boundedInteger(params.get("perPage"), 24, 24)
  } else {
    return json(res, 400, { error: "Unknown anime API operation" })
  }

  try {
    const upstream = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(9000),
    })
    const body = await upstream.json()

    if (!upstream.ok || body.errors?.length) {
      if (upstream.status === 429) {
        res.setHeader("Retry-After", upstream.headers.get("retry-after") || "60")
      }
      return json(res, upstream.status === 429 ? 429 : 502, {
        error: body.errors?.map((error) => error.message).join(", ") || "Anime provider request failed",
      })
    }

    const maxAge = operation === "details" ? 3600 : operation === "search" ? 300 : 600
    return json(res, 200, body.data, {
      "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=3600`,
    })
  } catch (error) {
    console.error("AniList proxy request failed:", error)
    return json(res, error.name === "TimeoutError" ? 504 : 502, {
      error: "Anime data is temporarily unavailable",
    })
  }
}
