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
      try {
        setLoading(true)

        const [
          trendingData,
          popularData,
          topRatedData,
          newsData,
        ] = await Promise.all([
          getTrendingAnime(),
          getPopularAnime(),
          getTopAnime(),
          getAnimeNews(),
        ])

        setTrendingAnime(trendingData)
        setPopularAnime(popularData)
        setTopRatedAnime(topRatedData)
        setNews(newsData)

      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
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


  return (
    <div className="pt-10 space-y-14">

      <NewsCarousel
        news={news}
        backgrounds={trendingAnime}
      />

      <AnimeCard title="Trending Now" anime={trendingAnime} type="trending" />
      <AnimeCard title="Popular" anime={popularAnime} type="popular" />
      <AnimeCard title="Top Rated" anime={topRatedAnime} type="top"/>

    </div>
  )
}

export default Home
