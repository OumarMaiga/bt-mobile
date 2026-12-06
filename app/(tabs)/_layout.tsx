import { Feather, Ionicons } from '@expo/vector-icons'
import { Tabs } from 'expo-router'

const ACTIVE_COLOR = "#0F172A"
const INACTIVE_COLOR = "#94A3B8"

const iconColor = (focused: boolean) => (focused ? ACTIVE_COLOR : INACTIVE_COLOR)

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
      }}>
      <Tabs.Screen name="home" options={{
        title: 'Accueil',
        tabBarIcon: ({ focused, size }) => (
            <Feather name="home" size={size} color={iconColor(focused)} />
          ),
      }} />
      <Tabs.Screen name="booking" options={{
        title: 'Mes billets',
        tabBarIcon: ({ focused, size }) => (
            <Ionicons name="ticket-outline" size={size} color={iconColor(focused)} />
          ),
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profil',
        tabBarIcon: ({ focused, size }) => (
            <Feather name="user" size={size} color={iconColor(focused)} />
          ),
        }} />
    </Tabs>
  )
}
