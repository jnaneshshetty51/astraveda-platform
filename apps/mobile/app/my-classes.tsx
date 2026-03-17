import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { api } from "../lib/api";

type Schedule = { id: string; startTime: string; endTime: string; classType: { name: string }; location?: string | null };
type Enrollment = { id: string; status: string; autoPresent: boolean; client: { id: string; name: string } };

export default function MyClasses() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [rosters, setRosters] = useState<Record<string, Enrollment[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [perStatus, setPerStatus] = useState<Record<string, Record<string, string>>>({});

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

  async function loadRoster(scheduleId: string) {
    try {
      const res = await api<{ enrollments: Enrollment[] }>(`/api/enrollments/roster?scheduleId=${scheduleId}`);
      setRosters((r) => ({ ...r, [scheduleId]: res.enrollments }));
      setPerStatus((p) => ({
        ...p,
        [scheduleId]: Object.fromEntries(res.enrollments.map((en) => [en.client.id, "PRESENT"])),
      }));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function mark(scheduleId: string) {
    const roster = rosters[scheduleId] ?? [];
    if (!roster.length) return;
    const per = perStatus[scheduleId] ?? {};
    const date = new Date().toISOString().slice(0, 10);
    try {
      await api("/api/attendance", {
        method: "POST",
        json: {
          scheduleId,
          date,
          entries: roster.map((r) => ({
            clientId: r.client.id,
            status: (per[r.client.id] as any) ?? "PRESENT",
          })),
        },
      });
    } catch (err) {
      setError((err as Error).message);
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
      <Text style={styles.title}>My classes</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {schedules.map((s) => (
        <View key={s.id} style={styles.card}>
          <Text style={styles.name}>{s.classType.name}</Text>
          <Text style={styles.muted}>
            {new Date(s.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} –{" "}
            {new Date(s.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          {s.location && <Text style={styles.muted}>{s.location}</Text>}
          <TouchableOpacity style={styles.secondary} onPress={() => loadRoster(s.id)}>
            <Text style={styles.secondaryText}>View roster</Text>
          </TouchableOpacity>
          {rosters[s.id] && (
            <View style={styles.roster}>
              <Text style={styles.muted}>Roster ({rosters[s.id].length})</Text>
              {rosters[s.id].map((en) => (
                <View key={en.id} style={styles.rosterRow}>
                  <Text style={styles.rosterName}>{en.client.name}</Text>
                  <View style={styles.chips}>
                    {["PRESENT", "ABSENT", "LATE"].map((st) => {
                      const selected = (perStatus[s.id]?.[en.client.id] ?? "PRESENT") === st;
                      return (
                        <TouchableOpacity
                          key={st}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() =>
                            setPerStatus((p) => ({
                              ...p,
                              [s.id]: { ...(p[s.id] ?? {}), [en.client.id]: st },
                            }))
                          }
                        >
                          <Text style={{ color: selected ? "#041015" : "#9da8b7", fontWeight: "700" }}>{st}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}
              <TouchableOpacity style={styles.cta} onPress={() => mark(s.id)}>
                <Text style={styles.ctaText}>Mark attendance</Text>
              </TouchableOpacity>
            </View>
          )}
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
  },
  secondaryText: { color: "#e8ecf2", fontWeight: "600" },
  roster: {
    backgroundColor: "#0f131a",
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: "#1c222c",
  },
  rosterRow: { gap: 6, paddingVertical: 4 },
  rosterName: { color: "#e8ecf2", fontWeight: "700" },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1c222c",
  },
  chipSelected: { backgroundColor: "#7dd6c2", borderColor: "#7dd6c2" },
  cta: {
    backgroundColor: "#7dd6c2",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  ctaText: { color: "#041015", fontWeight: "700" },
});

