'use client'

import { Restaurant, Deal } from '@/lib/supabase'
import { MapPin, Phone, Clock } from 'lucide-react'
import { formatTimeRange } from '@/lib/utils'

type RestaurantWithDeals = Restaurant & {
  deals?: Deal[]
  distance?: number
}

type RestaurantListProps = {
  restaurants: RestaurantWithDeals[]
  onRestaurantClick: (restaurant: RestaurantWithDeals) => void
}

export default function RestaurantList({ restaurants, onRestaurantClick }: RestaurantListProps) {
  if (restaurants.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <p className="text-gray-500 text-center">No restaurants found matching your filters</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4">
        <h3 className="font-semibold">
          {restaurants.length} {restaurants.length === 1 ? 'Restaurant' : 'Restaurants'} Found
        </h3>
      </div>

      <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
        {restaurants.map((restaurant) => (
              <div key={restaurant.id} className="border-b border-gray-200 last:border-b-0">
                <div className="p-4 hover:bg-blue-50 transition-colors">
                  {restaurant.image_url && (
                    <img
                      src={restaurant.image_url}
                      alt={restaurant.name}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                  )}
                  <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
              {restaurant.name}
              {restaurant.distance !== undefined && (
                <span className="text-xs font-normal text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {restaurant.distance.toFixed(1)} mi
                </span>
              )}
            </h4>

            <div className="flex items-start gap-2 text-sm text-gray-600 mb-2">
              <MapPin size={16} className="flex-shrink-0 mt-0.5" />
              <span>{restaurant.address}</span>
            </div>

            {restaurant.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Phone size={16} />
                <span>{restaurant.phone}</span>
              </div>
            )}

            {restaurant.deals && restaurant.deals.length > 0 ? (
              <div className="mt-3 space-y-2">
                {restaurant.deals.map((deal) => (
                  <div key={deal.id} className="bg-green-50 border border-green-200 rounded p-2">
                    <p className="font-medium text-green-900 text-sm">{deal.title}</p>
                    {deal.description && (
                      <p className="text-xs text-green-700 mt-1">{deal.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1 text-xs text-green-700">
                      <Clock size={12} />
                      <span>
                        {formatTimeRange(deal.start_time.slice(0, 5), deal.end_time.slice(0, 5))}
                      </span>
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      {deal.days_of_week.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
                              ) : (
                    <p className="text-xs text-gray-400 italic mt-2">No active deals</p>
                  )}

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => onRestaurantClick(restaurant)}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                    >
                      View on Map
                    </button>
                    <a
                      href={`/restaurant/${restaurant.slug}`}
                      className="flex-1 py-2 px-3 text-center text-white text-sm font-medium rounded-lg transition-colors"
                      style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
                    >
                      View Details
                    </a>
                  </div>
                </div>
              </div>
        ))}
      </div>
    </div>
  )
}