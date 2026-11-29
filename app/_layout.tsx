import { useAuthStore } from '@/store/auth.store'
import { queryClient } from '@/utils/queryClient'
import { QueryClientProvider } from '@tanstack/react-query'
import { DefaultTheme, router, Stack, ThemeProvider, useSegments } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, StatusBar, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

const publicRoutes = ['login','verify']

export default function RootLayout() {

  const { token, isLoading, hasRestored, restoreSession } = useAuthStore()
  
  const segments = useSegments()

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  useEffect(() => {
    if (!hasRestored) return
      
    const isPublicRoute = publicRoutes.includes(segments[0])
  
    if (!token && !isPublicRoute) router.replace('/login')
    
    if (token && isPublicRoute) router.replace('/(tabs)/home')
    
  }, [token, hasRestored, segments])

  if (!hasRestored || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    )
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#fff' }}>
    <ThemeProvider value={DefaultTheme}>
    <SafeAreaProvider style={{ flex: 1, backgroundColor: '#fff' }}>
        {/* Barre d'état transparente (edge-to-edge) avec icônes sombres.
            Sans translucent/backgroundColor explicites, React Native applique
            sur Android une barre noire opaque par défaut. */}
        <StatusBar
          barStyle="dark-content"
          translucent
          backgroundColor="transparent"
        />

        <QueryClientProvider client={queryClient}>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: '#fff' },
              headerTintColor: '#000',
              contentStyle: { backgroundColor: '#fff' },
            }}>
            {/* Bottom tabs */}
            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false }}
            />

            {/* Vérification */}
            <Stack.Screen
              name="verify"
              options={{
                title: 'Vérification',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Recherche */}
            <Stack.Screen
              name="search"
              options={{
                title: 'Recherche',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Mise a jour du Profil */}
            <Stack.Screen
              name="edit-profile"
              options={{
                title: 'Mise à jour du profil',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Ticket details */}
            <Stack.Screen
              name="ticket"
              options={{
                title: 'Détail du ticket',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Reservation details */}
            <Stack.Screen
              name="bookingDetail"
              options={{
                title: 'Détail de la réservation',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Confirmation de réservation (paiement en ligne suspendu) */}
            <Stack.Screen
              name="reservation"
              options={{
                title: 'Réservation',
                headerBackTitle: 'Retour',
              }}
            />

            {/* Login */}
            <Stack.Screen
              name="login"
              options={{ headerShown: false }}
            />
          </Stack>
          <Toast />
        </QueryClientProvider>
    </SafeAreaProvider>
    </ThemeProvider>
    </GestureHandlerRootView>
  )
}
