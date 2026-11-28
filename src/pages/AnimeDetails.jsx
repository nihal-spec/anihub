import React, { useEffect, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import {
  fallbackAnime,
  getCachedAnime,
  getAnimeCharacters,
  getAnimeDetails,
} from "../api/animeApi"
import { useDispatch, useSelector } from "react-redux"
import { addToWatchlist, removeFromWatchlist } from "../store/watchListSlice"


function AnimeDetails() {
  const { id } = useParams()
  const location = useLocation()
  const fallbackDetails =
    location.state?.anime ||
    fallbackAnime.find((anime) => String(anime.mal_id) === id) ||
    getCachedAnime(id) ||
    null

  const [animeDetails, setAnimeDetails] = useState(fallbackDetails)
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(!fallbackDetails)
  const [error, setError] = useState(null)
  const [ section, setSection] = useState('overview');
  const navigate = useNavigate();

  useEffect(() => {
  let active = true

  const fetchData = async () => {
    setLoading(!fallbackDetails)
    setAnimeDetails(fallbackDetails)
    setCharacters([])
    setError(null)

    if (fallbackDetails && !fallbackDetails.id) {
      setLoading(false)
      return
    }

      const [detailsRes, charactersRes] = await Promise.allSettled([
        getAnimeDetails(id),
        getAnimeCharacters(id),
      ])

    if (!active) return

    if (detailsRes.status === "fulfilled") {
      setAnimeDetails(detailsRes.value)
    } else if (!fallbackDetails) {
      console.error("Error fetching anime details:", detailsRes.reason)
      setError("Failed to load anime details")
      }

    if (charactersRes.status === "fulfilled") {
      setCharacters(charactersRes.value.slice(0, 20))
    } else {
      console.error("Error fetching anime characters:", charactersRes.reason)
    }
      setLoading(false)
    }

  fetchData()
  return () => {
    active = false
  }
  }, [id, fallbackDetails])

useEffect(() => {
  if (!loading) {
    window.scrollTo(0, 0)
  }
}, [loading])

const dispatch = useDispatch()

const watchlist = useSelector((state) => state.watchlist.items)

const isInWatchlist = animeDetails
  ? watchlist.some((item) => item.mal_id === animeDetails.mal_id)
  : false




  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-14 h-14 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}


  if (error) {
    return (
      <div className="mt-20 text-center">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => navigate("/")}
          className="mt-5 rounded-full bg-pink-600 px-5 py-2 text-white"
        >
          Back to home
        </button>
      </div>
    )
  }

  if (!animeDetails) return null

  const imageUrl =
    animeDetails.images?.jpg?.large_image_url ||
    animeDetails.images?.jpg?.image_url

  return (
    <div className="min-h-screen mx-auto p-10 ">

      <div className="flex justify-between items-center mb-5">
        <button
          onClick={() => navigate("/")}
          className="h-9 px-6 rounded-full bg-white/25 flex items-center justify-center shadow-md shadow-black/30 hover:shadow-lg transition"
        >
          Back
        </button>

        <button
          onClick={() =>
            isInWatchlist
              ? dispatch(removeFromWatchlist(animeDetails.mal_id))
              : dispatch(addToWatchlist(animeDetails))
          }
          className={`h-9 px-6 rounded-full text-sm font-medium flex items-center justify-center transition
            ${
              isInWatchlist
                ? "bg-gray-700 text-white"
                : "bg-pink-600 hover:bg-pink-700 text-white"
            }
          `}
        >
          {isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
        </button>
      </div>

    

    <div>
      

      <div className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 lg:col-span-3"> 
          <div className="w-full">
            <img 
              src={imageUrl} 
              alt={animeDetails.title || animeDetails.title_english || "Anime poster"}
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = "/anime-placeholder.svg"
              }}
              className="w-full h-[550px] md:h-[400px] lg:h-[420px]object-cover rounded-lg shadow-xl" 
            />
          </div>
          <div className='mt-6 bg-gray-950 rounded-2xl space-y-3 p-4'>
            <div className='flex justify-between'>
              <span className=' font-light'>Type</span>
              <span>{animeDetails.type}</span>
            </div>

            <div className='flex justify-between'>
              <span className='font-light'>Episodes</span>
              <span>{animeDetails.episodes || 'N/A'}</span>
            </div>

            <div className='flex justify-between'>
              <span className=' font-light'>Status</span>
              <span>{animeDetails.status}</span>
            </div>

            <div className='flex justify-between'>
              <span className=' font-light'>Year</span>
              <span>{animeDetails.year}</span>
            </div>

            <div className='flex justify-between'>
              <span className=' font-light'>Duration</span>
              <span>{animeDetails.duration}</span>
            </div>

            <div className='flex justify-between'>
              <span className=' font-light'>Rating</span>
              <span>{animeDetails.rating}</span>
            </div>
          </div>
        </div>

        {/* Right side */}

        <div className="md:col-span-8 lg:col-span-9 prose prose-invert max-w-none"> 

          <h3 className="md:text-5xl text-4xl font-bold mb-3">{animeDetails.title_english || animeDetails.title}</h3>
          {animeDetails.title_japanese && (
            <p className="text-gray-400 md:text-2xl text:xl mb-4">{animeDetails.title_japanese}</p>
          )}

          {animeDetails.genres && animeDetails.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {animeDetails.genres.map((genre) => (
                        <span
                            key={genre.mal_id}
                            className="px-3 py-1.5 text-sm font-medium bg-primary-600/20 text-primary-300 
                  rounded-full border border-primary-500/30"
                        >
                            {genre.name}
                        </span>
                    ))}
                </div>
            )}


          {/* section button */}
          
          <div className="space-x-6 ">
            <button 
              onClick={()=> setSection('overview')}
              className={section === "overview"
                ? "text-pink-500 pb-2 border-b-2 border-pink-500"
                : "text-gray-400 hover:text-white"
              }
            >
              Overview
            </button>

            <button 
              onClick={()=> setSection('characters')}
              className={section === "characters"
                ? "text-pink-500 pb-2 border-b-2 border-pink-500"
                : "text-gray-400 hover:text-white"
              }
            >
              Characters
            </button>
          </div>

          <hr className="border-gray-700"/>


          <div className="w-full mt-6">
            {section === 'overview' ? (
              <div>
                
                {animeDetails.synopsis && (
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-3">Synopsis</h3>
                    <p className="text-gray-400 ">{animeDetails.synopsis}</p>
                  </div>
                )}
                

                {animeDetails.studios?.length > 0 && (
                  <div className=" mb-6">
                    <h3 className="text-xl font-bold mb-3">Studios</h3>
                    <div className="flex flex-wrap gap-2">
                      {animeDetails.studios.map((studio) => (
                        <span 
                          key={studio.mal_id}
                          className="px-3 py-1.5 text-sm bg-gray-900 rounded-lg text-gray-300"
                        >
                          {studio.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                

                {animeDetails.background && (
                  <div className=" mb-6">
                    <h3 className="text-xl font-bold mb-3">Background</h3>
                    <p className="text-gray-400 ">{animeDetails.background}</p>
                  </div>
                )}
                

                <div >
                    <h3  className="text-xl font-bold mb-3">Trailer</h3>
                    {animeDetails.trailer?.embed_url && (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden">
                        <iframe
                          src={animeDetails.trailer.embed_url}
                          title="Anime Trailer"
                          className="absolute inset-0 w-full h-full lg:w-3xl lg:h-[400px]"
                          allowFullScreen
                        />
                      </div>
                    )}
                </div>
                
              </div>

            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-x-hidden">
                {characters.map((char) => (
                  <div 
                    key={char.character.mal_id}
                    className="rounded-xl bg-gray-900"
                  >
                      <div className="aspect-square overflow-hidden rounded-t-xl">
                        <img 
                          src={char.character.images?.webp?.image_url || char.character.images?.jpg?.image_url || "/anime-placeholder.svg"}
                          alt={char.character.name}
                          onError={(event) => {
                            event.currentTarget.onerror = null
                            event.currentTarget.src = "/anime-placeholder.svg"
                          }}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>

                      <div className="p-2">
                        <h3 className="text-sm font-medium text-white truncate">
                          {char.character.name}
                        </h3>
                        <p className="text-xs text-gray-400">{char.role}</p>
                      </div>

                  </div>
                ))}
                {characters.length === 0 && (
                  <p className="col-span-full text-gray-400">Character information is unavailable offline.</p>
                )}
              </div>
            )}
          </div>


        </div>
      </div>
    </div>

    </div>

  )
}
export default AnimeDetails;