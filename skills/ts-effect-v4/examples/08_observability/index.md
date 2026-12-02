## Observability

Use the OTLP exporters from `effect/observability` to send telemetry directly. Use
`@effect/opentelemetry` to integrate with an existing OpenTelemetry SDK setup.

Use `Effect.trackSuccesses`, `Effect.trackErrors`, or `Effect.trackDefects`
when the corresponding hook only updates a metric.

Use `OtlpProxy` to forward browser telemetry through the server while keeping
collector credentials there. Enable OTLP gzip with the `compression` option
or `OTEL_EXPORTER_OTLP_COMPRESSION` when the collector supports it.

### Sampling and SDK migration

For the built-in `OtlpTracer.layer`, `sampler: { ratio: 0.1 }` samples 10% of root traces;
children follow the parent's sampled flag by default. `OtlpTracer.layerFromConfig` reads
`OTEL_TRACES_SAMPLER` and `OTEL_TRACES_SAMPLER_ARG`. Use `maxQueueSize` to bound pending exports
and `onDrop` to count items that do not fit.

`@effect/opentelemetry` 4.2 needs `@opentelemetry/api` `>=1.10 <2` and 3.x of `resources`, `sdk-logs`,
`sdk-metrics`, and `sdk-trace` under `@opentelemetry`. Stay on the 4.1 line for SDK 2.x. When upgrading:

- Move SDK trace imports from `sdk-trace-base`, `sdk-trace-node`, and `sdk-trace-web` to `@opentelemetry/sdk-trace`.
  Import `SeverityNumber` from `@opentelemetry/api`; `@opentelemetry/api-logs` is no longer a peer.
- Pass `new BatchSpanProcessor({ exporter })`. Set batch options explicitly; `OTEL_BSP_*` no longer configures them.
- `NodeSdk` and `WebSdk` take `TracerProviderOptions` in `tracerConfig` and `LoggerProviderOptions` in
  `loggerProviderConfig`. `OtelLogger.layerLoggerProvider` takes `LoggerProviderOptions` too.
- Set `NodeSdk`'s `tracerConfig.sampler` and `tracerConfig.spanLimits` in code to replace `OTEL_TRACES_SAMPLER`,
  `OTEL_TRACES_SAMPLER_ARG`, and the `OTEL_SPAN_*` and `OTEL_ATTRIBUTE_*` span limits.
- Remove reads of `type` and `advice` from `OtelMetrics` metric descriptors.

### Diagnose a blocked fiber

Use the experimental `Effect.withSupervisor(main, supervisor)` to observe `main` and its forks. It starts `main`
in a child fiber and joins it. `Supervisor.layer(supervisor)` observes roots of a built `ManagedRuntime`;
under `Layer.launch` or `runMain` the root already exists, so the layer sees only new forks.

Implement `onStart`, `onBlock`, `onUnblock`, and `onEnd` as cheap synchronous observers. Do not throw or run Effects
in a hook. `onBlock` receives the object a fiber is waiting for, or `undefined` for waits such as external I/O.
Use `Effect.callback(register, { blockedOn: gate })` for a custom wait that only the program can complete.
To measure time queued for a permit, use `work.pipe(Semaphore.withPermitsTraced(limit, 1, "waitForPermit"))`.
The span ends when the wait ends and excludes the guarded work.
