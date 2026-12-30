import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import { useAsyncData } from '../hooks/useAsyncData';
import * as onboardingService from '../services/onboardingService';
import { COLORS } from '../theme';

const STATUS_FILTERS = ['ALL', 'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];

export function MySubmissionsScreen({ navigation }) {
  const [status, setStatus] = useState('ALL');

  const fetcher = useCallback(
    () => onboardingService.listSubmissions({ status }),
    [status]
  );

  const { data: items, loading, refreshing, error, load } = useAsyncData(fetcher);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function confirmDelete(id) {
    Alert.alert('Xoa ban nhap', 'Ban co chac muon xoa ban nhap minh chung nay?', [
      { text: 'Huy', style: 'cancel' },
      {
        text: 'Xoa',
        style: 'destructive',
        onPress: async () => {
          try {
            await onboardingService.deleteSubmission(id);
            load({ silent: true });
          } catch (err) {
            Alert.alert('Loi', err.message);
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterBar}>
        {STATUS_FILTERS.map((st) => (
          <Pressable
            key={st}
            style={[styles.chip, status === st && styles.chipActive]}
            onPress={() => setStatus(st)}
          >
            <Text style={[styles.chipText, status === st && styles.chipTextActive]}>{st}</Text>
          </Pressable>
        ))}
      </View>

      {loading && !refreshing ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : items.length === 0 ? (
        <EmptyView
          title="Chua co minh chung"
          subtitle="Chon mot nhiem vu trong Checklist de tao minh chung moi."
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load({ silent: true })} />
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() =>
                navigation.navigate('SubmissionDetail', { submissionId: item._id })
              }
            >
              <View style={styles.rowBetween}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.taskId?.title || 'Nhiem vu'}
                </Text>
                <StatusBadge label={item.status} />
              </View>
              <Text style={styles.note} numberOfLines={2}>
                {item.evidenceNote || '(Chua nhap mo ta)'}
              </Text>
              {item.status === 'DRAFT' ? (
                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.editBtn}
                    onPress={() =>
                      navigation.navigate('SubmissionForm', {
                        submissionId: item._id,
                        taskId: item.taskId?._id,
                      })
                    }
                  >
                    <Text style={styles.editText}>Sua nhap</Text>
                  </Pressable>
                  <Pressable
                    style={styles.delBtn}
                    onPress={() => confirmDelete(item._id)}
                  >
                    <Text style={styles.delText}>Xoa</Text>
                  </Pressable>
                </View>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  chipTextActive: { color: '#fff' },
  list: { padding: 14, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.text },
  note: { fontSize: 13, color: COLORS.muted },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
  },
  editText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  delBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.dangerSoft,
  },
  delText: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
});
