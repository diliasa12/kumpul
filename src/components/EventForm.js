import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { C, PALETTE } from '../theme';
import { fmtDate, fmtTime, startOfDay } from '../utils';

const nextHour = (d) => { const x = new Date(d); x.setHours(new Date().getHours() + 1, 0, 0, 0); return x; };

export default function EventForm({ visible, onClose, event, defaultDate, onSave, onDelete }) {
  const [title, setTitle] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [start, setStart] = useState(new Date());
  const [end, setEnd] = useState(new Date());
  const [color, setColor] = useState(PALETTE[0]);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [picker, setPicker] = useState(null); // { which, mode }

  useEffect(() => {
    if (!visible) return;
    setPicker(null);
    if (event) {
      setTitle(event.title); setAllDay(event.allDay); setStart(new Date(event.start));
      setEnd(event.allDay ? new Date(new Date(event.end).getTime() - 86400000) : new Date(event.end));
      setColor(event.color); setLocation(event.location || ''); setDescription(event.description || '');
    } else {
      const s = nextHour(defaultDate || new Date());
      setTitle(''); setAllDay(false); setStart(s); setEnd(new Date(s.getTime() + 3600000));
      setColor(PALETTE[0]); setLocation(''); setDescription('');
    }
  }, [visible, event, defaultDate]);

  const onPick = (e, date) => {
    if (Platform.OS === 'android') setPicker(null);
    if (e.type === 'dismissed' || !date || !picker) return;
    if (picker.which === 'start') {
      const dur = end.getTime() - start.getTime();
      setStart(date); setEnd(new Date(date.getTime() + Math.max(dur, 0)));
    } else {
      setEnd(date < start ? new Date(start) : date);
    }
  };

  const save = () => {
    const s = allDay ? startOfDay(start) : start;
    const e = allDay ? new Date(startOfDay(end).getTime() + 86400000) : end;
    onSave({ title: title.trim() || '(Tanpa judul)', allDay, start: s.toISOString(), end: e.toISOString(), color, location, description });
  };

  const Field = ({ which, d }) => (
    <View style={s.fieldRow}>
      <Text style={s.fieldLabel}>{which === 'start' ? 'Mulai' : 'Selesai'}</Text>
      <Pressable onPress={() => setPicker({ which, mode: 'date' })}><Text style={s.fieldVal}>{fmtDate(d)}</Text></Pressable>
      {!allDay && <Pressable onPress={() => setPicker({ which, mode: 'time' })}><Text style={[s.fieldVal, { marginLeft: 14 }]}>{fmtTime(d)}</Text></Pressable>}
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.top}>
        <Pressable onPress={onClose} hitSlop={12}><Ionicons name="close" size={28} color={C.text} /></Pressable>
        <Pressable onPress={save} style={s.save}><Text style={s.saveT}>Simpan</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <TextInput style={s.title} placeholder="Tambahkan judul" value={title} onChangeText={setTitle} />
        <View style={s.fieldRow}>
          <Ionicons name="time-outline" size={20} color={C.sub} />
          <Text style={[s.fieldLabel, { flex: 1 }]}>Sepanjang hari</Text>
          <Switch value={allDay} onValueChange={setAllDay} trackColor={{ true: C.primary }} />
        </View>
        <Field which="start" d={start} />
        <Field which="end" d={end} />
        {picker && (
          <View>
            <DateTimePicker value={picker.which === 'start' ? start : end} mode={picker.mode} is24Hour display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onPick} />
            {Platform.OS === 'ios' && <Pressable onPress={() => setPicker(null)}><Text style={s.done}>Selesai memilih</Text></Pressable>}
          </View>
        )}
        <View style={s.fieldRow}>
          <Ionicons name="location-outline" size={20} color={C.sub} />
          <TextInput style={s.input} placeholder="Tambahkan lokasi" value={location} onChangeText={setLocation} />
        </View>
        <View style={s.fieldRow}>
          <Ionicons name="reorder-three-outline" size={20} color={C.sub} />
          <TextInput style={s.input} placeholder="Tambahkan deskripsi" value={description} onChangeText={setDescription} multiline />
        </View>
        <View style={s.fieldRow}>
          <Ionicons name="color-palette-outline" size={20} color={C.sub} />
          <View style={{ flexDirection: 'row', marginLeft: 12, flexWrap: 'wrap' }}>
            {PALETTE.map((c) => (
              <Pressable key={c} onPress={() => setColor(c)} style={[s.dot, { backgroundColor: c }, color === c && s.dotSel]} />
            ))}
          </View>
        </View>
        {event && (
          <Pressable onPress={onDelete} style={s.del}><Ionicons name="trash-outline" size={18} color={C.red} /><Text style={s.delT}>Hapus jadwal</Text></Pressable>
        )}
      </ScrollView>
    </Modal>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 36, paddingBottom: 10, borderBottomWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  save: { backgroundColor: C.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  saveT: { color: '#fff', fontWeight: '700' },
  title: { fontSize: 24, paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line, marginBottom: 6, color: C.text },
  fieldRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  fieldLabel: { fontSize: 15, color: C.text, marginLeft: 12, width: 70 },
  fieldVal: { fontSize: 15, color: C.text },
  input: { flex: 1, marginLeft: 12, fontSize: 15 },
  dot: { width: 28, height: 28, borderRadius: 14, margin: 4 },
  dotSel: { borderWidth: 3, borderColor: '#fff', elevation: 3, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 3 },
  done: { textAlign: 'center', color: C.primary, fontWeight: '700', padding: 10 },
  del: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 30, padding: 12 },
  delT: { color: C.red, fontWeight: '600', marginLeft: 6 },
});
