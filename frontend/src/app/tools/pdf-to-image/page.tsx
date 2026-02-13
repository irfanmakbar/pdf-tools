"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function PdfToImagePage() {
  const tool = getToolById("pdf-to-image")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
