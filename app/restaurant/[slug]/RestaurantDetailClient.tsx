'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin, Phone, Globe, Clock, Calendar, ArrowLeft } from 'lucide-react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import Footer from '@/app/components/Footer'
import { Restaurant, Deal } from '@/lib/supabase'
import { formatTimeRange } from '@/lib/utils'

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

type RestaurantWithDeals = Restaurant & {
  deals?: Deal[]
}

type RestaurantDetailClientProps = {
  restaurant: RestaurantWithDeals
}

export default function RestaurantDetailClient({ restaurant }: RestaurantDetailClientProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [restaurant.longitude, restaurant.latitude],
      zoom: 15
    })

    new mapboxgl.Marker({ color: '#667eea' })
      .setLngLat([restaurant.longitude, restaurant.latitude])
      .addTo(map.current)

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [restaurant])

  const activeDealsByDay: { [key: string]: Deal[] } = {}
  const featuredDeals = restaurant.deals?.filter(d => d.is_featured) || []
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  restaurant.deals?.filter(d => !d.is_featured).forEach(deal => {
    deal.days_of_week.forEach(day => {
      if (!activeDealsByDay[day]) {
        activeDealsByDay[day] = []
      }
      activeDealsByDay[day].push(deal)
    })
  })

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header
        className="text-white shadow-lg sticky top-0 z-40"
        style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
      >
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <a href="/" className="inline-block">
              <img
                src="https://pbaoutaekqbaeoepnaul.supabase.co/storage/v1/object/public/assets/logo.png"
                alt="Spare Logo"
                className="h-12 cursor-pointer hover:opacity-80 transition-opacity"
              />
            </a>
            <a
              href="/results"
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm"
            >
              <ArrowLeft size={18} />
              Back to Results
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Image */}
        {restaurant.image_url ? (
          <div className="w-full h-64 md:h-96 relative">
            <img
              src={restaurant.image_url}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        ) : (
          <div
            className="w-full h-64 md:h-96"
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          />
        )}

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 -mt-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Restaurant Info Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {restaurant.name}
                </h1>

                <div className="space-y-3 text-gray-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="flex-shrink-0 mt-1 text-purple-600" size={20} />
                    <span>{restaurant.address}</span>
                  </div>

                  {restaurant.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="flex-shrink-0 text-purple-600" size={20} />
                      <a href={`tel:${restaurant.phone}`} className="hover:text-purple-600">
                        {restaurant.phone}
                      </a>
                    </div>
                  )}

                  {restaurant.website && (
                    <div className="flex items-center gap-3">
                      <Globe className="flex-shrink-0 text-purple-600" size={20} />
                      <a
                        href={restaurant.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-purple-600 underline"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Happy Hour Deals */}
              <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <Clock className="text-purple-600" size={28} />
                  Happy Hour Deals
                </h2>

                {/* View Full Menu Button */}
                {restaurant.menu_file_url && (
                  <a
                    href={restaurant.menu_file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mb-6 text-center py-4 px-6 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all text-lg"
                  >
                    📋 View Full Happy Hour Menu
                  </a>
                )}

                {/* Featured Deals Section */}
                {featuredDeals.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <span>⭐</span> Featured Deals
                    </h3>
                    <div className="space-y-4">
                      {featuredDeals.map(deal => (
                        <div
                          key={deal.id}
                          className="p-6 rounded-xl border-4 border-yellow-400"
                          style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}
                        >
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <h4 className="font-bold text-gray-900 text-xl flex-1">{deal.title}</h4>
                            <span className="text-xs font-bold text-yellow-900 bg-yellow-300 px-3 py-1 rounded-full whitespace-nowrap">
                              FEATURED
                            </span>
                          </div>
                          {deal.description && (
                            <p className="text-gray-800 mb-3 text-lg">{deal.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-yellow-900">
                            <div className="flex items-center gap-2">
                              <Clock size={16} />
                              <span>{formatTimeRange(deal.start_time.slice(0, 5), deal.end_time.slice(0, 5))}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar size={16} />
                              <span>{deal.days_of_week.join(', ')}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Regular Deals by Day */}
                {restaurant.deals && restaurant.deals.filter(d => !d.is_featured).length > 0 ? (
                  <div className="space-y-6">
                    {daysOfWeek.map(day => {
                      const dealsForDay = activeDealsByDay[day]
                      if (!dealsForDay || dealsForDay.length === 0) return null

                      return (
                        <div key={day} className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
                          <div className="flex items-center gap-2 mb-4">
                            <Calendar className="text-purple-600" size={20} />
                            <h3 className="text-lg font-semibold text-gray-900">{day}</h3>
                          </div>

                          <div className="space-y-4">
                            {dealsForDay.map(deal => (
                              <div
                                key={deal.id}
                                className="p-4 rounded-lg"
                                style={{ background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)' }}
                              >
                                <h4 className="font-bold text-gray-900 text-lg mb-2">{deal.title}</h4>
                                {deal.description && (
                                  <p className="text-gray-700 mb-3">{deal.description}</p>
                                )}
                                <div className="flex items-center gap-2 text-sm text-purple-600 font-medium">
                                  <Clock size={16} />
                                  <span>
                                    {formatTimeRange(deal.start_time.slice(0, 5), deal.end_time.slice(0, 5))}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : featuredDeals.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No active happy hour deals at this time.
                  </p>
                ) : null}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Map */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden top-24">
                <div
                  ref={mapContainer}
                  className="w-full h-64"
                />
                <div className="p-4">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3 text-white font-semibold rounded-lg transition-colors"
                    style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
                  >
                    Get Directions
                  </a>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  {restaurant.phone && (
                    <a
                      href={`tel:${restaurant.phone}`}
                      className="block w-full text-center py-2 border-2 border-purple-600 text-purple-600 font-medium rounded-lg hover:bg-purple-50 transition-colors"
                    >
                      Call Restaurant
                    </a>
                  )}
                  {restaurant.website && (
                    <a
                      href={restaurant.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center py-2 border-2 border-purple-600 text-purple-600 font-medium rounded-lg hover:bg-purple-50 transition-colors"
                    >
                      Visit Website
                    </a>
                  )}
                  <a
                    href="/results"
                    className="block w-full text-center py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Find More Deals
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="mt-12">
        <Footer />
      </div>
    </div>
  )
}