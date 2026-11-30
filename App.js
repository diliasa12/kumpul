import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AppProvider, useApp } from './src/store';
import { C } from './src/theme';
import Splash from './src/screens/Splash';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import Groups from './src/screens/Groups';
import GroupDetail from './src/screens/GroupDetail';
import Profile from './src/screens/Profile';
import Invitations from './src/screens/Invitations';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Bell({ navigation }) {
  const { invitations } = useApp();
  return (
    <Pressable onPress={() => navigation.navigate('Invitations')} hitSlop={10} style={{ marginRight: 4 }}>
      <Ionicons name="notifications-outline" size={26} color={C.text} />
      {invitations.length > 0 && <View style={s.badge}><Text style={s.badgeT}>{invitations.length}</Text></View>}
    </Pressable>
  );
}

function Tabs() {
  const icons = { Home: 'calendar', Groups: 'people', Profile: 'person' };
  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        tabBarActiveTintColor: C.primary,
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
        headerRight: () => <Bell navigation={navigation} />,
        headerRightContainerStyle: { paddingRight: 14 },
        headerTitleStyle: { fontWeight: '800' },
      })}
    >
      <Tab.Screen name="Home" component={Home} options={{ title: 'Kumpul' }} />
      <Tab.Screen name="Groups" component={Groups} options={{ title: 'Groups' }} />
      <Tab.Screen name="Profile" component={Profile} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { loggedIn, loading } = useApp();
  if (loading) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={C.primary} /></View>;
  if (!loggedIn) return <Login />;
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="GroupDetail" component={GroupDetail} options={{ title: 'Grup' }} />
        <Stack.Screen name="Invitations" component={Invitations} options={{ title: 'Undangan' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  return (
    <AppProvider>
      <StatusBar style="dark" />
      {ready ? <Root /> : <Splash onDone={() => setReady(true)} />}
    </AppProvider>
  );
}
const s = StyleSheet.create({
  badge: { position: 'absolute', top: -4, right: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeT: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
