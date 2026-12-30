import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getCurrentApiBaseUrl, setApiBaseUrl } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import { COLORS } from '../theme';

const DEPARTMENTS = [
  'Kỹ thuật Phần mềm',
  'Thiết kế Sản phẩm',
  'Nhân sự & Văn hóa',
  'An toàn Thông tin',
];

export function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [email, setEmail] = useState('minh.quan@onboardflow.local');
  const [password, setPassword] = useState('Employee@123');
  const [apiUrl, setApiUrl] = useState(getCurrentApiBaseUrl());
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      setError('Vui long nhap day du email va mat khau.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Vui long nhap ho va ten.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await setApiBaseUrl(apiUrl);
      if (mode === 'register') {
        await signUp({
          name: name.trim(),
          email: email.trim(),
          password,
          department: department.trim() || 'Engineering',
        });
      } else {
        await signIn(email.trim(), password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.brand}>OnboardFlow</Text>
          <Text style={styles.subtitle}>Lo trinh hoi nhap danh cho nhan vien moi</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => {
                setMode('login');
                setError(null);
              }}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                Dang nhap
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tab, mode === 'register' && styles.tabActive]}
              onPress={() => {
                setMode('register');
                setEmail('');
                setPassword('');
                setError(null);
              }}
            >
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                Dang ky
              </Text>
            </Pressable>
          </View>

          {mode === 'register' ? (
            <>
              <Text style={styles.label}>Ho va ten *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Nguyen Minh Khoi"
              />
              <Text style={styles.label}>Chon bo phan nhan vien *</Text>
              <View style={styles.deptGrid}>
                {DEPARTMENTS.map((dept) => (
                  <Pressable
                    key={dept}
                    style={[styles.deptChip, department === dept && styles.deptChipActive]}
                    onPress={() => setDepartment(dept)}
                  >
                    <Text
                      style={[
                        styles.deptChipText,
                        department === dept && styles.deptChipTextActive,
                      ]}
                    >
                      {dept}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          <Text style={styles.label}>Email cong ty *</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="minh.quan@onboardflow.local"
          />

          <Text style={styles.label}>Mat khau *</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Toi thieu 6 ky tu"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.btn, submitting && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>
                {mode === 'register' ? 'Tao tai khoan moi' : 'Dang nhap'}
              </Text>
            )}
          </Pressable>

          {mode === 'login' ? (
            <View style={styles.demoRow}>
              <Pressable
                style={styles.chip}
                onPress={() => {
                  setEmail('minh.quan@onboardflow.local');
                  setPassword('Employee@123');
                }}
              >
                <Text style={styles.chipText}>Demo NV Quan</Text>
              </Pressable>
              <Pressable
                style={styles.chip}
                onPress={() => {
                  setEmail('ngoc.mai@onboardflow.local');
                  setPassword('Employee@123');
                }}
              >
                <Text style={styles.chipText}>Demo NV Mai</Text>
              </Pressable>
            </View>
          ) : null}

          <Pressable onPress={() => setShowApiConfig((v) => !v)} style={styles.linkBtn}>
            <Text style={styles.linkText}>
              {showApiConfig ? 'An cau hinh API URL' : 'Cau hinh may chu API (LAN / HTTPS)'}
            </Text>
          </Pressable>

          {showApiConfig ? (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.label}>API Base URL</Text>
              <TextInput
                style={styles.input}
                value={apiUrl}
                onChangeText={setApiUrl}
                autoCapitalize="none"
                placeholder="https://your-host.example/api"
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 22 },
  logo: { width: 76, height: 76, borderRadius: 20, marginBottom: 12 },
  brand: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.muted, marginTop: 4, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 4,
  },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.surface },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  tabTextActive: { color: COLORS.primary },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
    backgroundColor: COLORS.surfaceAlt,
  },
  error: { color: COLORS.danger, fontSize: 13, fontWeight: '600' },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  demoRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  chip: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  linkBtn: { marginTop: 8, alignItems: 'center' },
  linkText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  deptGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  deptChip: {
    width: '48%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  deptChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  deptChipText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  deptChipTextActive: { color: COLORS.primary, fontWeight: '700' },
});
