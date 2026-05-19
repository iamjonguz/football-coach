import Link from 'next/link'
import { getPlayers } from '@/actions/player.actions'
import { getRecentSplits } from '@/actions/split.actions'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const [players, recentSplits, supabase] = await Promise.all([
    getPlayers(),
    getRecentSplits(5),
    createClient(),
  ])

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('full_name, club_name').eq('id', user!.id).single()

  const activePlayers = players.filter(p => p.is_active)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}
        </h1>
        {profile?.club_name && (
          <p className="text-muted-foreground text-sm mt-1">{profile.club_name}</p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Squad size</CardDescription>
            <CardTitle className="text-3xl">{players.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{activePlayers.length} active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total splits</CardDescription>
            <CardTitle className="text-3xl">{recentSplits.length > 0 ? '—' : '0'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Last 5 shown below</p>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <CardHeader className="pb-2">
            <CardDescription>Quick action</CardDescription>
            <CardTitle className="text-base mt-1">Ready to train?</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/split" className={buttonVariants({ size: 'sm' })}>
              Split teams now
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent splits */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Recent splits</h2>
          {recentSplits.length > 0 && (
            <Link href="/splits" className="text-sm text-primary hover:underline">
              View all
            </Link>
          )}
        </div>
        {recentSplits.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No splits yet.{' '}
            <Link href="/split" className="text-primary hover:underline">
              Generate your first split
            </Link>
          </p>
        ) : (
          <div className="rounded-lg border divide-y">
            {recentSplits.map(split => (
              <Link
                key={split.id}
                href={`/splits/${split.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
              >
                <div>
                  <p className="font-medium">{split.label ?? 'Untitled split'}</p>
                  <p className="text-xs text-muted-foreground">
                    {split.num_teams} teams ·{' '}
                    {new Date(split.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">View →</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Players shortcut */}
      {players.length === 0 && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>Add your squad</CardTitle>
            <CardDescription>
              Start by adding your players before generating teams.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/players" className={buttonVariants({ variant: 'outline' })}>
              Manage players
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
