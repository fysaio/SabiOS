export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const getSupabaseClient = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
)

export async function POST(req: Request) {
  const supabase = getSupabaseClient()
  try {
    const body = await req.text()
    const signature = req.headers.get('x-paystack-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    // Verify Paystack Signature
    const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
                       .update(body).digest('hex')
    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(body)

    // Handle successful charge
    if (event.event === 'charge.success') {
      const data = event.data
      const userId = data.metadata?.user_id

      if (userId) {
        // Upgrade the user to 'pro'
        const { error } = await supabase
          .from('users')
          .update({ 
            plan: 'pro',
            memory_depth_days: 365
          })
          .eq('id', userId)

        if (error) {
          console.error('Failed to upgrade user in DB:', error)
          return NextResponse.json({ error: 'DB Update Failed' }, { status: 500 })
        }
      }
    }

    // Always 200 OK so Paystack doesn't retry
    return NextResponse.json({ status: 'success' })
  } catch (err: unknown) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 })
  }
}
