"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function PageNumbersPage() {
  const tool = getToolById("page-numbers")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
