import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '@/context/app-context';

export function AuthScreen() {
  const { colors, login, register, firebaseReady } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login'); const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const submit = async () => { if (!email || password.length < 6 || (mode === 'register' && !name)) { setError('Popuni sva polja. Lozinka mora imati najmanje 6 karaktera.'); return; } setLoading(true); setError(''); try { if (mode === 'login') await login(email, password); else await register(name, email, password); } catch (e) { setError(e instanceof Error ? e.message : 'Prijava nije uspela.'); } finally { setLoading(false); } };
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.root, { backgroundColor: colors.background }]}>
    <View style={[styles.logo, { backgroundColor: colors.primary }]}><Ionicons name="checkmark-done" size={33} color="#fff" /></View>
    <Text style={[styles.brand, { color: colors.text }]}>Fokus</Text><Text style={[styles.tagline, { color: colors.muted }]}>Tvoj dan, jasno organizovan.</Text>
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{mode === 'login' ? 'Dobro došli nazad' : 'Kreiraj nalog'}</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>{firebaseReady ? 'Nastavi sa svojim nalogom' : 'Demo režim • Firebase ključevi nisu postavljeni'}</Text>
      {mode === 'register' && <TextInput value={name} onChangeText={setName} placeholder="Ime i prezime" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} />}
      <TextInput autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="Email adresa" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} />
      <TextInput secureTextEntry value={password} onChangeText={setPassword} placeholder="Lozinka" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]} />
      {!!error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}
      <Pressable disabled={loading} onPress={submit} style={[styles.button, { backgroundColor: colors.primary }]}><Text style={styles.buttonText}>{loading ? 'Sačekaj...' : mode === 'login' ? 'Prijavi se' : 'Registruj se'}</Text><Ionicons name="arrow-forward" size={19} color="#fff" /></Pressable>
      <Pressable onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}><Text style={[styles.switch, { color: colors.muted }]}>{mode === 'login' ? 'Nemaš nalog? ' : 'Već imaš nalog? '}<Text style={{ color: colors.primary, fontWeight: '800' }}>{mode === 'login' ? 'Registruj se' : 'Prijavi se'}</Text></Text></Pressable>
    </View>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ root: { flex: 1, justifyContent: 'center', padding: 24 }, logo: { width: 62, height: 62, borderRadius: 20, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }, brand: { textAlign: 'center', fontSize: 32, fontWeight: '900', marginTop: 15 }, tagline: { textAlign: 'center', marginTop: 4, marginBottom: 30 }, card: { borderRadius: 26, borderWidth: 1, padding: 22, gap: 13 }, title: { fontSize: 21, fontWeight: '900' }, subtitle: { fontSize: 13, marginBottom: 6 }, input: { height: 54, borderWidth: 1, borderRadius: 15, paddingHorizontal: 16, fontSize: 15 }, error: { fontSize: 12, lineHeight: 17 }, button: { height: 54, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 4 }, buttonText: { color: '#fff', fontSize: 15, fontWeight: '800' }, switch: { textAlign: 'center', marginTop: 5, fontSize: 13 } });
