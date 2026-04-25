import { getPlayers } from '@/actions/player.actions'
import { SplitSetup } from '@/components/teams/SplitSetup'

export default async function SplitPage() {
  const players = await getPlayers()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Split Teams</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Select available players and generate balanced teams
        </p>
      </div>
      <SplitSetup players={players} />
    </div>
  )
}
