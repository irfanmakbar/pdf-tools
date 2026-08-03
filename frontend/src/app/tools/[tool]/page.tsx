"use client"

import { notFound, useParams } from "next/navigation"
import { ToolPage } from "@/components/tool-page"
import { getToolById } from "@/lib/tools"

export default function ScaffoldedToolPage() {
  const params = useParams<{ tool: string }>()
  const tool = getToolById(params.tool)

  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
