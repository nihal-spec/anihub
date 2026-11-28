import React, { useEffect, useState } from "react"
import AnimeCard from "../components/AnimeCard"
import NewsCarousel from "../components/NewsCarousel"
import {
  getAnimeNews,
  getHomeAnimeFeed,
  fallbackAnime,
} from "../api/animeApi"

function Home() {
  const [trendingAnime, setTrendingAnime] = useState(fallbackAnime)
  const [popularAnime, setPopularAnime] = useState(fallbackAnime)
  const [topRatedAnime, setTopRatedAnime] = useState(fallbackAnime)
  const [news, setNews] = useState([])

  useEffect(() => {
    getHomeAnimeFeed()
      .then(({ trending, popular, topRated }) => {
        setTrendingAnime(trending)
        setPopularAnime(popular)
        setTopRatedAnime(topRated)
      })
      .catch((error) => console.error("Unable to update anime feed:", error))

    getAnimeNews().then(setNews)
  }, [])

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
