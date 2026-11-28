import React from 'react'
import { SlCalender } from 'react-icons/sl'
import { TbMovie } from 'react-icons/tb'

import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/free-mode'
import { useNavigate } from 'react-router-dom'

function AnimeCard({ title, anime, type }) {

  const navigate = useNavigate();

  return (
    <div className="px-8 py-6">
      
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold text-white">
          {title}
        </h3>

        <button
          onClick={() => navigate(`/view-all/${type}`)}
          className="text-pink-500 text-sm hover:underline"
        >
          View All →
        </button>
      </div>

      <Swiper
        spaceBetween={16}
        slidesPerView={2}
        freeMode={true}
        breakpoints={{
          640: { slidesPerView: 3 },
          768: { slidesPerView: 4 },
          1024: { slidesPerView: 5 },
        }}
      >
        {anime.map((items) => (
          <SwiperSlide key={`${title}-${items.mal_id}`}
              onClick={() => navigate(`/anime/${items.mal_id}`, { state: { anime: items } })}
          >
            
            <div className="bg-[#1a1a1a] rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 h-100"
              >
              
              <img
                src={
                  items.images?.webp?.image_url ||
                  items.images?.jpg?.image_url ||
                  "/anime-placeholder.svg"
                }
                alt={items.title}
                loading="lazy"
                decoding="async"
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

          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}

export default AnimeCard
