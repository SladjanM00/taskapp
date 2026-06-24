import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, ToastAndroid, View } from 'react-native';
import { categoryColors } from '@/constants/app-theme';
import { useApp } from '@/context/app-context';
import type { Category, Priority, Task } from '@/types/task';

type Props = { visible: boolean; onClose: () => void; task?: Task | null };
const categories = Object.keys(categoryColors) as Category[];
const priorities: Priority[] = ['Nizak', 'Srednji', 'Visok'];

export function TaskFormModal({ visible, onClose, task }: Props) {
  const { colors, addTask, updateTask } = useApp();
  const [title, setTitle] = useState(''); const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<Category>('Posao'); const [priority, setPriority] = useState<Priority>('Srednji');
  const [dueAt, setDueAt] = useState(new Date(Date.now() + 60 * 60 * 1000)); const [pinned, setPinned] = useState(false);
  const [showPicker, setShowPicker] = useState<'date' | 'time' | null>(null);

  useEffect(() => { if (visible) { setTitle(task?.title ?? ''); setNotes(task?.notes ?? ''); setCategory(task?.category ?? 'Posao'); setPriority(task?.priority ?? 'Srednji'); setDueAt(task ? new Date(task.dueAt) : new Date(Date.now() + 3600000)); setPinned(task?.pinned ?? false); } }, [visible, task]);
  const save = async () => {
    if (!title.trim()) return;
    const data = { title: title.trim(), notes: notes.trim(), category, priority, dueAt: dueAt.toISOString(), pinned };
    if (task) await updateTask(task.id, data); else await addTask(data);
    if (Platform.OS === 'android') ToastAndroid.show(task ? 'Zadatak je izmenjen' : 'Zadatak je dodat', ToastAndroid.SHORT);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={styles.header}><Pressable onPress={onClose}><Text style={[styles.cancel, { color: colors.muted }]}>Otkaži</Text></Pressable><Text style={[styles.heading, { color: colors.text }]}>{task ? 'Izmeni zadatak' : 'Novi zadatak'}</Text><Pressable onPress={save}><Text style={[styles.save, { color: colors.primary }]}>Sačuvaj</Text></Pressable></View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={[styles.label, { color: colors.muted }]}>NAZIV ZADATKA</Text>
          <TextInput autoFocus placeholder="Šta treba da uradiš?" placeholderTextColor={colors.muted} value={title} onChangeText={setTitle} style={[styles.input, styles.titleInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} />
          <Text style={[styles.label, { color: colors.muted }]}>BELEŠKA</Text>
          <TextInput multiline placeholder="Dodaj detalje..." placeholderTextColor={colors.muted} value={notes} onChangeText={setNotes} style={[styles.input, styles.notes, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} />
          <Text style={[styles.label, { color: colors.muted }]}>KATEGORIJA</Text>
          <View style={styles.rowWrap}>{categories.map(item => { const c = categoryColors[item]; const selected = item === category; return <Pressable key={item} onPress={() => setCategory(item)} style={[styles.choice, { backgroundColor: selected ? c.bg : colors.surface, borderColor: selected ? c.fg : colors.border }]}><Ionicons name={c.icon} size={16} color={selected ? c.fg : colors.muted} /><Text style={{ color: selected ? c.fg : colors.text, fontWeight: '700' }}>{item}</Text></Pressable>; })}</View>
          <Text style={[styles.label, { color: colors.muted }]}>PRIORITET</Text>
          <View style={styles.segment}>{priorities.map(item => <Pressable key={item} onPress={() => setPriority(item)} style={[styles.segmentItem, { backgroundColor: priority === item ? colors.primary : colors.surface, borderColor: colors.border }]}><Text style={{ color: priority === item ? '#fff' : colors.text, fontWeight: '700' }}>{item}</Text></Pressable>)}</View>
          <Text style={[styles.label, { color: colors.muted }]}>ROK</Text>
          <View style={styles.dateRow}><Pressable onPress={() => setShowPicker('date')} style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}><Ionicons name="calendar-outline" size={18} color={colors.primary} /><Text style={{ color: colors.text, fontWeight: '700' }}>{dueAt.toLocaleDateString('sr-RS', { day: '2-digit', month: 'short', year: 'numeric' })}</Text></Pressable><Pressable onPress={() => setShowPicker('time')} style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}><Ionicons name="time-outline" size={18} color={colors.primary} /><Text style={{ color: colors.text, fontWeight: '700' }}>{dueAt.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })}</Text></Pressable></View>
          {showPicker && <DateTimePicker value={dueAt} mode={showPicker} minimumDate={new Date()} onChange={(_, value) => { if (Platform.OS !== 'ios') setShowPicker(null); if (value) setDueAt(value); }} />}
          <View style={[styles.pinRow, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.pinTitle}><View style={[styles.pinIcon, { backgroundColor: colors.primarySoft }]}><Ionicons name="pin-outline" size={18} color={colors.primary} /></View><View><Text style={{ color: colors.text, fontWeight: '700' }}>Zakači zadatak</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>Prikaži ga na vrhu liste</Text></View></View><Switch value={pinned} onValueChange={setPinned} trackColor={{ true: colors.primary }} /></View>
          <Pressable onPress={save} style={[styles.primary, { backgroundColor: colors.primary }]}><Ionicons name="checkmark-circle-outline" color="#fff" size={21} /><Text style={styles.primaryText}>{task ? 'Sačuvaj izmene' : 'Dodaj zadatak'}</Text></Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 }, header: { paddingTop: Platform.OS === 'ios' ? 20 : 46, height: Platform.OS === 'ios' ? 70 : 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }, cancel: { fontSize: 15 }, heading: { fontWeight: '800', fontSize: 17 }, save: { fontSize: 15, fontWeight: '800' }, body: { padding: 20, paddingBottom: 50 },
  label: { fontSize: 11, letterSpacing: 1.2, fontWeight: '800', marginBottom: 9, marginTop: 17 }, input: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, fontSize: 15 }, titleInput: { height: 56, fontWeight: '700' }, notes: { minHeight: 88, paddingTop: 15, textAlignVertical: 'top' }, rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 }, choice: { flexDirection: 'row', gap: 7, alignItems: 'center', paddingVertical: 11, paddingHorizontal: 14, borderRadius: 13, borderWidth: 1 }, segment: { flexDirection: 'row', gap: 8 }, segmentItem: { flex: 1, paddingVertical: 12, borderRadius: 13, alignItems: 'center', borderWidth: 1 }, dateRow: { flexDirection: 'row', gap: 9 }, dateButton: { flex: 1, minHeight: 50, borderRadius: 14, borderWidth: 1, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' }, pinRow: { marginTop: 20, padding: 14, borderRadius: 16, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, pinTitle: { flexDirection: 'row', alignItems: 'center', gap: 11 }, pinIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, primary: { height: 56, borderRadius: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 28 }, primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
