import AsyncStorage from '@react-native-async-storage/async-storage';

function keyForUser(userId) {
  return `onboardflow_favorites_${userId}`;
}

export async function getFavorites(userId) {
  if (!userId) return [];
  const raw = await AsyncStorage.getItem(keyForUser(userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function toggleFavorite(userId, taskId) {
  const current = await getFavorites(userId);
  const exists = current.includes(taskId);
  const next = exists ? current.filter((id) => id !== taskId) : [...current, taskId];
  await AsyncStorage.setItem(keyForUser(userId), JSON.stringify(next));
  return next;
}
