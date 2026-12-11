# WispNote MCP server

Lets Claude and ChatGPT read a member's notes through the backend `/v1` API. It is its own OAuth
server and keeps each member's backend tokens encrypted in its own database, `wispnote_mcp`.

## Layout

| Folder                                          | What goes there                                                                                           | May import                                   |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `routes/`                                       | Wiring only: path, middlewares, handler                                                                   | controllers, middlewares                     |
| `controllers/<domain>/<verb>-<name>-handler.ts` | Parse the request, call one service or client, send the response. The only layer that touches `res`       | services, clients, tools, utils, models      |
| `tools/<name>-tool.ts`                          | One MCP tool per file, registered in `tools/index.ts`. Same role as a controller                          | services, clients, formatters, utils, models |
| `middlewares/`                                  | Express middlewares: auth, member session, errors, request log, rate limits                               | services, clients, pages, utils, models      |
| `services/`                                     | Flows that use more than one client, and transactions                                                     | services, clients, pages, utils, models      |
| `clients/`                                      | Everything external: database queries, migrations, backend calls, Google. No SQL or `fetch` anywhere else | utils, models                                |
| `pages/`                                        | HTML of the sign-in pages, returned as strings                                                            | models                                       |
| `formatters/`                                   | Text that tools return to the model                                                                       | utils, models                                |
| `models/`                                       | `T`-prefixed types, enums, and every error class in `error-model.ts`                                      | nothing                                      |
| `utils/`                                        | `config`, `logging` and helpers that call no client                                                       | models                                       |

## Conventions

- Clients, services, helpers, middlewares, pages and formatters are classes with static methods.
  A method passed as a callback declares `this: void`.
- Handlers, routers and tools are default exports. Everything else is a named export.
- Validation: `ValidationHelper.parseOauth` for JSON endpoints, `ValidationHelper.parsePage` for
  pages. A handler uses `safeParse` itself only to show the form again with a message.
- Errors are thrown, not sent. `ErrorMiddleware` turns `OauthError` into OAuth JSON, `PageError`
  into the error page and `AppRedirectError` into a redirect back to the app. Tool errors are
  described in `McpService`.
- Database: clients call `DatabaseClient.query`, which returns rows with `null` columns left out,
  so model fields are `x?: T`. A write that spans tables runs in
  `DatabaseClient.withTransaction`, and the client methods in it take the transaction as their
  last argument.
- Member tokens are encrypted and decrypted inside `OauthGrantClient` and `OauthRequestClient`.
  The rest of the code only sees `TMemberTokens`.
- Never hold a database connection or transaction across a backend call.
- Numbers that tune behaviour (timeouts, limits, token lifetimes) live in `utils/config.ts`.
- Function parameters: more than two values of the same kind go in one object with a type in
  `models/`.
- No tests and no comments.

## Checks

`npm run typecheck`, `npm run lint` (type-checked rules) and `npm run format:check`. `make test`
runs the first two.
