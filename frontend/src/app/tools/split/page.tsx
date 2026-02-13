"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function SplitPage() {
  const tool = getToolById("split")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
