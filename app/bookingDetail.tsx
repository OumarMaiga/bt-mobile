import { bookingStatus, isPendingBooking } from '@/components/boughtTicket/status'
import TripSummary from '@/components/ticket/TripSummary'
import InlineError from '@/components/ui/InlineError'
import Loading from '@/components/ui/Loading'
import { formatPhoneNumber, priceFormat } from '@/helpers'
import { formatToStringDate } from '@/helpers/date'
import { useBoughtTicket } from '@/hook/useBoughtTickets'
import { useAuthStore } from '@/store/auth.store'
import { BoughtTicket } from '@/types/boughtTicket'
import { RESERVATION_CONTACT_NUMBERS } from '@/utils/constants'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import {
    Linking,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const call = (tel: string) => {
    Linking.openURL(`tel:${tel.replace(/\s/g, '')}`).catch(error => console.error(error))
}

export default function BookingDetailScreen() {

    const [refreshing, setRefreshing] = useState<boolean>(false)

    const { token } = useAuthStore()

    const { id } = useLocalSearchParams<{ id: string }>()

    const { data: boughtTicket, isLoading, isError, error, refetch: refetchBoughtTicket } = useBoughtTicket(token!, Number(id))

    const onRefresh = useCallback(async () => {
        setRefreshing(true)
        await refetchBoughtTicket()
        setRefreshing(false)
    }, [refetchBoughtTicket])

    return (
        <SafeAreaView style={styles.screen} edges={['bottom']}>
            <ScrollView
                contentContainerStyle={{ paddingBottom: 32, flexGrow: 1 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>

                {isError && (
                    <View style={{ padding: 16 }}>
                        <InlineError message={error?.message || 'Impossible de charger la réservation'} />
                    </View>
                )}

                {boughtTicket && <BookingDetail boughtTicket={boughtTicket} />}
            </ScrollView>
            <Loading visible={isLoading} />
        </SafeAreaView>
    )
}

function BookingDetail({ boughtTicket }: { boughtTicket: BoughtTicket }) {
    const status = bookingStatus(boughtTicket.paymentStatus)
    const pending = isPendingBooking(boughtTicket.paymentStatus)
    const partner = boughtTicket.axis.associatedPartner
    const places = boughtTicket.countOfBoughtPlaces || boughtTicket.passengers?.length || 1

    return (
        <>
            {/* Statut */}
            <View style={[styles.status, { backgroundColor: status.background }]}>
                <View style={styles.statusRow}>
                    <Ionicons name={status.icon} size={24} color={status.color} />
                    <Text style={[styles.statusTitle, { color: status.color }]}>
                        {status.title}
                    </Text>
                </View>
                <Text style={[styles.statusText, { color: status.color }]}>
                    {status.message}
                </Text>
                {pending && (
                    <View style={styles.callRow}>
                        {RESERVATION_CONTACT_NUMBERS.map(phone => (
                            <Pressable
                                key={phone.tel}
                                onPress={() => call(phone.tel)}
                                accessibilityRole="button"
                                accessibilityLabel={`Appeler le ${phone.label}`}
                                style={({ pressed }) => [styles.callButton, pressed && { opacity: 0.85 }]}>
                                <Ionicons name="call" size={16} color="#fff" />
                                <Text style={styles.callButtonText}>{phone.label}</Text>
                            </Pressable>
                        ))}
                    </View>
                )}
            </View>

            {/* Trajet */}
            <TripSummary
                ticket={{
                    partner,
                    startCity: boughtTicket.axis.startCity,
                    endPoint: boughtTicket.endPoint,
                }}
                departureDate={boughtTicket.forDate}
            />

            {/* Talon : référence et paiement */}
            <View style={styles.stub}>
                <View style={styles.stubTop}>
                    <Text style={styles.label}>Référence de réservation</Text>
                    <Text style={styles.reference} selectable>{boughtTicket.paymentUid}</Text>
                    <Text style={styles.hint}>Appui long pour copier</Text>
                </View>

                {/* Ligne de découpe */}
                <View style={styles.tear}>
                    <View style={[styles.notch, styles.notchLeft]} />
                    <View style={styles.dashes} />
                    <View style={[styles.notch, styles.notchRight]} />
                </View>

                <View style={styles.stubBottom}>
                    <InfoRow label="Montant payé" value={priceFormat(boughtTicket.payedPrice)} highlight />
                    <InfoRow label="Billets" value={`${places}`} />
                    <InfoRow label="Réservé le" value={formatToStringDate(boughtTicket.paymentInitializedAt)} />
                </View>
            </View>

            {/* Passagers */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                    {boughtTicket.passengers?.length > 1 ? 'Passagers' : 'Passager'}
                </Text>
                {boughtTicket.passengers?.map((passenger, index) => (
                    <View key={index} style={[styles.passenger, index > 0 && styles.passengerBorder]}>
                        <View style={styles.passengerBadge}>
                            <Text style={styles.passengerBadgeText}>{index + 1}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.passengerName}>{passenger.firstname} {passenger.lastname}</Text>
                            {!!passenger.phonenumber && (
                                <Text style={styles.passengerPhone}>{formatPhoneNumber(passenger.phonenumber)}</Text>
                            )}
                        </View>
                    </View>
                ))}
            </View>

            {/* Contacter la compagnie */}
            {!!partner.phonenumber && (
                <Pressable
                    onPress={() => call(partner.phonenumber)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.contact, pressed && { backgroundColor: '#F9FAFB' }]}>
                    <Ionicons name="call-outline" size={20} color="#22812B" />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.contactTitle}>Contacter {partner.companyName}</Text>
                        <Text style={styles.contactText}>{formatPhoneNumber(partner.phonenumber)}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                </Pressable>
            )}
        </>
    )
}

function InfoRow({ label, value, highlight }: { label: string, value: string, highlight?: boolean }) {
    return (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={[styles.infoValue, highlight && styles.infoValueHighlight]}>{value}</Text>
        </View>
    )
}

const GREEN = '#22812B'
const BACKGROUND = '#F3F4F6'

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: BACKGROUND,
    },

    status: {
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: '800',
    },
    statusText: {
        fontSize: 15,
        lineHeight: 21,
        marginTop: 6,
    },
    callRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 12,
    },
    callButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        height: 44,
        borderRadius: 10,
        backgroundColor: '#B45309',
    },
    callButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    stub: {
        marginHorizontal: 16,
        marginTop: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
    },
    stubTop: {
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 14,
    },
    label: {
        fontSize: 13,
        color: '#6B7280',
    },
    reference: {
        fontSize: 22,
        fontWeight: '800',
        color: '#111827',
        letterSpacing: 1,
        marginTop: 4,
        textAlign: 'center',
    },
    hint: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 4,
    },
    tear: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    notch: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: BACKGROUND,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    notchLeft: {
        marginLeft: -11,
    },
    notchRight: {
        marginRight: -11,
    },
    dashes: {
        flex: 1,
        marginHorizontal: 6,
        borderTopWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: '#D1D5DB',
    },
    stubBottom: {
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 14,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        gap: 12,
    },
    infoLabel: {
        fontSize: 15,
        color: '#6B7280',
    },
    infoValue: {
        flexShrink: 1,
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'right',
    },
    infoValueHighlight: {
        fontSize: 18,
        color: GREEN,
    },

    section: {
        marginHorizontal: 16,
        marginTop: 16,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 6,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 6,
    },
    passenger: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
    },
    passengerBorder: {
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    passengerBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#E8F3E9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    passengerBadgeText: {
        color: GREEN,
        fontWeight: '700',
        fontSize: 14,
    },
    passengerName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
    passengerPhone: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 1,
    },

    contact: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginHorizontal: 16,
        marginTop: 16,
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    contactTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    contactText: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 1,
    },
})
