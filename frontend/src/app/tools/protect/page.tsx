"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function ProtectPage() {
  const tool = getToolById("protect")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
