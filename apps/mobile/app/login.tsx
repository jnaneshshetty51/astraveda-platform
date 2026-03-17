import { useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { api } from "../lib/api";
import { Link, useRouter } from "expo-router";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"send" | "verify">("send");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const identifier = email || phone;

  async function sendOtp() {
    setLoading(true);
    setMessage(null);
    try {
      await api("/api/auth/send-otp", { method: "POST", json: { email: email || undefined, phone: phone || undefined } });
      setStage("verify");
      setMessage("OTP sent. Check inbox/SMS.");
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    setLoading(true);
    setMessage(null);
    try {
      await api("/api/auth/verify-otp", { method: "POST", json: { email: email || undefined, phone: phone || undefined, code } });
      setMessage("Signed in");
      router.replace("/");
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 20, gap: 12 }}>
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.muted}>Passwordless OTP</Text>

      {message && <Text style={styles.info}>{message}</Text>}

      {stage === "send" ? (
        <>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#6b7280"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Text style={styles.muted}>(or)</Text>
          <TextInput
            style={styles.input}
            placeholder="Phone"
            placeholderTextColor="#6b7280"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <TouchableOpacity style={styles.cta} onPress={sendOtp} disabled={!identifier || loading}>
            <Text style={styles.ctaText}>{loading ? "Sending..." : "Send OTP"}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="6-digit code"
            placeholderTextColor="#6b7280"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
          />
          <TouchableOpacity style={styles.cta} onPress={verifyOtp} disabled={!code || loading}>
            <Text style={styles.ctaText}>{loading ? "Verifying..." : "Verify"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={() => setStage("send")}>
            <Text style={styles.secondaryText}>Use different email/phone</Text>
          </TouchableOpacity>
        </>
      )}

      <Link href="/" asChild>
        <TouchableOpacity style={styles.secondary}>
          <Text style={styles.secondaryText}>Back to dashboard</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#05060a" },
  title: { color: "#e8ecf2", fontSize: 24, fontWeight: "800" },
  muted: { color: "#9da8b7", fontSize: 13 },
  input: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    color: "#e8ecf2",
  },
  info: {
    color: "#7dd6c2",
  },
  cta: {
    backgroundColor: "#7dd6c2",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  ctaText: { color: "#041015", fontWeight: "700" },
  secondary: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1c222c",
    alignItems: "center",
  },
  secondaryText: { color: "#e8ecf2", fontWeight: "600" },
});

