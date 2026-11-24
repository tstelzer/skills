/**
 * @title Keeping history within a chat session
 */
import { OpenAiClient, OpenAiLanguageModel } from "@effect/ai-openai"
import { Config, DateTime, Effect, Layer, Schema } from "effect"
import { Chat, Tool, Toolkit } from "effect/ai"
import { FetchHttpClient } from "effect/http"

const model = OpenAiLanguageModel.layer({ model: "gpt-5.2" }).pipe(
  Layer.provide(OpenAiClient.layerConfig({
    apiKey: Config.Redacted("OPENAI_API_KEY")
  })),
  Layer.provide(FetchHttpClient.layer)
)

export const conversation = Effect.gen(function*() {
  const chat = yield* Chat.empty
  yield* chat.generateText({ prompt: "Suggest a title for a book about tides." })
  const revision = yield* chat.generateText({ prompt: "Shorten it to two words." })
  return revision.text
})

const clockTools = Toolkit.make(Tool.make("getCurrentTime", {
  description: "Get the current time in ISO format",
  parameters: Schema.Struct({}),
  success: Schema.String
}))

export const ClockToolsLayer = clockTools.toLayer({
  getCurrentTime: () => Effect.map(DateTime.now, DateTime.formatIso)
})

export class TurnLimitReached extends Schema.TaggedError<TurnLimitReached>()(
  "TurnLimitReached",
  { turns: Schema.Int }
) {}

export const askWithTools = Effect.fn("askWithTools")(function*(question: string) {
  const chat = yield* Chat.fromPrompt([{ role: "user", content: question }])
  const toolkit = yield* clockTools
  const maxTurns = 4

  for (let turn = 0; turn < maxTurns; turn++) {
    const response = yield* chat.generateText({ prompt: [], toolkit })
    if (response.toolCalls.length === 0) return response.text
  }
  return yield* new TurnLimitReached({ turns: maxTurns })
})

export const askTime = askWithTools("What time is it in UTC?").pipe(
  Effect.provide([model, ClockToolsLayer])
)
