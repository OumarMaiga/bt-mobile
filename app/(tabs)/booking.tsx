import BoughtTicketCard from '@/components/boughtTicket/BoughtTicketCard'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { useBoughtTickets } from '@/hook/useBoughtTickets'
import { useAuthStore } from '@/store/auth.store'
import { BoughtTicket } from '@/types/boughtTicket'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { useCallback, useState } from 'react'
import {
    Pressable,
    RefreshControl,
    SectionList,
    StyleSheet,
    Text,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

type Section = {
    title: string
    past: boolean
    data: BoughtTicket[]
}

/** Voyages à venir (le plus proche d'abord), puis voyages passés (le plus récent d'abord). */
const toSections = (tickets: BoughtTicket[]): Section[] => {
    // Un voyage du jour reste « à venir » toute la journée
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const time = (t: BoughtTicket) => new Date(t.forDate).getTime()
    const upcoming = tickets.filter(t => time(t) >= startOfToday.getTime()).sort((a, b) => time(a) - time(b))
    const past = tickets.filter(t => time(t) < startOfToday.getTime()).sort((a, b) => time(b) - time(a))

    return [
        { title: 'À venir', past: false, data: upcoming },
        { title: 'Voyages passés', past: true, data: past },
    ].filter(section => section.data.length > 0)
}

export default function BookingScreen() {

    const { token } = useAuthStore()
    const [refreshing, setRefreshing] = useState<boolean>(false)

    const { data: boughtTickets, isLoading, isError, error, refetch: refetchBoughtTickets } = useBoughtTickets(token!)

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchBoughtTickets()
        setRefreshing(false)
    }, [refetchBoughtTickets])

    const boughtTicketPress = (boughtTicket: BoughtTicket) => {
        router.push({
            pathname: '/bookingDetail',
            params: { id: boughtTicket.id }
        })
    }

    const sections = toSections(boughtTickets ?? [])
    const count = boughtTickets?.length ?? 0

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <SectionList
                sections={sections}
                keyExtractor={item => String(item.id)}
                stickySectionHeadersEnabled={false}
                contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={styles.title}>Mes billets</Text>
                        {count > 0 && (
                            <Text style={styles.subtitle}>
                                {count} {count > 1 ? 'réservations' : 'réservation'}
                            </Text>
                        )}
                        {isError && (
                            <InlineError message={error?.message || 'Impossible de charger vos billets'} />
                        )}
                    </View>
                }
                renderSectionHeader={({ section }) => (
                    <Text style={styles.sectionTitle}>{section.title}</Text>
                )}
                renderItem={({ item, section }) => (
                    <BoughtTicketCard boughtTicket={item} onPress={boughtTicketPress} past={section.past} />
                )}
                ListEmptyComponent={isLoading || isError ? undefined : <EmptyState />}
            />
            <Loading visible={isLoading} />
        </SafeAreaView>
    )
}

function EmptyState() {
    return (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}>
                <Ionicons name="ticket-outline" size={40} color="#22812B" />
            </View>
            <Text style={styles.emptyTitle}>Aucun billet pour le moment</Text>
            <Text style={styles.emptyText}>
                Vos réservations apparaîtront ici. Trouvez votre prochain trajet en quelques secondes.
            </Text>
            <Pressable
                onPress={() => router.navigate('/(tabs)/home')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.emptyButton, pressed && { opacity: 0.85 }]}>
                <Ionicons name="search" size={18} color="#fff" />
                <Text style={styles.emptyButtonText}>Rechercher un trajet</Text>
            </Pressable>
        </View>
    )
}

const GREEN = '#22812B'

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#111827',
    },
    subtitle: {
        fontSize: 15,
        color: '#6B7280',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#6B7280',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginHorizontal: 16,
        marginTop: 18,
        marginBottom: 10,
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        paddingVertical: 48,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#E8F3E9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 6,
        lineHeight: 21,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        height: 48,
        paddingHorizontal: 22,
        borderRadius: 12,
        backgroundColor: GREEN,
    },
    emptyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
})
