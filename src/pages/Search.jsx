import React, { useEffect, useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { searchAnime } from "../api/animeApi"
import { GrLinkPrevious } from "react-icons/gr"

function Search() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const query = searchParams.get("q") || ""
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [totalResults, setTotalResults] = useState(0)

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) {
        setResults([])
        return
      }

      try {
        setLoading(true)
        const data = await searchAnime(query, 1, 24)

        setResults(data || [])
        setTotalResults(data?.length || 0)

      } catch (error) {
        console.error("Error searching anime:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [query])

  

  return (
    <div className="mx-auto px-6 py-10 text-white">

        {/* Back button */}
        <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 mb-6 bg-gray-950 py-1 px-2 rounded-xl text-gray-300 hover:text-white transition"
        >
        <GrLinkPrevious /> <span> Back to Home</span>
        </button>

      {/* Heading */}
      <h2 className="text-2xl font-bold mb-2">
        Search results for: <span className="text-pink-500">{query}</span>
      </h2>

      <p className="text-gray-400 mb-6">
        {totalResults} results found
      </p>

      {/* Loading */}
      {loading && (
        <p className="text-center text-gray-400">
          Searching...
        </p>
      )}

      {/* No results */}
      {!loading && results.length === 0 && query && (
        <p className="text-center text-gray-400">
          No results found.
        </p>
      )}

      {/* Results Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {results.map((anime) => (
          <div
            key={anime.mal_id}
            onClick={() => navigate(`/anime/${anime.mal_id}`, { state: { anime } })}
            className="cursor-pointer group"
          >
            <img
              src={anime.images?.webp?.image_url || anime.images?.jpg?.image_url || "/anime-placeholder.svg"}
              alt={anime.title}
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = "/anime-placeholder.svg"
              }}
              className="w-full h-[260px] object-cover rounded-lg group-hover:scale-105 transition"
            />

            <h3 className="mt-2 text-sm font-medium line-clamp-2">
              {anime.title}
            </h3>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Search
