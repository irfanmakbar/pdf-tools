"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function PptxToPdfPage() {
  const tool = getToolById("pptx-to-pdf")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
