import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { api } from "../lib/api";

type Schedule = {
  id: string;
  startTime: string;
  endTime: string;
  capacity?: number | null;
  classType: { name: string; defaultCapacity: number };
};

export default function Classes() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ schedules: Schedule[] }>("/api/schedules");
      setSchedules(res.schedules ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Today&apos;s classes</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {schedules.map((c) => (
        <View key={c.id} style={styles.card}>
          <Text style={styles.name}>{c.classType.name}</Text>
          <Text style={styles.muted}>
            {new Date(c.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
            {new Date(c.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          <Text style={styles.tag}>Cap: {c.capacity ?? c.classType.defaultCapacity}</Text>
        </View>
      ))}
      {!schedules.length && !loading && <Text style={styles.muted}>No schedules yet.</Text>}
    </ScrollView>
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
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  name: { color: "#e8ecf2", fontSize: 16, fontWeight: "700" },
  muted: { color: "#9da8b7", fontSize: 13 },
  tag: {
    alignSelf: "flex-start",
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(125,214,194,0.12)",
    color: "#7dd6c2",
    fontWeight: "700",
    overflow: "hidden",
  },
});

