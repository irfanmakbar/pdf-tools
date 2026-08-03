import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const toolsSource = readFileSync(new URL("../src/lib/tools.ts", import.meta.url), "utf8")
const scaffoldsSource = readFileSync(
  new URL("../src/lib/stirling-tools.ts", import.meta.url),
  "utf8"
)

const nativeBlock = toolsSource
  .split("export const nativeTools: ToolDefinition[] = [")[1]
  .split("export const tools:")[0]
const nativeIds = [...nativeBlock.matchAll(/^    id: "([^"]+)"/gm)].map(match => match[1])
const scaffoldEntries = [...scaffoldsSource.matchAll(/scaffold\(\{ id: "([^"]+)"([^\n]*)/g)]
const scaffoldIds = scaffoldEntries.map(match => match[1])

const expectedEndpoints = [
  "/convert/cbr/pdf",
  "/convert/cbz/pdf",
  "/convert/ebook/pdf",
  "/convert/eml/pdf",
  "/convert/file/pdf",
  "/convert/html/pdf",
  "/convert/img/pdf",
  "/convert/markdown/pdf",
  "/convert/pdf/cbr",
  "/convert/pdf/cbz",
  "/convert/pdf/csv",
  "/convert/pdf/epub",
  "/convert/pdf/html",
  "/convert/pdf/img",
  "/convert/pdf/markdown",
  "/convert/pdf/pdfa",
  "/convert/pdf/presentation",
  "/convert/pdf/text",
  "/convert/pdf/text-editor",
  "/convert/pdf/text-editor/metadata",
  "/convert/pdf/vector",
  "/convert/pdf/word",
  "/convert/pdf/xlsx",
  "/convert/pdf/xml",
  "/convert/svg/pdf",
  "/convert/text-editor/pdf",
  "/convert/url/pdf",
  "/convert/vector/pdf",
  "/general/booklet-imposition",
  "/general/crop",
  "/general/edit-table-of-contents",
  "/general/edit-text",
  "/general/extract-bookmarks",
  "/general/merge-pdfs",
  "/general/multi-page-layout",
  "/general/overlay-pdfs",
  "/general/pdf-to-single-page",
  "/general/rearrange-pages",
  "/general/remove-image-pdf",
  "/general/remove-pages",
  "/general/rotate-pdf",
  "/general/scale-pages",
  "/general/split-by-size-or-count",
  "/general/split-for-poster-print",
  "/general/split-pages",
  "/general/split-pdf-by-chapters",
  "/general/split-pdf-by-sections",
  "/misc/add-attachments",
  "/misc/add-comments",
  "/misc/add-image",
  "/misc/add-page-numbers",
  "/misc/add-stamp",
  "/misc/auto-rename",
  "/misc/auto-rotate-pdf",
  "/misc/auto-split-pdf",
  "/misc/compress-pdf",
  "/misc/decompress-pdf",
  "/misc/delete-attachment",
  "/misc/extract-attachments",
  "/misc/extract-image-scans",
  "/misc/extract-images",
  "/misc/flatten",
  "/misc/list-attachments",
  "/misc/ocr-pdf",
  "/misc/remove-blanks",
  "/misc/rename-attachment",
  "/misc/repair",
  "/misc/replace-invert-pdf",
  "/misc/scanner-effect",
  "/misc/show-javascript",
  "/misc/unlock-pdf-forms",
  "/misc/update-metadata",
  "/security/add-password",
  "/security/add-watermark",
  "/security/auto-redact",
  "/security/cert-sign",
  "/security/cert-sign/hardware/pkcs11-certificates",
  "/security/cert-sign/sessions",
  "/security/cert-sign/validate-certificate",
  "/security/get-info-on-pdf",
  "/security/redact",
  "/security/redact-execute",
  "/security/remove-cert-sign",
  "/security/remove-password",
  "/security/sanitize-pdf",
  "/security/timestamp-pdf",
  "/security/validate-signature",
  "/security/verify-pdf"
]

test("catalog contains every native and scaffolded tool exactly once", () => {
  assert.equal(nativeIds.length, 15)
  assert.equal(scaffoldIds.length, 76)
  assert.equal(new Set(nativeIds).size, nativeIds.length)
  assert.equal(new Set(scaffoldIds).size, scaffoldIds.length)
  assert.deepEqual(nativeIds.filter(id => scaffoldIds.includes(id)), [])
})

test("scaffold helper creates routed, visibly disabled tools", () => {
  assert.match(scaffoldsSource, /href: `\/tools\/\$\{id\}`/)
  assert.match(scaffoldsSource, /status: "scaffolded"/)
  assert.match(scaffoldsSource, /endpoint: upstreamEndpoint \? `\/stirling-api\$\{upstreamEndpoint\}` : ""/)

  const endpointlessIds = scaffoldEntries
    .filter(match => !match[2].includes("upstreamEndpoint"))
    .map(match => match[1])
    .sort()

  assert.deepEqual(endpointlessIds, [
    "adjust-contrast",
    "compare-pdfs",
    "multi-tool",
    "pdf-viewer",
    "shared-signing",
    "visual-sign"
  ])
})

test("catalog accounts for the complete Stirling endpoint snapshot", () => {
  const represented = new Set(
    [...`${toolsSource}\n${scaffoldsSource}`.matchAll(/"(\/(?:convert|general|misc|security)\/[^"\]]+)"/g)]
      .map(match => match[1])
  )
  const expected = new Set(expectedEndpoints)

  assert.equal(expected.size, 88)
  assert.deepEqual([...expected].filter(endpoint => !represented.has(endpoint)), [])
  assert.deepEqual([...represented].filter(endpoint => !expected.has(endpoint)), [])
})
