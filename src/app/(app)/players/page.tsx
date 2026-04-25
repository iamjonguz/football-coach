import { Suspense } from 'react'
import { getPlayers } from '@/actions/player.actions'
import { PlayerList } from '@/components/players/PlayerList'
import { AddPlayerButton } from '@/components/players/AddPlayerButton'

export default async function PlayersPage() {
  const players = await getPlayers()
  const active = players.filter(p => p.is_active).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Squad</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {players.length} players · {active} active
          </p>
        </div>
        <AddPlayerButton />
      </div>

      <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
        <PlayerList players={players} />
      </Suspense>
    </div>
  )
}
