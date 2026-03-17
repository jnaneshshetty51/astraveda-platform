import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import { api } from "../../lib/api";

type Client = { id: string; name: string; email?: string; phone?: string; status: string };
type Plan = { id: string; planType: string; startDate: string; endDate?: string | null; status: string; amountDue: number; amountPaid: number; sessionsTotal?: number | null; sessionsUsed: number; notes?: string | null };
type Enrollment = { id: string; status: string; autoPresent: boolean; schedule: { id: string; startTime: string; classType: { name: string } } };
type Payment = { id: string; amount: number; currency: string; method: string; collectedAt: string };
type Attendance = { id: string; status: string; date: string; scheduleId: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };

export default function ClientDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = id;
  const [client, setClient] = useState<Client | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [clientRes, planRes, enrollRes, schedRes, payRes, attRes] = await Promise.all([
        api<{ client: Client }>(`/api/clients/${clientId}`),
        api<{ plans: Plan[] }>(`/api/plans?clientId=${clientId}`),
        api<{ enrollments: Enrollment[] }>(`/api/enrollments?clientId=${clientId}`),
        api<{ schedules: Schedule[] }>("/api/schedules"),
        api<{ payments: Payment[] }>("/api/payments"),
        api<{ attendance: Attendance[] }>("/api/attendance"),
      ]);
      setClient(clientRes.client);
      setPlans(planRes.plans ?? []);
      setEnrollments(enrollRes.enrollments ?? []);
      setSchedules(schedRes.schedules ?? []);
      setPayments(payRes.payments?.filter((p) => p.clientId === clientId) ?? []);
      setAttendance(attRes.attendance?.filter((a) => a.clientId === clientId) ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (clientId) void load();
  }, [clientId]);

  const outstanding = useMemo(
    () => plans.reduce((sum, p) => sum + (p.amountDue - (p.amountPaid ?? 0)), 0),
    [plans]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 12 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Link href="/clients" style={{ color: "#9da8b7" }}>
        ← Back
      </Link>
      <Text style={styles.title}>{client?.name ?? "Client"}</Text>
      <Text style={styles.muted}>{client?.email ?? "—"} · {client?.phone ?? "—"}</Text>
      <Text style={[styles.muted, { color: "#7dd6c2" }]}>{client?.status}</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.section}>Plans (Outstanding ₹{outstanding.toLocaleString()})</Text>
        {plans.map((p) => (
          <View key={p.id} style={styles.subcard}>
            <Text style={styles.name}>{p.planType}</Text>
            <Text style={styles.muted}>
              {new Date(p.startDate).toLocaleDateString()} – {p.endDate ? new Date(p.endDate).toLocaleDateString() : "Open"}
            </Text>
            <Text style={styles.muted}>Status: {p.status}</Text>
            <Text style={styles.muted}>Amount: ₹{p.amountDue.toLocaleString()}</Text>
            {p.sessionsTotal ? (
              <Text style={styles.muted}>Sessions: {p.sessionsUsed}/{p.sessionsTotal}</Text>
            ) : null}
            {p.notes && <Text style={styles.muted}>{p.notes}</Text>}
          </View>
        ))}
        {!plans.length && <Text style={styles.muted}>No plans yet.</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Enrollments</Text>
        {enrollments.map((en) => (
          <View key={en.id} style={styles.subcard}>
            <Text style={styles.name}>{en.schedule.classType.name}</Text>
            <Text style={styles.muted}>{new Date(en.schedule.startTime).toLocaleString()}</Text>
            <Text style={styles.muted}>Status: {en.status} {en.autoPresent ? "· Auto" : ""}</Text>
          </View>
        ))}
        {!enrollments.length && <Text style={styles.muted}>No enrollments.</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Payments</Text>
        {payments.map((p) => (
          <View key={p.id} style={styles.subcard}>
            <Text style={styles.name}>
              {p.currency} {p.amount.toLocaleString()}
            </Text>
            <Text style={styles.muted}>{p.method}</Text>
            <Text style={styles.muted}>{new Date(p.collectedAt).toLocaleString()}</Text>
          </View>
        ))}
        {!payments.length && <Text style={styles.muted}>No payments.</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Attendance</Text>
        {attendance.map((a) => {
          const schedule = schedules.find((s) => s.id === a.scheduleId);
          return (
            <View key={a.id} style={styles.subcard}>
              <Text style={styles.name}>{a.status}</Text>
              <Text style={styles.muted}>
                {schedule?.classType.name ?? "Class"} · {schedule ? new Date(schedule.startTime).toLocaleString() : ""}
              </Text>
              <Text style={styles.muted}>{new Date(a.date).toLocaleDateString()}</Text>
            </View>
          );
        })}
        {!attendance.length && <Text style={styles.muted}>No attendance.</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#05060a" },
  title: { color: "#e8ecf2", fontSize: 22, fontWeight: "800" },
  muted: { color: "#9da8b7", fontSize: 12 },
  error: { color: "#f87171" },
  card: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  subcard: {
    backgroundColor: "#0f131a",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  section: { color: "#e8ecf2", fontWeight: "700", fontSize: 16 },
  name: { color: "#e8ecf2", fontWeight: "700" },
});

