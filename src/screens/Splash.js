import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import { C } from '../theme';

const LOGO = 64, GAP = 12, TEXT_W = 150;
const OFFSET = (LOGO + GAP + TEXT_W) / 2 - LOGO / 2; // menempatkan logo tepat di tengah layar

export default function Splash({ onDone }) {
  const player = useAudioPlayer(require('../../assets/splash.wav'));
  const scale = useRef(new Animated.Value(0.3)).current;
  const rot = useRef(new Animated.Value(0)).current;
  const shift = useRef(new Animated.Value(0)).current;
  const textP = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    try { player.play(); } catch (e) {}
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, { toValue: 1.8, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(rot, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(scale, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(shift, { toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(textP, { toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.delay(600),
    ]).start(() => onDone());
  }, []);

  return (
    <View style={s.root}>
      <Animated.View style={[s.row, { transform: [{ translateX: shift.interpolate({ inputRange: [0, 1], outputRange: [OFFSET, 0] }) }] }]}>
        <Animated.View style={[s.logo, { transform: [{ scale }, { rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
          <Ionicons name="calendar" size={34} color="#fff" />
        </Animated.View>
        <View style={s.textClip}>
          <Animated.Text style={[s.text, { transform: [{ translateX: textP.interpolate({ inputRange: [0, 1], outputRange: [-TEXT_W, 0] }) }] }]}>Kumpul</Animated.Text>
        </View>
      </Animated.View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: LOGO, height: LOGO, borderRadius: 18, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  textClip: { width: TEXT_W, marginLeft: GAP, overflow: 'hidden' },
  text: { fontSize: 38, fontWeight: '800', color: C.primary },
});
