import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store';
import MonthCalendar, { DayAgenda } from '../components/MonthCalendar';
import UserSearch from '../components/UserSearch';
import Avatar from '../components/Avatar';
import { C, PALETTE } from '../theme';

export default function GroupDetail({ route, navigation }) {
  const { groups, events, getUser, inviteToGroup, me } = useApp();
  const group = groups.find((g) => g.id === route.params.groupId);
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  React.useLayoutEffect(() => { navigation.setOptions({ title: group?.name || 'Grup' }); }, [group?.name]);
  if (!group) return null;

  const accepted = group.members.filter((m) => m.status === 'accepted').map((m) => m.userId);
  const groupEvents = events.filter((e) => accepted.includes(e.ownerId));
  const colorOf = (e) => PALETTE[accepted.indexOf(e.ownerId) % PALETTE.length];
  const ownerName = (e) => '@' + getUser(e.ownerId).username;
  const statusOf = (id) => { const m = group.members.find((x) => x.userId === id); return !m ? 'none' : m.status === 'accepted' ? 'member' : 'pending'; };

  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <MonthCalendar events={groupEvents} month={month} onMonthChange={setMonth} selected={selected} onSelect={setSelected} colorOf={colorOf} />
      <DayAgenda day={selected} events={groupEvents} colorOf={colorOf} ownerName={ownerName} />

      <View style={s.section}>
        <Text style={s.h}>Undang anggota</Text>
        <UserSearch getStatus={statusOf} onInvite={(id) => inviteToGroup(group.id, id)} />
      </View>

      <View style={s.section}>
        <Text style={s.h}>Anggota ({accepted.length})</Text>
        {group.members.map((m) => {
          const u = getUser(m.userId);
          const idx = accepted.indexOf(m.userId);
          return (
            <View key={m.userId} style={s.row}>
              <Avatar user={u} size={38} />
              <Text style={s.name}>@{u.username}{m.userId === me.id ? ' (kamu)' : ''}</Text>
              {m.status === 'pending'
                ? <Text style={s.pending}>Pending</Text>
                : <View style={[s.swatch, { backgroundColor: PALETTE[idx % PALETTE.length] }]} />}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 16, borderTopWidth: 8, borderColor: C.surface, marginTop: 8, paddingBottom: 8 },
  h: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  name: { flex: 1, marginLeft: 12, fontSize: 15, color: C.text },
  pending: { backgroundColor: '#FEF3C7', color: '#92400E', fontWeight: '600', fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  swatch: { width: 14, height: 14, borderRadius: 7 },
});
