## Defining schemas and domain models

Use `Schema` for untrusted boundaries and domain values that need a runtime
contract. Keep trusted internal-only shapes as plain TypeScript types when they
do not need decoding, encoding, validation, or generated tooling.

Decode unknown input once at the boundary. Pass the decoded value inward. Do
not replace a schema with predicates or manual parsing.

### Route by task

- `10_schema-basics.ts`: `Type`, `Encoded`, decoding, encoding, and typed
  boundary errors.
- `20_primitives-composition.ts`: primitives, literals, structs, tuples,
  arrays, records, key handling, and template literals.
- `25_deriving-schemas.ts`: deriving structs, tuples, and unions without
  copying definitions.
- `30_optional-defaults.ts`: missing keys, `undefined`, `null`, `Option`,
  decoding defaults, and constructor defaults.
- `40_unions-recursion.ts`: unions, tagged unions, matching, and recursive
  schemas.
- `50_validation-constructors.ts`: filters, refinements, brands, effectful
  validation, and constructors.
- `60_transformations-codecs.ts`: decoded versus encoded forms,
  transformations, composition, key remapping, and flipping.
- `65_context-middleware.ts`: separate decode and encode requirements,
  service-backed parsing, and deliberate fallbacks.
- `70_classes-errors.ts`: branded IDs, classes, tagged classes, native
  classes, and schema-backed errors.
- `80_serialization-sensitive.ts`: JSON, YAML, string trees, forms, URL parameters,
  binary encodings, XML, and redacted values.
- `90_tooling-errors.ts`: annotations, error formatting, JSON Schema,
  native arbitraries, equivalence, optics, and JSON Patch.

### Boundary rules

- Keep `Type` and `Encoded` distinct. `Type` is the decoded domain value;
  `Encoded` is the external representation.
- Use `decodeUnknown*` for unknown input. Use `decode*` when the input is assignable to `Encoded`.
- Use Effect-returning parsers inside Effect workflows. Reserve throwing sync
  parsers for boundaries where throwing is the intended contract.
- Use `Schema.fromJsonString(schema)` for JSON text and `Schema.toCodecJson(schema)` for
  JSON values. Use `Schema.Unknown` with `fromJsonString` when the shape is unknown.
- `Yaml.parse` from `effect/encoding` returns `Result<unknown, EncodingError>` instead of throwing on invalid YAML.
  Decode the success value with the boundary schema. Use `Yaml.parseAll` for multiple documents with separate anchors.
  Plain scalars and keys use YAML 1.2 core rules. Quote literal text such as `"true"` or `"01"`.
  Unsupported tags, directives other than `%YAML 1.2`, and ambiguous collections fail.
  `Yaml.stringify` and `Yaml.stringifyAll` write block-style YAML and also return `Result`.
- Use `Schema.Finite` or `Schema.FiniteFromString` for finite numbers. Use `Schema.Number`
  or `Schema.NumberFromString` when the contract accepts `NaN` or infinities.
- Reuse parser functions instead of rebuilding them for each request or item.
- A struct drops extra keys by default. Pass `onExcessProperty: "error"` to reject them. Use `Schema.StructWithRest`
  with a `Schema.Record` to keep extra fields that match the record.
- Use plain object literals for field maps. If `Schema.Struct(fields)` rejects an `interface`-typed map, use
  `Schema.Struct({ ...fields })` or define the map type with `type`.
- Preserve missing, empty, malformed, and partial states when callers respond
  differently. Do not hide those states behind defaults or fallbacks.
- Do not normalize opaque values without a contract. `Redacted` prevents
  disclosure; it does not authorize `trim()`, case folding, or other changes.
- A codec may require different services for decoding and encoding. Keep both
  requirements visible until the boundary provides them.
- Use `isBetweenLength` and `isBetweenSize` for bounded lengths and sizes.
  Use `isStartingWith`, `isEndingWith`, and `isIncluding` for string checks.
- Use `isMinCodePoints`, `isMaxCodePoints`, and `isBetweenCodePoints` when the contract counts Unicode code points.
  `isMinLength` and `isMaxLength` count UTF-16 code units for strings.
- Use `Schema.isAscii()` when the input contract permits only ASCII characters.
- Use `Schema.DurationFromIsoString` for ISO 8601 durations. It accepts fixed-length units, not months or years.
- Use `Schema.brand` for primitive IDs. Use `Schema.Opaque` to give a struct its own type without creating
  class instances. Reapply brands after a `SchemaRepresentation` round trip. `Schema.fromBrand` keeps the
  brand constructor's checks.
- Pass one concrete string key to `Schema.brand` and the constructor's sole brand key first to `Schema.fromBrand`.
  For enum keys, pass the member. Apply branding repeatedly to compose brands.
- Use `Schema.UndefinedOr` for record values that may be `undefined`. Do not use `optionalKey` or `optional` there.
- `Schema.toJsonSchemaDocument` describes the encoded side of `Schema.toCodecJson(schema)` using draft 2020-12.
  Decode that JSON with the derived codec. JSON Schema validation can be looser than Effect decoding.
  A custom filter's `toJsonSchema` callback returns `[fragment, true]` for a safe, looser approximation or
  `[{}, true]` for an omitted constraint. Approximate branches make `oneOf` export as `anyOf`.
- Use `Schema.toStandardJSONSchemaV1` when a consumer expects the Standard JSON Schema interface.
- Use `Schema.toCodecGoJson` for Go responses whose `null` arrays and records mean empty collections.
  It drops optional-key `null` values and preserves fields that already accept `null`.
  Keep `Schema.toCodecJson` when those states must remain distinct.

### Types and classes

- Derive types with `typeof MySchema.Type` and `typeof MySchema.Encoded`. Use the existing named
  type at call sites. Build a runtime union with `Schema.Union` and derive its type from the schema.
- Use `Schema.TaggedStruct` for structs with a literal `_tag` and `Schema.Literals` for a set of literal values.
- Pass the declared class as `Self`. Use a second type argument such as `{ readonly brand: unique symbol }`
  for Schema classes, errors, and opaque types. Use an explicit `{}` when structural typing is part of the contract.
- Use `MyClass.make(fields)` to construct a Schema class from trusted fields and a decoder for unknown input.
  Keep the generated constructor and put validation in the schema. Keep instance members on `Schema.Class`.
- Use `Schema.is(MySchema)` to check a decoded value against the schema. Let a tagged class or error use
  its tag as the identifier when both names match.

### Coverage boundary

This section covers the main public application-facing Schema API. It does not
catalog every built-in filter or string encoding because they follow the same
composition patterns shown here. It also omits Schema AST internals,
representation revivers, custom `declareConstructor` implementations, and
framework-specific form and Elysia integrations. Use those only when the task
requires that lower-level extension point or names that integration.
