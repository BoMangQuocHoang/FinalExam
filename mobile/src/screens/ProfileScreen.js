import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getAssetUrl, getCurrentApiBaseUrl, setApiBaseUrl } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import * as onboardingService from '../services/onboardingService';
import { COLORS } from '../theme';

export function ProfileScreen() {
  const { user, signOut, refreshProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [apiUrl, setApiUrl] = useState(getCurrentApiBaseUrl());
  const [saving, setSaving] = useState(false);

  const avatarUrl = getAssetUrl(user?.avatarUrl);

  async function handleUpdateName() {
    if (!name.trim()) {
      Alert.alert('Loi', 'Ho ten khong duoc de trong.');
      return;
    }
    setSaving(true);
    try {
      await onboardingService.updateProfile(name.trim());
      await refreshProfile();
      Alert.alert('Thanh cong', 'Da cap nhat ho so ca nhan.');
    } catch (err) {
      Alert.alert('Loi', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveApiUrl() {
    await setApiBaseUrl(apiUrl);
    Alert.alert('Da luu', `API URL hien tai: ${getCurrentApiBaseUrl()}`);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.header}>
          {avatarUrl ? <Image source={{ uri: avatarUrl }} style={styles.avatar} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.meta}>
              {user?.jobTitle} • {user?.department}
            </Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>

        <Text style={styles.label}>Cap nhat ho ten</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />
        <Pressable style={styles.primaryBtn} onPress={handleUpdateName} disabled={saving}>
          <Text style={styles.primaryText}>{saving ? 'Dang luu...' : 'Luu ho so'}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>May chu API (HTTPS / LAN)</Text>
        <TextInput
          style={styles.input}
          value={apiUrl}
          onChangeText={setApiUrl}
          autoCapitalize="none"
        />
        <Pressable style={styles.secondaryBtn} onPress={handleSaveApiUrl}>
          <Text style={styles.secondaryText}>Ap dung API URL</Text>
        </Pressable>
      </View>

      <Pressable style={styles.logoutBtn} onPress={signOut}>
        <Text style={styles.logoutText}>Dang xuat</Text>
      </Pressable>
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
  header: { flexDirection: 'row', gap: 14, alignItems: 'center', marginBottom: 6 },
  avatar: { width: 64, height: 64, borderRadius: 16 },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  meta: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  email: { fontSize: 12, color: COLORS.muted },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.surfaceAlt,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryText: { color: COLORS.text, fontWeight: '700' },
  logoutBtn: {
    backgroundColor: COLORS.dangerSoft,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 15 },
});
