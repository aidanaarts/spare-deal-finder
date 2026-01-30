'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Restaurant, Deal } from '@/lib/supabase'
import { formatTimeRange } from '@/lib/utils'

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

type RestaurantWithDeals = Restaurant & {
  deals?: Deal[]
}

type MapProps = {
  restaurants: RestaurantWithDeals[]
  focusedRestaurant?: RestaurantWithDeals | null
  userLocation?: { lat: number; lng: number } | null
}

export default function Map({ restaurants, focusedRestaurant, userLocation }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    // Initialize map centered on Denver
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-104.9903, 39.7392], // Denver coordinates
      zoom: 12
    })

    map.current.on('load', () => {
      setLoaded(true)
    })

    // Cleanup on unmount
    return () => {
      if (map.current) {
        markersRef.current.forEach(marker => marker.remove())
        if (userMarkerRef.current) userMarkerRef.current.remove()
        map.current.remove()
        map.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!map.current || !loaded) return

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    // Add markers for each restaurant
    restaurants.forEach((restaurant) => {
      // Prioritize featured deals, fallback to regular deals
      const featuredDeals = restaurant.deals?.filter(d => d.is_featured) || []
      const regularDeals = restaurant.deals?.filter(d => !d.is_featured) || []
      const dealsToShow = featuredDeals.length > 0 ? featuredDeals : regularDeals

      const popup = new mapboxgl.Popup({ offset: 25, maxWidth: '300px' }).setHTML(`
        <div style="padding: 12px; min-width: 250px;">
          ${restaurant.image_url ? `
            <img
              src="${restaurant.image_url}"
              alt="${restaurant.name}"
              style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 12px;"
            />
          ` : ''}
          <h3 style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">
            ${restaurant.name}
          </h3>
          <p style="font-size: 14px; color: #666; margin-bottom: 8px;">
            ${restaurant.address}
          </p>
          ${restaurant.phone ? `<p style="font-size: 14px; margin-bottom: 12px;">${restaurant.phone}</p>` : ''}
          ${dealsToShow && dealsToShow.length > 0 ? `
            <div style="border-top: 1px solid #eee; padding-top: 8px; margin-bottom: 12px;">
              <p style="font-weight: 600; font-size: 14px; margin-bottom: 6px;">Happy Hour Deals:</p>
              ${dealsToShow.slice(0, 2).map(deal => `
                <div style="margin-bottom: 8px; ${deal.is_featured ? 'background: #fef3c7; border: 2px solid #fbbf24; border-radius: 6px; padding: 6px;' : ''}">
                  ${deal.is_featured ? '<span style="font-size: 10px; font-weight: bold; color: #b45309; background: #fde68a; padding: 2px 6px; border-radius: 3px; margin-bottom: 4px; display: inline-block;">FEATURED</span>' : ''}
                  <p style="font-weight: 500; font-size: 13px; margin-bottom: 2px; ${deal.is_featured ? 'color: #92400e;' : ''}">${deal.title}</p>
                  <p style="font-size: 11px; color: ${deal.is_featured ? '#b45309' : '#888'};">
                    ${formatTimeRange(deal.start_time.slice(0, 5), deal.end_time.slice(0, 5))}
                  </p>
                </div>
              `).join('')}
              ${restaurant.deals && restaurant.deals.length > 2 ? `<p style="font-size: 12px; color: #888;">+${restaurant.deals.length - 2} more deals</p>` : ''}
            </div>
          ` : '<p style="font-size: 13px; color: #888; margin-bottom: 12px;">No active deals</p>'}
          ${restaurant.menu_file_url ? `
            <a
              href="${restaurant.menu_file_url}"
              target="_blank"
              rel="noopener noreferrer"
              style="display: block; text-align: center; padding: 8px; background: #f3f4f6; color: #374151; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 13px; margin-bottom: 8px;"
            >
              📋 View Full Menu
            </a>
          ` : ''}
          <a
            href="/restaurant/${restaurant.slug}"
            style="display: block; text-align: center; padding: 10px; background: linear-gradient(to right, #667eea, #764ba2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;"
          >
            View Details
          </a>
        </div>
      `)

      const marker = new mapboxgl.Marker({ color: '#ef4444' })
        .setLngLat([restaurant.longitude, restaurant.latitude])
        .setPopup(popup)
        .addTo(map.current!)

      markersRef.current.push(marker)
    })
  }, [restaurants, loaded])

  // Add user location marker
  useEffect(() => {
    if (!map.current || !loaded || !userLocation) return

    // Remove existing user marker
    if (userMarkerRef.current) {
      userMarkerRef.current.remove()
    }

    // Create a custom blue dot marker for user location
    const el = document.createElement('div')
    el.className = 'user-location-marker'
    el.style.width = '20px'
    el.style.height = '20px'
    el.style.borderRadius = '50%'
    el.style.backgroundColor = '#4285f4'
    el.style.border = '3px solid white'
    el.style.boxShadow = '0 0 10px rgba(0,0,0,0.3)'

    userMarkerRef.current = new mapboxgl.Marker({ element: el })
      .setLngLat([userLocation.lng, userLocation.lat])
      .setPopup(
        new mapboxgl.Popup({ offset: 15 }).setHTML(`
          <div style="padding: 8px; text-align: center;">
            <p style="font-weight: 600; margin: 0;">Your Location</p>
          </div>
        `)
      )
      .addTo(map.current)

    // Optionally center map on user location
    map.current.flyTo({
      center: [userLocation.lng, userLocation.lat],
      zoom: 13,
      duration: 1000
    })
  }, [userLocation, loaded])

  // Handle focused restaurant
  useEffect(() => {
    if (!map.current || !focusedRestaurant) return

    map.current.flyTo({
      center: [focusedRestaurant.longitude, focusedRestaurant.latitude],
      zoom: 15,
      duration: 1000
    })

    // Find and open the popup for this restaurant
    const marker = markersRef.current.find((m) => {
      const lngLat = m.getLngLat()
      return lngLat.lng === focusedRestaurant.longitude &&
             lngLat.lat === focusedRestaurant.latitude
    })

    if (marker) {
      marker.togglePopup()
    }
  }, [focusedRestaurant])

  return (
    <div
      ref={mapContainer}
      className="w-full h-full"
      style={{ minHeight: '500px' }}
    />
  )
}