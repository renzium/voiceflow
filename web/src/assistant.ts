import { DemoAssistant, HttpAssistant, type Assistant } from "../../src/services/Assistant";

/**
 * Same assistants as the mobile app. VITE_API_URL:
 *   empty      -> offline demo mode
 *   "/"        -> same origin (the dev/preview server proxies /api to the local server)
 *   "https://" -> a deployed VoiceFlow server
 */
export function createAssistant(): Assistant {
  const url = import.meta.env.VITE_API_URL as string | undefined;
  if (!url) return new DemoAssistant();
  return new HttpAssistant(url === "/" ? window.location.origin : url);
}

export { AssistantError, DemoAssistant } from "../../src/services/Assistant";
