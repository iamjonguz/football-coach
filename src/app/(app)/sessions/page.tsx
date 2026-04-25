import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SessionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Training Sessions</h1>
      <Card className="border-dashed max-w-md">
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            Plan and track your training sessions, link them to team splits, and add session notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">This feature is under development.</p>
        </CardContent>
      </Card>
    </div>
  )
}
