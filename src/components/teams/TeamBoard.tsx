'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  DndContext,
  DragOverlay,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core'
import { Player } from '@/lib/types'
import { TeamResult, PlayerInput } from '@/lib/algorithm/balance'
import { saveSplit, updateSplit } from '@/actions/split.actions'
import { TeamColumn } from './TeamColumn'
import { PlayerChip } from './PlayerChip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface TeamBoardProps {
  initialTeams: TeamResult[]
  initialLabel?: string
  /** Present when editing an existing split */
  splitId?: string
  /** 'new' = save as new split; 'edit' = update existing */
  mode?: 'new' | 'edit'
  onReset?: () => void
}

export function TeamBoard({ initialTeams, initialLabel, splitId, mode = 'new', onReset }: TeamBoardProps) {
  const router = useRouter()
  const [teams, setTeams] = useState<TeamResult[]>(initialTeams)
  const [activePlayer, setActivePlayer] = useState<PlayerInput | null>(null)
  const [label, setLabel] = useState(() => {
    if (initialLabel) return initialLabel
    const d = new Date()
    return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
  })
  const [saving, setSaving] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  )

  function handleDragStart(event: DragStartEvent) {
    const playerId = event.active.id as string
    for (const team of teams) {
      const player = team.players.find(p => p.id === playerId)
      if (player) { setActivePlayer(player); break }
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActivePlayer(null)
    const { active, over } = event
    if (!over) return

    const playerId = active.id as string
    const targetTeamNumber = parseInt(over.id as string, 10)
    if (isNaN(targetTeamNumber)) return

    setTeams(prev => {
      let movedPlayer: PlayerInput | undefined
      const withoutPlayer = prev.map(team => {
        const player = team.players.find(p => p.id === playerId)
        if (player) {
          movedPlayer = player
          const remaining = team.players.filter(p => p.id !== playerId)
          return {
            ...team,
            players: remaining,
            totalSkill: remaining.reduce((s, p) => s + p.skill, 0),
            positionCounts: remaining.reduce(
              (acc, p) => ({ ...acc, [p.position]: (acc[p.position] ?? 0) + 1 }),
              { GK: 0, DEF: 0, MID: 0, FWD: 0 }
            ),
          }
        }
        return team
      })

      if (!movedPlayer) return prev

      return withoutPlayer.map(team => {
        if (team.teamNumber !== targetTeamNumber) return team
        const players = [...team.players, movedPlayer!]
        return {
          ...team,
          players,
          totalSkill: players.reduce((s, p) => s + p.skill, 0),
          positionCounts: players.reduce(
            (acc, p) => ({ ...acc, [p.position]: (acc[p.position] ?? 0) + 1 }),
            { GK: 0, DEF: 0, MID: 0, FWD: 0 }
          ),
        }
      })
    })
  }

  async function handleSave() {
    setSaving(true)

    if (mode === 'edit' && splitId) {
      const result = await updateSplit(splitId, teams, label)
      setSaving(false)
      if (result.error) { toast.error(result.error); return }
      toast.success('Split updated!')
      router.refresh()
    } else {
      const result = await saveSplit(teams, label)
      setSaving(false)
      if (result.error) { toast.error(result.error); return }
      toast.success('Split saved!')
      router.push(`/splits/${result.id}`)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] max-w-xs">
          <Input
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Session label"
          />
        </div>
        <div className="flex gap-2">
          {mode === 'new' && onReset && (
            <Button variant="outline" onClick={onReset}>
              Regenerate
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : mode === 'edit' ? 'Update split' : 'Save split'}
          </Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {teams.map(team => (
            <TeamColumn key={team.teamNumber} team={team} />
          ))}
        </div>

        <DragOverlay>
          {activePlayer ? <PlayerChip player={activePlayer} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
