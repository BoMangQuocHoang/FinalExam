import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getAssetUrl } from '../config/api';
import { COLORS } from '../theme';
import { StatusBadge } from './StatusBadge';

export function TaskCard({ task, isFavorite, onPress }) {
  const mentorAvatar = getAssetUrl(task.mentorId?.avatarUrl) || null;
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.rowBetween}>
        <StatusBadge label={task.category} />
        <View style={styles.row}>
          {isFavorite ? <Text style={styles.fav}>★ Da luu</Text> : null}
          {task.mySubmission ? (
            <StatusBadge label={task.mySubmission.status} />
          ) : (
            <StatusBadge label="Chua nop" />
          )}
        </View>
      </View>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.desc} numberOfLines={2}>
        {task.description}
      </Text>
      <View style={styles.footer}>
        <View style={styles.row}>
          {mentorAvatar ? (
            <Image source={{ uri: mentorAvatar }} style={styles.avatar} />
          ) : null}
          <Text style={styles.meta}>{task.mentorId?.name || 'Mentor'}</Text>
        </View>
        <Text style={styles.due}>Han: Ngay {task.dueDays}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  desc: { fontSize: 13, color: COLORS.muted, lineHeight: 19 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  avatar: { width: 26, height: 26, borderRadius: 13 },
  meta: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  due: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  fav: { fontSize: 12, fontWeight: '700', color: COLORS.warn },
});
