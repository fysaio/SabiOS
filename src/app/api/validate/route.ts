export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { buildMemoryPackage } from '@/lib/memory/assembler'
import { validateResponse, buildCorrectionPrompt } from '@/lib/validation/hallucination'

/**
 * POST /api/validate
 * 
 * Called by the client after a stream finishes.
 * Validates the AI response against memory and conversation history.
 * Returns flags and whether the response should be regenerated.
 */
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { response, conversationHistory } = await req.json()

    const memory = await buildMemoryPackage(user.id)
    const result = await validateResponse(response, memory, conversationHistory)

    console.log(`[VALIDATION] valid=${result.valid}, flags=${result.flags.length}`)

    return NextResponse.json({
      valid: result.valid,
      flags: result.flags,
      cleaned: result.cleaned,
      correctionPrompt: result.valid ? null : buildCorrectionPrompt(result.flags)
    })
  } catch (error: unknown) {
    console.error('[VALIDATION] Error:', error)
    // On validation error, allow through rather than blocking the user
    return NextResponse.json({ valid: true, flags: [], cleaned: '' })
  }
}
