import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store';
import Avatar from '../components/Avatar';
import { C } from '../theme';

export default function Invitations() {
  const { invitations, getUser, respondInvite } = useApp();
  return (
    <FlatList
      style={{ backgroundColor: C.surface }} data={invitations} keyExtractor={(i) => i.group.id} contentContainerStyle={{ padding: 16 }}
      ListEmptyComponent={<Text style={{ textAlign: 'center', color: C.sub, marginTop: 60 }}>Tidak ada undangan</Text>}
      renderItem={({ item }) => {
        const from = getUser(item.from);
        return (
          <View style={s.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar user={from} size={42} />
              <Text style={s.msg}><Text style={{ fontWeight: '700' }}>@{from.username}</Text> mengundang kamu ke grup <Text style={{ fontWeight: '700' }}>{item.group.name}</Text></Text>
            </View>
            <View style={s.btns}>
              <Pressable style={[s.btn, { backgroundColor: C.green }]} onPress={() => respondInvite(item.group.id, true)}><Text style={s.btnT}>Accept</Text></Pressable>
              <Pressable style={[s.btn, { backgroundColor: C.red }]} onPress={() => respondInvite(item.group.id, false)}><Text style={s.btnT}>Decline</Text></Pressable>
            </View>
          </View>
        );
      }}
    />
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12 },
  msg: { flex: 1, marginLeft: 12, fontSize: 15, color: C.text, lineHeight: 21 },
  btns: { flexDirection: 'row', marginTop: 14 },
  btn: { flex: 1, borderRadius: 10, padding: 11, alignItems: 'center', marginRight: 8 },
  btnT: { color: '#fff', fontWeight: '700' },
});
