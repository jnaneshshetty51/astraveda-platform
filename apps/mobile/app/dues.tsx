import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, TextInput } from "react-native";
import { api } from "../lib/api";
import { Link } from "expo-router";

type Client = { id: string; name: string; status: string };
type Plan = { id: string; clientId: string; amountDue: number; amountPaid: number };

export default function Dues() {
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [clientsRes, plansRes] = await Promise.all([
        api<{ clients: Client[] }>("/api/clients"),
        api<{ plans: Plan[] }>("/api/plans"),
      ]);
      setClients(clientsRes.clients ?? []);
      setPlans(plansRes.plans ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const dues = useMemo(() => {
    const byClient: Record<string, number> = {};
    for (const p of plans) {
      const due = (p.amountDue ?? 0) - (p.amountPaid ?? 0);
      byClient[p.clientId] = (byClient[p.clientId] ?? 0) + due;
    }
    return Object.entries(byClient)
      .map(([clientId, amount]) => ({
        clientId,
        amount,
        client: clients.find((c) => c.id === clientId),
      }))
      .filter((d) => d.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [plans, clients]);

  const filtered = dues.filter((d) => (d.client?.name ?? "").toLowerCase().includes(search.toLowerCase()));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Dues</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <TextInput
        style={styles.input}
        placeholder="Search client"
        placeholderTextColor="#6b7280"
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Outstanding (top)</Text>
        {filtered.map((d) => (
          <View key={d.clientId} style={styles.row}>
            <View>
              <Text style={styles.name}>{d.client?.name ?? d.clientId}</Text>
              <Text style={styles.muted}>{d.client?.status}</Text>
            </View>
            <Text style={styles.amount}>₹{d.amount.toLocaleString()}</Text>
            <Link href={`/pay?clientId=${d.clientId}`} asChild>
              <TouchableOpacity style={styles.payBtn}>
                <Text style={styles.payText}>Mark paid</Text>
              </TouchableOpacity>
            </Link>
          </View>
        ))}
        {!filtered.length && !loading && <Text style={styles.muted}>No dues.</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#05060a" },
  title: { color: "#e8ecf2", fontSize: 22, fontWeight: "800" },
  error: { color: "#f87171" },
  input: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    color: "#e8ecf2",
  },
  card: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  cardTitle: { color: "#e8ecf2", fontWeight: "700", fontSize: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#1c222c",
    paddingVertical: 8,
  },
  name: { color: "#e8ecf2", fontWeight: "700" },
  muted: { color: "#9da8b7", fontSize: 12 },
  amount: { color: "#7dd6c2", fontWeight: "800", fontSize: 16 },
  payBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1c222c",
    backgroundColor: "#0f131a",
  },
  payText: { color: "#e8ecf2", fontWeight: "700", fontSize: 12 },
});

