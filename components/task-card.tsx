import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActionSheetIOS, Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { categoryColors } from '@/constants/app-theme';
import { useApp } from '@/context/app-context';
import type { Task } from '@/types/task';

type Props = { task: Task; onEdit: () => void; onLongPress?: () => void; drag?: () => void; isActive?: boolean };

export function TaskCard({ task, onEdit, onLongPress, drag, isActive }: Props) {
  const { colors, toggleTask, updateTask, deleteTask } = useApp();
  const category = categoryColors[task.category];
  const dueDate = new Date(task.dueAt);
  const isToday = dueDate.toDateString() === new Date().toDateString();
  const time = `${isToday ? '' : `${dueDate.toLocaleDateString('sr-RS', { day: '2-digit', month: 'short' })} • `}${dueDate.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })}`;
  const showActions = () => {
    const remove = () => Alert.alert('Obriši zadatak?', 'Ovu akciju nije moguće poništiti.', [{ text: 'Otkaži', style: 'cancel' }, { text: 'Obriši', style: 'destructive', onPress: () => deleteTask(task.id) }]);
    if (Platform.OS === 'ios') ActionSheetIOS.showActionSheetWithOptions({ options: ['Otkaži', 'Izmeni', task.pinned ? 'Otkači' : 'Zakači', 'Obriši'], cancelButtonIndex: 0, destructiveButtonIndex: 3 }, index => { if (index === 1) onEdit(); if (index === 2) updateTask(task.id, { pinned: !task.pinned }); if (index === 3) remove(); });
    else Alert.alert(task.title, undefined, [{ text: 'Izmeni', onPress: onEdit }, { text: task.pinned ? 'Otkači' : 'Zakači', onPress: () => updateTask(task.id, { pinned: !task.pinned }) }, { text: 'Obriši', style: 'destructive', onPress: remove }, { text: 'Otkaži', style: 'cancel' }]);
    onLongPress?.();
  };
  return (
    <Pressable onPress={onEdit} onLongPress={showActions} style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: isActive ? colors.primary : colors.border, shadowColor: colors.shadow, opacity: pressed ? .85 : 1, transform: [{ scale: isActive ? 1.02 : 1 }] }]}>
      <Pressable hitSlop={10} onPress={() => toggleTask(task.id)} style={[styles.check, { borderColor: task.completed ? colors.primary : colors.border, backgroundColor: task.completed ? colors.primary : 'transparent' }]}>
        {task.completed && <Ionicons name="checkmark" size={15} color="#fff" />}
      </Pressable>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={[styles.title, { color: colors.text, textDecorationLine: task.completed ? 'line-through' : 'none', opacity: task.completed ? .5 : 1 }]}>{task.title}</Text>
          {task.pinned && <Ionicons name="pin" size={14} color={colors.primary} />}
        </View>
        <View style={styles.meta}>
          <View style={[styles.category, { backgroundColor: category.bg }]}><Ionicons name={category.icon} size={12} color={category.fg} /><Text style={[styles.categoryText, { color: category.fg }]}>{task.category}</Text></View>
          <View style={[styles.dot, { backgroundColor: task.priority === 'Visok' ? colors.danger : task.priority === 'Srednji' ? colors.warning : colors.success }]} />
          <Ionicons name="time-outline" size={14} color={colors.muted} /><Text style={[styles.time, { color: colors.muted }]}>{time}</Text>
        </View>
      </View>
      <Pressable hitSlop={10} onLongPress={drag} onPress={showActions} style={styles.more}><Ionicons name={drag ? 'reorder-three-outline' : 'ellipsis-horizontal'} size={23} color={colors.muted} /></Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 78, borderRadius: 20, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 11, shadowOpacity: .05, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  check: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 13 },
  content: { flex: 1, gap: 9 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 }, title: { fontSize: 15.5, fontWeight: '700', flexShrink: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 }, category: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 7, paddingVertical: 4, paddingHorizontal: 7 }, categoryText: { fontSize: 11, fontWeight: '700' },
  dot: { width: 6, height: 6, borderRadius: 3, marginLeft: 3 }, time: { fontSize: 12, fontWeight: '600' }, more: { paddingLeft: 9, paddingVertical: 15 },
});
