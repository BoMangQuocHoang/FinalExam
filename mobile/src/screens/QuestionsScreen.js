import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { EmptyView, ErrorView, LoadingView } from '../components/StateViews';
import { StatusBadge } from '../components/StatusBadge';
import { useAsyncData } from '../hooks/useAsyncData';
import * as onboardingService from '../services/onboardingService';
import { COLORS } from '../theme';

export function QuestionsScreen() {
  const [questionText, setQuestionText] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetcher = useCallback(async () => {
    const [qs, taskList] = await Promise.all([
      onboardingService.listQuestions(),
      onboardingService.listTasks(),
    ]);
    setTasks(taskList);
    return qs;
  }, []);

  const { data: questions, loading, refreshing, error, load } = useAsyncData(fetcher);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleAsk() {
    if (!questionText.trim()) {
      Alert.alert('Thieu noi dung', 'Vui long nhap cau hoi cua ban.');
      return;
    }
    setSubmitting(true);
    try {
      await onboardingService.createQuestion({
        taskId: selectedTaskId,
        question: questionText.trim(),
      });
      setQuestionText('');
      setSelectedTaskId(null);
      load({ silent: true });
    } catch (err) {
      Alert.alert('Loi', err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function confirmDelete(id) {
    Alert.alert('Xoa cau hoi', 'Ban muon xoa cau hoi dang cho nay?', [
      { text: 'Huy', style: 'cancel' },
      {
        text: 'Xoa',
        style: 'destructive',
        onPress: async () => {
          try {
            await onboardingService.deleteQuestion(id);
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
      <View style={styles.askBox}>
        <Text style={styles.label}>Lien quan nhiem vu (tuy chon)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.taskStrip}>
          <Pressable
            style={[styles.taskChip, !selectedTaskId && styles.taskChipActive]}
            onPress={() => setSelectedTaskId(null)}
          >
            <Text style={[styles.taskChipText, !selectedTaskId && styles.taskChipTextActive]}>
              Cau hoi chung
            </Text>
          </Pressable>
          {tasks.map((t) => (
            <Pressable
              key={t._id}
              style={[styles.taskChip, selectedTaskId === t._id && styles.taskChipActive]}
              onPress={() => setSelectedTaskId(t._id)}
            >
              <Text
                style={[styles.taskChipText, selectedTaskId === t._id && styles.taskChipTextActive]}
                numberOfLines={1}
              >
                {t.title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <TextInput
          style={styles.input}
          value={questionText}
          onChangeText={setQuestionText}
          placeholder="Dat cau hoi cho Mentor hoac HR..."
          multiline
        />
        <Pressable
          style={[styles.btn, submitting && styles.disabled]}
          onPress={handleAsk}
          disabled={submitting}
        >
          <Text style={styles.btnText}>{submitting ? 'Dang gui...' : 'Gui cau hoi'}</Text>
        </Pressable>
      </View>

      {loading && !refreshing ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={() => load()} />
      ) : questions.length === 0 ? (
        <EmptyView
          title="Chua co cau hoi nao"
          subtitle="Dat cau hoi phia tren neu ban can ho tro trong qua trinh hoi nhap."
        />
      ) : (
        <FlatList
          data={questions}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load({ silent: true })} />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <StatusBadge label={item.status} />
                {item.status === 'OPEN' ? (
                  <Pressable onPress={() => confirmDelete(item._id)}>
                    <Text style={styles.delText}>Xoa</Text>
                  </Pressable>
                ) : null}
              </View>
              {item.taskId?.title ? (
                <Text style={styles.taskTag}>Nhiem vu: {item.taskId.title}</Text>
              ) : null}
              <Text style={styles.qText}>{item.question}</Text>
              {item.answer ? (
                <View style={styles.answerBox}>
                  <Text style={styles.answerLabel}>Phan hoi tu HR / Mentor:</Text>
                  <Text style={styles.answerText}>{item.answer}</Text>
                </View>
              ) : null}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  askBox: {
    padding: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  taskStrip: { flexGrow: 0 },
  taskChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
    marginRight: 6,
    maxWidth: 180,
  },
  taskChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  taskChipText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  taskChipTextActive: { color: '#fff' },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 10,
    minHeight: 54,
    textAlignVertical: 'top',
  },
  btn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '700' },
  list: { padding: 14, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskTag: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  qText: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  answerBox: {
    backgroundColor: COLORS.primarySoft,
    padding: 10,
    borderRadius: 10,
    gap: 4,
  },
  answerLabel: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  answerText: { fontSize: 13, color: COLORS.text },
  delText: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
});
