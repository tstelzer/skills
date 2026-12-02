## Building HttpApi servers

`HttpApi` gives you schema-first, type-safe HTTP APIs with runtime validation,
typed clients, and OpenAPI docs from one definition.

Keep absent, empty, malformed, partial, and complete request states distinct
when they produce different domain or protocol outcomes. Parse once at the
boundary and pass decoded domain values inward.

Declare failures the HTTP caller can handle in the endpoint's error schema.
Let unknown failures and failures with no application recovery become defects.
Do not use `Effect.die` or `Effect.orDie` to hide a failure the caller should handle.

Each `HttpRouter.serve`, `toWebHandler`, or `toHttpEffect` entrypoint owns a fresh
router and a forked layer memo map. Pass route and protocol layers into the
entrypoint. A nested `toHttpEffect` registers routes and middleware only on its own router.
`serve` uses its `routerConfig` even if an outer `HttpRouter.layer` was already built.
With `toWebHandler`, await `ready()` when startup must report layer-build errors before accepting requests.

Provide stateful services outside the entrypoint when they must be shared with
sibling layers. Layers first built inside an entrypoint are private to it.

Use `HttpApi` annotations to set parse options per slot: `ParamsParseOptions`,
`QueryParseOptions`, `HeadersParseOptions`, `PayloadParseOptions`,
`SuccessParseOptions`, and `ErrorParseOptions`. Each falls back to `ParseOptions`.
Set `HeadersParseOptions` to `{}` when strict body parsing must still accept
transport headers.
In an explicit, closed `params` schema, match the **encoded** keys to the route's `:param` placeholders,
including any added by `.prefix()`.

Use `HttpApi.RedactedNames` with `query` and `headers` to name fields to hide in client and server spans.
Use `params` to redact path values in client spans and errors, server spans, and `HttpMiddleware.logger`.
Schema-backed `Redacted` path, query, header, and bodyless payload fields are recognized without listing their names.
For a manual `HttpRouter` route, set `redactedParams` on the route. Generated client spans record `url.template`
and use names such as `GET /users/:id`. Provide `HttpClient.SpanNameGenerator` with `(request) => request.method`
if an existing dashboard requires method-only names.

Use `HttpMiddleware.rateLimit` for server quotas. It returns 429 when the quota is exceeded; limiter storage
failures stay in the error channel. Give each rule its own key prefix unless it should share a counter.

Declare streaming payloads and responses with `HttpApiSchema.StreamUint8Array`
or `StreamNdjson({ schema })`. Set `maxBytes` on request payloads; it has no
default and does not inherit `MaxBodySize`. NDJSON also has `maxElementBytes`
with a 1 MiB default. A response failure mid-stream aborts the connection;
use `StreamSse` when the response needs typed failures after streaming starts.

Use `HttpApiError.Problem<Self>()(tag, { type, status, title }, fields?)` for
typed RFC 9457 errors rendered as `application/problem+json`. Add
`HttpApiMiddleware.ProblemDetails` to the API and provide
`HttpApiMiddleware.layerProblemDetails()` to render schema failures as problems.
Set `includeDetails: true` only when the response should expose field errors.

Use `HttpApiClient.fromGroup` to build a client from a group alone. `HttpApiMiddleware.layerClientSecurity`
runs a credential effect per request and encodes the credential using the selected declared scheme.
Use `HttpApiClient.decodeResponse` to decode a raw response returned by
`responseMode: "response-only"`. For endpoints that can accept or decline an
HTTP upgrade, narrow the result with `HttpApiClient.isUpgraded`.
