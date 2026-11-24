## Working with Schedules

Schedules define recurring patterns for retries, repeats and polling.

Use `Effect.yieldNow` to let another fiber run. Use `Effect.timeoutOrElse`
for a timeout with a fallback and `Effect.timeoutOption` when timing out should
return `Option.none`.

Set `onDstOverlap` on `Cron` or `Schedule.cron` when repeated local times matter:
`"earlier"` uses the first occurrence, `"later"` the second, and `"both"` runs
both. The default is `"earlier"`.
