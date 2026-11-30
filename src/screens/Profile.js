import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../store";
import Avatar from "../components/Avatar";
import { C } from "../theme";

export default function Profile() {
  const { me, setAvatar, updateUsername, signOut } = useApp();
  const [name, setName] = useState(me.username);
  useEffect(() => setName(me.username), [me.username]);

  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (!r.canceled) await setAvatar(r.assets[0].base64, r.assets[0].mimeType);
  };
  const save = async () => {
    const n = name.trim().toLowerCase();
    const err = await updateUsername(n);
    Alert.alert(
      err ? "Gagal" : "Tersimpan",
      err || "Username berhasil diubah.",
    );
  };

  return (
    <View style={s.root}>
      <Pressable onPress={pickPhoto} style={{ alignSelf: "center" }}>
        <Avatar user={me} size={110} />
        <View style={s.cam}>
          <Ionicons name="camera" size={18} color="#fff" />
        </View>
      </Pressable>
      <Text style={s.hint}>Ketuk foto untuk mengganti</Text>
      <Text style={s.label}>Username</Text>
      <TextInput
        style={s.input}
        value={name}
        onChangeText={setName}
        autoCapitalize="none"
      />
      <Pressable style={s.save} onPress={save}>
        <Text style={s.saveT}>Simpan username</Text>
      </Pressable>
      <Pressable style={s.logout} onPress={signOut}>
        <Ionicons name="log-out-outline" size={20} color={C.red} />
        <Text style={s.logoutT}>Keluar</Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff", padding: 24, paddingTop: 36 },
  cam: {
    position: "absolute",
    right: 2,
    bottom: 2,
    backgroundColor: C.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  hint: { textAlign: "center", color: C.sub, marginTop: 8, marginBottom: 30 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: C.text },
  input: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  save: {
    backgroundColor: C.primary,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 16,
  },
  saveT: { color: "#fff", fontWeight: "700", fontSize: 15 },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    padding: 14,
    borderWidth: 1,
    borderColor: C.red,
    borderRadius: 12,
  },
  logoutT: { color: C.red, fontWeight: "700", marginLeft: 6, fontSize: 15 },
});
