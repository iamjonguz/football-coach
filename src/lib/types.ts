export type Position = 'GK' | 'DEF' | 'MID' | 'FWD'

export interface Player {
  id: string
  coach_id: string
  name: string
  position: Position
  skill: number
  notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Split {
  id: string
  coach_id: string
  label: string | null
  num_teams: number
  created_at: string
}

export interface SplitAssignment {
  id: string
  split_id: string
  player_id: string
  team_number: number
}

export interface SplitWithAssignments extends Split {
  split_assignments: (SplitAssignment & { players: Player })[]
}

export interface Profile {
  id: string
  full_name: string | null
  club_name: string | null
  created_at: string
}
