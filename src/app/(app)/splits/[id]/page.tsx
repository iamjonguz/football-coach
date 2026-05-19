import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getSplitWithAssignments } from '@/actions/split.actions'
import { TeamResult } from '@/lib/algorithm/balance'
import { Position } from '@/lib/types'
import { TeamBoard } from '@/components/teams/TeamBoard'
import { buttonVariants } from '@/components/ui/button'

interface Props {
  params: Promise<{ id: string }>
}

export default async function SplitDetailPage({ params }: Props) {
  const { id } = await params
  const split = await getSplitWithAssignments(id)

  if (!split) notFound()

  // Reconstruct TeamResult[] from saved assignments
  const teamsMap = new Map<number, TeamResult>()

  for (let i = 1; i <= split.num_teams; i++) {
    teamsMap.set(i, {
      teamNumber: i,
      players: [],
      totalSkill: 0,
      positionCounts: { GK: 0, DEF: 0, MID: 0, FWD: 0 },
    })
  }

  for (const assignment of split.split_assignments) {
    const player = assignment.players
    const team = teamsMap.get(assignment.team_number)
    if (!team) continue
    const updatedPlayers = [...team.players, {
      id: player.id,
      name: player.name,
      position: player.position as Position,
      skill: player.skill,
    }]
    teamsMap.set(assignment.team_number, {
      ...team,
      players: updatedPlayers,
      totalSkill: updatedPlayers.reduce((s, p) => s + p.skill, 0),
      positionCounts: updatedPlayers.reduce(
        (acc, p) => ({ ...acc, [p.position]: (acc[p.position] ?? 0) + 1 }),
        { GK: 0, DEF: 0, MID: 0, FWD: 0 }
      ),
    })
  }

  const teams = Array.from(teamsMap.values())

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/splits" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          ← Splits
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{split.label ?? 'Untitled split'}</h1>
          <p className="text-muted-foreground text-sm">
            {split.num_teams} teams ·{' '}
            {new Date(split.created_at).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </p>
        </div>
      </div>

      <TeamBoard
        initialTeams={teams}
        initialLabel={split.label ?? ''}
        splitId={id}
        mode="edit"
      />
    </div>
  )
}
