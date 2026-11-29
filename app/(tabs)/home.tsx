import stylesGlobal from '@/assets/styles/global.styles'
import styles from '@/assets/styles/home.styles'
import PartnersList from '@/components/partner/PartnersList'
import TicketCard from '@/components/ticket/TicketCard'
import AutoSlider from '@/components/ui/AutoSlider'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { formatToISODate } from '@/helpers/date'
import { useCities } from '@/hook/useCities'
import { usePartners } from '@/hook/usePartners'
import { useTickets } from '@/hook/useTickets'
import { Partner } from '@/types/partner'
import { Ticket } from '@/types/ticket'
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet'
import { Picker } from '@react-native-picker/picker'
import { router } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import {
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    TouchableOpacity,
    View
} from 'react-native'
import DateTimePickerModal from "react-native-modal-datetime-picker"
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'

const DEFAULT_DEPARTURE = 'Bamako'

const getTomorrow = () => {
    const date = new Date()
    date.setDate(date.getDate() + 1)
    return date
}

export default function HomeScreen() {

    const [departure, setDeparture] = useState<string|null>(DEFAULT_DEPARTURE)
    const [arrival, setArrival] = useState<string|null>(null)
    const [departureDate, setDepartureDate] = useState<string|null>(() => formatToISODate(getTomorrow()))
    // const [arrivalDate, setArrivalDate] = useState<string>("22-12-2025")
    const [isDatePickerVisible, setDatePickerVisibility] = useState(false)
    const bottomSheetRef = useRef<BottomSheet | null>(null)
    const [refreshing, setRefreshing] = useState<boolean>(false)

    const { 
        data: ticketsData, 
        isLoading: ticketsIsLoading,
        error: ticketsError,
        isError: isTicketsError,
        refetch: refetchTickets
    } = useTickets()
    
    const {
        data: citiesData,
        refetch: refetchCities
    } = useCities()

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
    
    // Ouvrir le DatePicker
    const showDatePicker = () => {
        setDatePickerVisibility(true)
    }

    // Fermer le DatePicker
    const hideDatePicker = () => {
        setDatePickerVisibility(false)
    }

    // Gérer la date sélectionnée
    const dateSelected = (date: Date) => {
        const formattedDate = formatToISODate(date)
        setDepartureDate(formattedDate)
        hideDatePicker()
    }
    
    const searchPress = () => {
        router.push({
            pathname: '/search',
            params: {
                departure: departure,
                arrival: arrival,
                departureDate: departureDate
            }
        })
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

                            <Pressable
                                onPress={openSearchSheet}
                                hitSlop={8}
                                style={[styles.search_section, { zIndex: 10, elevation: 10 }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                    <Ionicons style={{padding:10,paddingLeft:20}} name="search-outline" size={20} color="#000" />
                                    <View
                                        style={styles.search_input}
                                    >
                                        <Text style={{ color: "#D9D9D9", fontSize: 18 }}>Où allez-vous ?</Text>
                                    </View>
                                </View>
                            </Pressable>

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
                
                    {/* BottomSheet séparé */}
                    <BottomSheet
                        ref={bottomSheetRef}
                        index={-1}
                        enableDynamicSizing={true}
                        enablePanDownToClose={true}
                    >
                        <BottomSheetView>
                            <View style={styles.book_container}>
                                <Text style={styles.book_title}>Reservez votre billet</Text>
                                <Text style={stylesGlobal.label}>Départ</Text>
                                <View style={stylesGlobal.input}>
                                    <Picker
                                        selectedValue={departure}
                                        onValueChange={(itemValue) => setDeparture(itemValue)}
                                        style={{ color: '#000' }}>
                                        <Picker.Item label="" value="" />
                                        {citiesData?.map((city,index) => (
                                            <Picker.Item key={index} label={city.cityName} value={city.cityName} />
                                        ))}
                                    </Picker>
                                </View>
                                <Text style={stylesGlobal.label}>Destination</Text>
                                <View style={stylesGlobal.input}>
                                <Picker
                                    selectedValue={arrival}
                                    onValueChange={(itemValue) => setArrival(itemValue)}
                                    style={{ color: '#000' }}>
                                    <Picker.Item label="" value="" />
                                    {citiesData?.map((city,index) => (
                                        <Picker.Item key={index} label={city.cityName} value={city.cityName} />
                                    ))}
                                </Picker>
                                </View>
                                
                                <Text style={stylesGlobal.label}>Date</Text>
                                <TouchableOpacity style={[stylesGlobal.input,{justifyContent: 'center'}]}
                                    onPress={showDatePicker}>
                                    {isDatePickerVisible && (
                                        <DateTimePickerModal
                                        isVisible={isDatePickerVisible}
                                        mode="date"
                                        date={departureDate ? new Date(`${departureDate}T12:00:00`) : getTomorrow()}
                                        minimumDate={new Date()}
                                        onConfirm={dateSelected}
                                        onCancel={hideDatePicker}
                                        />
                                    )}
                                <Text style={{fontSize: 18}}>{departureDate}</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity onPress={searchPress} style={stylesGlobal.button}>
                                    <Text style={stylesGlobal.button_text}>Recherche</Text>
                                </TouchableOpacity>          
                            </View>  
                        </BottomSheetView>
                    </BottomSheet>
                </View>
        </SafeAreaView>
    )

}
