# AniHub 🎌

AniHub is a React-based anime information web application that allows users to explore trending, popular, and top-rated anime, read anime news, view anime details, and manage a personal watchlist.

## Tech Stack
- React.js
- Tailwind CSS
- Redux Toolkit
- React Router
- AniList GraphQL API

## Features
- Trending / Popular / Top-rated anime
- Anime news carousel
- Search anime
- Anime details page
- Watchlist using Redux
- Responsive UI
- Local anime poster fallback and API response caching

AniList requests use the same-origin `/api/anime` endpoint, which proxies and caches public catalog requests. Vite serves the same endpoint through local middleware during development.

## API
Data powered by Jikan API (MyAnimeList)
