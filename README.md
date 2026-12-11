# WispNote

WispNote is a macOS app that saves the text you highlight together with where it came from, on one shortcut, and files it by rules you write.

Download and details: https://wispnote.app

[![Watch the WispNote video](.github/welcome-poster.jpg)](https://wispnote.app)

Watch the one-minute video on [wispnote.app](https://wispnote.app).

## New: connect your notes to Claude

WispNote now has an MCP server, so Claude can read your notes and answer from them. Ask "what did I save about pricing?" and you get your own highlights back, each with the page or file it came from.

**Server URL:** `https://mcp.wispnote.app/mcp`

- **Claude (web and desktop):** Settings → Connectors → Add custom connector, then paste the URL.
- **Claude Code:** `claude mcp add --transport http wispnote https://mcp.wispnote.app/mcp`
- **Other MCP clients:** add the URL as a remote server. It uses Streamable HTTP and OAuth 2.1 with dynamic client registration.

You sign in with your WispNote account, by email and password or with Google, and approve the connection once. Signing in here never creates an account. Access is read-only: the assistant cannot add, change or delete anything.

| Tool | What it does |
| --- | --- |
| `search_notes` | Search your notes, by meaning when that is turned on for your account and by keywords otherwise. Can be narrowed to one source or one group |
| `get_note` | One note in full, with its source |
| `list_sources` | The pages, files and PDFs your notes came from |
| `list_note_groups` | Your note groups |
| `get_note_group` | One group and the notes in it, newest first |

## What WispNote does

- **Capture with one gesture.** Select text in any app, hold `⌃` and tap `⇧`. A small card opens to add a note of your own, and the highlight keeps its URL or file path, PDF page and chapter, and the paragraph around the selection.
- **Quick highlight.** Hold `⌃` and tap `⇧` twice to save the selection straight away. No window opens.
- **Quick paste.** The same gesture in a text field, with nothing selected, opens your notes to paste one in.
- **PDF sync.** Imports a PDF's own annotations as notes, with page and section.
- **Automations.** Write a rule in plain language and new notes are filed into groups by it.
- **Semantic search.** Find a note by what it means, even when you search with different words. Notes are embedded with OpenAI `text-embedding-3-small` and ranked by cosine distance in Postgres with [pgvector](https://github.com/pgvector/pgvector). Off by default, with keyword search as the fallback.

## The monorepo

| Path | What | Stack |
| --- | --- | --- |
| `apps/desktop` | Capture UI and sync client | Electron, React, Vite, Swift engine |
| `apps/backend` | REST API, source of truth for members, notes, sources, automations | Spring Boot 4, Java 21, PostgreSQL 17 with pgvector, Flyway, Google Cloud Pub/Sub |
| `apps/analyzer` | Event-driven pipelines that enrich notes after they are saved | Spring Boot 4, Java 21, Pub/Sub push |
| `apps/mcp` | MCP server and its own OAuth server; reads a member's notes through the backend API | TypeScript, Express 5, MCP SDK v2, PostgreSQL |

Each app keeps its own build and its own README or `CLAUDE.md`. This root holds what ties them together: one compose file, one Makefile.

## Run everything

```bash
make dev
```

Builds and starts Postgres, the Pub/Sub emulator, backend, analyzer and the MCP server in Docker, waits until they are healthy, then starts the desktop app on the host. Ctrl+C stops the desktop; `make down` stops the containers.

| Command | What |
| --- | --- |
| `make up` | Containers only, detached |
| `make logs` | Follow backend, analyzer and MCP logs |
| `make restart` | Restart backend, analyzer and MCP after a code change |
| `make test` | Maven verify for backend and analyzer, typecheck and lint for MCP |
| `make clean` | Stop containers and drop the Postgres and Maven volumes |

| Service | URL |
| --- | --- |
| Backend | http://localhost:8090 |
| Analyzer | http://localhost:8096 |
| MCP | http://localhost:8097/mcp |
| Pub/Sub emulator | http://localhost:8085, project `wispnote-local` |
| Postgres | localhost:5432, db / user / password `wispnote` |

Backend and analyzer run from source with Maven inside the container; `apps/<name>` is bind-mounted, so no image rebuild is needed after a code change, only `make restart`.

To try the MCP server locally, point a client at `http://localhost:8097/mcp`. Google sign-in on its login page needs `GOOGLE_WEB_CLIENT_ID` and `GOOGLE_WEB_CLIENT_SECRET` in `apps/mcp/.env`; see `apps/mcp/.env.example`.

## History

Imported from `wispnote-backend`, `wispnote-desktop` and `wispnote-analyzer` with paths rewritten, so `git log apps/backend` shows that repo's full history.
