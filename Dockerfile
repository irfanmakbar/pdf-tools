FROM node:20-slim AS frontend-build

WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
ARG PDF_TOOLS_MAX_UPLOAD_MB=50
ENV PDF_TOOLS_MAX_UPLOAD_MB=${PDF_TOOLS_MAX_UPLOAD_MB}
ENV NEXT_PUBLIC_API_URL=""
ENV STIRLING_PDF_URL="http://stirling-pdf:8080"
RUN npm run build

# ---

FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    supervisor \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    libreoffice-common \
    fonts-liberation \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./

WORKDIR /app/frontend
COPY --from=frontend-build /build/.next/standalone ./
COPY --from=frontend-build /build/.next/static ./.next/static
COPY --from=frontend-build /build/public ./public

COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl --fail --silent http://127.0.0.1:3000/healthz || exit 1

CMD ["supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
