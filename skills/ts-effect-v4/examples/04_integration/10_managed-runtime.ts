/**
 * @title Using ManagedRuntime with Hono
 */
import { Context, Effect, Layer, ManagedRuntime } from "effect"
import { Hono } from "hono"

class Todos extends Context.Service<Todos, {
  readonly list: Effect.Effect<ReadonlyArray<{ id: number; title: string }>>
}>()("app/Todos") {
  static readonly layer = Layer.succeed(this, {
    list: Effect.succeed([{ id: 1, title: "Write docs" }])
  })
}

// The host's serve function resolves after the server stops serving requests.
export async function serveTodos(serve: (app: Hono) => Promise<void>) {
  const runtime = ManagedRuntime.make(Todos.layer)
  const app = new Hono()

  app.get("/todos", async (context) => {
    const todos = await runtime.runPromise(Todos.use((todos) => todos.list))
    return context.json(todos)
  })

  try {
    await serve(app)
  } finally {
    await runtime.dispose()
  }
}
