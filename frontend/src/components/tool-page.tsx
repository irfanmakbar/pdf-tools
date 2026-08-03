"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Loader2, CheckCircle2, Copy, ServerCog } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { FileDropzone } from "@/components/file-dropzone"
import { processFiles, extractText, downloadBlob } from "@/lib/api"
import type { ToolDefinition } from "@/lib/tools"

export function ToolPage({ tool }: { tool: ToolDefinition }) {
  const [files, setFiles] = useState<File[]>([])
  const [fields, setFields] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    tool.fields?.forEach(f => {
      initial[f.name] = String(f.defaultValue)
    })
    return initial
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultBlob, setResultBlob] = useState<Blob | null>(null)
  const [extractedText, setExtractedText] = useState<{ page: number; text: string }[] | null>(null)

  const Icon = tool.icon

  if (tool.status === "scaffolded") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          All Tools
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{tool.title}</h1>
              <Badge variant="secondary">Scaffolded</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{tool.description}</p>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border bg-card p-6">
          <ServerCog className="h-10 w-10 text-muted-foreground" />
          <div>
            <h2 className="font-semibold">Self-hosted adapter ready for implementation</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This tool is registered and routed, but its operation-specific form and response
              handling are not connected yet. It will never silently send a document to a cloud service.
            </p>
          </div>
          {tool.stirlingEndpoints && tool.stirlingEndpoints.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Stirling endpoint{tool.stirlingEndpoints.length === 1 ? "" : "s"}
              </p>
              {tool.stirlingEndpoints.map(endpoint => (
                <code
                  key={endpoint}
                  className="block overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs"
                >
                  {endpoint}
                </code>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  async function handleProcess() {
    if (files.length === 0) return
    setIsProcessing(true)
    setProgress(0)
    setError(null)
    setIsDone(false)
    setExtractedText(null)

    try {
      if (tool.outputType === "json") {
        const result = await extractText({ endpoint: tool.endpoint, file: files[0] })
        setExtractedText(result.pages)
      } else {
        const blob = await processFiles({
          endpoint: tool.endpoint,
          files,
          multiple: tool.multiple,
          fields,
          onProgress: setProgress
        })
        setResultBlob(blob)
      }
      setIsDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setIsProcessing(false)
    }
  }

  function handleDownload() {
    if (!resultBlob) return
    downloadBlob(resultBlob, tool.outputFilename)
  }

  function handleReset() {
    setFiles([])
    setIsDone(false)
    setResultBlob(null)
    setError(null)
    setProgress(0)
    setExtractedText(null)
  }

  function copyText() {
    if (!extractedText) return
    const all = extractedText.map(p => p.text).join("\n\n")
    navigator.clipboard.writeText(all)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        All Tools
      </Link>

      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{tool.title}</h1>
          <p className="text-sm text-muted-foreground">{tool.description}</p>
        </div>
      </div>

      {!isDone ? (
        <div className="space-y-6">
          <FileDropzone
            files={files}
            onFilesChange={setFiles}
            accept={tool.acceptedFiles}
            multiple={tool.multiple}
          />

          {tool.fields && tool.fields.length > 0 && files.length > 0 && (
            <div className="space-y-4 rounded-xl border bg-card p-5">
              <p className="text-sm font-medium">Options</p>
              {tool.fields.map(field => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  {field.type === "select" && field.options ? (
                    <Select
                      value={fields[field.name] || String(field.defaultValue)}
                      onValueChange={(v) => setFields(prev => ({ ...prev, [field.name]: v }))}
                    >
                      <SelectTrigger id={field.name}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : field.type === "number" ? (
                    <Input
                      id={field.name}
                      type="number"
                      min={field.min}
                      max={field.max}
                      value={fields[field.name] || String(field.defaultValue)}
                      onChange={(e) => setFields(prev => ({ ...prev, [field.name]: e.target.value }))}
                    />
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type === "password" ? "password" : "text"}
                      placeholder={field.label}
                      value={fields[field.name] || ""}
                      onChange={(e) => setFields(prev => ({ ...prev, [field.name]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {isProcessing && (
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-center text-sm text-muted-foreground">
                {progress < 100 ? `Uploading... ${progress}%` : "Processing..."}
              </p>
            </div>
          )}

          <Button
            onClick={handleProcess}
            disabled={files.length === 0 || isProcessing}
            className="w-full"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Icon className="mr-2 h-4 w-4" />
                {tool.title}
              </>
            )}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <p className="text-lg font-semibold">Done!</p>
            <p className="text-sm text-muted-foreground">
              Your file has been processed successfully.
            </p>
          </div>

          {extractedText && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Extracted Text</p>
                <Button variant="outline" size="sm" onClick={copyText}>
                  <Copy className="mr-2 h-3 w-3" />
                  Copy All
                </Button>
              </div>
              <div className="max-h-96 overflow-y-auto rounded-lg border bg-muted/50 p-4">
                {extractedText.map(p => (
                  <div key={p.page} className="mb-4 last:mb-0">
                    <p className="mb-1 text-xs font-medium text-muted-foreground">Page {p.page}</p>
                    <p className="whitespace-pre-wrap text-sm">{p.text || "(no text found)"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {resultBlob && (
              <Button onClick={handleDownload} className="flex-1" size="lg">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            )}
            <Button onClick={handleReset} variant="outline" className="flex-1" size="lg">
              Process Another
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
