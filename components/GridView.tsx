import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { StaffMember, RotaDate } from '../constants/types';
import { getShiftInfo, BRAND, avatarColor } from '../constants/shiftColors';

interface Tooltip { staffIdx: number; dateIdx: number; shift: string; name: string; date: RotaDate; }
interface Props { staff: StaffMember[]; dates: RotaDate[]; loggedInEmpNo?: string; }

const CELL_W = 58;
const NAME_W = 150;
const ROW_H = 36;
const HEADER_H = 44;

export const GridView: React.FC<Props> = ({ staff, dates, loggedInEmpNo }) => {
  const headerRef = useRef<ScrollView>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  return (
    <View style={styles.wrap}>
      {/* Shift key legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>SHIFT KEY</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.legendRow}>
          {['LD','TWL-L','ES.75','AL','NIC','MAT','ADM1','OFF'].map(code => {
            const info = getShiftInfo(code);
            return (
              <View key={code} style={[styles.legendChip, { backgroundColor: info.backgroundColor, borderColor: info.borderColor }]}>
                <Text style={[styles.legendChipText, { color: info.textColor }]}>{code}</Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* Grid */}
      <ScrollView style={styles.flex} showsVerticalScrollIndicator={false}>
        {/* Frozen header row */}
        <View style={styles.headerRow}>
          <View style={[styles.nameHeader, { width: NAME_W }]}>
            <Text style={styles.nameHeaderText}>NAME / ROLE</Text>
          </View>
          <ScrollView
            ref={headerRef}
            horizontal
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
          >
            {dates.map(d => (
              <View key={d.date} style={[styles.dateHeader, { width: CELL_W }, d.isWeekend && styles.dateHeaderWeekend]}>
                <Text style={[styles.dateHeaderDay, d.isWeekend && styles.dateTextFaded]}>{d.day.toUpperCase()}</Text>
                <Text style={styles.dateHeaderNum}>{new Date(d.date).getDate()}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Body rows */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          onScroll={e => headerRef.current?.scrollTo({ x: e.nativeEvent.contentOffset.x, animated: false })}
          scrollEventThrottle={16}
        >
          <View>
            {staff.map((member, si) => {
              const isMe = member.empNo === loggedInEmpNo;
              const rowBg = isMe ? '#dbeafe' : si % 2 === 0 ? '#fff' : '#f9fafb';
              const initials = member.name.split(' ').map(n => n[0]).join('').slice(0, 2);
              const shortName = `${member.name.split(' ')[0]} ${member.name.split(' ')[1]?.[0] ?? ''}.`;
              return (
                <View key={member.id} style={[styles.row, { backgroundColor: rowBg }]}>
                  {/* Sticky name */}
                  <View style={[styles.nameCell, { width: NAME_W, backgroundColor: isMe ? '#dbeafe' : rowBg }]}>
                    <View style={[styles.avatar, { backgroundColor: avatarColor(member.id) }]}>
                      <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <View style={styles.nameCellInner}>
                      <Text style={[styles.memberName, isMe && styles.memberNameMe]} numberOfLines={1}>
                        {shortName}
                        {isMe && <Text style={styles.youBadge}> YOU</Text>}
                      </Text>
                      <Text style={styles.memberRole} numberOfLines={1}>{member.role}</Text>
                    </View>
                  </View>

                  {/* Shift cells */}
                  {dates.map((d, di) => {
                    const shift = member.schedule[d.date];
                    const isOff = !shift || shift === 'OFF';
                    const isWeekend = d.isWeekend;
                    const info = getShiftInfo(shift);
                    const isActive = tooltip?.staffIdx === si && tooltip?.dateIdx === di;
                    const cellBg = isOff
                      ? (isWeekend ? '#dde3ea' : '#f0f0f0')
                      : info.backgroundColor;

                    return (
                      <TouchableOpacity
                        key={d.date}
                        style={[
                          styles.cell,
                          { width: CELL_W, height: ROW_H, backgroundColor: cellBg },
                          isMe && !isOff && styles.cellMe,
                          isActive && styles.cellActive,
                        ]}
                        onPress={() =>
                          setTooltip(isActive ? null : { staffIdx: si, dateIdx: di, shift: shift ?? 'OFF', name: member.name, date: d })
                        }
                        activeOpacity={0.8}
                      >
                        {isOff ? (
                          <Text style={styles.dashText}>–</Text>
                        ) : (
                          <Text style={[styles.shiftText, { color: info.textColor }]} numberOfLines={1}>{shift}</Text>
                        )}

                        {/* Tooltip */}
                        {isActive && (
                          <View style={styles.tooltip}>
                            <Text style={styles.tooltipName}>{member.name}</Text>
                            <Text style={styles.tooltipDate}>{d.day} {d.display}</Text>
                            <View style={[styles.tooltipBadge, { backgroundColor: info.backgroundColor, borderColor: info.borderColor }]}>
                              <Text style={[styles.tooltipBadgeText, { color: info.textColor }]}>{shift}</Text>
                            </View>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </ScrollView>

      <Text style={styles.hint}>Tap any cell to see shift details · Your row is highlighted in blue</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  flex: { flex: 1 },

  legend: { backgroundColor: '#fff', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  legendTitle: { fontSize: 11, color: BRAND.muted, fontWeight: '700', marginBottom: 8, letterSpacing: 0.5 },
  legendRow: { gap: 6 },
  legendChip: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 5, borderWidth: 1.5 },
  legendChipText: { fontSize: 10, fontWeight: '800' },

  headerRow: { flexDirection: 'row', backgroundColor: BRAND.dark, height: HEADER_H },
  nameHeader: { justifyContent: 'center', paddingLeft: 14, borderRightWidth: 2, borderRightColor: BRAND.mid },
  nameHeaderText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  dateHeader: { alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.08)' },
  dateHeaderWeekend: { backgroundColor: '#2d4a6e' },
  dateHeaderDay: { fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  dateTextFaded: { color: 'rgba(255,255,255,0.4)' },
  dateHeaderNum: { fontSize: 12, color: '#fff', fontWeight: '700' },

  row: { flexDirection: 'row', height: ROW_H },
  nameCell: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, borderRightWidth: 2, borderRightColor: '#e2e8f0', borderBottomWidth: 1, borderBottomColor: '#f0f4f8' },
  avatar: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  avatarText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  nameCellInner: { flex: 1 },
  memberName: { fontSize: 12, fontWeight: '700', color: BRAND.text },
  memberNameMe: { color: '#1d4ed8' },
  youBadge: { fontSize: 9, color: '#fff', backgroundColor: BRAND.accent },
  memberRole: { fontSize: 10, color: BRAND.muted },

  cell: {
    alignItems: 'center', justifyContent: 'center',
    borderRightWidth: 1, borderRightColor: '#c8d0d8',
    borderBottomWidth: 1, borderBottomColor: '#c8d0d8',
    position: 'relative', overflow: 'visible',
  },
  cellMe: { borderWidth: 2, borderColor: BRAND.accent },
  cellActive: { zIndex: 20 },
  shiftText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.2 },
  dashText: { color: '#aaa', fontSize: 11, fontWeight: '700' },

  tooltip: {
    position: 'absolute', bottom: ROW_H + 4, left: '50%',
    transform: [{ translateX: -60 }],
    backgroundColor: '#1e293b', borderRadius: 10, padding: 10,
    zIndex: 100, width: 120, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 20,
  },
  tooltipName: { fontSize: 11, fontWeight: '700', color: '#fff' },
  tooltipDate: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  tooltipBadge: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, borderWidth: 1 },
  tooltipBadgeText: { fontSize: 11, fontWeight: '700' },

  hint: { textAlign: 'center', fontSize: 11, color: BRAND.muted, padding: 12 },
});
