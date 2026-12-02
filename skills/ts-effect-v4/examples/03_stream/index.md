## Working with Streams

Effect Streams represent effectful, pull-based sequences of values over time.
They let you model finite or infinite data sources.

Use `effect/encoding` modules for streaming formats:

- `Csv`: rows, header records, and schema-backed cells through `Schema.toCodecStringTree`.
- `JsonArray`: elements from a root JSON array or one selected by JSON Pointer.
- `Xml`: read events and selected elements. Set `namespaces: "strict"` on the decoder to check namespaces.
  Set `maxTokenSize`, `maxDepth`, and `maxElementSize` limits. Use `Xml.toEvents` to write an element with `Xml.encode`.
- `Tar` and `Zip`: archive entries and streamed bodies. When concatenating tar fragments, use
  `Tar.encode({ omitEndOfArchive: true })` for intermediate fragments and `Tar.encode()` for the last.

Keep archive bodies inside their stream and scope lifetimes. Inspect each
module's stability annotation before depending on its API.
