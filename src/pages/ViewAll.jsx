import React, { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  getTrendingAnime,
  getPopularAnime,
  getTopAnime
} from "../api/animeApi"
import { SlCalender } from "react-icons/sl"
import { TbMovie } from "react-icons/tb"

function ViewAll() {
  const { type } = useParams()
  const navigate = useNavigate()

  const [anime, setAnime] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        let data = []

        if (type === "trending") data = await getTrendingAnime()
        if (type === "popular") data = await getPopularAnime()
        if (type === "top") data = await getTopAnime()

        setAnime(data)
      } catch (error) {
        console.error("Error fetching anime:", error)
        setAnime([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [type])

  const titleMap = {
    trending: "Trending Anime",
    popular: "Popular Anime",
    top: "Top Rated Anime",
  }

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="w-14 h-14 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-8">
        <div className="flex justify-between items-center">
            <button
                onClick={() => navigate(-1)}
                className="mb-6  bg-white/25 px-6 py-1 rounded-full"
            >
                Back
            </button>

            <h1 className="text-3xl font-bold mb-6 text-white">
                {titleMap[type]}
            </h1>
        </div>
      

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {anime.map(items => (
          <div key={`${type}-${items.mal_id}`}
              onClick={() => navigate(`/anime/${items.mal_id}`, { state: { anime: items } })}
          >
            
            <div className="bg-[#1a1a1a] rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 h-95"
              >
              
              <img
                src={items.images?.webp?.image_url || items.images?.jpg?.image_url || "/anime-placeholder.svg"}
                alt={items.title}
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = "/anime-placeholder.svg"
                }}
                className="h-70 w-full object-cover"
              />

              <div className="p-3 text-white">
                <h3 className="text-sm font-semibold line-clamp-2">
                  {items.title}
                </h3>

                <p className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                  <SlCalender size={12} /> {items.year ?? "N/A"}
                  <TbMovie size={14} /> {items.episodes ?? "?"}
                </p>
              </div>

            </div>

          </div>
      
        ))}
      </div>
    </div>
  )
}

export default ViewAll
