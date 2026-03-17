import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TextInput, TouchableOpacity } from "react-native";
import { api } from "../lib/api";
import { Link } from "expo-router";

type Client = { id: string; name: string; email?: string; phone?: string; status: string };

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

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

  useEffect(() => {
    void load();
  }, []);

  const filtered = clients.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Clients</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <TextInput
        style={styles.input}
        placeholder="Search by name"
        placeholderTextColor="#6b7280"
        value={search}
        onChangeText={setSearch}
      />

      {filtered.map((c) => (
        <View key={c.id} style={styles.card}>
          <Text style={styles.name}>{c.name}</Text>
          <Text style={styles.muted}>{c.email ?? "—"} · {c.phone ?? "—"}</Text>
          <Text style={[styles.muted, { color: "#7dd6c2" }]}>{c.status}</Text>
          <Link href={`/clients/${c.id}`} asChild>
            <TouchableOpacity style={styles.secondary}>
              <Text style={styles.secondaryText}>View</Text>
            </TouchableOpacity>
          </Link>
        </View>
      ))}

      {!filtered.length && !loading && <Text style={styles.muted}>No clients found.</Text>}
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
    gap: 6,
  },
  name: { color: "#e8ecf2", fontWeight: "700", fontSize: 16 },
  muted: { color: "#9da8b7", fontSize: 12 },
  secondary: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1c222c",
    alignItems: "center",
    marginTop: 6,
  },
  secondaryText: { color: "#e8ecf2", fontWeight: "600" },
});

