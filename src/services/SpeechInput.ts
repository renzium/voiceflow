import { requireOptionalNativeModule } from "expo";
import type {
  ExpoSpeechRecognitionErrorEvent,
  ExpoSpeechRecognitionModule as SpeechModule,
  ExpoSpeechRecognitionResultEvent,
} from "expo-speech-recognition";

/**
 * On-device speech recognition is a native module, so it is missing in Expo Go.
 * Load it optionally (importing `expo-speech-recognition` directly would throw)
 * and let the UI fall back to typed input when it isn't there.
 */
const native = requireOptionalNativeModule<typeof SpeechModule>("ExpoSpeechRecognition");

export const voiceInputAvailable = native != null;

type Handlers = {
  onResult: (event: ExpoSpeechRecognitionResultEvent) => void;
  onEnd: () => void;
  onError: (event: ExpoSpeechRecognitionErrorEvent) => void;
};

/** Thin wrapper over on-device speech recognition so the hook stays declarative. */
export const speechInput = {
  async ensurePermission(): Promise<boolean> {
    if (!native) return false;
    const result = await native.requestPermissionsAsync();
    return result.granted;
  },

  start() {
    native?.start({
      lang: "en-US",
      interimResults: true,
      continuous: false,
      addsPunctuation: true,
      // Short app-specific phrases improve recognition accuracy.
      contextualStrings: ["add", "remove", "clear my list", "what's on my list"],
    });
  },

  /** Stop listening and emit a final result. */
  stop() {
    native?.stop();
  },

  /** Stop listening and discard the result. */
  abort() {
    native?.abort();
  },

  /** Subscribe to recognizer events. Returns an unsubscribe function. */
  subscribe({ onResult, onEnd, onError }: Handlers): () => void {
    if (!native) return () => {};
    const subs = [
      native.addListener("result", onResult),
      native.addListener("end", onEnd),
      native.addListener("error", onError),
    ];
    return () => subs.forEach((s) => s.remove());
  },
};

/** Human-friendly messages for recognizer error codes. */
export function describeSpeechError(code: string): string | null {
  switch (code) {
    case "aborted":
      return null; // user cancelled
    case "no-speech":
    case "speech-timeout":
      return "I didn't catch that. Tap the mic and try again.";
    case "not-allowed":
      return "Microphone or speech permission is off. Enable it in Settings to talk to VoiceFlow.";
    case "service-not-allowed":
    case "language-not-supported":
      return "Speech recognition isn't available on this device.";
    case "network":
      return "Speech recognition needs a connection on this device. Check your network.";
    case "busy":
      return "The microphone is busy. Try again in a moment.";
    default:
      return "Something went wrong while listening. Please try again.";
  }
}
