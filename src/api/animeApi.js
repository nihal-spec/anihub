import axios from "axios"

const api = axios.create({
  baseURL: "https://api.jikan.moe/v4",
  timeout: 15000,
})

const cache = new Map()
let requestQueue = Promise.resolve()

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const fallbackAnime = [
  { mal_id: 52991, title: "Frieren: Beyond Journey's End", year: 2023, episodes: 28, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Frieren", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Frieren" } } },
  { mal_id: 52299, title: "Solo Leveling", year: 2024, episodes: 12, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Solo+Leveling", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Solo+Leveling" } } },
  { mal_id: 57334, title: "Dandadan", year: 2024, episodes: 12, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Dandadan", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Dandadan" } } },
  { mal_id: 40748, title: "Jujutsu Kaisen", year: 2020, episodes: 24, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Jujutsu+Kaisen", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Jujutsu+Kaisen" } } },
  { mal_id: 44511, title: "Chainsaw Man", year: 2022, episodes: 12, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Chainsaw+Man", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Chainsaw+Man" } } },
  { mal_id: 38000, title: "Demon Slayer", year: 2019, episodes: 26, images: { jpg: { image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Demon+Slayer", large_image_url: "https://placehold.co/400x600/1a1a1a/ec4899?text=Demon+Slayer" } } },
]

const jikanGet = (url, config) => {
  const cacheKey = `${url}:${JSON.stringify(config?.params || {})}`

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)
  }

  const request = requestQueue.then(async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const res = await api.get(url, config)
        await wait(350)
        return res.data.data
      } catch (error) {
        const status = error.response?.status
        if (status !== 429 && status !== 502 && status !== 503 && status !== 504) {
          throw error
        }
        await wait(1000 * (attempt + 1))
      }
    }
    throw new Error("Jikan API is temporarily unavailable")
  })

  cache.set(cacheKey, request)
  requestQueue = request.catch(() => undefined)
  request.catch(() => cache.delete(cacheKey))
  return request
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
        timeout: 10000,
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
