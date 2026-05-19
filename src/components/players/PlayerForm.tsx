'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Player, Position } from '@/lib/types'
import { POSITIONS } from '@/lib/constants'
import { createPlayer, updatePlayer, PlayerFormData } from '@/actions/player.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'

interface PlayerFormProps {
  player?: Player
  open: boolean
  onClose: () => void
}

export function PlayerForm({ player, open, onClose }: PlayerFormProps) {
  const isEdit = Boolean(player)

  const [name, setName] = useState(player?.name ?? '')
  const [position, setPosition] = useState<Position>(player?.position ?? 'MID')
  const [skill, setSkill] = useState(player?.skill ?? 5)
  const [notes, setNotes] = useState(player?.notes ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset form every time the dialog opens
  useEffect(() => {
    if (open) {
      setName(player?.name ?? '')
      setPosition(player?.position ?? 'MID')
      setSkill(player?.skill ?? 5)
      setNotes(player?.notes ?? '')
      setError(null)
      setLoading(false)
    }
  }, [open, player])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const data: PlayerFormData = { name, position, skill, notes: notes || undefined }
    const result = isEdit
      ? await updatePlayer(player!.id, data)
      : await createPlayer(data)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    toast.success(isEdit ? 'Player updated' : 'Player added')
    onClose()
  }

  function handleOpenChange(open: boolean) {
    if (!open) onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit player' : 'Add player'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            {error && (
              <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Player name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Position</Label>
              <Select value={position} onValueChange={v => setPosition(v as Position)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {POSITIONS.map(p => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label>Skill level</Label>
                <span className="text-2xl font-bold tabular-nums w-8 text-right">{skill}</span>
              </div>
              <Slider
                min={1}
                max={10}
                step={1}
                value={skill}
                onValueChange={(v) => setSkill(v as number)}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>1 – Beginner</span>
                <span>10 – Elite</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes <span className="text-muted-foreground">(optional)</span></Label>
              <Input
                id="notes"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Injury history, preferred foot…"
              />
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Add player'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
