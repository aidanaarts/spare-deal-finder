import { supabase } from '@/lib/supabase'
import ResultsClient from '../ResultsClient'

export const revalidate = 0

export default async function ResultsPage() {
  const { data: restaurants, error: restaurantsError } = await supabase
    .from('restaurants')
    .select('*')

  if (restaurantsError) {
    console.error('Error fetching restaurants:', restaurantsError)
    return <div>Error loading restaurants</div>
  }

  const { data: deals, error: dealsError } = await supabase
    .from('deals')
    .select('*')
    .eq('is_active', true)

  if (dealsError) {
    console.error('Error fetching deals:', dealsError)
  }

  const restaurantsWithDeals = restaurants?.map(restaurant => ({
    ...restaurant,
    deals: deals?.filter(deal => deal.restaurant_id === restaurant.id) || []
  })) || []

  return <ResultsClient initialRestaurants={restaurantsWithDeals} />
}