import * as Speech from "expo-speech";
import { Platform } from "react-native";

export const AudioService = {
  play: async (text: string, onDone?: () => void) => {
    const isSpeaking = await Speech.isSpeakingAsync();
    if (isSpeaking) {
      await Speech.stop();
    }

    Speech.speak(text, {
      language: "es-ES",
      pitch: 1.0,
      rate: Platform.OS === "ios" ? 0.9 : 0.95,
      onDone,
      onStopped: onDone,
    });
  },

  pause: async () => {
    await Speech.pause();
  },

  resume: async () => {
    await Speech.resume();
  },

  stop: async () => {
    await Speech.stop();
  },

  isSpeaking: async () => {
    return await Speech.isSpeakingAsync();
  }
};
