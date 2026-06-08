import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useRota } from '@/hooks/useRota';
import { ShiftBadge } from '@/components/ShiftBadge';
import { BRAND } from '@/constants/shiftColors';
import { LoggedInUser } from '@/constants/types';

const USER_KEY = '@logged_in_user';
const TODAY = new Date().toISOString().split('T')[0];

export default function MyShiftsScreen() {
  const { rota, loading, refresh } = useRota();
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const todayY = useRef<number | null>(null);
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY).then(v => { if (v) setUser(JSON.parse(v)); });
  }, []);

  const me = rota?.staff.find(s => s.empNo === user?.empNo);
  const allShifts = rota?.dates.map(d => ({ date: d, shift: me?.schedule[d.date] ?? null })) ?? [];
  const workDays  = allShifts.filter(s => s.shift && s.shift !== 'OFF').length;
  const offDays   = allShifts.filter(s => !s.shift || s.shift === 'OFF').length;
  const leaveDays = allShifts.filter(s => s.shift?.includes('AL')).length;

  const onRefresh = async () => { setRefreshing(true); await refresh(); setRefreshing(false); };

  if (loading || !me || !user) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: BRAND.darkest }]}>
        <View style={styles.center}><Text style={{ color: '#fff' }}>Loading…</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={BRAND.accentLight} />}
      >
        {/* Dark gradient header */}
        <View style={styles.header}>
          <Text style={styles.welcome}>WELCOME BACK</Text>
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.firstName}>{me.name.split(' ')[0]} 👋</Text>
              <Text style={styles.roleText}>{me.role} · #{me.empNo}</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={async () => { await AsyncStorage.removeItem(USER_KEY); router.replace('/login'); }}>
              <Text style={styles.logoutText}>Sign out</Text>
            </TouchableOpacity>
          </View>

          {/* Stats strip */}
          <View style={styles.statsRow}>
            {[
              { label: 'Work Days', val: workDays, color: BRAND.accentLight },
              { label: 'Days Off',  val: offDays,  color: BRAND.success },
              { label: 'Leave',     val: leaveDays, color: BRAND.danger },
            ].map(s => (
              <View key={s.label} style={styles.statCard}>
                <Text style={[styles.statNum, { color: s.color }]}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Schedule list */}
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>YOUR SCHEDULE · JUNE 2026</Text>
          {allShifts.map(({ date: d, shift }, i) => {
            const isOff = !shift || shift === 'OFF';
            const isToday = d.date === TODAY;
            return (
              <View
                key={d.date}
                onLayout={isToday ? (e) => {
                  todayY.current = e.nativeEvent.layout.y;
                  if (!hasScrolledRef.current && scrollRef.current) {
                    hasScrolledRef.current = true;
                    setTimeout(() => {
                      scrollRef.current?.scrollTo({ y: Math.max(0, todayY.current! - 20), animated: true });
                    }, 150);
                  }
                } : undefined}
                style={[
                  styles.shiftRow,
                  isToday && styles.shiftRowToday,
                  isOff && styles.shiftRowOff,
                ]}>
                <View style={styles.dateBlock}>
                  <Text style={styles.dayName}>{d.day.toUpperCase()}</Text>
                  <Text style={[styles.dayNum, isToday && styles.dayNumToday]}>
                    {new Date(d.date).getDate()}
                  </Text>
                </View>
                <View style={styles.shiftBlock}>
                  {isOff
                    ? <Text style={styles.dayOffText}>Day Off</Text>
                    : <ShiftBadge code={shift} size="md" />}
                </View>
                {isToday && (
                  <View style={styles.todayChip}>
                    <Text style={styles.todayChipText}>TODAY</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  header: {
    background: 'transparent',
    backgroundColor: BRAND.dark,
    paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24,
  },
  welcome: { fontSize: 12, color: 'rgba(255,255,255,0.5)', letterSpacing: 1, marginBottom: 4 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  firstName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 2 },
  roleText: { fontSize: 13, color: 'rgba(255,255,255,0.5)' },
  logoutBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.1)' },
  logoutText: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  statCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 12, padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.45)', marginTop: 2 },

  body: { padding: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: BRAND.subtext, letterSpacing: 1, marginBottom: 14 },

  shiftRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 13, paddingHorizontal: 16, marginBottom: 8,
    borderRadius: 14, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#f0f0f0',
  },
  shiftRowToday: { backgroundColor: BRAND.accentBg, borderColor: '#90cdf4' },
  shiftRowOff: { opacity: 0.55, backgroundColor: '#fafafa' },
  dateBlock: { width: 50 },
  dayName: { fontSize: 11, color: BRAND.muted, fontWeight: '600' },
  dayNum: { fontSize: 15, fontWeight: '800', color: BRAND.text },
  dayNumToday: { color: BRAND.accent },
  shiftBlock: { flex: 1, paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: '#f0f4f8' },
  dayOffText: { fontSize: 13, color: '#cbd5e1', fontWeight: '600' },
  todayChip: {
    backgroundColor: BRAND.accentBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20,
  },
  todayChipText: { fontSize: 10, fontWeight: '700', color: BRAND.accent },
});
