import axios from "axios"

const api = axios.create({
  baseURL: "https://api.jikan.moe/v4",
  timeout: 6000,
})

const cache = new Map()
let requestQueue = Promise.resolve()

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const fallbackAnime = [
  { mal_id: 52991, title: "Frieren: Beyond Journey's End", year: 2023, episodes: 28, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 52299, title: "Solo Leveling", year: 2024, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 57334, title: "Dandadan", year: 2024, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 40748, title: "Jujutsu Kaisen", year: 2020, episodes: 24, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 44511, title: "Chainsaw Man", year: 2022, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 38000, title: "Demon Slayer", year: 2019, episodes: 26, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
]

const jikanGet = (url, config) => {
  const cacheKey = `${url}:${JSON.stringify(config?.params || {})}`

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)
  }

  const request = requestQueue.then(async () => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await api.get(url, config)
        return res.data.data
      } catch (error) {
        if (error.response?.status !== 429 || attempt === 1) {
          throw error
        }
        await wait(1000)
      }
    }
    throw new Error("Jikan API is temporarily unavailable")
  })

  cache.set(cacheKey, request)
  requestQueue = request.catch(() => undefined)
  request.catch(() => cache.delete(cacheKey))
  return request
}

export const getHomeAnimeFeed = async () => {
  const anime = await jikanGet("/top/anime", { params: { limit: 25 } })

  return {
    trending: [...anime].sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, 10),
    popular: [...anime].sort((a, b) => (a.popularity || Infinity) - (b.popularity || Infinity)).slice(0, 10),
    topRated: [...anime].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 10),
  }
}

// Trending
export const getTrendingAnime = async () => {
  try {
    return await jikanGet("/seasons/now")
  } catch {
    return fallbackAnime
  }
}

export const getPopularAnime = async () => {
  try {
    return await jikanGet("/top/anime", { params: { filter: "bypopularity" } })
  } catch {
    return fallbackAnime
  }
}

export const getTopAnime = async () => {
  try {
    return await jikanGet("/top/anime")
  } catch {
    return fallbackAnime
  }
}

// Anime Details
export const getAnimeDetails = async (id) => {
  return jikanGet(`/anime/${id}`)
}

// Anime Characters
export const getAnimeCharacters = async (id) => {
  return jikanGet(`/anime/${id}/characters`)
}

// Search Anime
export const searchAnime = async (query, page = 1, limit = 24) => {
  return jikanGet("/anime", { params: { q: query, page, limit } })
}


// Anime News
export const getAnimeNews = async () => {
  try {
    const res = await axios.get(
      "https://api.rss2json.com/v1/api.json",
      {
        timeout: 5000,
        params: {
          rss_url: "https://www.animenewsnetwork.com/news/rss.xml"
        }
      }
    )

    return Array.isArray(res.data.items) ? res.data.items.slice(0, 5) : []
  } catch (error) {
    console.error("Unable to load anime news:", error)
    return []
  }
}
