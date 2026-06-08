import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRota } from '@/hooks/useRota';
import { GridView } from '@/components/GridView';
import { BRAND } from '@/constants/shiftColors';
import { LoggedInUser } from '@/constants/types';

const USER_KEY = '@logged_in_user';

export default function RotaScreen() {
  const { rota, loading, isConnectedToSheets } = useRota();
  const [user, setUser] = useState<LoggedInUser | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY).then(v => { if (v) setUser(JSON.parse(v)); });
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Dark header */}
      <View style={styles.header}>
        <Text style={styles.title}>Full Rota</Text>
        <Text style={styles.subtitle}>← Scroll sideways to see all dates</Text>
        <View style={[styles.statusPill, { backgroundColor: isConnectedToSheets ? 'rgba(104,211,145,0.2)' : 'rgba(252,129,74,0.2)' }]}>
          <Text style={[styles.statusText, { color: isConnectedToSheets ? '#68d391' : '#fbb040' }]}>
            {isConnectedToSheets ? '● Live' : '● Demo Mode'}
          </Text>
        </View>
      </View>

      {loading || !rota ? (
        <View style={styles.center}><Text style={styles.loadingText}>Loading rota…</Text></View>
      ) : (
        <GridView staff={rota.staff} dates={rota.dates} loggedInEmpNo={user?.empNo} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: BRAND.muted },
  header: { backgroundColor: BRAND.dark, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4, marginBottom: 10 },
  statusPill: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
});
