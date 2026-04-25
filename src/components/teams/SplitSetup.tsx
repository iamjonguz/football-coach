'use client'

import { useState } from 'react'
import { Player } from '@/lib/types'
import { POSITION_COLORS, MIN_TEAMS, MAX_TEAMS } from '@/lib/constants'
import { balanceTeams, TeamResult } from '@/lib/algorithm/balance'
import { TeamBoard } from './TeamBoard'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface SplitSetupProps {
  players: Player[]
}

type ViewState = 'setup' | 'review'

export function SplitSetup({ players }: SplitSetupProps) {
  const [numTeams, setNumTeams] = useState(2)
  const [available, setAvailable] = useState<Set<string>>(
    () => new Set(players.filter(p => p.is_active).map(p => p.id))
  )
  const [teams, setTeams] = useState<TeamResult[] | null>(null)
  const [view, setView] = useState<ViewState>('setup')

  function toggleAll(checked: boolean) {
    setAvailable(checked ? new Set(players.map(p => p.id)) : new Set())
  }

  function togglePlayer(id: string) {
    setAvailable(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleGenerate() {
    const activePlayers = players
      .filter(p => available.has(p.id))
      .map(p => ({ id: p.id, name: p.name, position: p.position, skill: p.skill }))

    const result = balanceTeams(activePlayers, numTeams)
    setTeams(result)
    setView('review')
  }

  function handleReset() {
    setTeams(null)
    setView('setup')
  }

  const availableCount = available.size
  const canGenerate = availableCount >= numTeams

  if (view === 'review' && teams) {
    return <TeamBoard initialTeams={teams} onReset={handleReset} />
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Team count selector */}
      <div className="space-y-2">
        <p className="font-medium text-sm">Number of teams</p>
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: MAX_TEAMS - MIN_TEAMS + 1 }, (_, i) => i + MIN_TEAMS).map(n => (
            <button
              key={n}
              onClick={() => setNumTeams(n)}
              className={cn(
                'w-10 h-10 rounded-lg border-2 font-bold text-sm transition-colors',
                numTeams === n
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border hover:border-primary/50'
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Player availability */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="font-medium text-sm">
            Available players
            <span className="ml-2 text-muted-foreground font-normal">
              {availableCount} of {players.length} selected
            </span>
          </p>
          <div className="flex gap-3">
            <button className="text-xs text-primary hover:underline" onClick={() => toggleAll(true)}>
              All
            </button>
            <button className="text-xs text-primary hover:underline" onClick={() => toggleAll(false)}>
              None
            </button>
          </div>
        </div>

        {players.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            <p>No players in squad yet.</p>
            <p className="text-sm mt-1">Add players first on the Players page.</p>
          </div>
        ) : (
          <div className="rounded-lg border divide-y">
            {players.map(player => (
              <label
                key={player.id}
                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-muted/30 transition-colors"
              >
                <Checkbox
                  checked={available.has(player.id)}
                  onCheckedChange={() => togglePlayer(player.id)}
                />
                <span className="font-medium flex-1">{player.name}</span>
                <Badge
                  variant="outline"
                  className={cn('text-xs', POSITION_COLORS[player.position])}
                >
                  {player.position}
                </Badge>
                <span className="font-bold text-sm w-6 text-right">{player.skill}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {!canGenerate && availableCount > 0 && (
        <p className="text-sm text-destructive">
          Select at least {numTeams} players to generate {numTeams} teams.
        </p>
      )}

      <Button onClick={handleGenerate} disabled={!canGenerate} size="lg">
        Generate teams
      </Button>
    </div>
  )
}
