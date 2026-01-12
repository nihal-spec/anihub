import React from 'react'
import Home from './pages/Home'
import Header from './components/Header'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AnimeDetails from './pages/AnimeDetails'
import Search from './pages/Search'
import Watchlist from './pages/Watchlist'
import ViewAll from './pages/ViewAll'

function App() {
  return (
      <BrowserRouter>
        <Header/>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/anime/:id' element={<AnimeDetails/>} />
          <Route path="/search" element={<Search/>} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/view-all/:type" element={<ViewAll />} />
        </Routes>
      </BrowserRouter>
    
  )
}

export default App