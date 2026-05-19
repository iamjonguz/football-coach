import Link from 'next/link'
import { getAllSplits } from '@/actions/split.actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { DeleteSplitButton } from '@/components/teams/DeleteSplitButton'

export default async function SplitsPage() {
  const splits = await getAllSplits()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Saved splits</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {splits.length} split{splits.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        <Link href="/split" className={buttonVariants()}>
          New split
        </Link>
      </div>

      {splits.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>No splits yet</CardTitle>
            <CardDescription>
              Generate your first team split and save it to see it here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/split" className={buttonVariants({ variant: 'outline' })}>
              Split teams
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-lg border divide-y">
          {splits.map(split => (
            <div key={split.id} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors">
              <div>
                <p className="font-medium">{split.label ?? 'Untitled split'}</p>
                <p className="text-xs text-muted-foreground">
                  {split.num_teams} teams ·{' '}
                  {new Date(split.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/splits/${split.id}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  View &amp; edit
                </Link>
                <DeleteSplitButton id={split.id} label={split.label ?? 'Untitled split'} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
