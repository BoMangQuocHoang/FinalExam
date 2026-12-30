import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorView, LoadingView } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import * as onboardingService from '../services/onboardingService';
import { COLORS } from '../theme';

export function SubmissionDetailScreen({ route, navigation }) {
  const { submissionId } = route.params;
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await onboardingService.getSubmission(submissionId);
      setSub(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!sub) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <StatusBadge label={sub.status} />
          <Text style={styles.date}>
            {new Date(sub.updatedAt).toLocaleDateString('vi-VN')}
          </Text>
        </View>
        <Text style={styles.title}>{sub.taskId?.title || 'Nhiem vu'}</Text>

        <Text style={styles.label}>Minh chung da ghi nhan</Text>
        <View style={styles.box}>
          <Text style={styles.body}>{sub.evidenceNote || '(Chua co mo ta)'}</Text>
        </View>

        {sub.evidenceUrl ? (
          <>
            <Text style={styles.label}>Lien ket dinh kem</Text>
            <Text style={styles.link}>{sub.evidenceUrl}</Text>
          </>
        ) : null}

        <Text style={styles.label}>Xac nhan cua ban</Text>
        <Text style={styles.body}>
          {sub.employeeConfirmed ? 'Da xac nhan hoan thanh' : 'Chua xac nhan'}
        </Text>

        {sub.reviewNote ? (
          <View style={styles.reviewBox}>
            <Text style={styles.reviewTitle}>Phan hoi tu HR / Mentor</Text>
            <Text style={styles.body}>{sub.reviewNote}</Text>
          </View>
        ) : null}
      </View>

      {sub.status === 'DRAFT' ? (
        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('SubmissionForm', {
              submissionId: sub._id,
              taskId: sub.taskId?._id,
            })
          }
        >
          <Text style={styles.primaryText}>Chinh sua hoac Gui nghiem thu</Text>
        </Pressable>
      ) : null}

      {sub.status === 'REJECTED' ? (
        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('SubmissionForm', { taskId: sub.taskId?._id })
          }
        >
          <Text style={styles.primaryText}>Tao minh chung moi</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12, color: COLORS.muted },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.muted, marginTop: 4 },
  box: { backgroundColor: COLORS.surfaceAlt, padding: 12, borderRadius: 10 },
  body: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  link: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  reviewBox: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    gap: 4,
  },
  reviewTitle: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
