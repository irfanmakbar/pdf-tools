"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { ToolCard } from "@/components/tool-card"
import { categories, tools } from "@/lib/tools"

export function ToolCatalog() {
  const [query, setQuery] = useState("")
  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return tools
    return tools.filter(tool =>
      `${tool.title} ${tool.description}`.toLowerCase().includes(normalized)
    )
  }, [query])

  return (
    <>
      <div className="relative mx-auto mb-10 max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search all PDF tools"
          className="pl-9"
        />
      </div>

      {categories.map(category => {
        const categoryTools = filteredTools.filter(tool => tool.category === category.id)
        if (categoryTools.length === 0) return null
        return (
          <section key={category.id} className="mb-10">
            <h2 className="mb-4 text-lg font-semibold">{category.label}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryTools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
            </div>
          </section>
        )
      })}
    </>
  )
}
