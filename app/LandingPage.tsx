'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navigation, Search, ArrowRight } from 'lucide-react'
import Footer from './components/Footer'

export default function LandingPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [isLocating, setIsLocating] = useState(false)

  const handleFindNearMe = () => {
    if ('geolocation' in navigator) {
      setIsLocating(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Store location in session storage so results page can use it
          sessionStorage.setItem('userLocation', JSON.stringify({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }))
          router.push('/results?nearby=true')
        },
        (error) => {
          console.error('Error getting location:', error)
          alert('Unable to get your location. Please enable location services or search manually.')
          setIsLocating(false)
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      router.push(`/results?search=${encodeURIComponent(searchTerm)}`)
    } else {
      router.push('/results')
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section with Background */}
      <div className="relative flex-1 flex flex-col">
        {/* Hero Background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=2074')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        </div>

        {/* Content Container */}
        <div className="relative flex flex-col flex-1">
          {/* Header */}
          <header className="p-6">
            <a href="/" className="inline-block">
              <img
                src="https://pbaoutaekqbaeoepnaul.supabase.co/storage/v1/object/public/assets/logo.png"
                alt="Spare Logo"
                className="h-12 md:h-16 cursor-pointer hover:opacity-80 transition-opacity"
              />
            </a>
          </header>

          {/* Hero Content */}
          <div className="flex-1 flex items-center justify-center px-4 py-12">
            <div className="max-w-2xl w-full text-center space-y-8">
              {/* Headline */}
              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
                  Find Happy Hours
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-yellow-400">
                    Near You
                  </span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-200">
                  Discover the best happy hour deals in Denver
                </p>
              </div>

              {/* Main CTA - Find Near Me */}
              <div className="space-y-4">
                <button
                  onClick={handleFindNearMe}
                  disabled={isLocating}
                  className="w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-5 text-xl font-bold text-white rounded-2xl shadow-2xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
                >
                  <Navigation size={28} />
                  {isLocating ? 'Finding your location...' : 'Find Deals Near Me'}
                  <ArrowRight size={28} />
                </button>
                <p className="text-sm text-gray-300">
                  We'll find the closest happy hours to you
                </p>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-4 py-4">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/60 text-sm">or search manually</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
                  <input
                    type="text"
                    placeholder="Search by restaurant name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-14 pr-4 py-4 text-lg text-gray-900 bg-white rounded-xl shadow-lg focus:ring-4 focus:ring-purple-500/50 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full md:w-auto px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl backdrop-blur-sm transition-all border border-white/20"
                >
                  Browse All Deals
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  )
}