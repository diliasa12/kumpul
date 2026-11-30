import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../store';
import MonthCalendar, { DayAgenda } from '../components/MonthCalendar';
import EventForm from '../components/EventForm';
import Fab from '../components/Fab';

export default function Home() {
  const { events, me, addEvent, updateEvent, deleteEvent } = useApp();
  const mine = events.filter((e) => e.ownerId === me.id);
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [form, setForm] = useState({ open: false, event: null });
  const colorOf = (e) => e.color;
  const close = () => setForm({ open: false, event: null });

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <MonthCalendar events={mine} month={month} onMonthChange={setMonth} selected={selected} onSelect={setSelected} colorOf={colorOf} />
        <DayAgenda day={selected} events={mine} colorOf={colorOf} onPress={(e) => setForm({ open: true, event: e })} />
      </ScrollView>
      <Fab onPress={() => setForm({ open: true, event: null })} />
      <EventForm
        visible={form.open} event={form.event} defaultDate={selected} onClose={close}
        onSave={(d) => { form.event ? updateEvent(form.event.id, d) : addEvent(d); close(); }}
        onDelete={() => { deleteEvent(form.event.id); close(); }}
      />
    </View>
  );
}
