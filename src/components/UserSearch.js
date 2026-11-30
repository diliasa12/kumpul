import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '../store';
import Avatar from './Avatar';
import { C } from '../theme';

// getStatus(userId) -> 'none' | 'pending' | 'member'
export default function UserSearch({ getStatus, onInvite }) {
  const { searchUsers } = useApp();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [done, setDone] = useState(false);
  const term = q.trim().toLowerCase().replace('@', '');

  useEffect(() => {
    if (!term) { setResults([]); setDone(false); return; }
    const t = setTimeout(async () => { setResults(await searchUsers(term)); setDone(true); }, 250);
    return () => clearTimeout(t);
  }, [term]);

  return (
    <View>
      <TextInput style={s.input} placeholder="Cari username" autoCapitalize="none" value={q} onChangeText={setQ} />
      {results.map((u) => {
        const st = getStatus(u.id);
        return (
          <View key={u.id} style={s.row}>
            <Avatar user={u} size={36} />
            <Text style={s.name}>@{u.username}</Text>
            <Pressable disabled={st !== 'none'} onPress={() => onInvite(u.id)} style={[s.btn, st !== 'none' && s.btnOff]}>
              <Text style={[s.btnT, st !== 'none' && { color: C.sub }]}>{st === 'none' ? 'Invite' : st === 'pending' ? 'Pending' : 'Anggota'}</Text>
            </Pressable>
          </View>
        );
      })}
      {!!term && done && results.length === 0 && <Text style={s.empty}>Username tidak ditemukan</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  name: { flex: 1, marginLeft: 10, fontSize: 15, color: C.text },
  btn: { backgroundColor: C.primary, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  btnOff: { backgroundColor: C.surface },
  btnT: { color: '#fff', fontWeight: '600' },
  empty: { color: C.sub, paddingVertical: 10 },
});
