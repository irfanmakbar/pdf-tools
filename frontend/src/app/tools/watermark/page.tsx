"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function WatermarkPage() {
  const tool = getToolById("watermark")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
