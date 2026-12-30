import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';

const PALETTE = {
  DRAFT: { bg: '#e2e8f0', text: '#334155' },
  SETUP: { bg: '#e2e8f0', text: '#334155' },
  SUBMITTED: { bg: COLORS.warnSoft, text: '#92400e' },
  OPEN: { bg: COLORS.warnSoft, text: '#92400e' },
  CULTURE: { bg: COLORS.warnSoft, text: '#92400e' },
  APPROVED: { bg: COLORS.successSoft, text: '#065f46' },
  ANSWERED: { bg: COLORS.successSoft, text: '#065f46' },
  ROLE: { bg: COLORS.successSoft, text: '#065f46' },
  REJECTED: { bg: COLORS.dangerSoft, text: '#991b1b' },
  SECURITY: { bg: COLORS.dangerSoft, text: '#991b1b' },
};

export function StatusBadge({ label }) {
  const tone = PALETTE[label] || { bg: COLORS.primarySoft, text: COLORS.primary };
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
