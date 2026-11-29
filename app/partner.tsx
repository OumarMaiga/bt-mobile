import TicketCard from '@/components/ticket/TicketCard'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { usePartner, usePartnerJourneys } from '@/hook/usePartners'
import { Ticket } from '@/types/ticket'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import { useCallback, useLayoutEffect, useState } from 'react'
import {
    FlatList,
    RefreshControl
} from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'


export default function PartnerScreen() {

    const [refreshing, setRefreshing] = useState<boolean>(false)
    const {shareableId} = useLocalSearchParams<{shareableId: string}>()
    const navigation = useNavigation()

    const {
        data: partnerData
    } = usePartner(shareableId)

    useLayoutEffect(() => {
        if (partnerData?.companyName) {
        navigation.setOptions({
            title: partnerData.companyName,
        })
        }
    }, [navigation, partnerData])
    
    const {
        data: ticketsData, 
        isLoading: ticketsIsLoading,
        error: ticketsError,
        isError: isTicketsError,
        refetch: refetchPartnerJourneys
    } = usePartnerJourneys(shareableId)

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchPartnerJourneys()
        setRefreshing(false)
    }, [refetchPartnerJourneys])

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
        <GestureHandlerRootView>
            <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
                <FlatList
                    showsVerticalScrollIndicator={false}
                    data={ticketsData}
                    renderItem={({ item }) => (
                        <TicketCard ticket={item} handelItemPress={ticketPress} />
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
                
                <Loading visible={ticketsIsLoading} />
                
                {isTicketsError && <InlineError message={ticketsError?.message || "Impossible de charger les tickets"} />}
            
            </SafeAreaView>
        </GestureHandlerRootView>
    )

}
