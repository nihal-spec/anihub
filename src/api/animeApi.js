import axios from "axios"

const api = axios.create({
  baseURL: "https://api.jikan.moe/v4",
  timeout: 10000,
})


// Trending 
export const getTrendingAnime = async () => {
  const res = await api.get("/seasons/now")
  return res.data.data
}

export const getPopularAnime = async () => {
  const res = await api.get("/top/anime?filter=bypopularity")
  return res.data.data
}

export const getTopAnime = async () => {
  const res = await api.get("/top/anime")
  return res.data.data
}

// Anime Details
export const getAnimeDetails = async (id) => {
  const res = await api.get(`/anime/${id}`)
  return res.data.data
}

// Anime Characters
export const getAnimeCharacters = async (id) => {
  const res = await api.get(`/anime/${id}/characters`)
  return res.data.data
}

// Search Anime
export const searchAnime = async (query, page = 1, limit = 24) => {
  const res = await api.get("/anime", {
    params: {
      q: query,
      page,
      limit,
    },
  })

  return res.data.data 
}


// Anime News
export const getAnimeNews = async () => {
  const res = await axios.get(
    "https://api.rss2json.com/v1/api.json",
    {
      params: {
        rss_url: "https://www.animenewsnetwork.com/news/rss.xml"
      }
    }
  )

  return res.data.items.slice(0, 5)
}
