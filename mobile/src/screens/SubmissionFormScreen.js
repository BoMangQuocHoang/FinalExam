import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LoadingView } from '../components/StateViews';
import * as onboardingService from '../services/onboardingService';
import { COLORS } from '../theme';

export function SubmissionFormScreen({ route, navigation }) {
  const { taskId, submissionId } = route.params || {};
  const isEdit = Boolean(submissionId);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [evidenceNote, setEvidenceNote] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [employeeConfirmed, setEmployeeConfirmed] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const sub = await onboardingService.getSubmission(submissionId);
        setEvidenceNote(sub.evidenceNote || '');
        setEvidenceUrl(sub.evidenceUrl || '');
        setEmployeeConfirmed(Boolean(sub.employeeConfirmed));
      } catch (err) {
        setFormError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [isEdit, submissionId]);

  async function handleSave(submitImmediately) {
    if (submitImmediately && !evidenceNote.trim()) {
      setFormError('Vui long nhap mo ta minh chung truoc khi gui.');
      return;
    }
    if (submitImmediately && !employeeConfirmed) {
      setFormError('Vui long bat xac nhan da hoan thanh nhiem vu.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      let saved;
      if (isEdit) {
        saved = await onboardingService.updateSubmission(submissionId, {
          evidenceNote,
          evidenceUrl,
          employeeConfirmed,
        });
      } else {
        saved = await onboardingService.createSubmission({
          taskId,
          evidenceNote,
          evidenceUrl,
          employeeConfirmed,
        });
      }

      if (submitImmediately) {
        await onboardingService.submitSubmission(saved._id);
        Alert.alert('Thanh cong', 'Da gui minh chung de HR/Mentor nghiem thu.');
      } else {
        Alert.alert('Da luu nhap', 'Ban co the tiep tuc chinh sua hoac gui sau.');
      }
      navigation.replace('SubmissionDetail', { submissionId: saved._id });
    } catch (err) {
      // Keep form state intact on network or validation failure
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingView />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.heading}>
          {isEdit ? 'Chinh sua minh chung nhap' : 'Nop minh chung hoi nhap'}
        </Text>

        <Text style={styles.label}>Mo ta ket qua / minh chung *</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={evidenceNote}
          onChangeText={setEvidenceNote}
          multiline
          numberOfLines={4}
          placeholder="VD: Da kich hoat 2FA va hoan thanh thiet lap SSH key..."
        />

        <Text style={styles.label}>Lien ket minh chung (PR / Anh / Tai lieu)</Text>
        <TextInput
          style={styles.input}
          value={evidenceUrl}
          onChangeText={setEvidenceUrl}
          autoCapitalize="none"
          placeholder="https://intra.onboardflow.local/evidence/..."
        />

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Toi xac nhan da hoan thanh nhiem vu nay</Text>
          <Switch value={employeeConfirmed} onValueChange={setEmployeeConfirmed} />
        </View>

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <View style={styles.btnRow}>
          <Pressable
            style={[styles.secondaryBtn, saving && styles.disabled]}
            onPress={() => handleSave(false)}
            disabled={saving}
          >
            <Text style={styles.secondaryText}>Luu nhap</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryBtn, saving && styles.disabled]}
            onPress={() => handleSave(true)}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryText}>Gui nghiem thu</Text>
            )}
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  heading: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.surfaceAlt,
    fontSize: 14,
  },
  textarea: { minHeight: 96, textAlignVertical: 'top' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 4,
  },
  switchLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
  error: { color: COLORS.danger, fontSize: 13, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryText: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  disabled: { opacity: 0.6 },
});
