import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { api } from "../lib/api";

type Notification = {
  id: string;
  type: string;
  channel: string;
  status: string;
  createdAt: string;
  targetClientId?: string | null;
  scheduleId?: string | null;
};
type Client = { id: string; name: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };

export default function NotificationsScreen() {
  const [items, setItems] = useState<Notification[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"all" | Notification["status"]>("all");
  const [type, setType] = useState<"all" | Notification["type"]>("all");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [notifRes, clientRes, scheduleRes] = await Promise.all([
        api<{ notifications: Notification[] }>("/api/notifications"),
        api<{ clients: Client[] }>("/api/clients"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
      ]);
      setItems(notifRes.notifications ?? []);
      setClients(clientRes.clients ?? []);
      setSchedules(scheduleRes.schedules ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(
    () =>
      items.filter(
        (n) => (status === "all" || n.status === status) && (type === "all" || n.type === type)
      ),
    [items, status, type]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Notifications</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Filters</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill selected={status === "all"} label="All status" onPress={() => setStatus("all")} />
          {["QUEUED", "SENT", "FAILED"].map((s) => (
            <Pill key={s} selected={status === s} label={s} onPress={() => setStatus(s as Notification["status"])} />
          ))}
        </View>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
          <Pill selected={type === "all"} label="All types" onPress={() => setType("all")} />
          {["PAYMENT_DUE", "CLASS_REMINDER", "ABSENCE_FOLLOWUP", "BROADCAST"].map((t) => (
            <Pill key={t} selected={type === t} label={t} onPress={() => setType(t as Notification["type"])} />
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent</Text>
        {filtered.map((n) => {
          const client = clients.find((c) => c.id === n.targetClientId);
          const schedule = schedules.find((s) => s.id === n.scheduleId);
          return (
            <View key={n.id} style={styles.row}>
              <Text style={styles.name}>
                {n.type} · {n.channel}
              </Text>
              {client && <Text style={styles.muted}>Client: {client.name}</Text>}
              {schedule && (
                <Text style={styles.muted}>
                  {schedule.classType.name} · {new Date(schedule.startTime).toLocaleString()}
                </Text>
              )}
              <Text style={styles.muted}>Status: {n.status}</Text>
              <Text style={styles.muted}>{new Date(n.createdAt).toLocaleString()}</Text>
            </View>
          );
        })}
        {!filtered.length && !loading && <Text style={styles.muted}>No notifications found.</Text>}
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

