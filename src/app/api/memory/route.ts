import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { buildMemoryPackage } from '@/lib/memory/assembler'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Use our highly optimized parallel query assembler
    const memory = await buildMemoryPackage(user.id)
    return NextResponse.json(memory)
  } catch (error: any) {
    console.error("Memory Fetch Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
