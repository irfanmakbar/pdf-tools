import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Private PDF Tools"' }
  })
}

export function proxy(request: NextRequest) {
  const username = process.env.PDF_TOOLS_USERNAME
  const password = process.env.PDF_TOOLS_PASSWORD
  const allowInsecure = process.env.PDF_TOOLS_ALLOW_INSECURE === "true"

  if (!username || !password) {
    if (process.env.NODE_ENV !== "production" || allowInsecure) {
      return NextResponse.next()
    }
    return new NextResponse(
      "Set PDF_TOOLS_USERNAME and PDF_TOOLS_PASSWORD before starting the server.",
      { status: 503 }
    )
  }

  const authorization = request.headers.get("authorization")
  if (!authorization?.startsWith("Basic ")) {
    return unauthorized()
  }

  try {
    const credentials = atob(authorization.slice(6))
    if (credentials !== `${username}:${password}`) {
      return unauthorized()
    }
  } catch {
    return unauthorized()
  }

  const uploadLimitMb = Math.max(1, Number(process.env.PDF_TOOLS_MAX_UPLOAD_MB ?? "50"))
  const contentLength = Number(request.headers.get("content-length") ?? "0")
  if (request.method === "POST" && contentLength > (uploadLimitMb + 1) * 1024 * 1024) {
    return NextResponse.json(
      { detail: `Upload exceeds the ${uploadLimitMb} MB limit` },
      { status: 413 }
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico|healthz).*)"
}
