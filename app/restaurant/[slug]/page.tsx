import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import RestaurantDetailClient from './RestaurantDetailClient'

export const revalidate = 0

type PageProps = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params

  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('name')
    .eq('slug', slug)
    .single()

  return {
    title: restaurant ? `${restaurant.name} - Spare` : 'Restaurant Not Found',
    description: `View happy hour deals and information for ${restaurant?.name || 'this restaurant'}`
  }
}

export default async function RestaurantDetailPage({ params }: PageProps) {
  const { slug } = await params

  const { data: restaurant, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !restaurant) {
    notFound()
  }

  const { data: deals } = await supabase
    .from('deals')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const restaurantWithDeals = {
    ...restaurant,
    deals: deals || []
  }

  return <RestaurantDetailClient restaurant={restaurantWithDeals} />
}