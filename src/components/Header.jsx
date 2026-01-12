import React, { useState } from 'react'
import { FaHeart, FaPlayCircle, FaSearch } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom'

function Header() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  
  const handleSearch = (e) => {
      e.preventDefault();
      if (search.trim()) {
          navigate(`/search?q=${encodeURIComponent(search.trim())}`);
          setSearch('');
      }
  }

  return (
    <nav className="mx-auto flex items-center justify-between py-5 px-8  bg-black/30">
      
      {/* Logo */}
      <Link
        to="/"
        className="flex items-center gap-3 group"
      >
        <FaPlayCircle className="text-3xl text-pink-600 group-hover:scale-110 transition" />

        <div className="leading-tight">
          <h3 className="text-2xl font-medium text-pink-600">
            AniHub
          </h3>
          <p className="text-sm text-gray-400">
            EXPLORE ANIME
          </p>
        </div>
      </Link>


      <div className='flex items-center space-x-5'>
        {/* Search */}
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            placeholder=" Search anime..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-50 focus:w-60 transition-all duration-300 ease-in-out border border-white/30 bg-transparent rounded-full h-12 px-4 text-white placeholder-white/60 focus:outline-none focus:border-pink-500 "
          />

          {search && (
            <button
              type='submit' 
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-primary-600 to-primary-500 
                              rounded-full hover:from-primary-500 hover:to-accent-500 transition-all duration-300"
            >
              <FaSearch />
            </button>
          )}
        </form>

        <Link to="/watchlist"><FaHeart className='text-2xl text-pink-600'/></Link>
       </div>


    </nav>
  )
}

export default Header
