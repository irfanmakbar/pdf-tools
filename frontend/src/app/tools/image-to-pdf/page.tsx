"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function ImageToPdfPage() {
  const tool = getToolById("image-to-pdf")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
