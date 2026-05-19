'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { Split, SplitWithAssignments } from '@/lib/types'
import { TeamResult } from '@/lib/algorithm/balance'

export async function saveSplit(
  teams: TeamResult[],
  label: string
): Promise<{ error?: string; id?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: split, error: splitError } = await supabase
    .from('splits')
    .insert({ coach_id: user.id, label, num_teams: teams.length })
    .select('id')
    .single()

  if (splitError || !split) return { error: splitError?.message ?? 'Failed to create split' }

  const assignments = teams.flatMap(team =>
    team.players.map(player => ({
      split_id: split.id,
      player_id: player.id,
      team_number: team.teamNumber,
    }))
  )

  if (assignments.length > 0) {
    const { error: assignError } = await supabase.from('split_assignments').insert(assignments)
    if (assignError) return { error: assignError.message }
  }

  revalidatePath('/dashboard')
  return { id: split.id }
}

export async function getRecentSplits(limit = 5): Promise<Split[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('splits')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return data as Split[]
}

export async function getSplitWithAssignments(id: string): Promise<SplitWithAssignments | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('splits')
    .select('*, split_assignments(*, players(*))')
    .eq('id', id)
    .single()

  if (error) return null
  return data as SplitWithAssignments
}

export async function getAllSplits(): Promise<Split[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('splits')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Split[]
}

export async function updateSplit(
  id: string,
  teams: TeamResult[],
  label: string
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Update label
  const { error: updateError } = await supabase
    .from('splits')
    .update({ label })
    .eq('id', id)

  if (updateError) return { error: updateError.message }

  // Replace all assignments
  const { error: deleteError } = await supabase
    .from('split_assignments')
    .delete()
    .eq('split_id', id)

  if (deleteError) return { error: deleteError.message }

  const assignments = teams.flatMap(team =>
    team.players.map(player => ({
      split_id: id,
      player_id: player.id,
      team_number: team.teamNumber,
    }))
  )

  if (assignments.length > 0) {
    const { error: insertError } = await supabase.from('split_assignments').insert(assignments)
    if (insertError) return { error: insertError.message }
  }

  revalidatePath('/splits')
  revalidatePath(`/splits/${id}`)
  revalidatePath('/dashboard')
  return {}
}

export async function deleteSplit(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('splits').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/splits')
  revalidatePath('/dashboard')
  return {}
}
