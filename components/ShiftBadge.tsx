import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getShiftInfo } from '../constants/shiftColors';

interface Props {
  code: string | null | undefined;
  size?: 'sm' | 'md' | 'lg';
}

export const ShiftBadge: React.FC<Props> = ({ code, size = 'md' }) => {
  const info = getShiftInfo(code);
  if (!code) return <View style={styles.empty} />;

  const padH = size === 'sm' ? 8 : size === 'lg' ? 18 : 13;
  const padV = size === 'sm' ? 2 : size === 'lg' ? 8 : 5;
  const fs   = size === 'sm' ? 11 : size === 'lg' ? 15 : 13;

  return (
    <View style={[
      styles.badge,
      {
        backgroundColor: info.backgroundColor,
        borderColor: info.borderColor,
        paddingHorizontal: padH,
        paddingVertical: padV,
      },
    ]}>
      <Text style={[styles.text, { color: info.textColor, fontSize: fs }]}>{info.code}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 6, borderWidth: 1.5, alignSelf: 'flex-start',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  text: { fontWeight: '700', letterSpacing: 0.2 },
  empty: { width: 36, height: 22 },
});
