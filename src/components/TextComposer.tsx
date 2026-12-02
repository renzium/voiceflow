import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius } from "../theme";
import type { Phase } from "../types";

type Props = { phase: Phase; onSubmit: (text: string) => void };

/**
 * Typed fallback for builds without on-device speech recognition (e.g. Expo Go).
 * Replies are still spoken aloud, so the rest of the voice loop is unchanged.
 */
export default function TextComposer({ phase, onSubmit }: Props) {
  const [text, setText] = useState("");
  const thinking = phase.kind === "Thinking";
  const canSend = text.trim().length > 0 && !thinking;

  const send = () => {
    if (!canSend) return;
    onSubmit(text);
    setText("");
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder="Type a request, e.g. “add eggs and bread”"
          placeholderTextColor={colors.muted}
          returnKeyType="send"
          style={styles.input}
          accessibilityLabel="Message"
          maxLength={1000}
        />
        <Pressable
          onPress={send}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !canSend, busy: thinking }}
          style={({ pressed }) => [styles.send, !canSend && styles.sendDisabled, pressed && styles.pressed]}
        >
          {thinking ? <ActivityIndicator color="#fff" /> : <Ionicons name="arrow-up" size={20} color="#fff" />}
        </Pressable>
      </View>
      <Text style={styles.hint}>Voice input needs a development build. Replies are still spoken.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", paddingHorizontal: 16, gap: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    color: colors.text,
    fontSize: 15,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  sendDisabled: { opacity: 0.4 },
  pressed: { opacity: 0.8 },
  hint: { color: colors.muted, fontSize: 11, textAlign: "center" },
});
