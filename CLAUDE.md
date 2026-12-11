# WispNote monorepo

macOS app that saves a highlight together with where it came from. Four apps, one compose file.

| Path | What | Stack |
| --- | --- | --- |
| `apps/desktop` | Capture UI and sync client | Electron, React, styled-components, antd, TanStack Query, TanStack Router |
| `apps/backend` | REST API, source of truth, issues member and service tokens | Spring Boot 4, Java 21, Postgres 17, Flyway, Google Cloud Pub/Sub |
| `apps/analyzer` | Consumes note and automation events, interprets automations with an LLM, acts through the backend internal API | Spring Boot 4, Java 21, Pub/Sub push |
| `apps/mcp` | MCP server: lets Claude and ChatGPT read a member's notes through the backend `/v1` API | TypeScript, Express 5, MCP SDK v2, zod, vitest |

Each app has its own `CLAUDE.md` or README with conventions. Read the app's file before editing it.

## Running

`make up` starts Postgres, the Pub/Sub emulator, backend, analyzer and the MCP server in Docker. Backend and analyzer run from
the bind-mounted source with Maven, so after a Java change run `make restart` (or
`docker compose restart backend|analyzer`), not a rebuild. `make dev` also starts the desktop app.
`make test` runs Maven verify for both Java apps, including ArchUnit rules.

| Service | URL |
| --- | --- |
| Backend | http://localhost:8090 |
| Analyzer | http://localhost:8096 |
| MCP | http://localhost:8097/mcp |
| Pub/Sub emulator | http://localhost:8085, project `wispnote-local` |
| Postgres | localhost:5432, db / user / password `wispnote`. The analyzer uses the database `wispnote_analyzer`, the MCP server `wispnote_mcp` |

`apps/mcp` is its own OAuth server: Claude or ChatGPT registers at `/oauth/register`, the member
signs in on its login page (through the backend's `/v1/login` or Google) and approves on its
consent page, and the server keeps the member's backend tokens encrypted in its own database.
Its code is laid out as `routes/` (wiring only), `controllers/<domain>/<verb>-<name>-handler.ts`,
`clients/` (backend and database calls), `models/`, `utils/` and `tools/`, one file per MCP tool. It has no tests on purpose. The Postgres init
scripts only run on a fresh volume, so on an existing one create the database once:
`docker compose exec postgres psql -U wispnote -c "CREATE DATABASE wispnote_mcp OWNER wispnote"`.

## Docs and working notes

Design docs, curl references and other notes live in `apps/<app>/.ai/docs/`. That folder is
gitignored on purpose; `.ai/` itself and the `CLAUDE.md` files are tracked. Never create a
markdown file anywhere else unless asked, and never create one at all unless asked.

- `apps/analyzer/.ai/docs/structure.md` – analyzer design: responsibilities, matching pipeline, internal API, auth
- `apps/analyzer/.ai/docs/automation-validation.md` – async automation validation design
- `apps/analyzer/.ai/docs/wamo-llm-integration.md` – the LLM port/adapter pattern to follow
- `apps/backend/.ai/docs/pubsub-migration.md` – RabbitMQ to Pub/Sub: design, steps, what was verified, open Google Cloud step
- `apps/backend/.ai/docs/curl.md` – ready-to-paste curls for tokens and internal endpoints
- `apps/backend/.ai/docs/email-verification.md` – email verification design, done
- `apps/backend/.ai/docs/google-login.md` – Continue with Google design and task status
- `apps/backend/.ai/docs/member-name.md` – backlog: store a display name, fill it from Google

## Architecture rules that bite

- Java apps are hexagonal: `application` (ports, facades, models) never depends on `adapter` or
  `infrastructure`. ArchUnit enforces it, plus: no class named `*Service*` may depend on a
  `*Facade*`, so do not name controllers or helpers with "Service".
- Backend auth: member tokens come from the backend's own `/v1/login` and `/v1/refresh`
  controllers; service tokens come from Spring Authorization Server at `/oauth2/token`
  (client credentials, client `analyzer`, scope `SERVICE`). Both are signed with the access
  token key and validated by the same decoder. Authorization is by scope per filter chain:
  `/internal/**` requires `SCOPE_SERVICE`, everything else `SCOPE_USER`. The converter does
  not reject tokens; the chains do.
- The analyzer gets its token through Spring Security's OAuth2 client (properties only, no
  token code) and calls the backend through an `@HttpExchange` interface behind a port, with a
  mock adapter switched by `backend.provider=mock`.
- Events go over Pub/Sub. The backend publishes to the topics `wispnote-notes` and
  `wispnote-automations` behind `MessagePublisherPort` (`message-publisher.provider=pubsub|mock`).
  The analyzer has no Pub/Sub library: push subscriptions POST to `/pubsub/notes` and
  `/pubsub/automations`, a 2xx acknowledges, anything else is redelivered and dead-lettered
  after 10 attempts. Its `/pubsub/**` filter chain checks the Google-signed token, except
  locally (`pubsub.push.verification=none`) because the emulator sends none. Topics and
  subscriptions are created outside the apps; locally by `docker/pubsub/start.sh`.
- Successful backend responses are wrapped in `{ "result": … }` by a `ResponseBodyAdvice`;
  errors are not. The analyzer unwraps with `InternalResponse<T>`.
- Contracts between apps are plain records duplicated on each side, kept in sync by hand. There
  is no shared contracts module.
- Reference patterns come from the Wamo repos under `~/Documents/Wamo` (auth-api,
  pos-api, rivo-payment-worker). When in doubt, match them.

## Desktop conventions that were corrected in review

- Layout with core components (`Box`, `Text`, `Button`, `Card`), not new styled-components. A
  `*.styles.ts` file only for what no core component can express (pseudo-selectors, keyframes,
  element resets); extend `StyledBox` when you must, add missing props to `Box` otherwise.
  Reason: screen-local styled components fork the design system and must each be changed by
  hand when a component changes. Forms are a plain `<form>` around a `Box`.
- Optional JSX renders with `cond && (...)`, never a ternary ending in `: null`.
- No comments in `src/renderer/`.
