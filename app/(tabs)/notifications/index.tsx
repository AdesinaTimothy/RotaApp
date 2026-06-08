import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Switch } from 'react-native';
import { BRAND } from '@/constants/shiftColors';

interface Notif {
  id: number; title: string; body: string; time: string; icon: string; unread: boolean;
}

const NOTIFS: Notif[] = [
  { id: 1, title: 'New Rota Published',  body: 'June Week 3 schedule is now available', time: '2 hrs ago',  icon: '📋', unread: true },
  { id: 2, title: 'Shift Reminder',      body: 'You have a TWL-L shift tomorrow',        time: '5 hrs ago',  icon: '⏰', unread: true },
  { id: 3, title: 'Rota Updated',        body: 'Changes made to Jun 10 schedule',         time: 'Yesterday',  icon: '✏️', unread: false },
  { id: 4, title: 'New Rota Published',  body: 'June Week 2 schedule is now available',   time: 'Jun 5',      icon: '📋', unread: false },
  { id: 5, title: 'Shift Reminder',      body: 'You have an ES.75 shift tomorrow',        time: 'Jun 4',      icon: '⏰', unread: false },
];

const PREFS = [
  { key: 'shiftChanges',   label: 'My shift changes',   desc: 'When your own shift is edited' },
  { key: 'rotaPublished',  label: 'New rota published',  desc: 'When a new weekly rota goes live' },
  { key: 'swapRequests',   label: 'Swap requests',       desc: 'When a colleague requests a swap' },
  { key: 'staffingAlerts', label: 'Staffing alerts',     desc: 'Urgent cover needed notifications' },
];

export default function NotificationsScreen() {
  const [notifs, setNotifs] = useState<Notif[]>(NOTIFS);
  const [tab, setTab] = useState<'inbox' | 'prefs'>('inbox');
  const [prefs, setPrefs] = useState<Record<string, boolean>>(
    Object.fromEntries(PREFS.map(p => [p.key, true]))
  );

  const unread = notifs.filter(n => n.unread).length;
  const markRead = (id: number) => setNotifs(ns => ns.map(n => n.id === id ? { ...n, unread: false } : n));
  const markAllRead = () => setNotifs(ns => ns.map(n => ({ ...n, unread: false })));

  return (
    <SafeAreaView style={styles.safe}>
      {/* Dark header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.subtitle}>Stay up to date with your rota</Text>
          </View>
          {unread > 0 && (
            <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tab switcher */}
      <View style={styles.tabBar}>
        {(['inbox', 'prefs'] as const).map(t => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'inbox' ? `Inbox${unread > 0 ? ` (${unread})` : ''}` : 'Preferences'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {tab === 'inbox' ? (
          <View style={styles.body}>
            {notifs.map(n => (
              <TouchableOpacity key={n.id} style={[styles.card, n.unread && styles.cardUnread]} onPress={() => markRead(n.id)} activeOpacity={0.85}>
                <View style={[styles.iconBox, { backgroundColor: n.unread ? BRAND.accentBorder : '#f0f4f8' }]}>
                  <Text style={styles.icon}>{n.icon}</Text>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardTitle}>{n.title}</Text>
                    {n.unread && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.cardBody2}>{n.body}</Text>
                  <Text style={styles.cardTime}>{n.time}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.body}>
            <Text style={styles.prefsHeading}>NOTIFY ME WHEN…</Text>
            {PREFS.map(p => (
              <View key={p.key} style={styles.prefRow}>
                <View style={styles.prefInfo}>
                  <Text style={styles.prefLabel}>{p.label}</Text>
                  <Text style={styles.prefDesc}>{p.desc}</Text>
                </View>
                <Switch
                  value={prefs[p.key]}
                  onValueChange={v => setPrefs(pr => ({ ...pr, [p.key]: v }))}
                  trackColor={{ true: BRAND.accent }}
                  thumbColor="#fff"
                />
              </View>
            ))}
            <View style={styles.infoBox}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoText}>
                Once connected to Google Sheets, you'll receive instant push notifications whenever the rota is updated.
              </Text>
            </View>
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.background },
  header: { backgroundColor: BRAND.dark, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 4 },
  markAllBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(99,179,237,0.2)' },
  markAllText: { color: BRAND.accentLight, fontSize: 12, fontWeight: '600' },

  tabBar: {
    flexDirection: 'row', margin: 16, backgroundColor: '#E8EAF6',
    borderRadius: 10, padding: 3,
  },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 13, color: BRAND.muted, fontWeight: '600' },
  tabTextActive: { color: BRAND.text },

  body: { paddingHorizontal: 16 },
  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 14, padding: 16, marginBottom: 8,
    borderRadius: 14, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#f0f0f0',
  },
  cardUnread: { backgroundColor: BRAND.accentBg, borderColor: BRAND.accentBorder },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20 },
  cardBody: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: BRAND.text },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: BRAND.accent, marginTop: 4 },
  cardBody2: { fontSize: 13, color: BRAND.subtext, marginTop: 2 },
  cardTime: { fontSize: 11, color: BRAND.muted, marginTop: 4 },

  prefsHeading: { fontSize: 11, fontWeight: '700', color: BRAND.muted, letterSpacing: 1, marginBottom: 14 },
  prefRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#f0f0f0',
  },
  prefInfo: { flex: 1 },
  prefLabel: { fontSize: 14, fontWeight: '600', color: BRAND.text },
  prefDesc: { fontSize: 11, color: BRAND.muted, marginTop: 2 },
  infoBox: { flexDirection: 'row', backgroundColor: BRAND.accentBg, borderRadius: 12, padding: 14, marginTop: 8, gap: 10 },
  infoIcon: { fontSize: 16 },
  infoText: { flex: 1, fontSize: 12, color: BRAND.accent, lineHeight: 18 },
});
