const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

export async function processFiles({
  endpoint,
  files,
  multiple,
  fields = {},
  onProgress
}: {
  endpoint: string
  files: File[]
  multiple: boolean
  fields?: Record<string, string>
  onProgress?: (progress: number) => void
}): Promise<Blob> {
  const formData = new FormData()

  if (multiple) {
    files.forEach(f => formData.append("files", f))
  } else {
    formData.append("file", files[0])
  }

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== "" && value !== undefined) {
      formData.append(key, value)
    }
  })

  const xhr = new XMLHttpRequest()

  return new Promise((resolve, reject) => {
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener("load", () => {
      const isJson = xhr.getResponseHeader("content-type")?.includes("application/json")
      if (xhr.status >= 200 && xhr.status < 300 && !isJson) {
        resolve(xhr.response as Blob)
      } else {
        try {
          const reader = new FileReader()
          reader.onload = () => {
            const text = reader.result as string
            try {
              const json = JSON.parse(text)
              const detail = Array.isArray(json.detail)
                ? json.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(", ")
                : json.detail
              reject(new Error(detail || json.error || "Processing failed"))
            } catch {
              reject(new Error(`Processing failed (${xhr.status})`))
            }
          }
          reader.readAsText(xhr.response as Blob)
        } catch {
          reject(new Error(`Processing failed (${xhr.status})`))
        }
      }
    })

    xhr.addEventListener("error", () => reject(new Error("Network error")))
    xhr.addEventListener("abort", () => reject(new Error("Upload cancelled")))

    xhr.open("POST", `${API_BASE}${endpoint}`)
    xhr.responseType = "blob"
    xhr.send(formData)
  })
}

export async function extractText({
  endpoint,
  file
}: {
  endpoint: string
  file: File
}): Promise<{ pages: { page: number; text: string }[] }> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    body: formData
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.detail || "Extraction failed")
  }

  return response.json()
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
