import Link from "next/link"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { ToolDefinition } from "@/lib/tools"

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = tool.icon
  return (
    <Link href={tool.href}>
      <Card className="group h-full transition-all hover:shadow-md hover:border-primary/30">
        <CardHeader className="gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-base">{tool.title}</CardTitle>
            <CardDescription className="mt-1 text-sm">
              {tool.description}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
