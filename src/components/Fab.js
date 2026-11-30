import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';

export default function Fab({ onPress }) {
  return (
    <Pressable onPress={onPress} style={s.fab} accessibilityLabel="Tambah">
      <Ionicons name="add" size={32} color="#fff" />
    </Pressable>
  );
}
const s = StyleSheet.create({
  fab: { position: 'absolute', left: 16, bottom: 16, width: 58, height: 58, borderRadius: 29, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
});
