import { useAuthStore } from '@/store/auth.store'
import { queryClient } from '@/utils/queryClient'
import { QueryClientProvider } from '@tanstack/react-query'
import { DefaultTheme, router, SplashScreen, Stack, ThemeProvider, useSegments } from 'expo-router'
import { useEffect } from 'react'
import { StatusBar } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

const publicRoutes = ['login','verify']

// Garde l'écran de démarrage (logo) affiché jusqu'à ce que la session soit
// restaurée et la redirection faite : aucun écran intermédiaire n'apparaît.
SplashScreen.preventAutoHideAsync().catch(() => {})

export default function RootLayout() {

  const { token, isLoading, hasRestored, restoreSession } = useAuthStore()

  const segments = useSegments()

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  const isReady = hasRestored && !isLoading

  // Les effets des écrans enfants (la redirection de l'index) passent avant
  // celui-ci : la page d'accueil ou de connexion est déjà en place.
  useEffect(() => {
    if (isReady) SplashScreen.hideAsync().catch(() => {})
  }, [isReady])

  useEffect(() => {
    if (!hasRestored) return
      
    const isPublicRoute = publicRoutes.includes(segments[0])
  
    if (!token && !isPublicRoute) router.replace('/login')
    
    if (token && isPublicRoute) router.replace('/(tabs)/home')
    
  }, [token, hasRestored, segments])

  // L'écran de démarrage reste visible pendant ce temps
  if (!isReady) return null

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#fff' }}>
    <ThemeProvider value={DefaultTheme}>
    <SafeAreaProvider style={{ flex: 1, backgroundColor: '#fff' }}>
        {/* Icônes sombres sur la barre d'état. Depuis React Native 0.88, l'app est
            toujours edge-to-edge : la barre est transparente et le fond blanc
            de l'app apparaît dessous. */}
        <StatusBar barStyle="dark-content" />

        <QueryClientProvider client={queryClient}>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: '#fff' },
              headerTintColor: '#000',
              contentStyle: { backgroundColor: '#fff' },
            }}>
            {/* Redirection de démarrage, sans en-tête */}
            <Stack.Screen
              name="index"
              options={{ headerShown: false, animation: 'none' }}
            />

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
                title: 'Détail du billet',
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
