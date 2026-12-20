import { respond, type EngineState, type StepResult } from "./assistant";

/**
 * The only place the UI asks the assistant for a reply.
 * Replace the body with a call to your backend, which holds the Gemini key:
 *
 *   const res = await fetch("/api/chat", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ state, message: text }),
 *   });
 *   return (await res.json()) as StepResult;
 *
 * Never send the patient's precise location to the AI. Use it only on /doctors.
 */
export async function getAssistantReply(state: EngineState, text: string): Promise<StepResult> {
  await new Promise((r) => setTimeout(r, 750));
  return respond(state, text);
}
