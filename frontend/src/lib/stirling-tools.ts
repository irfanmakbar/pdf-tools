import { FileCog, FileSearch, Files, PenTool, ShieldCheck, WandSparkles } from "lucide-react"
import type { ToolDefinition } from "@/lib/tools"

type ScaffoldInput = Pick<
  ToolDefinition,
  "id" | "title" | "description" | "category" | "upstreamEndpoint"
> & Partial<Pick<ToolDefinition, "acceptedFiles" | "multiple" | "outputType" | "stirlingEndpoints">>

const icons = {
  organize: Files,
  convert: FileCog,
  edit: PenTool,
  security: ShieldCheck,
  advanced: WandSparkles,
  core: FileSearch
}

function scaffold({
  id,
  title,
  description,
  category,
  upstreamEndpoint,
  acceptedFiles = { "application/pdf": [".pdf"] },
  multiple = false,
  outputType = "pdf",
  stirlingEndpoints
}: ScaffoldInput): ToolDefinition {
  return {
    id,
    title,
    description,
    icon: icons[category],
    href: `/tools/${id}`,
    category,
    acceptedFiles,
    multiple,
    endpoint: upstreamEndpoint ? `/stirling-api${upstreamEndpoint}` : "",
    upstreamEndpoint,
    stirlingEndpoints: stirlingEndpoints ?? (upstreamEndpoint ? [upstreamEndpoint] : []),
    outputType,
    outputFilename: outputType === "zip" ? `${id}.zip` : `${id}.pdf`,
    status: "scaffolded",
    engine: "stirling"
  }
}

export const stirlingScaffoldTools: ToolDefinition[] = [
  scaffold({ id: "pdf-viewer", title: "PDF Viewer", description: "View PDF pages locally without uploading them to a third-party service", category: "core" }),
  scaffold({ id: "pdf-text-editor", title: "PDF Text Editor", description: "Edit existing PDF text and regenerate the document", category: "edit", upstreamEndpoint: "/convert/pdf/text-editor", stirlingEndpoints: ["/convert/pdf/text-editor", "/convert/pdf/text-editor/metadata", "/convert/text-editor/pdf"] }),
  scaffold({ id: "multi-tool", title: "Multi-Tool", description: "Apply several PDF operations in one workflow", category: "organize" }),
  scaffold({ id: "pdf-organizer", title: "PDF Organizer", description: "Rearrange, duplicate, and remove pages visually", category: "organize", upstreamEndpoint: "/general/rearrange-pages" }),
  scaffold({ id: "crop", title: "Crop PDF", description: "Crop the visible area of PDF pages", category: "organize", upstreamEndpoint: "/general/crop" }),
  scaffold({ id: "scale-pages", title: "Scale Pages", description: "Resize pages and their content", category: "organize", upstreamEndpoint: "/general/scale-pages" }),
  scaffold({ id: "remove-pages", title: "Remove Pages", description: "Delete selected pages from a PDF", category: "organize", upstreamEndpoint: "/general/remove-pages" }),
  scaffold({ id: "extract-pages", title: "Extract Pages", description: "Create a PDF from selected pages", category: "organize", upstreamEndpoint: "/general/rearrange-pages" }),
  scaffold({ id: "overlay-pdfs", title: "Overlay PDFs", description: "Overlay one PDF on another", category: "organize", upstreamEndpoint: "/general/overlay-pdfs", multiple: true }),
  scaffold({ id: "multi-page-layout", title: "Multi-Page Layout", description: "Place multiple source pages on each output page", category: "organize", upstreamEndpoint: "/general/multi-page-layout", multiple: true }),
  scaffold({ id: "pdf-to-single-page", title: "PDF to Single Page", description: "Join all PDF pages into one long page", category: "organize", upstreamEndpoint: "/general/pdf-to-single-page" }),
  scaffold({ id: "booklet-imposition", title: "Booklet Imposition", description: "Arrange pages for booklet printing", category: "organize", upstreamEndpoint: "/general/booklet-imposition" }),
  scaffold({ id: "poster-split", title: "Poster Split", description: "Split a large page across printable sheets", category: "organize", upstreamEndpoint: "/general/split-for-poster-print" }),
  scaffold({ id: "split-size-count", title: "Split by Size or Count", description: "Split by file size, page count, or document count", category: "organize", upstreamEndpoint: "/general/split-by-size-or-count", outputType: "zip" }),
  scaffold({ id: "split-chapters", title: "Split by Chapters", description: "Split a PDF using bookmark chapters", category: "organize", upstreamEndpoint: "/general/split-pdf-by-chapters", outputType: "zip" }),
  scaffold({ id: "split-sections", title: "Split Page Sections", description: "Divide pages into horizontal and vertical sections", category: "organize", upstreamEndpoint: "/general/split-pdf-by-sections", outputType: "zip" }),
  scaffold({ id: "edit-table-of-contents", title: "Edit Table of Contents", description: "Create or modify PDF bookmarks", category: "organize", upstreamEndpoint: "/general/edit-table-of-contents" }),
  scaffold({ id: "extract-bookmarks", title: "Extract Bookmarks", description: "Export PDF bookmarks and document outline", category: "organize", upstreamEndpoint: "/general/extract-bookmarks", outputType: "json" }),

  scaffold({ id: "add-text", title: "Add Text", description: "Place custom text on PDF pages", category: "edit", upstreamEndpoint: "/general/edit-text" }),
  scaffold({ id: "add-image", title: "Add Image", description: "Place images on PDF pages", category: "edit", upstreamEndpoint: "/misc/add-image", acceptedFiles: { "application/pdf": [".pdf"], "image/*": [".png", ".jpg", ".jpeg", ".webp"] }, multiple: true }),
  scaffold({ id: "annotate", title: "Annotate PDF", description: "Add highlights, drawings, notes, and shapes", category: "edit", upstreamEndpoint: "/misc/add-comments" }),
  scaffold({ id: "add-stamp", title: "Add Stamp", description: "Add text or image stamps at selected positions", category: "edit", upstreamEndpoint: "/misc/add-stamp" }),
  scaffold({ id: "attachments", title: "PDF Attachments", description: "Add, list, extract, rename, or remove embedded files", category: "edit", upstreamEndpoint: "/misc/list-attachments", stirlingEndpoints: ["/misc/list-attachments", "/misc/add-attachments", "/misc/extract-attachments", "/misc/rename-attachment", "/misc/delete-attachment"], multiple: true, outputType: "zip" }),
  scaffold({ id: "flatten", title: "Flatten PDF", description: "Flatten forms and annotations into page content", category: "edit", upstreamEndpoint: "/misc/flatten" }),
  scaffold({ id: "unlock-forms", title: "Unlock PDF Forms", description: "Remove read-only restrictions from form fields", category: "edit", upstreamEndpoint: "/misc/unlock-pdf-forms" }),
  scaffold({ id: "remove-annotations", title: "Remove Annotations", description: "Remove comments and annotations from a PDF", category: "edit", upstreamEndpoint: "/misc/flatten" }),
  scaffold({ id: "remove-images", title: "Remove Images", description: "Remove raster images from PDF pages", category: "edit", upstreamEndpoint: "/general/remove-image-pdf" }),
  scaffold({ id: "replace-invert-colors", title: "Replace & Invert Colors", description: "Replace page colors or invert the document", category: "edit", upstreamEndpoint: "/misc/replace-invert-pdf" }),
  scaffold({ id: "adjust-contrast", title: "Adjust Contrast", description: "Change PDF contrast, brightness, and saturation", category: "edit" }),
  scaffold({ id: "scanner-effect", title: "Scanner Effect", description: "Make a PDF look like a scanned document", category: "edit", upstreamEndpoint: "/misc/scanner-effect" }),

  scaffold({ id: "certificate-sign", title: "Certificate Sign", description: "Digitally sign PDFs with a certificate", category: "security", upstreamEndpoint: "/security/cert-sign", stirlingEndpoints: ["/security/cert-sign", "/security/cert-sign/validate-certificate", "/security/cert-sign/hardware/pkcs11-certificates", "/security/cert-sign/sessions"], multiple: true }),
  scaffold({ id: "timestamp-pdf", title: "Timestamp PDF", description: "Add an RFC 3161 document timestamp", category: "security", upstreamEndpoint: "/security/timestamp-pdf", multiple: true }),
  scaffold({ id: "visual-sign", title: "Visual Signature", description: "Sign using drawn, typed, or image signatures", category: "security" }),
  scaffold({ id: "shared-signing", title: "Shared Signing", description: "Request and track signatures from other people", category: "security" }),
  scaffold({ id: "change-permissions", title: "Change Permissions", description: "Control PDF printing, copying, and modification permissions", category: "security", upstreamEndpoint: "/security/add-password" }),
  scaffold({ id: "sanitize", title: "Sanitize PDF", description: "Remove JavaScript, links, metadata, fonts, and attachments", category: "security", upstreamEndpoint: "/security/sanitize-pdf" }),
  scaffold({ id: "redact", title: "Manual Redaction", description: "Permanently redact selected PDF content", category: "security", upstreamEndpoint: "/security/redact", stirlingEndpoints: ["/security/redact", "/security/redact-execute"] }),
  scaffold({ id: "auto-redact", title: "Automatic Redaction", description: "Find and redact matching text automatically", category: "security", upstreamEndpoint: "/security/auto-redact" }),
  scaffold({ id: "validate-signature", title: "Validate Signature", description: "Inspect and validate PDF digital signatures", category: "security", upstreamEndpoint: "/security/validate-signature", outputType: "json" }),
  scaffold({ id: "remove-certificate", title: "Remove Certificate Signature", description: "Remove digital certificate signatures", category: "security", upstreamEndpoint: "/security/remove-cert-sign" }),
  scaffold({ id: "verify-pdf", title: "Verify PDF", description: "Verify PDF structure and integrity", category: "security", upstreamEndpoint: "/security/verify-pdf", outputType: "json" }),

  scaffold({ id: "ocr", title: "OCR PDF", description: "Make scanned documents searchable", category: "advanced", upstreamEndpoint: "/misc/ocr-pdf" }),
  scaffold({ id: "extract-images", title: "Extract Images", description: "Export images embedded in a PDF", category: "advanced", upstreamEndpoint: "/misc/extract-images", outputType: "zip" }),
  scaffold({ id: "extract-image-scans", title: "Extract Scanned Pages", description: "Extract scanned page images from a PDF", category: "advanced", upstreamEndpoint: "/misc/extract-image-scans", outputType: "zip" }),
  scaffold({ id: "remove-blank-pages", title: "Remove Blank Pages", description: "Detect and remove blank pages", category: "advanced", upstreamEndpoint: "/misc/remove-blanks" }),
  scaffold({ id: "repair", title: "Repair PDF", description: "Attempt to repair a damaged PDF", category: "advanced", upstreamEndpoint: "/misc/repair" }),
  scaffold({ id: "decompress", title: "Decompress PDF", description: "Expand PDF streams for inspection and editing", category: "advanced", upstreamEndpoint: "/misc/decompress-pdf" }),
  scaffold({ id: "auto-rename", title: "Auto Rename", description: "Rename a PDF from detected document content", category: "advanced", upstreamEndpoint: "/misc/auto-rename" }),
  scaffold({ id: "auto-rotate", title: "Auto Rotate", description: "Automatically correct page orientation", category: "advanced", upstreamEndpoint: "/misc/auto-rotate-pdf" }),
  scaffold({ id: "auto-split", title: "Auto Split", description: "Split scanned batches using divider pages", category: "advanced", upstreamEndpoint: "/misc/auto-split-pdf", outputType: "zip" }),
  scaffold({ id: "change-metadata", title: "Change Metadata", description: "Edit title, author, subject, and keywords", category: "advanced", upstreamEndpoint: "/misc/update-metadata" }),
  scaffold({ id: "pdf-info", title: "PDF Information", description: "Inspect document metadata, pages, and security", category: "advanced", upstreamEndpoint: "/security/get-info-on-pdf", outputType: "json" }),
  scaffold({ id: "show-javascript", title: "Show JavaScript", description: "Inspect JavaScript embedded in a PDF", category: "advanced", upstreamEndpoint: "/misc/show-javascript", outputType: "json" }),
  scaffold({ id: "compare-pdfs", title: "Compare PDFs", description: "Visually compare two PDF documents", category: "advanced", multiple: true }),

  scaffold({ id: "pdf-to-pdfa", title: "PDF to PDF/A", description: "Convert PDFs to archival PDF/A format", category: "convert", upstreamEndpoint: "/convert/pdf/pdfa" }),
  scaffold({ id: "pdf-to-csv", title: "PDF to CSV", description: "Extract PDF tables into CSV files", category: "convert", upstreamEndpoint: "/convert/pdf/csv", outputType: "zip" }),
  scaffold({ id: "pdf-to-html", title: "PDF to HTML", description: "Convert a PDF into HTML", category: "convert", upstreamEndpoint: "/convert/pdf/html", outputType: "zip" }),
  scaffold({ id: "pdf-to-markdown", title: "PDF to Markdown", description: "Convert PDF content into Markdown", category: "convert", upstreamEndpoint: "/convert/pdf/markdown", outputType: "zip" }),
  scaffold({ id: "pdf-to-presentation", title: "PDF to Presentation", description: "Convert PDF pages into a presentation", category: "convert", upstreamEndpoint: "/convert/pdf/presentation" }),
  scaffold({ id: "pdf-to-text", title: "PDF to Text / RTF", description: "Export PDF text as TXT or RTF", category: "convert", upstreamEndpoint: "/convert/pdf/text", outputType: "zip" }),
  scaffold({ id: "pdf-to-xml", title: "PDF to XML", description: "Export PDF structure and text as XML", category: "convert", upstreamEndpoint: "/convert/pdf/xml", outputType: "zip" }),
  scaffold({ id: "pdf-to-xlsx", title: "PDF to Excel", description: "Convert PDF tables into an Excel workbook", category: "convert", upstreamEndpoint: "/convert/pdf/xlsx" }),
  scaffold({ id: "pdf-to-vector", title: "PDF to Vector", description: "Export PDF pages as SVG or another vector format", category: "convert", upstreamEndpoint: "/convert/pdf/vector", outputType: "zip" }),
  scaffold({ id: "pdf-to-epub", title: "PDF to EPUB", description: "Convert a PDF into an EPUB ebook", category: "convert", upstreamEndpoint: "/convert/pdf/epub" }),
  scaffold({ id: "pdf-to-cbr", title: "PDF to CBR", description: "Convert a PDF into a CBR comic archive", category: "convert", upstreamEndpoint: "/convert/pdf/cbr" }),
  scaffold({ id: "pdf-to-cbz", title: "PDF to CBZ", description: "Convert a PDF into a CBZ comic archive", category: "convert", upstreamEndpoint: "/convert/pdf/cbz" }),
  scaffold({ id: "file-to-pdf", title: "File to PDF", description: "Convert supported office and document files to PDF", category: "convert", upstreamEndpoint: "/convert/file/pdf", acceptedFiles: { "application/*": [] } }),
  scaffold({ id: "html-to-pdf", title: "HTML to PDF", description: "Convert HTML files into PDF", category: "convert", upstreamEndpoint: "/convert/html/pdf", acceptedFiles: { "text/html": [".html", ".htm"], "application/zip": [".zip"] } }),
  scaffold({ id: "markdown-to-pdf", title: "Markdown to PDF", description: "Convert Markdown files into PDF", category: "convert", upstreamEndpoint: "/convert/markdown/pdf", acceptedFiles: { "text/markdown": [".md", ".markdown"] } }),
  scaffold({ id: "ebook-to-pdf", title: "eBook to PDF", description: "Convert EPUB, MOBI, and other ebooks to PDF", category: "convert", upstreamEndpoint: "/convert/ebook/pdf", acceptedFiles: { "application/epub+zip": [".epub"], "application/octet-stream": [".mobi", ".azw3", ".fb2"] } }),
  scaffold({ id: "email-to-pdf", title: "Email to PDF", description: "Convert EML email messages into PDF", category: "convert", upstreamEndpoint: "/convert/eml/pdf", acceptedFiles: { "message/rfc822": [".eml"] } }),
  scaffold({ id: "svg-to-pdf", title: "SVG to PDF", description: "Convert SVG vector images into PDF", category: "convert", upstreamEndpoint: "/convert/svg/pdf", acceptedFiles: { "image/svg+xml": [".svg"] }, multiple: true }),
  scaffold({ id: "vector-to-pdf", title: "Vector to PDF", description: "Convert supported vector formats into PDF", category: "convert", upstreamEndpoint: "/convert/vector/pdf", acceptedFiles: { "image/svg+xml": [".svg"] } }),
  scaffold({ id: "url-to-pdf", title: "URL to PDF", description: "Capture a web page as PDF", category: "convert", upstreamEndpoint: "/convert/url/pdf", acceptedFiles: {} }),
  scaffold({ id: "cbr-to-pdf", title: "CBR to PDF", description: "Convert a CBR comic archive into PDF", category: "convert", upstreamEndpoint: "/convert/cbr/pdf", acceptedFiles: { "application/vnd.comicbook-rar": [".cbr"] } }),
  scaffold({ id: "cbz-to-pdf", title: "CBZ to PDF", description: "Convert a CBZ comic archive into PDF", category: "convert", upstreamEndpoint: "/convert/cbz/pdf", acceptedFiles: { "application/vnd.comicbook+zip": [".cbz"] } })
]
