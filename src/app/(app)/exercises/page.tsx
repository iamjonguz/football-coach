import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ExercisesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Exercise Library</h1>
      <Card className="border-dashed max-w-md">
        <CardHeader>
          <CardTitle>Coming soon</CardTitle>
          <CardDescription>
            Build a library of drills and exercises to use in your training sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">This feature is under development.</p>
        </CardContent>
      </Card>
    </div>
  )
}
