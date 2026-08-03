import {
  Merge,
  Scissors,
  Minimize2,
  RotateCw,
  FileText,
  FileOutput,
  Image,
  ImageDown,
  Sheet,
  Presentation,
  Droplets,
  Lock,
  Unlock,
  Type,
  Hash
} from "lucide-react"
import { stirlingScaffoldTools } from "@/lib/stirling-tools"

export interface ToolDefinition {
  id: string
  title: string
  description: string
  icon: typeof Merge
  href: string
  category: "core" | "organize" | "convert" | "edit" | "security" | "advanced"
  acceptedFiles: Record<string, string[]>
  multiple: boolean
  endpoint: string
  outputType: "pdf" | "docx" | "zip" | "json"
  outputFilename: string
  fields?: ToolField[]
  status?: "available" | "scaffolded"
  engine?: "native" | "stirling"
  upstreamEndpoint?: string
  stirlingEndpoints?: readonly string[]
}

export interface ToolField {
  name: string
  label: string
  type: "text" | "password" | "number" | "select" | "range"
  defaultValue: string | number
  options?: { label: string; value: string }[]
  min?: number
  max?: number
}

export const nativeTools: ToolDefinition[] = [
  {
    id: "merge",
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single document",
    icon: Merge,
    href: "/tools/merge",
    category: "core",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: true,
    endpoint: "/api/merge",
    stirlingEndpoints: ["/general/merge-pdfs"],
    outputType: "pdf",
    outputFilename: "merged.pdf"
  },
  {
    id: "split",
    title: "Split PDF",
    description: "Split a PDF into multiple documents by page ranges",
    icon: Scissors,
    href: "/tools/split",
    category: "core",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/split",
    stirlingEndpoints: ["/general/split-pages"],
    outputType: "zip",
    outputFilename: "split_pages.zip",
    fields: [
      {
        name: "ranges",
        label: "Page Ranges (e.g. 1-3, 4-6, 7)",
        type: "text",
        defaultValue: ""
      }
    ]
  },
  {
    id: "compress",
    title: "Compress PDF",
    description: "Reduce PDF file size with adjustable quality",
    icon: Minimize2,
    href: "/tools/compress",
    category: "core",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/compress",
    stirlingEndpoints: ["/misc/compress-pdf"],
    outputType: "pdf",
    outputFilename: "compressed.pdf",
    fields: [
      {
        name: "quality",
        label: "Quality",
        type: "select",
        defaultValue: "medium",
        options: [
          { label: "Low (smallest file)", value: "low" },
          { label: "Medium (balanced)", value: "medium" },
          { label: "High (best quality)", value: "high" }
        ]
      }
    ]
  },
  {
    id: "rotate",
    title: "Rotate PDF",
    description: "Rotate PDF pages by 90, 180, or 270 degrees",
    icon: RotateCw,
    href: "/tools/rotate",
    category: "core",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/rotate",
    stirlingEndpoints: ["/general/rotate-pdf"],
    outputType: "pdf",
    outputFilename: "rotated.pdf",
    fields: [
      {
        name: "rotation",
        label: "Rotation",
        type: "select",
        defaultValue: "90",
        options: [
          { label: "90° clockwise", value: "90" },
          { label: "180°", value: "180" },
          { label: "270° clockwise", value: "270" }
        ]
      },
      {
        name: "pages",
        label: "Pages (leave empty for all, or e.g. 1,3,5)",
        type: "text",
        defaultValue: ""
      }
    ]
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert Word documents (.docx) to PDF format",
    icon: FileText,
    href: "/tools/word-to-pdf",
    category: "convert",
    acceptedFiles: { "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] },
    multiple: false,
    endpoint: "/api/convert/word-to-pdf",
    stirlingEndpoints: ["/convert/file/pdf"],
    outputType: "pdf",
    outputFilename: "converted.pdf"
  },
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    description: "Convert PDF files to editable Word documents",
    icon: FileOutput,
    href: "/tools/pdf-to-word",
    category: "convert",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/convert/pdf-to-word",
    stirlingEndpoints: ["/convert/pdf/word"],
    outputType: "docx",
    outputFilename: "converted.docx"
  },
  {
    id: "image-to-pdf",
    title: "Image to PDF",
    description: "Convert images (JPG, PNG, WebP) into a PDF",
    icon: Image,
    href: "/tools/image-to-pdf",
    category: "convert",
    acceptedFiles: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    multiple: true,
    endpoint: "/api/convert/image-to-pdf",
    stirlingEndpoints: ["/convert/img/pdf"],
    outputType: "pdf",
    outputFilename: "images.pdf"
  },
  {
    id: "pdf-to-image",
    title: "PDF to Image",
    description: "Convert each PDF page to an image (PNG/JPG)",
    icon: ImageDown,
    href: "/tools/pdf-to-image",
    category: "convert",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/convert/pdf-to-image",
    stirlingEndpoints: ["/convert/pdf/img"],
    outputType: "zip",
    outputFilename: "pdf_images.zip",
    fields: [
      {
        name: "fmt",
        label: "Image Format",
        type: "select",
        defaultValue: "png",
        options: [
          { label: "PNG", value: "png" },
          { label: "JPEG", value: "jpeg" }
        ]
      },
      {
        name: "dpi",
        label: "DPI (Resolution)",
        type: "select",
        defaultValue: "150",
        options: [
          { label: "72 DPI (fast, small)", value: "72" },
          { label: "150 DPI (balanced)", value: "150" },
          { label: "300 DPI (high quality)", value: "300" }
        ]
      }
    ]
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Convert Excel spreadsheets (.xlsx) to PDF",
    icon: Sheet,
    href: "/tools/excel-to-pdf",
    category: "convert",
    acceptedFiles: { "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"] },
    multiple: false,
    endpoint: "/api/convert/excel-to-pdf",
    stirlingEndpoints: ["/convert/file/pdf"],
    outputType: "pdf",
    outputFilename: "converted.pdf"
  },
  {
    id: "pptx-to-pdf",
    title: "PowerPoint to PDF",
    description: "Convert PowerPoint presentations to PDF",
    icon: Presentation,
    href: "/tools/pptx-to-pdf",
    category: "convert",
    acceptedFiles: { "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"] },
    multiple: false,
    endpoint: "/api/convert/pptx-to-pdf",
    stirlingEndpoints: ["/convert/file/pdf"],
    outputType: "pdf",
    outputFilename: "converted.pdf"
  },
  {
    id: "watermark",
    title: "Add Watermark",
    description: "Add a text watermark to your PDF pages",
    icon: Droplets,
    href: "/tools/watermark",
    category: "advanced",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/watermark",
    stirlingEndpoints: ["/security/add-watermark"],
    outputType: "pdf",
    outputFilename: "watermarked.pdf",
    fields: [
      {
        name: "text",
        label: "Watermark Text",
        type: "text",
        defaultValue: "CONFIDENTIAL"
      },
      {
        name: "font_size",
        label: "Font Size",
        type: "number",
        defaultValue: 48,
        min: 12,
        max: 120
      },
      {
        name: "opacity",
        label: "Opacity",
        type: "select",
        defaultValue: "0.3",
        options: [
          { label: "Light (0.1)", value: "0.1" },
          { label: "Medium (0.3)", value: "0.3" },
          { label: "Strong (0.5)", value: "0.5" },
          { label: "Bold (0.7)", value: "0.7" }
        ]
      }
    ]
  },
  {
    id: "protect",
    title: "Protect PDF",
    description: "Add password encryption to your PDF",
    icon: Lock,
    href: "/tools/protect",
    category: "advanced",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/protect",
    stirlingEndpoints: ["/security/add-password"],
    outputType: "pdf",
    outputFilename: "protected.pdf",
    fields: [
      {
        name: "password",
        label: "Password",
        type: "password",
        defaultValue: ""
      }
    ]
  },
  {
    id: "unlock",
    title: "Unlock PDF",
    description: "Remove password protection from a PDF",
    icon: Unlock,
    href: "/tools/unlock",
    category: "advanced",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/unlock",
    stirlingEndpoints: ["/security/remove-password"],
    outputType: "pdf",
    outputFilename: "unlocked.pdf",
    fields: [
      {
        name: "password",
        label: "Password",
        type: "password",
        defaultValue: ""
      }
    ]
  },
  {
    id: "extract-text",
    title: "Extract Text",
    description: "Extract all text content from a PDF document",
    icon: Type,
    href: "/tools/extract-text",
    category: "advanced",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/extract-text",
    outputType: "json",
    outputFilename: "extracted_text.json"
  },
  {
    id: "page-numbers",
    title: "Add Page Numbers",
    description: "Add page numbers to your PDF document",
    icon: Hash,
    href: "/tools/page-numbers",
    category: "advanced",
    acceptedFiles: { "application/pdf": [".pdf"] },
    multiple: false,
    endpoint: "/api/page-numbers",
    stirlingEndpoints: ["/misc/add-page-numbers"],
    outputType: "pdf",
    outputFilename: "numbered.pdf",
    fields: [
      {
        name: "position",
        label: "Position",
        type: "select",
        defaultValue: "bottom-center",
        options: [
          { label: "Bottom Center", value: "bottom-center" },
          { label: "Bottom Left", value: "bottom-left" },
          { label: "Bottom Right", value: "bottom-right" },
          { label: "Top Center", value: "top-center" },
          { label: "Top Left", value: "top-left" },
          { label: "Top Right", value: "top-right" }
        ]
      },
      {
        name: "font_size",
        label: "Font Size",
        type: "number",
        defaultValue: 12,
        min: 8,
        max: 36
      },
      {
        name: "start_number",
        label: "Start Number",
        type: "number",
        defaultValue: 1,
        min: 1,
        max: 9999
      }
    ]
  }
]

export const tools: ToolDefinition[] = [...nativeTools, ...stirlingScaffoldTools]

export function getToolById(id: string): ToolDefinition | undefined {
  return tools.find(t => t.id === id)
}

export const categories = [
  { id: "core" as const, label: "Core PDF Tools" },
  { id: "organize" as const, label: "Organize & Layout" },
  { id: "convert" as const, label: "Convert" },
  { id: "edit" as const, label: "Edit & Annotate" },
  { id: "security" as const, label: "Security & Signing" },
  { id: "advanced" as const, label: "Advanced" }
]
