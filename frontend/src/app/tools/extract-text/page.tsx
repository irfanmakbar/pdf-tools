"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function ExtractTextPage() {
  const tool = getToolById("extract-text")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
