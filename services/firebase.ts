import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { createUserWithEmailAndPassword, getAuth, initializeAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { collection, deleteDoc, doc, enableIndexedDbPersistence, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import type { Task } from '@/types/task';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.projectId && config.appId);
const app = firebaseReady ? (getApps()[0] ?? initializeApp(config)) : null;
export const auth = app ? (() => {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    type AuthPersistence = NonNullable<NonNullable<Parameters<typeof initializeAuth>[1]>['persistence']>;
    const getReactNativePersistence = (FirebaseAuth as unknown as {
      getReactNativePersistence: (storage: typeof AsyncStorage) => AuthPersistence;
    }).getReactNativePersistence;
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app);
  }
})() : null;
export const db = app ? getFirestore(app) : null;

if (db && typeof window !== 'undefined') enableIndexedDbPersistence(db).catch(() => undefined);

export async function firebaseLogin(email: string, password: string) {
  if (!auth) return null;
  return (await signInWithEmailAndPassword(auth, email, password)).user;
}

export async function firebaseRegister(name: string, email: string, password: string) {
  if (!auth) return null;
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  return credential.user;
}

export async function firebaseLogout() {
  if (auth) await signOut(auth);
}

export function subscribeAuth(onUser: (user: { uid: string; displayName: string | null; email: string | null } | null) => void) {
  if (!auth) return () => undefined;
  return onAuthStateChanged(auth, onUser);
}

export async function syncTask(uid: string, task: Task) {
  if (!db || uid === 'demo-user') return;
  const firestoreTask = Object.fromEntries(
    Object.entries(task).filter(([, value]) => value !== undefined),
  );
  await setDoc(doc(db, 'users', uid, 'tasks', task.id), firestoreTask);
}

export async function removeRemoteTask(uid: string, id: string) {
  if (!db || uid === 'demo-user') return;
  await deleteDoc(doc(db, 'users', uid, 'tasks', id));
}

export function subscribeTasks(uid: string, onTasks: (tasks: Task[], removedIds: string[]) => void, onError?: (error: Error) => void) {
  if (!db || uid === 'demo-user') return () => undefined;
  return onSnapshot(collection(db, 'users', uid, 'tasks'), snapshot => {
    onTasks(
      snapshot.docs.map(item => item.data() as Task),
      snapshot.docChanges().filter(change => change.type === 'removed').map(change => change.doc.id),
    );
  }, error => onError?.(error));
}
