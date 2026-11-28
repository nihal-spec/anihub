import { useSelector, useDispatch } from "react-redux"
import { removeFromWatchlist } from "../store/watchListSlice"
import { useNavigate } from "react-router-dom"

function Watchlist() {
  const watchlist = useSelector((state) => state.watchlist.items)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  console.log(watchlist)


  if (watchlist.length === 0) {
    return (
      <p className="text-center text-gray-400 mt-20">
        Your watchlist is empty
      </p>
    )
  }

  return (
    <div className="p-8 ">
        <button
          onClick={() => navigate("/")}
          className="h-9 px-6 rounded-full  bg-white/25  flex items-center justify-center mb-6"
        >
          Back
        </button>
    
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {watchlist.map((anime) => (
        <div
          key={anime.mal_id}
          className="bg-gray-900 rounded-xl overflow-hidden"
        >
          <img
            src={anime.images?.webp?.image_url || anime.images?.jpg?.image_url || "/anime-placeholder.svg"}
            alt={anime.title}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = "/anime-placeholder.svg"
            }}
            className="h-64 w-full object-cover cursor-pointer"
            onClick={() => navigate(`/anime/${anime.mal_id}`, { state: { anime } })}
          />

          <div className="p-3">
            <h3 className="text-sm text-white line-clamp-2">
              {anime.title}
            </h3>

            <button
              onClick={() =>
                dispatch(removeFromWatchlist(anime.mal_id))
              }
              className="mt-2 text-xs text-red-400"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
    </div>
  )
}

export default Watchlist
