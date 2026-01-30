'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase, Deal } from '@/lib/supabase'
import { AlertCircle, ArrowLeft } from 'lucide-react'

type DealFormProps = {
  dealId?: string
  restaurantId?: string
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function DealForm({ dealId, restaurantId }: DealFormProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    days_of_week: [] as string[],
    start_time: '15:00',
    end_time: '18:00',
    is_active: true,
    is_featured: false
  })

  useEffect(() => {
    if (dealId) {
      fetchDeal()
    }
  }, [dealId])

  const fetchDeal = async () => {
    const { data, error } = await supabase
      .from('deals')
      .select('*')
      .eq('id', dealId)
      .single()

    if (error) {
      console.error('Error fetching deal:', error)
      setError('Failed to load deal')
      return
    }

    setFormData({
      title: data.title,
      description: data.description || '',
      days_of_week: data.days_of_week,
      start_time: data.start_time.slice(0, 5),
      end_time: data.end_time.slice(0, 5),
      is_active: data.is_active,
      is_featured: data.is_featured || false
    })
  }

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      days_of_week: prev.days_of_week.includes(day)
        ? prev.days_of_week.filter(d => d !== day)
        : [...prev.days_of_week, day]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.days_of_week.length === 0) {
      setError('Please select at least one day')
      return
    }

    setLoading(true)

    if (dealId) {
      // Update existing deal
      const { error: updateError } = await supabase
        .from('deals')
        .update({
          title: formData.title,
          description: formData.description || null,
          days_of_week: formData.days_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
          is_active: formData.is_active,
          is_featured: formData.is_featured
        })
        .eq('id', dealId)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      // Create new deal
      if (!restaurantId) {
        setError('Restaurant ID is required')
        setLoading(false)
        return
      }

      const { error: insertError } = await supabase
        .from('deals')
        .insert({
          restaurant_id: restaurantId,
          title: formData.title,
          description: formData.description || null,
          days_of_week: formData.days_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
          is_active: formData.is_active,
          is_featured: formData.is_featured
        })

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }
    }

    router.push('/restaurant/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {dealId ? 'Edit Deal' : 'Create New Deal'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deal Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., $5 Appetizers, Half-Price Drinks"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add more details about your deal..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Days of Week *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {DAYS.map(day => (
                  <label
                    key={day}
                    className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.days_of_week.includes(day)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.days_of_week.includes(day)}
                      onChange={() => handleDayToggle(day)}
                      className="sr-only"
                    />
                    <span className="font-medium text-sm">{day.slice(0, 3)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time *
                </label>
                <input
                  type="time"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  Activate this deal immediately
                </span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-3 cursor-pointer p-3 border-2 border-yellow-300 bg-yellow-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  className="w-4 h-4 text-yellow-600 rounded focus:ring-2 focus:ring-yellow-500"
                />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-gray-900 block">
                    ⭐ Feature this deal
                  </span>
                  <span className="text-xs text-gray-600">
                    Featured deals appear first in search results (max 2 per restaurant)
                  </span>
                </div>
              </label>
            </div>

            <div className="flex gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : dealId ? 'Update Deal' : 'Create Deal'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}