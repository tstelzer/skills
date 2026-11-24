---
name: ts-rust
description: Rust handbook.
---

# Rust

Use skill: ts-principles for shared engineering rules.
Open the topic you need. Read its matching patterns and their limits.

| Topic | Look here for |
| --- | --- |
| [Ownership](./topics/ownership/index.md) | Returning borrows, moving out of fields, sharing values |
| [Types](./topics/types/index.md) | Newtypes, constructors, conversion traits |
| [Control flow](./topics/flow/index.md) | Fallible iterators, closure captures, callback bounds |
| [Errors](./topics/errors/index.md) | `Result`, error types, panics |
| [APIs](./topics/api/index.md) | Trait objects, visibility, crate compatibility |
| [Collections](./topics/collections/index.md) | Map entry APIs, hashing, capacity reuse |
| [Text and I/O](./topics/io/index.md) | UTF-8 slices, paths, partial reads and writes |
| [Numbers](./topics/numbers/index.md) | Overflow, numeric casts, float ordering |
| [Memory and resources](./topics/memory/index.md) | Allocations, memory layout, drop order |
| [Async](./topics/async/index.md) | Tokio tasks, cancellation, locking across `.await`, `Pin` |
| [Concurrency](./topics/concurrency/index.md) | Scoped threads, locks, atomic ordering |
| [Unsafe Rust](./topics/unsafe/index.md) | Safety contracts, memory initialization, foreign calls |
| [Serialization](./topics/serde/index.md) | Serde field rules and checked deserialization |
| [Macros and const](./topics/metaprogramming/index.md) | Exported macros, `const fn`, const generics |
| [Performance](./topics/performance/index.md) | Benchmarks, compiler settings, build times |
| [Testing](./topics/testing/index.md) | Cargo test layout, virtual time, Miri |
| [Docs and checks](./topics/documentation/index.md) | `rustdoc`, doctests, Clippy |
| [Diagnostics](./topics/diagnostics/index.md) | `tracing` events and spans |
