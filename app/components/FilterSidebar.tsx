'use client'

import { useState } from 'react'
import { Search, X, Calendar, Clock, MapPin, Navigation } from 'lucide-react'

type FilterProps = {
  onSearchChange: (search: string) => void
  onDayChange: (day: string) => void
  onTimeFilterChange: (activeNow: boolean) => void
  onRequestLocation: () => void
  onSortByDistanceChange: (sort: boolean) => void
  searchTerm: string
  selectedDay: string
  showActiveOnly: boolean
  sortByDistance: boolean
  hasLocation: boolean
}

const DAYS_OF_WEEK = [
  'All Days',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
]

export default function FilterSidebar({
  onSearchChange,
  onDayChange,
  onTimeFilterChange,
  onRequestLocation,
  onSortByDistanceChange,
  searchTerm,
  selectedDay,
  showActiveOnly,
  sortByDistance,
  hasLocation
}: FilterProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Find Happy Hours</h2>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Day Filter */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={18} className="text-gray-600" />
          <label className="font-semibold text-gray-700">Day of Week</label>
        </div>
        <select
          value={selectedDay}
          onChange={(e) => onDayChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {DAYS_OF_WEEK.map(day => (
            <option key={day} value={day}>{day}</option>
          ))}
        </select>
      </div>

      {/* Active Now Filter */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Clock size={18} className="text-gray-600" />
          <label className="font-semibold text-gray-700">Timing</label>
        </div>
        <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
          <input
            type="checkbox"
            checked={showActiveOnly}
            onChange={(e) => onTimeFilterChange(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-700">Show only active deals right now</span>
        </label>
      </div>

      {/* Location Filter */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={18} className="text-gray-600" />
          <label className="font-semibold text-gray-700">Location</label>
        </div>

        {!hasLocation ? (
          <button
            onClick={onRequestLocation}
            className="w-full flex items-center justify-center gap-2 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Navigation size={18} />
            Find Deals Near Me
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <Navigation size={16} className="text-green-600" />
              <span className="text-sm text-green-800 font-medium">Location enabled</span>
            </div>
            <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              <input
                type="checkbox"
                checked={sortByDistance}
                onChange={(e) => onSortByDistanceChange(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-gray-700">Sort by distance</span>
            </label>
          </div>
        )}
      </div>

      {/* Active Filters Summary */}
      {(searchTerm || selectedDay !== 'All Days' || showActiveOnly || sortByDistance) && (
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-600 mb-2">Active Filters:</p>
          <div className="space-y-1">
            {searchTerm && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  Search: "{searchTerm}"
                </span>
              </div>
            )}
            {selectedDay !== 'All Days' && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  Day: {selectedDay}
                </span>
              </div>
            )}
            {showActiveOnly && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  Active Now
                </span>
              </div>
            )}
            {sortByDistance && (
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  Sorted by Distance
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}