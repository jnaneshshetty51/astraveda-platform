import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { api } from "../lib/api";

type Payment = { id: string; clientId: string; amount: number; currency: string; method: string; collectedAt: string };
type Client = { id: string; name: string };

export default function PaymentsScreen() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<"all" | "7" | "30">("all");
  const [method, setMethod] = useState<"all" | Payment["method"]>("all");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [payRes, clientRes] = await Promise.all([
        api<{ payments: Payment[] }>("/api/payments"),
        api<{ clients: Client[] }>("/api/clients"),
      ]);
      setPayments(payRes.payments ?? []);
      setClients(clientRes.clients ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const now = Date.now();
    const withinRange = (p: Payment) => {
      if (range === "all") return true;
      const days = Number(range);
      const cutoff = now - days * 24 * 60 * 60 * 1000;
      return new Date(p.collectedAt).getTime() >= cutoff;
    };
    const methodMatch = (p: Payment) => method === "all" || p.method === method;
    return payments.filter((p) => withinRange(p) && methodMatch(p));
  }, [payments, range, method]);

  const total = useMemo(() => filtered.reduce((sum, p) => sum + p.amount, 0), [filtered]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Payments</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Filters</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill selected={range === "all"} label="All time" onPress={() => setRange("all")} />
          <Pill selected={range === "7"} label="Last 7d" onPress={() => setRange("7")} />
          <Pill selected={range === "30"} label="Last 30d" onPress={() => setRange("30")} />
        </View>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
          <Pill selected={method === "all"} label="All methods" onPress={() => setMethod("all")} />
          {["CASH", "CARD", "UPI", "BANK", "OTHER"].map((m) => (
            <Pill key={m} selected={method === m} label={m} onPress={() => setMethod(m as Payment["method"])} />
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Total (filtered)</Text>
        <Text style={styles.cardValue}>₹{total.toLocaleString()}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent</Text>
        {filtered.map((p) => {
          const client = clients.find((c) => c.id === p.clientId);
          return (
            <View key={p.id} style={styles.row}>
              <Text style={styles.name}>
                {p.currency} {p.amount.toLocaleString()}
              </Text>
              <Text style={styles.muted}>
                {client?.name ?? p.clientId} · {p.method}
              </Text>
              <Text style={styles.muted}>{new Date(p.collectedAt).toLocaleString()}</Text>
            </View>
          );
        })}
        {!filtered.length && !loading && <Text style={styles.muted}>No payments found.</Text>}
      </View>
    </ScrollView>
  );
}

function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.pill,
        selected && { borderColor: "#7dd6c2", backgroundColor: "rgba(125,214,194,0.1)", color: "#e8ecf2" },
      ]}
    >
      <Text style={{ color: selected ? "#e8ecf2" : "#9da8b7", fontWeight: "700" }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#05060a" },
  title: { color: "#e8ecf2", fontSize: 22, fontWeight: "800" },
  error: { color: "#f87171" },
  card: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  cardTitle: { color: "#e8ecf2", fontWeight: "700", fontSize: 16 },
  cardValue: { color: "#e8ecf2", fontWeight: "800", fontSize: 22 },
  row: {
    borderBottomColor: "#1c222c",
    borderBottomWidth: 1,
    paddingVertical: 8,
    gap: 2,
  },
  name: { color: "#e8ecf2", fontWeight: "700" },
  muted: { color: "#9da8b7", fontSize: 12 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1c222c",
  },
});

