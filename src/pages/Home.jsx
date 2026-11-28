import React, { useEffect, useState } from "react"
import AnimeCard from "../components/AnimeCard"
import NewsCarousel from "../components/NewsCarousel"
import {
  getAnimeNews,
  getPopularAnime,
  getTopAnime,
  getTrendingAnime,
} from "../api/animeApi"

function Home() {
  const [trendingAnime, setTrendingAnime] = useState([])
  const [popularAnime, setPopularAnime] = useState([])
  const [topRatedAnime, setTopRatedAnime] = useState([])
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const results = await Promise.allSettled([
        getTrendingAnime(),
        getPopularAnime(),
        getTopAnime(),
        getAnimeNews(),
      ])

      const [trending, popular, topRated, animeNews] = results

      if (trending.status === "fulfilled") setTrendingAnime(trending.value)
      else console.error("Error fetching trending anime:", trending.reason)

      if (popular.status === "fulfilled") setPopularAnime(popular.value)
      else console.error("Error fetching popular anime:", popular.reason)

      if (topRated.status === "fulfilled") setTopRatedAnime(topRated.value)
      else console.error("Error fetching top anime:", topRated.reason)

      if (animeNews.status === "fulfilled") setNews(animeNews.value)
      else console.error("Error fetching anime news:", animeNews.reason)

      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-14 h-14 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

  const failedToLoad =
    trendingAnime.length === 0 &&
    popularAnime.length === 0 &&
    topRatedAnime.length === 0


  return (
    <div className="pt-10 space-y-14">

      <NewsCarousel
        news={news}
        backgrounds={trendingAnime}
      />

      {failedToLoad && (
        <div className="mx-8 rounded-xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-white">Anime data is temporarily unavailable.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-pink-600 px-5 py-2 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      )}

      <AnimeCard title="Trending Now" anime={trendingAnime} type="trending" />
      <AnimeCard title="Popular" anime={popularAnime} type="popular" />
      <AnimeCard title="Top Rated" anime={topRatedAnime} type="top"/>

    </div>
  )
}

export default Home
