## Working with AI modules

Effect's AI modules provide a provider-agnostic interface for language models.
You can generate text, decode structured objects with `Schema` and stream partial
responses.
Use `TranscriptionModel` from `effect/ai` for recorded or live speech. Hand-built `OpenAiClient` and
`OpenRouterClient` services must implement `createTranscription`.

Set `toModelOutput` in `Tool.make` options when a tool should send text, images,
or files to the model while keeping its typed result for application code.
For a per-call override, `yield* context.modelOutput(parts)` in the handler. The last call wins for the final
success; preliminary results, failures, and the typed and encoded results are unchanged. A hand-built
`Toolkit.HandlerContext` must supply `modelOutput` (use `() => Effect.void` when unused).

Use `DecisionModel.decide` for all-or-nothing decisions and `decideSettled`
when callers need valid answers alongside per-decision failures. Declare
images as `Decision.Image` input fields. Use `Decision.locate` for a bounding
box around a target in an image; the provider must support it.

Use the scoped, experimental `McpClient` for stdio or Streamable HTTP MCP
servers. `McpClient.toolkit` exposes discovered tools to a language model.
For `McpServer`, pass registration layers through the transport's
`registrations` option. Supply request services through middleware; capture
construction-time services with `Layer.unwrap`. Use `McpTest.makeClient` to
test registrations through the wire encoding in memory.

On MCP `2026-07-28`, declare `failure: McpSchema.InputRequired` and fail the handler with
`Effect.fail(new McpSchema.InputRequired({ inputRequests, requestState }))` to ask the client for input.
The constructor throws for invalid fields. Declare the class directly: `Schema.instanceOf(McpSchema.InputRequired)`
has no JSON codec. The client must advertise the requested capability and handle `InputRequiredError` in
`McpClientError.reason`. Retry with `inputResponses` and the unchanged `requestState`. Give the tool
`dependencies: [McpSchema.McpRequestContext]` so the handler can read both. Verify the returned state against the
call's arguments before acting on it. Older protocols reject this result.

MCP toolkit tools with a top-level string success schema return `content` without `structuredContent`.
On `2026-07-28`, omit `schema` from `McpClient.callTool` for these tools and check `isError` before reading `content`.
For server-generated tool errors, decode `_meta["website.effect/toolError"]` with `McpSchema.ToolErrorInfo`
to distinguish a declared failure from `invalidInput` or `internal`.
Set `onStdinEnd: "interrupt"` on `McpServer.layerStdio` when active tools should stop on EOF.
The default `"drain"` waits for their responses.

Anthropic's `messageBatchesResults` and `betaMessageBatchesResults` return JSON Lines bytes. For large batches,
use their `*Stream` variants. Split on lines before decoding each with `MessageBatchIndividualResponse`
or `BetaMessageBatchIndividualResponse` from the generated client module.

Handle `AiError.InvalidResponseError` as a non-retryable provider response
failure. Model-generated output validation can still be retried.
`NetworkError.cause` can hold the original, unredacted `HttpClientError`;
do not serialize that cause into user-facing output.
