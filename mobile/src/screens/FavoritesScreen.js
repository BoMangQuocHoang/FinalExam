import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { TaskCard } from '../components/TaskCard';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import * as onboardingService from '../services/onboardingService';
import { getFavorites } from '../storage/favoritesStorage';
import { COLORS } from '../theme';

export function FavoritesScreen({ navigation }) {
  const { user } = useAuth();

  const fetcher = useCallback(async () => {
    const [favIds, allTasks] = await Promise.all([
      getFavorites(user?.id),
      onboardingService.listTasks(),
    ]);
    // Ignore IDs that were hidden or deleted on the server
    return allTasks.filter((t) => favIds.includes(t._id));
  }, [user?.id]);

  const { data: tasks, loading, refreshing, error, load } = useAsyncData(fetcher);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.container}>
      {loading && !refreshing ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : tasks.length === 0 ? (
        <EmptyView
          title="Chua co nhiem vu da luu"
          subtitle="Mo chi tiet mot nhiem vu trong Checklist va nhan ★ Luu nhiem vu."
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
              isFavorite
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
  list: { padding: 14 },
});
