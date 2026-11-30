import React from 'react';
import { Image, Text, View } from 'react-native';
import { PALETTE } from '../theme';

export default function Avatar({ user, size = 40, style }) {
  const base = { width: size, height: size, borderRadius: size / 2 };
  if (user.avatar) return <Image source={{ uri: user.avatar }} style={[base, style]} />;
  const bg = PALETTE[(user.username.charCodeAt(0) || 0) % PALETTE.length];
  return (
    <View style={[base, { backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.42 }}>{user.username[0]?.toUpperCase()}</Text>
    </View>
  );
}
