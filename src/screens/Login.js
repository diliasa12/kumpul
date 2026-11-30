import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '../store';
import { C } from '../theme';

export default function Login() {
  const { signIn, signUp } = useApp();
  const [up, setUp] = useState(false);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const u = name.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(u)) return setErr('Username 3–20 karakter: huruf kecil, angka, atau _');
    if (pw.length < 6) return setErr('Password minimal 6 karakter');
    setBusy(true); setErr('');
    const msg = await (up ? signUp : signIn)(u, pw);
    setBusy(false);
    if (msg) setErr(msg);
  };

  return (
    <View style={s.root}>
      <Text style={s.h}>{up ? 'Daftar di Kumpul' : 'Masuk ke Kumpul'}</Text>
      <Text style={s.p}>Tentukan jadwal bareng teman dengan lebih mudah.</Text>
      <TextInput style={s.input} value={name} onChangeText={setName} autoCapitalize="none" placeholder="Username" />
      <TextInput style={[s.input, { marginTop: 12 }]} value={pw} onChangeText={setPw} secureTextEntry placeholder="Password" />
      {!!err && <Text style={s.err}>{err}</Text>}
      <Pressable style={s.btn} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnT}>{up ? 'Daftar' : 'Masuk'}</Text>}
      </Pressable>
      <Pressable onPress={() => { setUp(!up); setErr(''); }}>
        <Text style={s.switch}>{up ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 28 },
  h: { fontSize: 28, fontWeight: '800', color: C.text },
  p: { color: C.sub, marginTop: 6, marginBottom: 28 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, fontSize: 16 },
  err: { color: C.red, marginTop: 12 },
  btn: { backgroundColor: C.primary, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 16 },
  btnT: { color: '#fff', fontWeight: '700', fontSize: 16 },
  switch: { color: C.primary, textAlign: 'center', marginTop: 20, fontWeight: '600' },
});
