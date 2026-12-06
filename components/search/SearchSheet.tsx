import stylesGlobal from '@/assets/styles/global.styles'
import styles from '@/assets/styles/home.styles'
import CityAutocomplete from '@/components/ui/CityAutocomplete'
import { formatToISODate } from '@/helpers/date'
import { useCities } from '@/hook/useCities'
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import { Ref, useState } from 'react'
import { Keyboard, Text, TouchableOpacity } from 'react-native'
import DateTimePickerModal from 'react-native-modal-datetime-picker'
import Toast from 'react-native-toast-message'

const DEFAULT_DEPARTURE = 'Bamako'

const getTomorrow = () => {
    const date = new Date()
    date.setDate(date.getDate() + 1)
    return date
}

type Props = {
    /** Ouvrir la feuille avec ref.current?.snapToIndex(0) */
    ref?: Ref<BottomSheet>
    /** Limite les résultats aux trajets de cette compagnie */
    partner?: { shareableId: string, companyName: string }
}

/**
 * Feuille « Reservez votre billet » : départ, destination, date,
 * puis ouverture de l'écran de résultats.
 */
export default function SearchSheet({ ref, partner }: Props) {

    const [departure, setDeparture] = useState<string | null>(DEFAULT_DEPARTURE)
    const [arrival, setArrival] = useState<string | null>(null)
    const [departureDate, setDepartureDate] = useState<string>(() => formatToISODate(getTomorrow()))
    const [isDatePickerVisible, setDatePickerVisibility] = useState(false)

    const { data: citiesData } = useCities()

    const dateSelected = (date: Date) => {
        setDepartureDate(formatToISODate(date))
        setDatePickerVisibility(false)
    }

    const searchPress = () => {
        if (!departure || !arrival) {
            Toast.show({
                type: 'error',
                text1: 'Ville introuvable',
                text2: 'Choisissez le départ et la destination dans la liste proposée.',
            })
            return
        }
        if (departure === arrival) {
            Toast.show({
                type: 'error',
                text1: 'Trajet invalide',
                text2: 'Le départ et la destination doivent être différents.',
            })
            return
        }
        Keyboard.dismiss()
        router.push({
            pathname: '/search',
            params: {
                departure,
                arrival,
                departureDate,
                ...(partner && {
                    partnerId: partner.shareableId,
                    partnerName: partner.companyName,
                }),
            }
        })
    }

    return (
        <BottomSheet
            ref={ref}
            index={-1}
            enableDynamicSizing={true}
            enablePanDownToClose={true}
            keyboardBehavior="interactive"
            keyboardBlurBehavior="restore"
            android_keyboardInputMode="adjustResize"
            onClose={Keyboard.dismiss}
        >
            <BottomSheetView style={styles.book_container}>
                <Text style={styles.book_title}>
                    {partner ? `Voyager avec ${partner.companyName}` : 'Reservez votre billet'}
                </Text>

                <Text style={stylesGlobal.label}>Départ</Text>
                <CityAutocomplete
                    cities={citiesData}
                    value={departure}
                    onChange={setDeparture}
                    placeholder="Ville de départ"
                />

                <Text style={stylesGlobal.label}>Destination</Text>
                <CityAutocomplete
                    cities={citiesData}
                    value={arrival}
                    onChange={setArrival}
                    placeholder="Ville d'arrivée"
                />

                <Text style={stylesGlobal.label}>Date</Text>
                <TouchableOpacity
                    style={[stylesGlobal.input, { justifyContent: 'center' }]}
                    onPress={() => setDatePickerVisibility(true)}>
                    <Text style={{ fontSize: 18 }}>{departureDate}</Text>
                </TouchableOpacity>
                {isDatePickerVisible && (
                    <DateTimePickerModal
                        isVisible={isDatePickerVisible}
                        mode="date"
                        date={new Date(`${departureDate}T12:00:00`)}
                        minimumDate={new Date()}
                        onConfirm={dateSelected}
                        onCancel={() => setDatePickerVisibility(false)}
                    />
                )}

                <TouchableOpacity onPress={searchPress} style={stylesGlobal.button}>
                    <Text style={stylesGlobal.button_text}>Recherche</Text>
                </TouchableOpacity>
            </BottomSheetView>
        </BottomSheet>
    )
}
