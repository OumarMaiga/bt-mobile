import Loading from '@/components/ui/Loading'
import { priceFormat } from '@/helpers'
import { formatToStringDate } from '@/helpers/date'
import { getBoughtTicketFromPaymentUid } from '@/services/booking.service'
import { RESERVATION_CONTACT_NUMBERS } from '@/utils/constants'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/**
 * Écran de confirmation de réservation
 * Affiché après une réservation tant que le paiement en ligne (Orange Money) est suspendu :
 * le client doit appeler Billet Teliman pour confirmer sa réservation.
 */
export default function ReservationScreen() {

    const { paymentUid } = useLocalSearchParams<{ paymentUid: string }>()

    const { data: ticket, isLoading } = useQuery({
        queryKey: ['boughtTicketFromPaymentUid', paymentUid],
        queryFn: () => getBoughtTicketFromPaymentUid(paymentUid),
        enabled: !!paymentUid,
    })

    if (isLoading) return <Loading visible />

    const callNumber = (tel: string) => {
        Linking.openURL(`tel:${tel}`).catch(error => console.error(error))
    }

    return (
        <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View style={styles.card}>
                    <Ionicons name="call" size={56} color="#F39C12" style={{ alignSelf: 'center' }} />
                    <Text style={styles.title}>Réservation enregistrée</Text>

                    <Text style={styles.text}>
                        Pour <Text style={styles.bold}>confirmer votre réservation</Text>, veuillez contacter
                        Billet Teliman à l’un des numéros suivants :
                    </Text>

                    <View style={styles.numbers}>
                        {RESERVATION_CONTACT_NUMBERS.map(phone => (
                            <TouchableOpacity
                                key={phone.tel}
                                style={styles.phoneButton}
                                onPress={() => callNumber(phone.tel)}
                            >
                                <Ionicons name="call-outline" size={20} color="#FFF" />
                                <Text style={styles.phoneText}>{phone.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.hint}>Communiquez cette référence lors de votre appel :</Text>
                    <Text style={styles.reference} selectable>{paymentUid}</Text>

                    {ticket && (
                        <View style={styles.details}>
                            {ticket.endPoint?.city?.cityName && (
                                <Text style={styles.detailLine}>
                                    <Text style={styles.bold}>Destination : </Text>
                                    {ticket.endPoint.city.cityName}
                                </Text>
                            )}
                            {ticket.forDate && (
                                <Text style={styles.detailLine}>
                                    <Text style={styles.bold}>Départ : </Text>
                                    {formatToStringDate(ticket.forDate)}
                                </Text>
                            )}
                            {!!ticket.countOfBoughtPlaces && (
                                <Text style={styles.detailLine}>
                                    <Text style={styles.bold}>Nombre de billets : </Text>
                                    {ticket.countOfBoughtPlaces}
                                </Text>
                            )}
                            {ticket.payedPrice != null && (
                                <Text style={styles.detailLine}>
                                    <Text style={styles.bold}>Montant : </Text>
                                    {priceFormat(Number(ticket.payedPrice))}
                                </Text>
                            )}
                        </View>
                    )}

                    <Text style={styles.hint}>
                        Votre réservation ne sera validée qu’après confirmation par téléphone.
                    </Text>

                    <TouchableOpacity style={styles.homeButton} onPress={() => router.dismissTo('/(tabs)/home')}>
                        <Text style={styles.homeButtonText}>Accueil</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    card: {
        margin: 12,
        padding: 20,
        backgroundColor: '#FFF',
        borderRadius: 16,
        elevation: 4,
    },
    title: {
        marginTop: 12,
        marginBottom: 12,
        fontSize: 22,
        fontWeight: '800',
        textAlign: 'center',
        color: '#0F172A',
    },
    text: {
        fontSize: 16,
        textAlign: 'center',
        color: '#0F172A',
    },
    bold: {
        fontWeight: '700',
    },
    numbers: {
        gap: 12,
        marginVertical: 20,
    },
    phoneButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 10,
        backgroundColor: '#22812B',
    },
    phoneText: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: '700',
    },
    hint: {
        marginTop: 12,
        fontSize: 14,
        textAlign: 'center',
        color: '#64748B',
    },
    reference: {
        marginTop: 6,
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 1,
        textAlign: 'center',
        color: '#0F172A',
    },
    details: {
        marginTop: 16,
        padding: 12,
        borderRadius: 10,
        backgroundColor: '#F1F5F9',
    },
    detailLine: {
        fontSize: 15,
        lineHeight: 26,
        color: '#0F172A',
    },
    homeButton: {
        marginTop: 20,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
    },
    homeButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
})
