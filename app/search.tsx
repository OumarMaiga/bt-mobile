import TicketCard from '@/components/ticket/TicketCard'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { useSearchedTickets } from '@/hook/useTickets'
import { Ticket } from '@/types/ticket'
import { Ionicons } from '@expo/vector-icons'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import { useCallback, useLayoutEffect, useState } from 'react'
import {
    FlatList,
    RefreshControl,
    Text,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'


export default function SearchScreen() {

    const [refreshing, setRefreshing] = useState<boolean>(false)

    const { departure, arrival, departureDate, partnerId, partnerName } = useLocalSearchParams<{
        departure: string
        arrival: string
        departureDate: string
        // Recherche lancée depuis la page d'un partenaire
        partnerId?: string
        partnerName?: string
    }>()
    const navigation = useNavigation()

    useLayoutEffect(() => {
        if (partnerName) navigation.setOptions({ title: `Recherche · ${partnerName}` })
    }, [navigation, partnerName])

    const {
        data: ticketsData, 
        isLoading: ticketsIsLoading,
        error: ticketsError,
        isError: isTicketsError,
        refetch: refetchSearchedTickets
    } = useSearchedTickets({departure:departure, arrival:arrival, departureDate:departureDate})

    // L'API ne filtre pas par compagnie : on garde ici les trajets du partenaire
    const tickets = partnerId
        ? ticketsData?.filter(ticket => ticket.partner?.shareableId === partnerId)
        : ticketsData

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchSearchedTickets()
        setRefreshing(false)
    }, [refetchSearchedTickets])

    const ticketPress = (ticket:Ticket) => {
        router.push({
            pathname: "/ticket",
            params: {
                axisId: ticket.axisId,
                endPointCityId: ticket.endPoint.city.id,
                departureDate: ticket.departureAt
            }
        })
    }

    return (
        <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
                <FlatList
                    showsVerticalScrollIndicator={false}
                    data={tickets}
                    contentContainerStyle={{ flexGrow: 1 }}
                    ListEmptyComponent={
                        ticketsIsLoading || isTicketsError ? undefined : (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}>
                                <Ionicons name="bus-outline" size={48} color="#A3A3A3" />
                                <Text style={{ fontSize: 17, fontWeight: '600', marginTop: 12, textAlign: 'center' }}>
                                    Aucun trajet trouvé
                                </Text>
                                <Text style={{ fontSize: 15, color: '#64748B', marginTop: 6, textAlign: 'center' }}>
                                    {partnerName
                                        ? `${partnerName} ne propose pas de départ ${departure} → ${arrival} le ${departureDate}.`
                                        : `Aucun départ ${departure} → ${arrival} le ${departureDate}.`}
                                    {' '}Essayez une autre date.
                                </Text>
                            </View>
                        )
                    }
                    renderItem={({ item }) => (
                        <TicketCard ticket={item} handelItemPress={ticketPress} />
                    )}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    keyExtractor={(item, index) => index.toString()}
                />
                
                <Loading visible={ticketsIsLoading} />
                
                {isTicketsError && <InlineError message={ticketsError?.message || "Impossible de charger les tickets"} />}
            
        </SafeAreaView>
    )

}
