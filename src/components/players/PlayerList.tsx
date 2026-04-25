'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Player } from '@/lib/types'
import { POSITION_COLORS } from '@/lib/constants'
import { deletePlayer, togglePlayerActive } from '@/actions/player.actions'
import { PlayerForm } from './PlayerForm'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

interface PlayerListProps {
  players: Player[]
}

export function PlayerList({ players }: PlayerListProps) {
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleToggleActive(player: Player) {
    const result = await togglePlayerActive(player.id, !player.is_active)
    if (result.error) toast.error(result.error)
  }

  async function handleDelete(player: Player) {
    if (!confirm(`Remove ${player.name} from the squad?`)) return
    setDeletingId(player.id)
    const result = await deletePlayer(player.id)
    setDeletingId(null)
    if (result.error) toast.error(result.error)
    else toast.success('Player removed')
  }

  if (players.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-lg font-medium">No players yet</p>
        <p className="text-sm mt-1">Add your first player to get started</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 border-b">
              <th className="text-left font-medium px-4 py-3">Active</th>
              <th className="text-left font-medium px-4 py-3">Name</th>
              <th className="text-left font-medium px-4 py-3">Position</th>
              <th className="text-left font-medium px-4 py-3">Skill</th>
              <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">Notes</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {players.map(player => (
              <tr key={player.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <Checkbox
                    checked={player.is_active}
                    onCheckedChange={() => handleToggleActive(player)}
                    aria-label={`${player.is_active ? 'Deactivate' : 'Activate'} ${player.name}`}
                  />
                </td>
                <td className="px-4 py-3 font-medium">{player.name}</td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={POSITION_COLORS[player.position]}
                  >
                    {player.position}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <span className="font-bold text-base">{player.skill}</span>
                  <span className="text-muted-foreground text-xs"> /10</span>
                </td>
                <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell max-w-[200px] truncate">
                  {player.notes ?? '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingPlayer(player)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      disabled={deletingId === player.id}
                      onClick={() => handleDelete(player)}
                    >
                      {deletingId === player.id ? '…' : 'Remove'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingPlayer && (
        <PlayerForm
          player={editingPlayer}
          open={true}
          onClose={() => setEditingPlayer(null)}
        />
      )}
    </>
  )
}
