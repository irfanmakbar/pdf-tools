"use client"

import { notFound } from "next/navigation"
import { getToolById } from "@/lib/tools"
import { ToolPage } from "@/components/tool-page"

export default function ExcelToPdfPage() {
  const tool = getToolById("excel-to-pdf")
  if (!tool) notFound()
  return <ToolPage tool={tool} />
}
