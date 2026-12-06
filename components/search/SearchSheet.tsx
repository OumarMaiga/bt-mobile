import stylesGlobal from '@/assets/styles/global.styles'
import styles from '@/assets/styles/home.styles'
import CityAutocomplete from '@/components/ui/CityAutocomplete'
import { formatToISODate } from '@/helpers/date'
import { useCities } from '@/hook/useCities'
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import { Ref, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { Keyboard, StyleSheet, Text, TouchableOpacity } from 'react-native'
import DateTimePickerModal from 'react-native-modal-datetime-picker'
import Toast from 'react-native-toast-message'

const DEFAULT_DEPARTURE = 'Bamako'

const getTomorrow = () => {
    const date = new Date()
    date.setDate(date.getDate() + 1)
    return date
}

/** « 2026-12-07 » → « lun. 7 déc. 2026 » */
const formatDisplayDate = (isoDate: string) =>
    new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })

const sheetStyles = StyleSheet.create({
    dateField: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        paddingHorizontal: 12,
        borderWidth: 1.5,
        borderColor: '#9CA3AF',
        borderRadius: 10,
        backgroundColor: '#F7FAF7',
        marginBottom: 10,
    },
})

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
            // Remonte la feuille au-dessus du clavier. Pas d'android_keyboardInputMode
            // « adjustResize » : avec l'edge-to-edge de RN 0.88, Android ne redimensionne
            // plus la fenêtre et la feuille resterait sous le clavier.
            keyboardBehavior="interactive"
            keyboardBlurBehavior="restore"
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
                    placeholder="Tapez la ville de départ"
                    icon="radio-button-on-outline"
                />

                <Text style={stylesGlobal.label}>Destination</Text>
                <CityAutocomplete
                    cities={citiesData}
                    value={arrival}
                    onChange={setArrival}
                    placeholder="Tapez la ville d'arrivée"
                    icon="location-outline"
                />

                <Text style={stylesGlobal.label}>Date</Text>
                <TouchableOpacity
                    style={sheetStyles.dateField}
                    onPress={() => setDatePickerVisibility(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Date de départ : ${formatDisplayDate(departureDate)}. Modifier`}>
                    <Ionicons name="calendar-outline" size={20} color="#22812B" style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 18, flex: 1 }}>{formatDisplayDate(departureDate)}</Text>
                    <Ionicons name="chevron-down" size={20} color="#6B7280" />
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

                <TouchableOpacity onPress={searchPress} style={[stylesGlobal.button, { borderRadius: 10 }]}>
                    <Ionicons name="search" size={20} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={stylesGlobal.button_text}>Recherche</Text>
                </TouchableOpacity>
            </BottomSheetView>
        </BottomSheet>
    )
}
