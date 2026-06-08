import React, { useMemo, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  CalendarProvider, ExpandableCalendar, DateData,
} from 'react-native-calendars';
import { useRota } from '@/hooks/useRota';
import { ShiftBadge } from '@/components/ShiftBadge';
import { BRAND, avatarColor } from '@/constants/shiftColors';

const OFF_DUTY = new Set(['OFF', 'AL', 'AL LD', 'MAT', 'RD']);

const todayStr = () => new Date().toISOString().split('T')[0];
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function TeamScreen() {
  const { rota, loading } = useRota();
  const today = todayStr();
  const [selectedDate, setSelectedDate] = useState(today);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Only mark the selected day — keep the calendar clean (no dots)
  const markedDates = useMemo(() => ({
    [selectedDate]: {
      selected: true,
      selectedColor: '#FFFFFF',
      selectedTextColor: BRAND.dark,
    },
  }), [selectedDate]);

  const handleDayPress = useCallback((day: DateData) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedDate(day.dateString);
  }, []);

  const handleTodayPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedDate(today);
  }, [today]);

  const calendarTheme = useMemo(() => ({
    calendarBackground: BRAND.dark,
    textSectionTitleColor: 'rgba(255,255,255,0.6)',
    dayTextColor: '#FFFFFF',
    monthTextColor: '#FFFFFF',
    arrowColor: '#FFFFFF',
    todayTextColor: BRAND.accentLight,
    textDisabledColor: 'rgba(255,255,255,0.25)',
    selectedDayBackgroundColor: '#FFFFFF',
    selectedDayTextColor: BRAND.dark,
    textDayFontWeight: '700' as const,
    textDayHeaderFontWeight: '700' as const,
    textMonthFontWeight: '800' as const,
    textMonthFontSize: 16,
    'stylesheet.day.basic': {
      base: {
        width: 38, height: 38,
        alignItems: 'center', justifyContent: 'center',
        borderRadius: 12,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
      },
      selected: { backgroundColor: '#FFFFFF', borderRadius: 12, borderColor: '#FFFFFF' },
      text: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
      selectedText: { color: BRAND.dark, fontWeight: '800' },
      todayText: { color: BRAND.accentLight, fontWeight: '800' },
    },
  }), []);

  if (loading || !rota) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: BRAND.darkest }]}>
        <View style={styles.center}><Text style={{ color: '#fff' }}>Loading…</Text></View>
      </SafeAreaView>
    );
  }

  const onDutyStaff = rota.staff.filter(s => {
    const shift = s.schedule[selectedDate];
    return shift && !OFF_DUTY.has(shift);
  });

  const isToday = selectedDate === today;

  return (
    <SafeAreaView style={styles.safe}>
      <CalendarProvider
        date={selectedDate}
        onDateChanged={(d) => setSelectedDate(d)}
      >
        {/* Header strip — Today pill, date label, add button */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleTodayPress}
            disabled={isToday}
            style={[
              styles.todayBtn,
              isToday
                ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#fff' }
                : { backgroundColor: '#fff' },
            ]}
            activeOpacity={0.7}
          >
            <Text style={[styles.todayText, { color: isToday ? '#fff' : BRAND.dark }]}>
              Today
            </Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerDate}>
              {new Date(selectedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </Text>
            <Ionicons
              name={isCalendarOpen ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#fff"
            />
          </View>

          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{onDutyStaff.length}</Text>
          </View>
        </View>

        {/* Calendar — swipe up the knob to expand to full month */}
        <ExpandableCalendar
          firstDay={1}
          theme={calendarTheme as any}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          onCalendarToggled={setIsCalendarOpen}
          hideArrows={false}
          allowShadow={false}
          initialPosition={ExpandableCalendar.positions.CLOSED}
          calendarStyle={{ backgroundColor: BRAND.dark, paddingBottom: 8 }}
          headerStyle={{ backgroundColor: BRAND.dark }}
        />

        {/* Staff list */}
        <ScrollView
          style={styles.body}
          contentContainerStyle={{ paddingBottom: 120, paddingTop: 16 }}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.dateHeading}>{formatDate(selectedDate)}</Text>
          <Text style={styles.countLabel}>{onDutyStaff.length} on duty</Text>

          {onDutyStaff.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Clinic closed — nobody on duty.</Text>
            </View>
          ) : (
            onDutyStaff.map(s => {
              const shift = s.schedule[selectedDate];
              const initials = s.name.split(' ').map(n => n[0]).join('').slice(0, 2);
              return (
                <View key={s.id} style={styles.card}>
                  <View style={[styles.avatar, { backgroundColor: avatarColor(s.id) }]}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={styles.memberName}>{s.name}</Text>
                    <Text style={styles.memberRole}>{s.role}</Text>
                  </View>
                  <ShiftBadge code={shift} size="sm" />
                </View>
              );
            })
          )}
        </ScrollView>
      </CalendarProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: BRAND.dark,
  },
  todayBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  todayText: { fontSize: 14, fontWeight: '700' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerDate: { color: '#fff', fontSize: 16, fontWeight: '800' },
  countPill: {
    minWidth: 36, height: 36, borderRadius: 18,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 10,
  },
  countPillText: { color: BRAND.dark, fontWeight: '800', fontSize: 14 },

  body: { flex: 1 },
  dateHeading: { fontSize: 16, fontWeight: '800', color: BRAND.text, paddingHorizontal: 20 },
  countLabel: { fontSize: 12, fontWeight: '600', color: BRAND.subtext, paddingHorizontal: 20, marginTop: 4, marginBottom: 12 },

  emptyBox: { padding: 20, alignItems: 'center' },
  emptyText: { color: BRAND.muted, fontSize: 13 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14,
    padding: 13, paddingHorizontal: 16,
    marginHorizontal: 16, marginBottom: 8,
    borderWidth: 1.5, borderColor: '#f0f0f0',
  },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 14, fontWeight: '800', color: '#fff' },
  cardBody: { flex: 1 },
  memberName: { fontSize: 14, fontWeight: '700', color: BRAND.text },
  memberRole: { fontSize: 11, color: BRAND.muted, marginTop: 1 },
});
