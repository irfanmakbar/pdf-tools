import { ToolCatalog } from "@/components/tool-catalog"
import { nativeTools, tools } from "@/lib/tools"

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          PDF Tools
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Private PDF processing on infrastructure you control.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {nativeTools.length} tools available now · {tools.length - nativeTools.length} self-hosted tool scaffolds
        </p>
      </div>
      <ToolCatalog />
    </div>
  )
}
