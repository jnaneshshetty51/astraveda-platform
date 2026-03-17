import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, TextInput } from "react-native";
import { api } from "../lib/api";

type Client = { id: string; name: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };
type Attendance = { id: string; scheduleId: string; clientId: string; date: string; status: string };

export default function AttendanceScreen() {
  const [clients, setClients] = useState<Client[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [recent, setRecent] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [scheduleId, setScheduleId] = useState("");
  const [clientId, setClientId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState("PRESENT");
  const [overrideReason, setOverrideReason] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [clientRes, schedRes, attRes] = await Promise.all([
        api<{ clients: Client[] }>("/api/clients"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
        api<{ attendance: Attendance[] }>("/api/attendance"),
      ]);
      setClients(clientRes.clients ?? []);
      setSchedules(schedRes.schedules ?? []);
      setRecent(attRes.attendance ?? []);
      if (!scheduleId && schedRes.schedules?.length) setScheduleId(schedRes.schedules[0].id);
      if (!clientId && clientRes.clients?.length) setClientId(clientRes.clients[0].id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function mark() {
    setError(null);
    try {
      await api("/api/attendance", {
        method: "POST",
        json: { scheduleId, clientId, date, status, overrideReason: overrideReason || undefined },
      });
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Attendance</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mark attendance</Text>
        <Text style={styles.label}>Schedule</Text>
        <Select
          value={scheduleId}
          onChange={setScheduleId}
          options={schedules.map((s) => ({
            value: s.id,
            label: `${new Date(s.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${s.classType.name}`,
          }))}
        />
        <Text style={styles.label}>Client</Text>
        <Select
          value={clientId}
          onChange={setClientId}
          options={clients.map((c) => ({ value: c.id, label: c.name }))}
        />
        <Text style={styles.label}>Date</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

        <Text style={styles.label}>Status</Text>
        <Select
          value={status}
          onChange={setStatus}
          options={[
            { value: "PRESENT", label: "Present" },
            { value: "ABSENT", label: "Absent" },
            { value: "LATE", label: "Late" },
            { value: "OVERRIDE", label: "Override" },
          ]}
        />
        <Text style={styles.label}>Override reason (optional)</Text>
        <TextInput
          style={styles.input}
          value={overrideReason}
          onChangeText={setOverrideReason}
          placeholder="Reason if override"
        />
        <TouchableOpacity style={styles.cta} onPress={mark} disabled={!scheduleId || !clientId || !date}>
          <Text style={styles.ctaText}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent</Text>
        {recent.map((a) => {
          const client = clients.find((c) => c.id === a.clientId);
          const schedule = schedules.find((s) => s.id === a.scheduleId);
          return (
            <View key={a.id} style={styles.row}>
              <Text style={styles.name}>{a.status}</Text>
              <Text style={styles.muted}>
                {client?.name ?? a.clientId} · {schedule?.classType.name ?? "Class"} ·{" "}
                {schedule ? new Date(schedule.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
              </Text>
              <Text style={styles.muted}>{new Date(a.date).toLocaleDateString()}</Text>
            </View>
          );
        })}
        {!recent.length && !loading && <Text style={styles.muted}>No records yet.</Text>}
      </View>
    </ScrollView>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <View style={styles.select}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[
            styles.selectOption,
            value === opt.value && { borderColor: "#7dd6c2", backgroundColor: "rgba(125,214,194,0.1)" },
          ]}
          onPress={() => onChange(opt.value)}
        >
          <Text style={{ color: "#e8ecf2" }}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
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
    gap: 8,
  },
  cardTitle: { color: "#e8ecf2", fontWeight: "700", fontSize: 16 },
  label: { color: "#9da8b7", fontSize: 12, marginTop: 6 },
  input: {
    backgroundColor: "#0f131a",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    color: "#e8ecf2",
  },
  select: { display: "flex", gap: 6 },
  selectOption: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1c222c",
  },
  row: {
    borderBottomColor: "#1c222c",
    borderBottomWidth: 1,
    paddingVertical: 8,
    gap: 2,
  },
  name: { color: "#e8ecf2", fontWeight: "700" },
  muted: { color: "#9da8b7", fontSize: 12 },
  cta: {
    backgroundColor: "#7dd6c2",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  ctaText: { color: "#041015", fontWeight: "700" },
});

