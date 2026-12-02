## Runtime type guards and filters

Use `Predicate.isRecord` and `Predicate.isString` for runtime checks. Compose predicates with
`Predicate.and`, `Predicate.or`, `Predicate.not`, or `Predicate.compose`.
Use `String.hasNonWhitespace` to check a nonblank string without changing it.

When matching also extracts a value, use `Match.whenFilter(filter, handle)`. The case runs the filter once.
On success, `handle` receives the extracted value. On failure, the next case sees the original input.
Use `Filter.map` to transform passing values while preserving failures.
