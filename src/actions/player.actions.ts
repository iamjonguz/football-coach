'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { Player } from '@/lib/types'

const playerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  position: z.enum(['GK', 'DEF', 'MID', 'FWD']),
  skill: z.coerce.number().int().min(1).max(10),
  notes: z.string().max(500).optional(),
  is_active: z.boolean().optional(),
})

export type PlayerFormData = z.infer<typeof playerSchema>

export async function getPlayers(): Promise<Player[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .order('name')

  if (error) throw new Error(error.message)
  return data as Player[]
}

export async function createPlayer(input: PlayerFormData): Promise<{ error?: string }> {
  const parsed = playerSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase.from('players').insert({
    ...parsed.data,
    coach_id: user.id,
  })

  if (error) return { error: error.message }

  revalidatePath('/players')
  revalidatePath('/split')
  revalidatePath('/dashboard')
  return {}
}

export async function updatePlayer(id: string, input: PlayerFormData): Promise<{ error?: string }> {
  const parsed = playerSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const { error } = await supabase
    .from('players')
    .update(parsed.data)
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/players')
  revalidatePath('/split')
  revalidatePath('/dashboard')
  return {}
}

export async function deletePlayer(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('players').delete().eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/players')
  revalidatePath('/split')
  revalidatePath('/dashboard')
  return {}
}

export async function togglePlayerActive(id: string, is_active: boolean): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('players').update({ is_active }).eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/players')
  revalidatePath('/dashboard')
  return {}
}
