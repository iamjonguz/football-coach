'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { deleteSplit } from '@/actions/split.actions'
import { Button } from '@/components/ui/button'

interface DeleteSplitButtonProps {
  id: string
  label: string
}

export function DeleteSplitButton({ id, label }: DeleteSplitButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleDelete() {
    if (!confirm(`Delete "${label}"? This cannot be undone.`)) return
    setLoading(true)
    const result = await deleteSplit(id)
    setLoading(false)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Split deleted')
      router.refresh()
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-destructive hover:text-destructive"
      disabled={loading}
      onClick={handleDelete}
    >
      {loading ? '…' : 'Delete'}
    </Button>
  )
}
