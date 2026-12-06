import { useAuthStore } from '@/store/auth.store'
import { Redirect } from 'expo-router'

/**
 * Point d'entrée : redirige aussitôt vers l'accueil ou la connexion.
 * Rien n'est visible ici, l'écran de démarrage (splash) le couvre.
 */
export default function Index() {
  const token = useAuthStore((s) => s.token)

  return <Redirect href={token ? '/(tabs)/home' : '/login'} />
}
