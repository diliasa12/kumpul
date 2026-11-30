import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { DAYS, MONTHS, eventsOnDay, fmtTime, monthGrid, sameDay } from '../utils';

export default function MonthCalendar({ events, month, onMonthChange, selected, onSelect, colorOf }) {
  const cells = monthGrid(month.getFullYear(), month.getMonth());
  const today = new Date();
  const shift = (n) => onMonthChange(new Date(month.getFullYear(), month.getMonth() + n, 1));
  return (
    <View>
      <View style={s.head}>
        <Pressable onPress={() => shift(-1)} hitSlop={12}><Ionicons name="chevron-back" size={26} color={C.text} /></Pressable>
        <Text style={s.title}>{MONTHS[month.getMonth()]} {month.getFullYear()}</Text>
        <Pressable onPress={() => shift(1)} hitSlop={12}><Ionicons name="chevron-forward" size={26} color={C.text} /></Pressable>
      </View>
      <View style={s.week}>{DAYS.map((d) => <Text key={d} style={s.wd}>{d}</Text>)}</View>
      <View style={s.grid}>
        {cells.map((d, i) => {
          const inMonth = d.getMonth() === month.getMonth();
          const evs = eventsOnDay(events, d);
          const isToday = sameDay(d, today), isSel = sameDay(d, selected);
          return (
            <Pressable key={i} style={[s.cell, isSel && s.cellSel]} onPress={() => onSelect(d)}>
              <View style={[s.num, isToday && { backgroundColor: C.primary }]}>
                <Text style={[s.numT, !inMonth && { color: '#B8BDC4' }, isToday && { color: '#fff', fontWeight: '700' }]}>{d.getDate()}</Text>
              </View>
              {evs.slice(0, 2).map((e) => (
                <View key={e.id} style={[s.chip, { backgroundColor: colorOf(e) }]}><Text numberOfLines={1} style={s.chipT}>{e.title}</Text></View>
              ))}
              {evs.length > 2 && <Text style={s.more}>+{evs.length - 2} lagi</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function DayAgenda({ day, events, colorOf, ownerName, onPress }) {
  const list = eventsOnDay(events, day);
  return (
    <View style={{ padding: 16 }}>
      <Text style={s.agendaTitle}>{day.getDate()} {MONTHS[day.getMonth()]} {day.getFullYear()}</Text>
      {list.length === 0 && <Text style={{ color: C.sub, marginTop: 8 }}>Tidak ada jadwal</Text>}
      {list.map((e) => (
        <Pressable key={e.id} onPress={() => onPress && onPress(e)} style={s.item}>
          <View style={[s.bar, { backgroundColor: colorOf(e) }]} />
          <View style={{ flex: 1 }}>
            <Text style={s.itemT}>{e.title}</Text>
            <Text style={s.itemS}>
              {e.allDay ? 'Sepanjang hari' : `${fmtTime(new Date(e.start))} – ${fmtTime(new Date(e.end))}`}
              {ownerName ? `  •  ${ownerName(e)}` : ''}{e.location ? `  •  ${e.location}` : ''}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 20, fontWeight: '700', color: C.text },
  week: { flexDirection: 'row' },
  wd: { width: '14.2857%', textAlign: 'center', color: C.sub, fontSize: 12, paddingBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderColor: C.line },
  cell: { width: '14.2857%', height: 78, borderRightWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.line, paddingHorizontal: 1, paddingTop: 2 },
  cellSel: { backgroundColor: '#E6F2F0' },
  num: { alignSelf: 'center', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  numT: { fontSize: 12, color: C.text },
  chip: { borderRadius: 3, paddingHorizontal: 2, marginBottom: 1 },
  chipT: { color: '#fff', fontSize: 9 },
  more: { fontSize: 9, color: C.sub, textAlign: 'center' },
  agendaTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  item: { flexDirection: 'row', marginTop: 10, backgroundColor: C.surface, borderRadius: 10, overflow: 'hidden' },
  bar: { width: 5 },
  itemT: { fontSize: 15, fontWeight: '600', color: C.text, paddingTop: 10, paddingHorizontal: 12 },
  itemS: { fontSize: 12, color: C.sub, paddingHorizontal: 12, paddingBottom: 10, paddingTop: 2 },
});
