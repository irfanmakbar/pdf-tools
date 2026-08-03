# Private PDF Tools

A self-hosted PDF toolbox for families who do not want to upload personal documents to unknown online services.

The application has a Next.js frontend and a FastAPI processing service. Native operations run with PyMuPDF, pikepdf, Pillow, pdf2docx, and LibreOffice. There is no database, cloud storage integration, analytics SDK, or third-party document-processing API in the native runtime.

## Privacy model

- The browser uploads a document only to the server URL you opened.
- Native PDF operations keep files in memory.
- Office conversions use an isolated temporary directory that is deleted when processing finishes.
- Files are returned directly to the browser and are not intentionally retained.
- Production startup requires HTTP Basic credentials unless `PDF_TOOLS_ALLOW_INSECURE=true` is explicitly set.
- Uploads are limited to 50 MB per request by default. Set `PDF_TOOLS_MAX_UPLOAD_MB` and rebuild the frontend image to change the limit consistently across the proxy and backend.
- Batch operations accept at most 20 files by default. Set `PDF_TOOLS_MAX_UPLOAD_FILES` to change it.
- At most two processing jobs run concurrently by default. Set `PDF_TOOLS_PROCESSING_CONCURRENCY` to tune this for the host.

Self-hosted does not always mean on-device. When the app runs on a home server, documents travel from the browser to that server. Use localhost, a trusted LAN, or a private VPN such as Tailscale. Use HTTPS before sending credentials or documents across an untrusted network.

## Tool status

The homepage distinguishes between:

- **Available**: 15 tools implemented and tested by this project.
- **Scaffolded**: 76 user-facing tools derived from Stirling-PDF's current [public page inventory](https://github.com/Stirling-Tools/Stirling-PDF/blob/main/testing/webpage_urls_full.txt) and [generated API contract](https://github.com/Stirling-Tools/Stirling-PDF/blob/main/frontend/editor/src/core/types/toolApiTypes.ts). These have routes and self-hosted endpoint metadata but are deliberately disabled until their operation-specific forms and response handling are implemented and tested.

The catalogue accounts for all 88 processing endpoints in Stirling-PDF's generated API contract. Support endpoints used by a single workflow, such as attachment management and certificate signing, are grouped under that workflow instead of being shown as separate cards.

The project never silently falls back to a cloud processor.

## Docker quick start

1. Copy `.env.example` to `.env` and choose a strong password.
2. Start the native application:

   ```bash
   docker compose up --build pdf-tools
   ```

3. Open `http://127.0.0.1:3000`.

To also run a local Stirling-PDF reference instance with analytics disabled:

```bash
docker compose --profile full up --build
```

Stirling is exposed only on `127.0.0.1:8080` by default. Change the port binding only when you understand the network exposure and have configured authentication and transport security.

Both services require separate credentials. Do not reuse the PDF Tools password for the Stirling admin account.

## Local development

Backend:

```bash
cd backend
python3.11 -m venv venv
venv/bin/pip install -r requirements-dev.txt
venv/bin/uvicorn main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm ci
npm run dev
```

The local frontend uses `NEXT_PUBLIC_API_URL=http://localhost:8000`. Production uses the same-origin `/api` rewrite.

## Verification

```bash
cd backend && venv/bin/python -m unittest discover -s tests -v
cd frontend && npm run test:catalog
cd frontend && npm run lint
cd frontend && npm run build
```

The backend suite reopens generated documents and renders the compressed output so missing or corrupt page resources fail the test.
It exercises all 15 native API tools. Word, Excel, and PowerPoint conversion tests require a working `libreoffice` or `soffice` executable; the Docker image and CI install it. On macOS, install it with `brew install --cask libreoffice`.

The frontend catalogue test checks all 15 native registrations, all 76 scaffold routes, and the complete 88-endpoint Stirling snapshot for duplicates, missing mappings, or unknown mappings.

## Stirling-PDF relationship

Stirling-PDF is used as a feature and API reference. Its optional Docker service remains self-hosted and is configured with analytics and search-engine visibility disabled. This repository does not copy Stirling's proprietary directories. Review Stirling's open-core license boundaries before importing upstream code.

The optional reference container is pinned to Stirling-PDF 2.14.2 rather than a moving `latest` tag. Update the version deliberately after checking the upstream API and release notes.

## License

No project license has been selected yet. The previous UI claim that this project was open-source has been removed. Choose a license only after reviewing the AGPL/GPL obligations of PyMuPDF and pdf2docx.
