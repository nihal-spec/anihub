import React from "react"
import { Autoplay, EffectFade } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"

import "swiper/css"
import "swiper/css/effect-fade"

function NewsCarousel({ news = [], backgrounds = [] }) {

  const cleanText = (text = "") =>
    text.replace(/<[^>]*>/g, "").trim()

  if (news.length === 0) return null

  console.log(news);

  return (
    <Swiper
      modules={[Autoplay, EffectFade]}
      effect="fade"
      autoplay={{ delay: 5000, disableOnInteraction: false }}
      loop={news.length > 1}
      className="w-[95%] mx-auto h-[80vh] rounded-xl overflow-hidden"
    >
      {news.map((item, index) => {
        const bgImage =
          backgrounds[index % backgrounds.length]?.images?.webp?.large_image_url ||
          backgrounds[index % backgrounds.length]?.images?.jpg?.large_image_url
          || "/anime-placeholder.svg"

        return (
          <SwiperSlide key={item.guid || item.link || index}>
            <div className="relative h-full w-full">

              <img
                src={bgImage}
                alt="Anime background"
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = "/anime-placeholder.svg"
                }}
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/65 pointer-events-none" />

              <div className="absolute bottom-10 left-6 md:left-16 max-w-xl text-white z-10 ">
                <h2 className="text-2xl md:text-4xl font-bold mb-3">
                  {cleanText(item.title)}
                </h2>

                <p className="text-lg md:text-xl mb-3">
                  {cleanText(item.content)}
                </p>

                <p className="text-gray-300 mb-4">
                  {item.pubDate?.split(" ")[0]}
                </p>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-pink-600 px-5 py-2 rounded-full inline-block"
                >
                  Read Full News →
                </a>
              </div>

            </div>
          </SwiperSlide>
        )
      })}
    </Swiper>
  )
}

export default NewsCarousel
