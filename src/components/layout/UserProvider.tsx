'use client'

import { useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useUserStore } from '@/stores/userStore'

export function UserProvider() {
  useEffect(() => {
    const fetchPlan = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      
      const { data } = await supabase
        .from('users')
        .select('plan')
        .eq('id', user.id)
        .single()
        
      if (data) {
        useUserStore.getState().setPlan(data.plan as 'free' | 'pro' | 'student')
      }
    }
    
    fetchPlan()
  }, [])

  return null
}
