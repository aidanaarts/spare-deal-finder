'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase, Restaurant, Deal } from '@/lib/supabase'
import { Plus, Edit, Trash2, Power, PowerOff, LogOut, Menu } from 'lucide-react'

type RestaurantWithDeals = Restaurant & {
  deals?: Deal[]
}

export default function RestaurantDashboard() {
  const { user, loading: authLoading, signOut } = useAuth()
  const router = useRouter()
  const [restaurant, setRestaurant] = useState<RestaurantWithDeals | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/restaurant/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      fetchRestaurantData()
    }
  }, [user])

  const fetchRestaurantData = async () => {
    if (!user) return

    const { data: restaurantData, error: restaurantError } = await supabase
      .from('restaurants')
      .select('*')
      .eq('owner_id', user.id)
      .single()

    if (restaurantError) {
      console.error('Error fetching restaurant:', restaurantError)
      setLoading(false)
      return
    }

    const { data: dealsData, error: dealsError } = await supabase
      .from('deals')
      .select('*')
      .eq('restaurant_id', restaurantData.id)
      .order('created_at', { ascending: false })

    if (dealsError) {
      console.error('Error fetching deals:', dealsError)
    }

    setRestaurant({
      ...restaurantData,
      deals: dealsData || []
    })
    setLoading(false)
  }

  const toggleDealStatus = async (dealId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('deals')
      .update({ is_active: !currentStatus })
      .eq('id', dealId)

    if (error) {
      console.error('Error updating deal:', error)
      alert('Failed to update deal status')
    } else {
      fetchRestaurantData()
    }
  }

  const deleteDeal = async (dealId: string) => {
    if (!confirm('Are you sure you want to delete this deal?')) return

    const { error } = await supabase
      .from('deals')
      .delete()
      .eq('id', dealId)

    if (error) {
      console.error('Error deleting deal:', error)
      alert('Failed to delete deal')
    } else {
      fetchRestaurantData()
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/restaurant/login')
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 max-w-md text-center">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">No Restaurant Found</h2>
          <p className="text-sm md:text-base text-gray-600 mb-6">
            Your account is not linked to a restaurant yet. Please contact support to set up your restaurant profile.
          </p>
          <button
            onClick={handleSignOut}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-2xl font-bold text-gray-900 truncate">
                {restaurant.name}
              </h1>
              <a
                href="/restaurant/dashboard/profile/edit"
                className="text-blue-600 hover:text-blue-700 p-1"
                title="Edit profile"
              >
                <Edit size={16} />
              </a>
            </div>
            <p className="text-xs md:text-sm text-gray-600 truncate">{restaurant.address}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 md:px-4 py-2 text-sm md:text-base text-gray-700 hover:bg-gray-100 rounded-lg transition-colors ml-2"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <p className="text-xs md:text-sm text-gray-600 mb-1">Total</p>
            <p className="text-2xl md:text-3xl font-bold text-gray-900">{restaurant.deals?.length || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <p className="text-xs md:text-sm text-gray-600 mb-1">Active</p>
            <p className="text-2xl md:text-3xl font-bold text-green-600">
              {restaurant.deals?.filter(d => d.is_active).length || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 md:p-6">
            <p className="text-xs md:text-sm text-gray-600 mb-1">Inactive</p>
            <p className="text-2xl md:text-3xl font-bold text-gray-400">
              {restaurant.deals?.filter(d => !d.is_active).length || 0}
            </p>
          </div>
        </div>

        {/* Deals Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 md:p-6 border-b border-gray-200 flex items-center justify-between gap-4">
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Happy Hour Deals</h2>
            <a
              href="/restaurant/dashboard/deals/new"
              className="flex items-center gap-2 bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base whitespace-nowrap"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Add New</span>
              <span className="sm:hidden">Add</span>
            </a>
          </div>

          {restaurant.deals && restaurant.deals.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {restaurant.deals.map((deal) => (
                <div key={deal.id} className="p-4 md:p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 md:gap-3 mb-2 flex-wrap">
                        <h3 className="text-base md:text-lg font-semibold text-gray-900 break-words">
                          {deal.title}
                        </h3>
                        {deal.is_active ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded whitespace-nowrap">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded whitespace-nowrap">
                            Inactive
                          </span>
                        )}
                      </div>
                      {deal.description && (
                        <p className="text-sm md:text-base text-gray-600 mb-3 break-words">{deal.description}</p>
                      )}
                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-xs md:text-sm text-gray-600">
                        <span className="whitespace-nowrap">⏰ {deal.start_time.slice(0, 5)} - {deal.end_time.slice(0, 5)}</span>
                        <span className="break-words">📅 {deal.days_of_week.join(', ')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:ml-4 justify-end sm:justify-start">
                      <button
                        onClick={() => toggleDealStatus(deal.id, deal.is_active)}
                        className={`p-2 rounded-lg transition-colors ${
                          deal.is_active
                            ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            : 'bg-green-100 hover:bg-green-200 text-green-700'
                        }`}
                        title={deal.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {deal.is_active ? <PowerOff size={18} /> : <Power size={18} />}
                      </button>
                      <a
                        href={`/restaurant/dashboard/deals/${deal.id}/edit`}
                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </a>
                      <button
                        onClick={() => deleteDeal(deal.id)}
                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 md:p-12 text-center">
              <p className="text-gray-500 mb-4 text-sm md:text-base">No deals yet</p>
              <a
                href="/restaurant/dashboard/deals/new"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base"
              >
                <Plus size={18} />
                Create Your First Deal
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}