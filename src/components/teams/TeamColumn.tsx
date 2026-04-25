'use client'

import { useDroppable } from '@dnd-kit/core'
import { TeamResult } from '@/lib/algorithm/balance'
import { PlayerChip } from './PlayerChip'
import { cn } from '@/lib/utils'

interface TeamColumnProps {
  team: TeamResult
}

const TEAM_COLORS = [
  'border-blue-400 bg-blue-50',
  'border-red-400 bg-red-50',
  'border-green-400 bg-green-50',
  'border-yellow-400 bg-yellow-50',
  'border-purple-400 bg-purple-50',
  'border-orange-400 bg-orange-50',
]

const TEAM_HEADER_COLORS = [
  'bg-blue-400 text-white',
  'bg-red-400 text-white',
  'bg-green-500 text-white',
  'bg-yellow-400 text-black',
  'bg-purple-400 text-white',
  'bg-orange-400 text-white',
]

export function TeamColumn({ team }: TeamColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: String(team.teamNumber) })

  const colorIdx = (team.teamNumber - 1) % TEAM_COLORS.length
  const headerColor = TEAM_HEADER_COLORS[colorIdx]
  const bodyColor = TEAM_COLORS[colorIdx]

  return (
    <div
      className={cn(
        'flex-shrink-0 w-52 rounded-xl border-2 overflow-hidden transition-shadow',
        bodyColor,
        isOver && 'shadow-lg ring-2 ring-offset-1 ring-primary'
      )}
    >
      <div className={cn('px-3 py-2', headerColor)}>
        <div className="font-bold">Team {team.teamNumber}</div>
        <div className="text-xs opacity-90 flex gap-3 mt-0.5">
          <span>{team.players.length} players</span>
          <span>Skill {team.totalSkill}</span>
        </div>
        <div className="text-xs opacity-80 flex gap-2 mt-0.5">
          {team.positionCounts.GK > 0 && <span>GK×{team.positionCounts.GK}</span>}
          {team.positionCounts.DEF > 0 && <span>DEF×{team.positionCounts.DEF}</span>}
          {team.positionCounts.MID > 0 && <span>MID×{team.positionCounts.MID}</span>}
          {team.positionCounts.FWD > 0 && <span>FWD×{team.positionCounts.FWD}</span>}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className="min-h-[120px] p-2 flex flex-col gap-1.5"
      >
        {team.players.map(player => (
          <PlayerChip key={player.id} player={player} />
        ))}
        {team.players.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">Drop players here</p>
        )}
      </div>
    </div>
  )
}
