import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { HapticTab } from '@/components/haptic-tab';
import { useApp } from '@/context/app-context';

export default function TabLayout() {
  const { colors } = useApp();
  return <Tabs screenOptions={{ headerShown: false, tabBarButton: HapticTab, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarStyle: [styles.tab, { backgroundColor: colors.tab, borderTopColor: colors.border }], tabBarLabelStyle: styles.label }}>
    <Tabs.Screen name="index" options={{ title: 'Danas', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'checkmark-circle' : 'checkmark-circle-outline'} size={25} color={color} /> }} />
    <Tabs.Screen name="calendar" options={{ title: 'Kalendar', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={23} color={color} /> }} />
    <Tabs.Screen name="stats" options={{ title: 'Statistika', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'bar-chart' : 'bar-chart-outline'} size={23} color={color} /> }} />
    <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={23} color={color} /> }} />
    <Tabs.Screen name="explore" options={{ href: null }} />
  </Tabs>;
}
const styles = StyleSheet.create({ tab: { height: Platform.OS === 'ios' ? 89 : 72, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 25 : 10, borderTopWidth: 1 }, label: { fontWeight: '700', fontSize: 10.5 } });
