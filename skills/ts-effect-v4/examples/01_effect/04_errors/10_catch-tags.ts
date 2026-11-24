/**
 * @title Reporting tagged failures at a CLI boundary
 *
 * Print the port selected by the first argument. A bad argument exits with 1.
 */
import { Console, Effect } from "effect"
import { loadPort } from "./01_error-handling.ts"

process.exitCode = await Effect.runPromise(loadPort(process.argv[2]).pipe(
  Effect.flatMap((port) => Console.log(port)),
  Effect.as(0),
  Effect.catchTags({
    SchemaError: () =>
      Console.error("Port must be an integer from 1 to 65535.").pipe(Effect.as(1)),
    ReservedPort: ({ port }) =>
      Console.error(`Port ${port} is reserved. Use 1024 or higher.`).pipe(Effect.as(1))
  })
))
