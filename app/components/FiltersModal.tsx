'use client'

import { X, Calendar, Clock, MapPin, Navigation } from 'lucide-react'

type FiltersModalProps = {
  isOpen: boolean
  onClose: () => void
  selectedDay: string
  showActiveOnly: boolean
  sortByDistance: boolean
  hasLocation: boolean
  onDayChange: (day: string) => void
  onTimeFilterChange: (active: boolean) => void
  onRequestLocation: () => void
  onSortByDistanceChange: (sort: boolean) => void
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

export default function FiltersModal({
  isOpen,
  onClose,
  selectedDay,
  showActiveOnly,
  sortByDistance,
  hasLocation,
  onDayChange,
  onTimeFilterChange,
  onRequestLocation,
  onSortByDistanceChange
}: FiltersModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Filters</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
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
                className="w-full flex items-center justify-center gap-2 p-3 text-white rounded-lg transition-colors"
                style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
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

          {/* Apply Button */}
          <button
            onClick={onClose}
            className="w-full py-3 text-white font-semibold rounded-lg transition-colors"
            style={{ background: 'linear-gradient(to right, #667eea, #764ba2)' }}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  )
}