'use client'

import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Map from './components/Map'
import RestaurantList from './components/RestaurantList'
import Footer from './components/Footer'
import { Restaurant, Deal } from '@/lib/supabase'
import { Search, SlidersHorizontal, X, Navigation, Calendar, Clock } from 'lucide-react'

type RestaurantWithDeals = Restaurant & {
  deals?: Deal[]
  distance?: number
}

type HomeClientProps = {
  initialRestaurants: RestaurantWithDeals[]
}

const DAYS_OF_WEEK = ['All Days', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function ResultsClient({ initialRestaurants }: HomeClientProps) {
  const searchParams = useSearchParams()

  // Get today's day name
  const getTodayDayName = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    return days[new Date().getDay()]
  }

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [selectedDay, setSelectedDay] = useState(getTodayDayName())
  const [showActiveOnly, setShowActiveOnly] = useState(false)
  const [focusedRestaurant, setFocusedRestaurant] = useState<RestaurantWithDeals | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [sortByDistance, setSortByDistance] = useState(false)

  // Check if user came from "Find Near Me"
  useEffect(() => {
    const nearby = searchParams.get('nearby')
    if (nearby === 'true') {
      // Get location from session storage
      const locationStr = sessionStorage.getItem('userLocation')
      if (locationStr) {
        const location = JSON.parse(locationStr)
        setUserLocation(location)
        setSortByDistance(true)
      }
    }
  }, [searchParams])

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 3959
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const requestLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
          setSortByDistance(true)
        },
        (error) => {
          console.error('Error getting location:', error)
          alert('Unable to get your location. Please enable location services.')
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      )
    } else {
      alert('Geolocation is not supported by your browser')
    }
  }

  const isDealActiveNow = (deal: Deal): boolean => {
    const now = new Date()
    const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' })
    const currentTime = now.toTimeString().slice(0, 5)

    if (!deal.days_of_week.includes(currentDay)) return false

    const dealStart = deal.start_time.slice(0, 5)
    const dealEnd = deal.end_time.slice(0, 5)

    return currentTime >= dealStart && currentTime <= dealEnd
  }

  const filteredRestaurants = useMemo(() => {
    let filtered = initialRestaurants.filter(restaurant => {
      if (searchTerm && !restaurant.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false
      }

      let filteredDeals = restaurant.deals || []

      if (selectedDay !== 'All Days') {
        filteredDeals = filteredDeals.filter(deal =>
          deal.days_of_week.includes(selectedDay)
        )
      }

      if (showActiveOnly) {
        filteredDeals = filteredDeals.filter(isDealActiveNow)
      }

      if ((selectedDay !== 'All Days' || showActiveOnly) && filteredDeals.length === 0) {
        return false
      }

      return true
    }).map(restaurant => {
      let filteredDeals = restaurant.deals || []

      if (selectedDay !== 'All Days') {
        filteredDeals = filteredDeals.filter(deal =>
          deal.days_of_week.includes(selectedDay)
        )
      }

      if (showActiveOnly) {
        filteredDeals = filteredDeals.filter(isDealActiveNow)
      }

      return {
        ...restaurant,
        deals: filteredDeals,
        distance: userLocation
          ? calculateDistance(userLocation.lat, userLocation.lng, restaurant.latitude, restaurant.longitude)
          : undefined
      }
    })

    if (sortByDistance && userLocation) {
      filtered.sort((a, b) => (a.distance || 0) - (b.distance || 0))
    }

    return filtered
  }, [initialRestaurants, searchTerm, selectedDay, showActiveOnly, userLocation, sortByDistance])

  const handleRestaurantClick = (restaurant: RestaurantWithDeals) => {
    setFocusedRestaurant(restaurant)
    setSidebarOpen(false)
  }

  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header
        className="text-white shadow-lg sticky top-0 z-40"
        style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3">
          {/* Desktop Header - All filters inline */}
          <div className="hidden md:flex items-center gap-3">
            {/* Logo */}
            <a href="/" className="inline-block">
              <img
                src="https://pbaoutaekqbaeoepnaul.supabase.co/storage/v1/object/public/assets/logo.png"
                alt="Spare Logo"
                className="h-12 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              />
            </a>

            {/* Search */}
            <div className="flex-1 max-w-xs">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-sm text-gray-900 rounded-lg focus:ring-2 focus:ring-white/50 focus:outline-none"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Day Filter */}
            <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-lg">
              <Calendar size={18} />
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="bg-transparent border-none text-white text-sm font-medium focus:outline-none cursor-pointer pr-8"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '1.5em 1.5em',
                  paddingRight: '2rem',
                  appearance: 'none'
                }}
              >
                {DAYS_OF_WEEK.map(day => (
                  <option key={day} value={day} className="text-gray-900">
                    {day === getTodayDayName() ? `${day} (Today)` : day}
                  </option>
                ))}
              </select>
            </div>

            {/* Active Now */}
            <button
              onClick={() => setShowActiveOnly(!showActiveOnly)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                showActiveOnly
                  ? 'bg-pink-500 text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Clock size={18} />
              <span className="text-sm font-medium whitespace-nowrap">Active Now</span>
            </button>

            {/* Location */}
            {!userLocation ? (
              <button
                onClick={requestLocation}
                className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors whitespace-nowrap text-sm font-medium"
              >
                <Navigation size={18} />
                Near Me
              </button>
            ) : (
              <button
                onClick={() => setSortByDistance(!sortByDistance)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all whitespace-nowrap text-sm font-medium ${
                  sortByDistance
                    ? 'bg-green-500 text-white'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Navigation size={18} />
                Sort by Distance
              </button>
            )}
          </div>

          {/* Mobile Header - Collapsed */}
          <div className="md:hidden">
            <div className="flex items-center gap-3">
              {/* Logo */}
              <a href="/" className="inline-block">
                <img
                  src="https://pbaoutaekqbaeoepnaul.supabase.co/storage/v1/object/public/assets/logo.png"
                  alt="Spare Logo"
                  className="h-10 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                />
              </a>

              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 text-sm text-gray-900 rounded-lg focus:outline-none"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Filters Toggle */}
              <button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                <SlidersHorizontal size={20} />
              </button>
            </div>

            {/* Mobile Filters Dropdown */}
            {mobileFiltersOpen && (
              <div className="absolute left-0 right-0 top-full bg-white shadow-lg border-t border-gray-200 p-4 space-y-4">
                {/* Day Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Day of Week</label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full px-3 py-2 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {DAYS_OF_WEEK.map(day => (
                      <option key={day} value={day}>
                        {day === getTodayDayName() ? `${day} (Today)` : day}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Active Now */}
                <button
                  onClick={() => setShowActiveOnly(!showActiveOnly)}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                    showActiveOnly
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Clock size={18} />
                  {showActiveOnly ? 'Active Now (On)' : 'Show Active Now'}
                </button>

                {/* Location */}
                {!userLocation ? (
                  <button
                    onClick={() => {
                      requestLocation()
                      setMobileFiltersOpen(false)
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 text-white rounded-lg font-medium"
                    style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
                  >
                    <Navigation size={18} />
                    Find Deals Near Me
                  </button>
                ) : (
                  <button
                    onClick={() => setSortByDistance(!sortByDistance)}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                      sortByDistance
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Navigation size={18} />
                    {sortByDistance ? 'Sorted by Distance' : 'Sort by Distance'}
                  </button>
                )}

                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-2 text-gray-600 text-sm font-medium"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex relative">
        {/* Restaurant List Sidebar */}
        <div className={`
          fixed md:static inset-y-0 left-0 top-[64px] md:top-0 z-30
          w-full md:w-96
          bg-gray-50
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          overflow-y-auto
        `}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">
                {filteredRestaurants.length} {filteredRestaurants.length === 1 ? 'Restaurant' : 'Restaurants'}
              </h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden p-2 hover:bg-gray-200 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <RestaurantList
              restaurants={filteredRestaurants}
              onRestaurantClick={handleRestaurantClick}
            />
          </div>
        </div>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Map */}
        <div className="flex-1 relative">
          <Map
            key="results-map"
            restaurants={filteredRestaurants}
            focusedRestaurant={focusedRestaurant}
            userLocation={userLocation}
          />

          {/* Mobile: Show List Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden fixed bottom-6 left-6 z-10 px-4 py-3 bg-white text-gray-900 font-semibold rounded-lg shadow-lg"
          >
            Show List ({filteredRestaurants.length})
          </button>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  )
}