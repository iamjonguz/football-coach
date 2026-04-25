'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PlayerForm } from './PlayerForm'

export function AddPlayerButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Add player</Button>
      <PlayerForm open={open} onClose={() => setOpen(false)} />
    </>
  )
}
