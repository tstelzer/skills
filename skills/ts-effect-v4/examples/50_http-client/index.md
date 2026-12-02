## Effect HttpClient

Build http clients with the `HttpClient` module.

Define boundary outcomes before implementation. Keep transport failure,
missing data, empty data, malformed data, and partial results distinct when
callers respond differently. Decode untrusted response bodies with `Schema` at
the response boundary.

Use `HttpClient.retryTransient` for requests that are safe to send again. A
`Retry-After` header sets the minimum retry delay. Add `Schedule.while(HttpClient.retryAfterAtMost("30 seconds"))`
to the retry schedule to stop before a longer server-requested wait. Reuse `isTransientError`
and `isTransientResponse` when a custom policy needs the same classification.

Use `HttpClient.timeout` to limit how long the client waits for a response. A plain client returns once headers
arrive. To limit the full call, put `Effect.timeout` around the effect that also reads the body. Apply
`HttpClient.timeout` before `HttpClient.retryTransient` to retry each timed-out attempt.

Apply `HttpClient.withCircuitBreaker` after retry and rate-limit middleware
to record the final outcome of each call. An open circuit then skips retries.
Build the breaker with `effect/persistence/CircuitBreaker`; this API is experimental.
With `HttpClient.withRateLimiter`, use `failsWith: "RateLimiterError"` to keep limiter failures or
`failsWith: "HttpClientError"` to wrap them as HTTP transport errors. Omitting it keeps raw failures at runtime
but adds both error types to the inferred client.

Pass `Ref<ReadonlyArray<Cookies.Cookie>>` to `HttpClient.withCookiesRef`.
Seed it with `Cookies.mergeIntoArray` or cookies with explicit domains.
Stored cookies obey host, path, scheme, and expiry rules.
`cookies.cookies` and the isomorphic encoding of `Schema.Cookies` are ordered arrays of cookies.
The JSON codec uses `Set-Cookie` strings. Cookies with the same name can coexist at different domains or paths.
Replace `cookies.cookies[name]` with `Cookies.get(cookies, name)` or `Cookies.getValue(cookies, name)`.
Iterate the array to keep every variant; `Cookies.toRecord` keeps only the last value per name.
To replace or expire one cookie, pass its original domain and path.

On runtimes without streaming request support, `FetchHttpClient` fails with
`EncodeError`. Set `FetchHttpClient.StreamBodyFallback` to `"buffer"` only when
holding the whole request body in memory fits the operation.
