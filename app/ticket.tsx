import PassengerCard, { missingFields, Passenger } from '@/components/ticket/PassengerCard'
import TripSummary from '@/components/ticket/TripSummary'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { priceFormat } from '@/helpers'
import { useTicket } from '@/hook/useTickets'
import { bookTicket } from '@/services/booking.service'
import { useAuthStore } from '@/store/auth.store'
import { Ionicons } from '@expo/vector-icons'
import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

const MIN_TICKETS = 1
const MAX_TICKETS = 5

export default function TicketScreen() {

    const { user, token } = useAuthStore()
    const [ticketCount, setTicketCount] = useState<number>(1)
    const [passengers, setPassengers] = useState<Passenger[]>([
        { firstname: user?.firstname || '', lastname: user?.lastname || '', phonenumber: user?.phonenumber || '' }
    ])
    const [refreshing, setRefreshing] = useState<boolean>(false)
    // Affiche les champs manquants en rouge après une tentative de réservation
    const [showErrors, setShowErrors] = useState(false)

    const { status, axisId, endPointCityId, departureDate } = useLocalSearchParams<{
        status?: string
        axisId: string
        endPointCityId: string
        departureDate: string
    }>()

    // Message lié au retour de paiement (paramètre d'URL)
    const paymentStatusMessage =
        status === "cancel" ? "Le paiement a été annulé"
        : status === "failed" ? "Le paiement a échoué"
        : null

    // Ajuste la liste des passagers au nombre de billets choisi
    const changeTicketCount = (count: number) => {
        if (count < MIN_TICKETS || count > MAX_TICKETS) return
        setTicketCount(count)
        setPassengers(prev => {
            const newPassengers = [...prev]

            if (count > prev.length) {
                // Ajouter des passagers
                for (let i = prev.length; i < count; i++) {
                    newPassengers.push({
                        firstname: '',
                        lastname: '',
                        phonenumber: '',
                    })
                }
            } else if (count < prev.length) {
                // Supprimer les passagers en trop
                newPassengers.length = count
            }

            return newPassengers
        })
    }

    const updatePassenger = (
        index: number,
        field: keyof Passenger,
        value: string
    ) => {
        setPassengers(prev => {
            const updated = [...prev]
            updated[index] = {
            ...updated[index],
            [field]: value,
            }
            return updated
        })
    }

    const {
        data: ticket,
        isLoading: ticketIsLoading,
        error: ticketError,
        isError: ticketIsError,
        refetch: refetchTicket
    } = useTicket(Number(axisId), Number(endPointCityId), departureDate)

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchTicket()
        setRefreshing(false)
    }, [refetchTicket])

    const {mutate, isPending} = useMutation({
        mutationFn: async () => {
            if(!ticket) throw Error("Veuillez choisir un ticket")

            const formData = new FormData()
            formData.append("ticketCount", ticketCount.toString())
            formData.append("departureDate", departureDate)
            formData.append("axisId", axisId)
            formData.append("endPointCityId", endPointCityId)
            formData.append("passengers", JSON.stringify(passengers.map(p => ({
                ...p,
                firstname: p.firstname.trim(),
                lastname: p.lastname.trim(),
                phonenumber: p.phonenumber?.trim(),
            }))))

            const response = await bookTicket(formData, token!)

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data?.message || "Erreur lors de l'achat du ticket")
            }

            // Paiement en ligne suspendu : l'API renvoie une redirectUrl vers la page de
            // confirmation de réservation (/reservation?payment-uid=...)
            if (!data.paymentUrl && data.redirectUrl) {
                const match = /[?&]payment-uid=([^&]+)/.exec(data.redirectUrl)
                if (!match) throw new Error("Référence de réservation manquante")

                router.replace({
                    pathname: '/reservation',
                    params: { paymentUid: decodeURIComponent(match[1]) },
                })
                return
            }

            router.push({
                pathname: '/payment',
                params: {
                    url: data.paymentUrl,
                    axisId: axisId,
                    endPointCityId: endPointCityId,
                    departureDate: departureDate
                },
            })
        },
        onError: (error) => {
            console.error(error)
            Toast.show({
                type: 'error',
                text1: 'Réservation impossible',
                text2: error instanceof Error ? error.message : 'Une erreur est survenue',
            })
        },
    })

    const book = () => {
        const incomplete = passengers.some((p, index) => missingFields(p, index === 0).length > 0)
        if (incomplete) {
            setShowErrors(true)
            Toast.show({
                type: 'error',
                text1: 'Informations manquantes',
                text2: 'Complétez les champs en rouge pour chaque passager.',
            })
            return
        }
        mutate()
    }

    const total = ticket ? ticket.endPoint.price * ticketCount : 0

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F3F4F6' }} edges={["bottom"]}>
            {ticket && (
            <KeyboardAvoidingView style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 80}>
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    contentContainerStyle={{ paddingBottom: 24 }}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }>

                    {paymentStatusMessage && (
                        <View style={styles.banner}>
                            <Ionicons name="alert-circle" size={20} color="#B91C1C" />
                            <Text style={styles.bannerText}>{paymentStatusMessage}</Text>
                        </View>
                    )}

                    <TripSummary ticket={ticket} departureDate={departureDate} />

                    {/* Nombre de billets */}
                    <View style={styles.section}>
                        <View style={styles.counterRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.sectionTitle}>Nombre de billets</Text>
                                <Text style={styles.sectionHint}>Jusqu&apos;à {MAX_TICKETS} par réservation</Text>
                            </View>
                            <View style={styles.counter}>
                                <CounterButton
                                    icon="remove"
                                    disabled={ticketCount <= MIN_TICKETS}
                                    onPress={() => changeTicketCount(ticketCount - 1)}
                                    label="Retirer un billet"
                                />
                                <Text style={styles.counterValue} accessibilityLiveRegion="polite">{ticketCount}</Text>
                                <CounterButton
                                    icon="add"
                                    disabled={ticketCount >= MAX_TICKETS}
                                    onPress={() => changeTicketCount(ticketCount + 1)}
                                    label="Ajouter un billet"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Passagers */}
                    <View style={styles.passengers}>
                        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
                            {ticketCount > 1 ? 'Passagers' : 'Passager'}
                        </Text>
                        {passengers.map((passenger, index) => (
                            <PassengerCard
                                key={index}
                                index={index}
                                passenger={passenger}
                                isMain={index === 0}
                                showErrors={showErrors}
                                onChange={(field, value) => updatePassenger(index, field, value)}
                            />
                        ))}
                    </View>
                </ScrollView>

                {/* Barre de réservation */}
                <View style={styles.bottomBar}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.totalLabel}>
                            Total · {ticketCount} {ticketCount > 1 ? 'billets' : 'billet'}
                        </Text>
                        <Text style={styles.totalValue}>{priceFormat(total)}</Text>
                    </View>
                    <Pressable
                        style={({ pressed }) => [
                            styles.bookButton,
                            (pressed || isPending) && { opacity: 0.8 },
                        ]}
                        disabled={isPending}
                        onPress={book}
                        accessibilityRole="button"
                    >
                        {isPending
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.bookButtonText}>Réserver</Text>}
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        )}
            <Loading visible={ticketIsLoading} />
            {ticketIsError && <InlineError message={ticketError?.message || "Impossible de charger l'axe"} />}
        </SafeAreaView>
    )

}

function CounterButton({ icon, onPress, disabled, label }: {
    icon: 'add' | 'remove'
    onPress: () => void
    disabled: boolean
    label: string
}) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [
                styles.counterButton,
                disabled && styles.counterButtonDisabled,
                pressed && { opacity: 0.7 },
            ]}>
            <Ionicons name={icon} size={22} color={disabled ? '#9CA3AF' : '#fff'} />
        </Pressable>
    )
}

const GREEN = '#22812B'

const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginHorizontal: 16,
        marginTop: 16,
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    bannerText: {
        flex: 1,
        color: '#B91C1C',
        fontSize: 15,
        fontWeight: '600',
    },
    section: {
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#111827',
    },
    sectionHint: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    counterRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    counter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    counterButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: GREEN,
        alignItems: 'center',
        justifyContent: 'center',
    },
    counterButtonDisabled: {
        backgroundColor: '#E5E7EB',
    },
    counterValue: {
        minWidth: 20,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    passengers: {
        marginHorizontal: 16,
        marginTop: 20,
    },
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    totalLabel: {
        fontSize: 13,
        color: '#6B7280',
    },
    totalValue: {
        fontSize: 22,
        fontWeight: '800',
        color: GREEN,
    },
    bookButton: {
        minWidth: 140,
        height: 50,
        paddingHorizontal: 24,
        borderRadius: 12,
        backgroundColor: GREEN,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
})
