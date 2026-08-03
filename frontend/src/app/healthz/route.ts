export async function GET() {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(3000)
    })

    if (!response.ok) {
      return Response.json({ status: "unhealthy" }, { status: 503 })
    }

    return Response.json({ status: "ok" })
  } catch {
    return Response.json({ status: "unhealthy" }, { status: 503 })
  }
}
