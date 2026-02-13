"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function UnlockPage() {
  const tool = getToolById("unlock")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
