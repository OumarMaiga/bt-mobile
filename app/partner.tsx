import SearchBar from '@/components/search/SearchBar'
import SearchSheet from '@/components/search/SearchSheet'
import TicketCard from '@/components/ticket/TicketCard'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { usePartner, usePartnerJourneys } from '@/hook/usePartners'
import { Ticket } from '@/types/ticket'
import BottomSheet from '@gorhom/bottom-sheet'
import { router, useLocalSearchParams, useNavigation } from 'expo-router'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import {
    FlatList,
    RefreshControl,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'


export default function PartnerScreen() {

    const [refreshing, setRefreshing] = useState<boolean>(false)
    const {shareableId} = useLocalSearchParams<{shareableId: string}>()
    const navigation = useNavigation()
    const bottomSheetRef = useRef<BottomSheet | null>(null)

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
        <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
            <View style={{ flex: 1 }}>
                <FlatList
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        <SearchBar
                            onPress={() => bottomSheetRef.current?.snapToIndex(0)}
                            label={partnerData?.companyName ? `Où allez-vous avec ${partnerData.companyName} ?` : 'Où allez-vous ?'}
                            style={{ marginTop: 15 }}
                        />
                    }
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

                <SearchSheet
                    ref={bottomSheetRef}
                    partner={partnerData ? { shareableId, companyName: partnerData.companyName } : undefined}
                />
            </View>
        </SafeAreaView>
    )

}
