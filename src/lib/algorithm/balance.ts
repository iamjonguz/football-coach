import { Position } from '@/lib/types'
import { POSITION_ORDER } from '@/lib/constants'

export interface PlayerInput {
  id: string
  name: string
  position: Position
  skill: number
}

export interface TeamResult {
  teamNumber: number
  players: PlayerInput[]
  totalSkill: number
  positionCounts: Record<Position, number>
}

function makeEmptyTeam(teamNumber: number): TeamResult {
  return {
    teamNumber,
    players: [],
    totalSkill: 0,
    positionCounts: { GK: 0, DEF: 0, MID: 0, FWD: 0 },
  }
}

function addPlayerToTeam(team: TeamResult, player: PlayerInput): TeamResult {
  return {
    ...team,
    players: [...team.players, player],
    totalSkill: team.totalSkill + player.skill,
    positionCounts: {
      ...team.positionCounts,
      [player.position]: team.positionCounts[player.position] + 1,
    },
  }
}

/**
 * Assigns players to N balanced teams using a positional snake draft.
 * Each position bucket is processed in order (GK → DEF → MID → FWD).
 * Within each bucket, players are sorted by skill descending and assigned
 * to the team with the lowest current total skill. This self-corrects
 * imbalances across rounds and handles uneven player counts.
 */
export function balanceTeams(players: PlayerInput[], numTeams: number): TeamResult[] {
  if (numTeams < 1) throw new Error('numTeams must be at least 1')
  if (players.length === 0) return Array.from({ length: numTeams }, (_, i) => makeEmptyTeam(i + 1))

  let teams = Array.from({ length: numTeams }, (_, i) => makeEmptyTeam(i + 1))

  // Group into position buckets and sort each by skill descending
  const buckets: Record<Position, PlayerInput[]> = { GK: [], DEF: [], MID: [], FWD: [] }
  for (const player of players) {
    buckets[player.position].push(player)
  }
  for (const pos of POSITION_ORDER) {
    buckets[pos].sort((a, b) => b.skill - a.skill)
  }

  // Draft each bucket
  for (const pos of POSITION_ORDER) {
    for (const player of buckets[pos]) {
      // Always assign to the team with lowest total skill
      const targetIndex = teams.reduce(
        (minIdx, team, idx) => (team.totalSkill < teams[minIdx].totalSkill ? idx : minIdx),
        0
      )
      teams[targetIndex] = addPlayerToTeam(teams[targetIndex], player)
    }
  }

  return teams
}
