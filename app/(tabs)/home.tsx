import PartnersList from '@/components/partner/PartnersList'
import SearchBar from '@/components/search/SearchBar'
import SearchSheet from '@/components/search/SearchSheet'
import TicketCard from '@/components/ticket/TicketCard'
import AutoSlider from '@/components/ui/AutoSlider'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { useCities } from '@/hook/useCities'
import { usePartners } from '@/hook/usePartners'
import { useTickets } from '@/hook/useTickets'
import { useAuthStore } from '@/store/auth.store'
import { Partner } from '@/types/partner'
import { Ticket } from '@/types/ticket'
import BottomSheet from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
    FlatList,
    RefreshControl,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function HomeScreen() {

    const bottomSheetRef = useRef<BottomSheet | null>(null)
    const [refreshing, setRefreshing] = useState<boolean>(false)

    // Juste après la connexion, inviter à compléter le profil s'il est incomplet
    const shouldPromptProfile = useAuthStore(state => state.shouldPromptProfile)
    const clearProfilePrompt = useAuthStore(state => state.clearProfilePrompt)

    useEffect(() => {
        if (!shouldPromptProfile) return
        clearProfilePrompt()
        router.push({ pathname: '/edit-profile', params: { welcome: '1' } })
    }, [shouldPromptProfile, clearProfilePrompt])

    const {
        data: ticketsData,
        isLoading: ticketsIsLoading,
        error: ticketsError,
        isError: isTicketsError,
        refetch: refetchTickets
    } = useTickets()

    const { refetch: refetchCities } = useCities()

    const {
        data: partnersData,
        isLoading: isPartnersLoading,
        isSuccess: partnersIsSuccess,
        isError: isPartnersError,
        error: partnersError
    } = usePartners()

    const partners = partnersIsSuccess ? partnersData : []

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchCities()
        await refetchTickets()
        setRefreshing(false)
    }, [refetchCities, refetchTickets])

    const openSearchSheet = () => {
        bottomSheetRef.current?.snapToIndex(0)
    }

    const partnerPress = (partner:Partner) => {
        router.push({
            pathname: '../partner',
            params: {shareableId: partner.shareableId}
        })
    }

    const ticketPress = (ticket:Ticket) => {
        router.push({
            pathname: "../ticket",
            params: {
                axisId: ticket.axisId,
                endPointCityId: ticket.endPoint.city.id,
                departureDate: ticket.departureAt
            }
        })
    }

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <View style={{flex:1}}>
                    <FlatList
                        showsVerticalScrollIndicator={false}
                        ListHeaderComponent={
                        <>
                            <View style={{marginBottom: 20}}>
                                <AutoSlider />
                            </View>

                            <SearchBar onPress={openSearchSheet} />

                            <PartnersList partners={partners} handelItemPress={partnerPress} />
                        </>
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

                    <Loading visible={ticketsIsLoading || isPartnersLoading} />

                    {isTicketsError && <InlineError message={ticketsError?.message} />}
                    {isPartnersError && <InlineError message={partnersError?.message} />}

                    <SearchSheet ref={bottomSheetRef} />
                </View>
        </SafeAreaView>
    )

}
