import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, ToastAndroid, useColorScheme } from 'react-native';
import { AppColors, darkColors, lightColors } from '@/constants/app-theme';
import { cancelReminder, prepareNotifications, scheduleReminder } from '@/services/notifications';
import { firebaseLogin, firebaseLogout, firebaseRegister, firebaseReady, removeRemoteTask, subscribeAuth, subscribeTasks, syncTask } from '@/services/firebase';
import type { AppUser, Task } from '@/types/task';

const STORAGE_KEY = '@fokus/app-state-v1';
const userTasksKey = (uid: string) => `${STORAGE_KEY}/tasks/${uid}`;
const now = new Date();
const dateAt = (days: number, hour: number, minute = 0) => {
  const date = new Date(now); date.setDate(date.getDate() + days); date.setHours(hour, minute, 0, 0); return date.toISOString();
};

const seedTasks: Task[] = [
  { id: '1', title: 'Završiti prezentaciju', notes: 'Finalna verzija i provera slajdova', category: 'Posao', priority: 'Visok', dueAt: dateAt(0, 10, 30), completed: false, pinned: true, order: 0, createdAt: now.toISOString() },
  { id: '2', title: 'Trening u teretani', category: 'Trening', priority: 'Srednji', dueAt: dateAt(0, 18), completed: false, pinned: false, order: 1, createdAt: now.toISOString() },
  { id: '3', title: 'Kupiti namirnice', notes: 'Mleko, voće, povrće', category: 'Privatno', priority: 'Nizak', dueAt: dateAt(0, 19, 30), completed: false, pinned: false, order: 2, createdAt: now.toISOString() },
  { id: '4', title: 'Pročitati 30 stranica', category: 'Škola', priority: 'Srednji', dueAt: dateAt(0, 21), completed: true, pinned: false, order: 3, createdAt: now.toISOString() },
  { id: '5', title: 'Nedeljni pregled ciljeva', category: 'Posao', priority: 'Visok', dueAt: dateAt(1, 9), completed: false, pinned: true, order: 4, createdAt: now.toISOString() },
];

type ThemeMode = 'light' | 'dark' | 'system';
type ContextValue = {
  tasks: Task[]; user: AppUser | null; colors: AppColors; isDark: boolean; theme: ThemeMode; dailyGoal: number; weeklyGoal: number; ready: boolean; firebaseReady: boolean;
  addTask(task: Omit<Task, 'id' | 'createdAt' | 'order' | 'completed'>): Promise<void>;
  updateTask(id: string, patch: Partial<Task>): Promise<void>; deleteTask(id: string): Promise<void>; toggleTask(id: string): Promise<void>;
  reorderTasks(tasks: Task[]): void; setTheme(mode: ThemeMode): void; setGoals(daily: number, weekly: number): void;
  login(email: string, password: string): Promise<void>; register(name: string, email: string, password: string): Promise<void>; logout(): void;
};

const AppContext = createContext<ContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [tasks, setTasks] = useState(firebaseReady ? [] : seedTasks);
  const [user, setUser] = useState<AppUser | null>(firebaseReady ? null : { uid: 'demo-user', name: 'Mila Petrović', email: 'mila@example.com' });
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [dailyGoal, setDailyGoal] = useState(5);
  const [weeklyGoal, setWeeklyGoal] = useState(25);
  const [storageReady, setStorageReady] = useState(false);
  const [authReady, setAuthReady] = useState(!firebaseReady);
  const [hydratedUid, setHydratedUid] = useState<string | null>(null);
  const pendingSyncIds = useRef(new Set<string>());
  const syncWarningShown = useRef(false);
  const ready = storageReady && authReady;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        const saved = JSON.parse(raw);
        if (!firebaseReady && saved.tasks?.length) setTasks(saved.tasks);
        if (!firebaseReady && saved.user !== undefined) setUser(saved.user);
        if (saved.theme) setThemeState(saved.theme);
        if (saved.dailyGoal) setDailyGoal(saved.dailyGoal);
        if (saved.weeklyGoal) setWeeklyGoal(saved.weeklyGoal);
      }
    }).finally(() => setStorageReady(true));
    prepareNotifications().catch(() => undefined);
  }, []);

  useEffect(() => subscribeAuth(remote => {
    setUser(remote ? { uid: remote.uid, name: remote.displayName || remote.email?.split('@')[0] || 'Korisnik', email: remote.email || '' } : null);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, user, theme, dailyGoal, weeklyGoal }));
  }, [tasks, user, theme, dailyGoal, weeklyGoal, ready]);

  useEffect(() => {
    const uid = user?.uid;
    setHydratedUid(null);
    if (!uid) return;
    let unsubscribe: () => void = () => undefined;
    let cancelled = false;

    const start = async () => {
      const cached = await AsyncStorage.getItem(userTasksKey(uid));
      if (cancelled) return;
      if (cached) setTasks(JSON.parse(cached));
      setHydratedUid(uid);

      unsubscribe = subscribeTasks(uid, (remoteTasks, removedIds) => {
        setTasks(current => {
          const remoteById = new Map(remoteTasks.map(task => [task.id, task]));
          const removed = new Set(removedIds.filter(id => !pendingSyncIds.current.has(id)));
          const merged = current.filter(task => !removed.has(task.id)).map(task => remoteById.get(task.id) ?? task);
          const existing = new Set(merged.map(task => task.id));
          remoteTasks.forEach(task => { if (!existing.has(task.id)) merged.push(task); });
          return merged.sort((a, b) => a.order - b.order);
        });
      }, () => {
        if (Platform.OS === 'android' && !syncWarningShown.current) {
          ToastAndroid.show('Firestore nije dostupan — zadaci se čuvaju lokalno', ToastAndroid.LONG);
          syncWarningShown.current = true;
        }
      });
    };

    start().catch(() => undefined);
    return () => { cancelled = true; unsubscribe(); };
  }, [user?.uid]);

  useEffect(() => {
    if (ready && user && hydratedUid === user.uid) AsyncStorage.setItem(userTasksKey(user.uid), JSON.stringify(tasks));
  }, [tasks, user, ready, hydratedUid]);

  const syncWithFallback = useCallback((task: Task) => {
    if (!user || user.uid === 'demo-user') return;
    pendingSyncIds.current.add(task.id);
    syncTask(user.uid, task).then(() => {
      pendingSyncIds.current.delete(task.id);
      syncWarningShown.current = false;
    }).catch(() => {
      if (Platform.OS === 'android' && !syncWarningShown.current) {
        ToastAndroid.show('Sačuvano lokalno — proveri Firestore pravila', ToastAndroid.LONG);
        syncWarningShown.current = true;
      }
    });
  }, [user]);

  const addTask = useCallback(async (draft: Omit<Task, 'id' | 'createdAt' | 'order' | 'completed'>) => {
    const reminder = await scheduleReminder(draft.title, new Date(draft.dueAt)).catch(() => undefined);
    const task: Task = { ...draft, id: `${Date.now()}`, completed: false, order: tasks.length, createdAt: new Date().toISOString(), notificationId: reminder };
    setTasks(current => [task, ...current]);
    syncWithFallback(task);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [tasks.length, syncWithFallback]);

  const updateTask = useCallback(async (id: string, patch: Partial<Task>) => {
    const current = tasks.find(task => task.id === id);
    if (!current) return;
    let notificationId = current.notificationId;
    if (patch.completed === true) {
      await cancelReminder(notificationId).catch(() => undefined);
      notificationId = undefined;
    } else if (patch.dueAt || patch.title) {
      await cancelReminder(notificationId).catch(() => undefined);
      notificationId = await scheduleReminder(patch.title ?? current.title, new Date(patch.dueAt ?? current.dueAt)).catch(() => undefined);
    }
    const updated = { ...current, ...patch, notificationId };
    setTasks(items => items.map(task => task.id === id ? updated : task));
    syncWithFallback(updated);
  }, [tasks, syncWithFallback]);

  const deleteTask = useCallback(async (id: string) => {
    const task = tasks.find(item => item.id === id);
    await cancelReminder(task?.notificationId).catch(() => undefined);
    setTasks(current => current.filter(item => item.id !== id));
    if (user) removeRemoteTask(user.uid, id).catch(() => undefined);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, [tasks, user]);

  const toggleTask = useCallback(async (id: string) => {
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    await updateTask(id, { completed: !task.completed });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [tasks, updateTask]);

  const reorderTasks = useCallback((items: Task[]) => {
    const reordered = items.map((item, order) => ({ ...item, order }));
    const byId = new Map(reordered.map(item => [item.id, item]));
    setTasks(current => current.map(item => byId.get(item.id) ?? item));
    reordered.forEach(syncWithFallback);
  }, [syncWithFallback]);
  const setTheme = useCallback((mode: ThemeMode) => setThemeState(mode), []);
  const setGoals = useCallback((daily: number, weekly: number) => { setDailyGoal(daily); setWeeklyGoal(weekly); }, []);
  const login = useCallback(async (email: string, password: string) => {
    const remote = await firebaseLogin(email, password);
    setUser(remote ? { uid: remote.uid, name: remote.displayName || email.split('@')[0], email: remote.email || email } : { uid: 'demo-user', name: email.split('@')[0] || 'Korisnik', email });
  }, []);
  const register = useCallback(async (name: string, email: string, password: string) => {
    const remote = await firebaseRegister(name, email, password);
    setUser({ uid: remote?.uid || 'demo-user', name, email });
  }, []);
  const logout = useCallback(() => { firebaseLogout().catch(() => undefined); setTasks([]); setUser(null); }, []);
  const isDark = theme === 'dark' || (theme === 'system' && system === 'dark');
  const value = useMemo(() => ({ tasks, user, colors: isDark ? darkColors : lightColors, isDark, theme, dailyGoal, weeklyGoal, ready, firebaseReady, addTask, updateTask, deleteTask, toggleTask, reorderTasks, setTheme, setGoals, login, register, logout }), [tasks, user, isDark, theme, dailyGoal, weeklyGoal, ready, addTask, updateTask, deleteTask, toggleTask, reorderTasks, setTheme, setGoals, login, register, logout]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp mora biti unutar AppProvider-a');
  return value;
}
