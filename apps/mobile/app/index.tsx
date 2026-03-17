import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from "react-native";
import { api } from "../lib/api";

type Payment = { id: string; amount: number; currency: string; collectedAt: string };
type Attendance = { id: string; status: string; date: string };
type Schedule = { id: string; startTime: string; classType: { name: string } };

export default function Home() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [payRes, attRes, schedRes] = await Promise.all([
        api<{ payments: Payment[] }>("/api/payments"),
        api<{ attendance: Attendance[] }>("/api/attendance"),
        api<{ schedules: Schedule[] }>("/api/schedules"),
      ]);
      setPayments(payRes.payments ?? []);
      setAttendance(attRes.attendance ?? []);
      setSchedules(schedRes.schedules ?? []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const revenueToday = useMemo(() => {
    const today = new Date().toDateString();
    return payments
      .filter((p) => new Date(p.collectedAt).toDateString() === today)
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const attendanceRate = useMemo(() => {
    if (!attendance.length) return null;
    const present = attendance.filter((a) => a.status === "PRESENT").length;
    return Math.round((present / attendance.length) * 100);
  }, [attendance]);

  const nextClass = useMemo(() => {
    const now = Date.now();
    return schedules
      .filter((s) => new Date(s.startTime).getTime() >= now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];
  }, [schedules]);

  const cards = [
    { title: "Revenue today", value: `₹${revenueToday.toLocaleString()}`, note: "" },
    { title: "Attendance", value: attendanceRate !== null ? `${attendanceRate}%` : "—", note: `${attendance.length} records` },
    { title: "Payments logged", value: `${payments.length}`, note: "last 200" },
    { title: "Schedules", value: `${schedules.length}`, note: "upcoming + recent" },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: 20, gap: 14 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#7dd6c2" />}
    >
      <Text style={styles.title}>Astraveda Command</Text>
      <Text style={styles.muted}>Owner snapshot</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.grid}>
        {cards.map((card) => (
          <View key={card.title} style={styles.card}>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardValue}>{card.value}</Text>
            <Text style={styles.muted}>{card.note}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Next class</Text>
        {nextClass ? (
          <Text style={styles.muted}>
            {new Date(nextClass.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
            {nextClass.classType.name}
          </Text>
        ) : (
          <Text style={styles.muted}>No upcoming class</Text>
        )}
      </View>

      <Link href="/classes" asChild>
        <TouchableOpacity style={styles.cta}>
          <Text style={styles.ctaText}>View today&apos;s classes</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/attendance" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Mark attendance</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/payments" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Payments</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/notifications" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Notifications</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/dues" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Dues</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/pay" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Record payment</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/my-classes" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>My classes</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/clients" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Clients</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/login" asChild>
        <TouchableOpacity style={[styles.cta, { backgroundColor: "#0c0f14", borderWidth: 1, borderColor: "#1c222c" }]}>
          <Text style={[styles.ctaText, { color: "#e8ecf2" }]}>Login</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#05060a" },
  title: { color: "#e8ecf2", fontSize: 26, fontWeight: "800" },
  muted: { color: "#9da8b7", fontSize: 13 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    backgroundColor: "#0c0f14",
    borderColor: "#1c222c",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    width: "48%",
  },
  cardTitle: { color: "#9da8b7", fontSize: 13 },
  cardValue: { color: "#e8ecf2", fontSize: 20, fontWeight: "800", marginTop: 2, marginBottom: 2 },
  cta: {
    backgroundColor: "#7dd6c2",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  ctaText: { color: "#041015", fontWeight: "700" },
});

