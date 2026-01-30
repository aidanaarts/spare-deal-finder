'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/app/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import DealForm from '@/app/components/DealForm'

export default function NewDealPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [restaurantId, setRestaurantId] = useState<string>('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/restaurant/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchRestaurantId()
    }
  }, [user])

  const fetchRestaurantId = async () => {
    const { data } = await supabase
      .from('restaurants')
      .select('id')
      .eq('owner_id', user!.id)
      .single()

    if (data) {
      setRestaurantId(data.id)
    }
  }

  if (loading || !restaurantId) {
    return <div>Loading...</div>
  }

  return <DealForm restaurantId={restaurantId} />
}