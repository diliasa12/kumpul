import React, { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store';
import Avatar from '../components/Avatar';
import Fab from '../components/Fab';
import UserSearch from '../components/UserSearch';
import { C } from '../theme';

export default function Groups({ navigation }) {
  const { myGroups, getUser, createGroup } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [invited, setInvited] = useState([]);
  const close = () => { setOpen(false); setName(''); setInvited([]); };

  return (
    <View style={{ flex: 1, backgroundColor: C.surface }}>
      <FlatList
        data={myGroups} keyExtractor={(g) => g.id} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.sub, marginTop: 60 }}>Belum ada grup. Tekan + untuk membuat grup.</Text>}
        renderItem={({ item: g }) => {
          const members = g.members.filter((m) => m.status === 'accepted');
          return (
            <Pressable style={s.card} onPress={() => navigation.navigate('GroupDetail', { groupId: g.id })}>
              <View style={s.top}>
                <Text style={s.name} numberOfLines={1}>{g.name}</Text>
                <Text style={s.count}>{members.length} anggota</Text>
              </View>
              <View style={s.avatars}>
                {members.slice(0, 3).map((m, i) => (
                  <Avatar key={m.userId} user={getUser(m.userId)} size={36} style={{ marginLeft: i ? -10 : 0, borderWidth: 2, borderColor: '#fff' }} />
                ))}
                {members.length > 3 && <Text style={s.dots}>...</Text>}
              </View>
            </Pressable>
          );
        }}
      />
      <Fab onPress={() => setOpen(true)} />
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <View style={s.mTop}>
          <Pressable onPress={close} hitSlop={12}><Ionicons name="close" size={28} color={C.text} /></Pressable>
          <Text style={s.mTitle}>Buat grup</Text>
          <View style={{ width: 28 }} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          <Text style={s.label}>Nama grup</Text>
          <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Contoh: Tim Skripsi" />
          <Text style={[s.label, { marginTop: 20 }]}>Anggota</Text>
          <UserSearch getStatus={(id) => (invited.includes(id) ? 'pending' : 'none')} onInvite={(id) => setInvited((l) => [...l, id])} />
          {invited.length > 0 && <Text style={[s.label, { marginTop: 20 }]}>Daftar undangan</Text>}
          {invited.map((id) => (
            <View key={id} style={s.invRow}>
              <Avatar user={getUser(id)} size={34} />
              <Text style={{ flex: 1, marginLeft: 10, fontSize: 15 }}>@{getUser(id).username}</Text>
              <Text style={s.pending}>Pending</Text>
            </View>
          ))}
          <Pressable disabled={!name.trim()} style={[s.create, !name.trim() && { opacity: 0.4 }]} onPress={() => { createGroup(name.trim(), invited); close(); }}>
            <Text style={s.createT}>Buat grup</Text>
          </Pressable>
        </ScrollView>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { flex: 1, fontSize: 17, fontWeight: '700', color: C.text, marginRight: 8 },
  count: { color: C.sub, fontSize: 13 },
  avatars: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  dots: { marginLeft: 8, fontSize: 20, color: C.sub, fontWeight: '700' },
  mTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 36, paddingBottom: 10, borderBottomWidth: 1, borderColor: C.line },
  mTitle: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 12, fontSize: 15 },
  invRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  pending: { backgroundColor: '#FEF3C7', color: '#92400E', fontWeight: '600', fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  create: { backgroundColor: C.primary, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 30 },
  createT: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
