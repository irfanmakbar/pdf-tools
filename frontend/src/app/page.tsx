import { tools, categories } from "@/lib/tools"
import { ToolCard } from "@/components/tool-card"

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          PDF Tools
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Every tool you need to work with PDFs in one place. Free and open-source.
        </p>
      </div>

      {categories.map(category => {
        const categoryTools = tools.filter(t => t.category === category.id)
        return (
          <section key={category.id} className="mb-10">
            <h2 className="mb-4 text-lg font-semibold">{category.label}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryTools.map(tool => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
