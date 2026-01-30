'use client'

import { useEffect } from 'react'
import { useAuth } from '@/app/contexts/AuthContext'
import { useRouter, useParams } from 'next/navigation'
import DealForm from '@/app/components/DealForm'

export default function EditDealPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const dealId = params.id as string

  useEffect(() => {
    if (!loading && !user) {
      router.push('/restaurant/login')
    }
  }, [user, loading, router])

  if (loading) {
    return <div>Loading...</div>
  }

  return <DealForm dealId={dealId} />
}