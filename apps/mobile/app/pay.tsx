import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TextInput, TouchableOpacity } from "react-native";
import { api } from "../lib/api";
import { useLocalSearchParams } from "expo-router";

type Client = { id: string; name: string };
type Plan = {
  id: string;
  clientId: string;
  planType: string;
  startDate?: string | null;
  endDate?: string | null;
  amountDue: number;
  amountPaid: number;
};

export default function Pay() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientId, setClientId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const params = useLocalSearchParams<{ clientId?: string }>();
  const [outstanding, setOutstanding] = useState<number | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [planId, setPlanId] = useState<string>("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ clients: Client[] }>("/api/clients");
      setClients(res.clients ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function prefillOutstanding(targetClientId: string) {
    try {
      const res = await api<{ plans: Plan[] }>(`/api/plans?clientId=${targetClientId}`);
      const fetched = res.plans ?? [];
      setPlans(fetched);
      const dues = fetched.map((p) => ({
        id: p.id,
        due: (p.amountDue ?? 0) - (p.amountPaid ?? 0),
      }));
      const totalDue = dues.reduce((sum, d) => sum + d.due, 0);
      setOutstanding(totalDue);
      const top = dues.sort((a, b) => b.due - a.due)[0];
      if (top && top.due > 0) {
        setPlanId(top.id);
        setAmount(String(top.due));
      }
    } catch {
      // ignore prefill errors
    }
  }

  useEffect(() => {
    void load().then(() => {
      if (params.clientId) {
        setClientId(params.clientId as string);
        const client = clients.find((c) => c.id === params.clientId);
        if (client) setSearch(client.name);
        void prefillOutstanding(params.clientId as string);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.clientId]);

  async function submit() {
    setError(null);
    try {
      await api("/api/payments", {
        method: "POST",
        json: {
          clientId,
          amount: Number(amount),
          currency: "INR",
          method,
          notes: note || undefined,
        },
      });
      setAmount("");
      setNote("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const filtered = useMemo(
    () => clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [clients, search]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Record payment</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <TextInput
        style={styles.input}
        placeholder="Search client"
        placeholderTextColor="#6b7280"
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.list}>
        {filtered.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[styles.clientRow, clientId === c.id && styles.clientSelected]}
            onPress={() => {
              setClientId(c.id);
              void prefillOutstanding(c.id);
            }}
          >
            <Text style={styles.name}>{c.name}</Text>
          </TouchableOpacity>
        ))}
        {!filtered.length && !loading && <Text style={styles.muted}>No clients.</Text>}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Amount"
        placeholderTextColor="#6b7280"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      {outstanding !== null && (
        <Text style={styles.muted}>Outstanding: ₹{outstanding.toLocaleString()}</Text>
      )}
      {!!plans.length && (
        <View style={styles.planList}>
          <Text style={styles.muted}>Apply to plan</Text>
          {plans.map((p) => {
            const due = (p.amountDue ?? 0) - (p.amountPaid ?? 0);
            const selected = planId === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.planRow, selected && styles.planSelected]}
                onPress={() => {
                  setPlanId(p.id);
                  if (due > 0) setAmount(String(due));
                }}
              >
                <View>
                  <Text style={styles.name}>{p.planType}</Text>
                  <Text style={styles.muted}>
                    {p.startDate ? new Date(p.startDate).toLocaleDateString() : ""}
                    {p.endDate ? ` – ${new Date(p.endDate).toLocaleDateString()}` : ""}
                  </Text>
                </View>
                <Text style={styles.amount}>₹{due.toLocaleString()}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {["CASH", "CARD", "UPI", "BANK", "OTHER"].map((m) => {
          const selected = method === m;
          return (
            <TouchableOpacity
              key={m}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => setMethod(m)}
            >
              <Text style={{ color: selected ? "#041015" : "#9da8b7", fontWeight: "700" }}>{m}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TextInput
        style={{ ...styles.input, minHeight: 80 }}
        placeholder="Note (optional)"
        placeholderTextColor="#6b7280"
        value={note}
        onChangeText={setNote}
        multiline
      />

      <TouchableOpacity style={styles.cta} onPress={submit} disabled={!clientId || !amount}>
        <Text style={styles.ctaText}>Save payment</Text>
      </TouchableOpacity>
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
  list: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
  },
  clientRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1c222c",
  },
  clientSelected: {
    backgroundColor: "rgba(125,214,194,0.08)",
    borderColor: "rgba(125,214,194,0.3)",
  },
  name: { color: "#e8ecf2", fontWeight: "700" },
  muted: { color: "#9da8b7", fontSize: 12, padding: 12 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1c222c",
  },
  chipSelected: { backgroundColor: "#7dd6c2", borderColor: "#7dd6c2" },
  cta: {
    backgroundColor: "#7dd6c2",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  ctaText: { color: "#041015", fontWeight: "700" },
  planList: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  planRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1c222c",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  planSelected: {
    backgroundColor: "rgba(125,214,194,0.08)",
    borderColor: "rgba(125,214,194,0.3)",
  },
  amount: { color: "#7dd6c2", fontWeight: "800" },
});

