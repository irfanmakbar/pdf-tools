"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function PdfToWordPage() {
  const tool = getToolById("pdf-to-word")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
