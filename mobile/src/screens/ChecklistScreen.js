import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { TaskCard } from '../components/TaskCard';
import { getAssetUrl } from '../config/api';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import * as onboardingService from '../services/onboardingService';
import { getFavorites } from '../storage/favoritesStorage';
import { COLORS } from '../theme';

const CATEGORIES = ['ALL', 'SETUP', 'SECURITY', 'CULTURE', 'ROLE'];

export function ChecklistScreen({ navigation }) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [favoriteIds, setFavoriteIds] = useState([]);

  const fetcher = useCallback(async () => {
    const [tasks, favs] = await Promise.all([
      onboardingService.listTasks({ q: query, category }),
      getFavorites(user?.id),
    ]);
    setFavoriteIds(favs);
    return tasks;
  }, [query, category, user?.id]);

  const { data: tasks, loading, refreshing, error, load } = useAsyncData(fetcher);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const approvedCount = tasks.filter((t) => t.mySubmission?.status === 'APPROVED').length;
  const progressPct = tasks.length > 0 ? Math.round((approvedCount / tasks.length) * 100) : 0;
  const avatarUri = getAssetUrl(user?.avatarUrl);

  return (
    <View style={styles.container}>
      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.userAvatar} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userDept}>{user?.department} • {user?.jobTitle}</Text>
          </View>
          <View style={styles.newHirePill}>
            <Text style={styles.newHireText}>Nhan vien moi</Text>
          </View>
        </View>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>Tien do hoi nhap</Text>
          <Text style={styles.progressPct}>{progressPct}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => load()}
          placeholder="Tim nhiem vu hoi nhap..."
          returnKeyType="search"
        />
        <View style={styles.chipRow}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {loading && !refreshing ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : tasks.length === 0 ? (
        <EmptyView
          title="Khong tim thay nhiem vu"
          subtitle="Thu doi tu khoa tim kiem hoac bo loc danh muc."
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load({ silent: true })} />
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              isFavorite={favoriteIds.includes(item._id)}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item._id })}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  searchWrap: {
    padding: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  searchInput: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: '#fff' },
  list: { padding: 14 },
  profileCard: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  userAvatar: { width: 46, height: 46, borderRadius: 23 },
  userName: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  userDept: { fontSize: 12, color: COLORS.muted },
  newHirePill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  newHireText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  progressPct: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 999 },
});
