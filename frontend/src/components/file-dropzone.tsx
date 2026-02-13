"use client"

import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FileDropzoneProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  accept: Record<string, string[]>
  multiple?: boolean
  maxFiles?: number
}

export function FileDropzone({
  files,
  onFilesChange,
  accept,
  multiple = false,
  maxFiles = 20
}: FileDropzoneProps) {
  const onDrop = useCallback((accepted: File[]) => {
    if (multiple) {
      onFilesChange([...files, ...accepted])
    } else {
      onFilesChange(accepted.slice(0, 1))
    }
  }, [files, multiple, onFilesChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxFiles
  })

  function removeFile(index: number) {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`
          flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors
          ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"}
          ${files.length > 0 ? "py-8" : "py-16"}
        `}
      >
        <input {...getInputProps()} />
        <Upload className={`mb-3 h-10 w-10 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
        {isDragActive ? (
          <p className="text-sm font-medium text-primary">Drop files here</p>
        ) : (
          <>
            <p className="text-sm font-medium">
              Drag & drop {multiple ? "files" : "a file"} here, or click to browse
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {Object.values(accept).flat().join(", ").toUpperCase()}
            </p>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-lg border bg-card p-3"
            >
              <FileIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                onClick={(e) => {
                  e.stopPropagation()
                  removeFile(index)
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
