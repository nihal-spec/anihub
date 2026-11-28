import axios from "axios"

const api = axios.create({
  baseURL: "/api/anime",
  timeout: 10000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
})

const cache = new Map()
const storedAnimeKey = "anihub:anime-cache"

const rememberAnime = (anime) => {
  if (typeof window === "undefined") return

  try {
    const stored = JSON.parse(window.localStorage.getItem(storedAnimeKey) || "[]")
    const items = new Map(stored.map((item) => [String(item.mal_id), item]))
    anime.forEach((item) => items.set(String(item.mal_id), item))
    window.localStorage.setItem(
      storedAnimeKey,
      JSON.stringify([...items.values()].slice(-100))
    )
  } catch (error) {
    console.error("Unable to cache anime data:", error)
  }
}

export const getCachedAnime = (id) => {
  if (typeof window === "undefined") return null

  try {
    const stored = JSON.parse(window.localStorage.getItem(storedAnimeKey) || "[]")
    return stored.find((item) => String(item.mal_id) === String(id)) || null
  } catch (error) {
    console.error("Unable to read cached anime data:", error)
    return null
  }
}

export const fallbackAnime = [
  { mal_id: 52991, title: "Frieren: Beyond Journey's End", title_english: "Frieren: Beyond Journey's End", year: 2023, episodes: 28, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 52299, title: "Solo Leveling", year: 2024, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 57334, title: "Dandadan", year: 2024, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 40748, title: "Jujutsu Kaisen", year: 2020, episodes: 24, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 44511, title: "Chainsaw Man", year: 2022, episodes: 12, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
  { mal_id: 38000, title: "Demon Slayer", year: 2019, episodes: 26, images: { jpg: { image_url: "/anime-placeholder.svg", large_image_url: "/anime-placeholder.svg" } } },
]

const normalizeAnime = (media) => {
  const image = media.coverImage?.extraLarge || media.coverImage?.large || "/anime-placeholder.svg"
  const trailerUrl = media.trailer?.site === "youtube" && media.trailer.id
    ? `https://www.youtube-nocookie.com/embed/${media.trailer.id}`
    : null

  return {
    id: media.id,
    mal_id: media.id,
    source_mal_id: media.idMal,
    title: media.title?.english || media.title?.romaji || "Untitled anime",
    title_english: media.title?.english || media.title?.romaji || "Untitled anime",
    title_japanese: media.title?.native || "",
    year: media.startDate?.year || null,
    episodes: media.episodes,
    duration: media.duration ? `${media.duration} min per episode` : null,
    type: media.format,
    status: media.status?.replaceAll("_", " ") || null,
    rating: media.isAdult ? "R+" : "PG-13",
    score: media.averageScore ? media.averageScore / 10 : null,
    popularity: media.popularity,
    members: media.popularity,
    synopsis: media.description || "",
    background: null,
    genres: (media.genres || []).map((name, index) => ({ mal_id: `${media.id}-${index}`, name })),
    studios: (media.studios?.nodes || []).map((studio) => ({ mal_id: studio.id, name: studio.name })),
    trailer: { embed_url: trailerUrl },
    images: {
      jpg: { image_url: image, large_image_url: image },
      webp: { image_url: image, large_image_url: image },
    },
  }
}

const request = (operation, params = {}) => {
  const key = JSON.stringify([operation, params])
  if (cache.has(key)) return cache.get(key)

  const pending = api.get("", { params: { op: operation, ...params } })
    .then(({ data }) => data)
    .catch((error) => {
      cache.delete(key)
      throw error
    })

  cache.set(key, pending)
  return pending
}

export const getHomeAnimeFeed = async () => {
  const data = await request("home")
  const feed = {
    trending: data.trending.media.map(normalizeAnime),
    popular: data.popular.media.map(normalizeAnime),
    topRated: data.topRated.media.map(normalizeAnime),
  }
  rememberAnime([...feed.trending, ...feed.popular, ...feed.topRated])
  return feed
}

const getAnimeList = async (sort) => {
  const data = await request("list", { sort: sort[0], page: 1, perPage: 25 })
  const anime = data.Page.media.map(normalizeAnime)
  rememberAnime(anime)
  return anime
}

export const getTrendingAnime = async () => {
  try {
    return await getAnimeList(["TRENDING_DESC"])
  } catch {
    return fallbackAnime
  }
}

export const getPopularAnime = async () => {
  try {
    return await getAnimeList(["POPULARITY_DESC"])
  } catch {
    return fallbackAnime
  }
}

export const getTopAnime = async () => {
  try {
    return await getAnimeList(["SCORE_DESC"])
  } catch {
    return fallbackAnime
  }
}

const getDetailsBundle = async (id) => {
  const fallback = fallbackAnime.find((anime) => String(anime.mal_id) === String(id))
  if (fallback) return { anime: fallback, characters: [] }

  const data = await request("details", { id: Number(id) })
  if (!data.Media) throw new Error("Anime not found")

  const media = data.Media
  const characters = media.characters.edges.map(({ role, node }) => ({
    role,
    character: {
      mal_id: node.id,
      name: node.name.full,
      images: { jpg: { image_url: node.image.large }, webp: { image_url: node.image.large } },
    },
  }))

  const anime = normalizeAnime(media)
  rememberAnime([anime])
  return { anime, characters }
}

export const getAnimeDetails = async (id) => {
  const { anime } = await getDetailsBundle(id)
  return anime
}

export const getAnimeCharacters = async (id) => {
  const { characters } = await getDetailsBundle(id)
  return characters
}

export const searchAnime = async (query, page = 1, limit = 24) => {
  const data = await request("search", { search: query, page, perPage: limit })
  const anime = data.Page.media.map(normalizeAnime)
  rememberAnime(anime)
  return anime
}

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
