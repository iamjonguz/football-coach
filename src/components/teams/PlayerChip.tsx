'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { PlayerInput } from '@/lib/algorithm/balance'
import { POSITION_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface PlayerChipProps {
  player: PlayerInput
  isDragging?: boolean
}

export function PlayerChip({ player, isDragging }: PlayerChipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging: isCurrentlyDragging } = useDraggable({
    id: player.id,
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        'flex items-center justify-between px-2 py-1.5 rounded-md bg-white border text-sm cursor-grab active:cursor-grabbing select-none transition-opacity',
        (isCurrentlyDragging && !isDragging) && 'opacity-30',
        isDragging && 'shadow-lg rotate-1'
      )}
    >
      <span className="font-medium truncate mr-2">{player.name}</span>
      <div className="flex items-center gap-1 shrink-0">
        <span className={cn('text-xs px-1.5 py-0.5 rounded border font-medium', POSITION_COLORS[player.position])}>
          {player.position}
        </span>
        <span className="text-xs font-bold text-muted-foreground w-4 text-right">{player.skill}</span>
      </div>
    </div>
  )
}
