import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorView, LoadingView } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import { getAssetUrl } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import * as onboardingService from '../services/onboardingService';
import { getFavorites, toggleFavorite } from '../storage/favoritesStorage';
import { COLORS } from '../theme';

export function TaskDetailScreen({ route, navigation }) {
  const { taskId } = route.params;
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, favs] = await Promise.all([
        onboardingService.getTask(taskId),
        getFavorites(user?.id),
      ]);
      setTask(detail);
      setIsFavorite(favs.includes(taskId));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [taskId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleToggleFavorite() {
    const next = await toggleFavorite(user?.id, taskId);
    setIsFavorite(next.includes(taskId));
  }

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!task) return null;

  const heroUrl = getAssetUrl(task.imageUrl);
  const mentorAvatar = getAssetUrl(task.mentorId?.avatarUrl);
  const sub = task.mySubmission;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {heroUrl ? <Image source={{ uri: heroUrl }} style={styles.hero} /> : null}

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <StatusBadge label={task.category} />
          <Pressable style={styles.favBtn} onPress={handleToggleFavorite}>
            <Text style={styles.favText}>{isFavorite ? '★ Da luu' : '☆ Luu nhiem vu'}</Text>
          </Pressable>
        </View>

        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.due}>Thoi han hoan thanh: Ngay thu {task.dueDays}</Text>
        <Text style={styles.desc}>{task.description}</Text>

        {task.mentorId ? (
          <View style={styles.mentorBox}>
            {mentorAvatar ? (
              <Image source={{ uri: mentorAvatar }} style={styles.avatar} />
            ) : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.mentorName}>{task.mentorId.name}</Text>
              <Text style={styles.mentorMeta}>
                {task.mentorId.title} • {task.mentorId.department}
              </Text>
              {task.mentorId.specialty ? (
                <Text style={styles.mentorSpecialty}>{task.mentorId.specialty}</Text>
              ) : null}
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        {!sub || sub.status === 'REJECTED' ? (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('SubmissionForm', { taskId: task._id })}
          >
            <Text style={styles.primaryText}>
              {sub?.status === 'REJECTED' ? 'Nop lai minh chung moi' : 'Tao minh chung hoan thanh'}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              navigation.navigate('SubmissionDetail', { submissionId: sub._id })
            }
          >
            <Text style={styles.primaryText}>Xem minh chung ({sub.status})</Text>
          </Pressable>
        )}

        <Pressable
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('MainTabs', { screen: 'QuestionsTab' })}
        >
          <Text style={styles.secondaryText}>Dat cau hoi cho Mentor / HR</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, gap: 14 },
  hero: { width: '100%', height: 180, borderRadius: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  favBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.warnSoft,
  },
  favText: { fontSize: 12, fontWeight: '700', color: '#92400e' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  due: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  desc: { fontSize: 14, color: '#334155', lineHeight: 21 },
  mentorBox: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 6,
    padding: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
  },
  avatar: { width: 52, height: 52, borderRadius: 12 },
  mentorName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  mentorMeta: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  mentorSpecialty: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  actions: { gap: 10 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryText: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
});
