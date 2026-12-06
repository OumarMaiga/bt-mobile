import { formatDistance, formatDuration, priceFormat, toFirstUpperCase } from '@/helpers'
import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, Text, View } from 'react-native'

/** Ce dont la carte a besoin : un billet à réserver comme une réservation. */
export type TripInfo = {
    partner: { companyName: string }
    startCity: { cityName: string }
    endPoint: {
        price: number
        distance: number
        duration: number
        city: { cityName: string }
    }
}

type Props = {
    ticket: TripInfo
    /** Date et heure de départ (ISO) */
    departureDate: string | Date
}

const formatTime = (date: Date) =>
    date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')

const formatDay = (date: Date) =>
    toFirstUpperCase(date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))

/** Carte du trajet : compagnie, frise départ → arrivée et infos clés. */
export default function TripSummary({ ticket, departureDate }: Props) {
    const departure = new Date(departureDate)
    // duration est en secondes
    const arrival = new Date(departure.getTime() + ticket.endPoint.duration * 1000)
    const arrivesNextDay = arrival.toDateString() !== departure.toDateString()

    return (
        <View style={styles.card}>
            {/* Compagnie */}
            <View style={styles.companyRow}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{ticket.partner.companyName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.company}>{ticket.partner.companyName}</Text>
                    <Text style={styles.day}>{formatDay(departure)}</Text>
                </View>
            </View>

            {/* Frise départ → arrivée */}
            <View style={styles.timeline}>
                <View style={styles.stop}>
                    <Text style={styles.time}>{formatTime(departure)}</Text>
                    <View style={styles.markerColumn}>
                        <View style={[styles.dot, styles.dotStart]} />
                        <View style={styles.line} />
                    </View>
                    <View style={styles.stopText}>
                        <Text style={styles.city}>{ticket.startCity.cityName}</Text>
                        <Text style={styles.stopHint}>Départ</Text>
                    </View>
                </View>

                <View style={styles.stop}>
                    <View style={styles.timeColumn}>
                        <Text style={[styles.time, styles.timeMuted]}>~{formatTime(arrival)}</Text>
                        {arrivesNextDay && <Text style={styles.nextDay}>+1 jour</Text>}
                    </View>
                    <View style={styles.markerColumn}>
                        <View style={[styles.dot, styles.dotEnd]} />
                    </View>
                    <View style={styles.stopText}>
                        <Text style={styles.city}>{ticket.endPoint.city.cityName}</Text>
                        <Text style={styles.stopHint}>Arrivée estimée</Text>
                    </View>
                </View>
            </View>

            {/* Infos clés */}
            <View style={styles.facts}>
                <Fact icon="time-outline" label="Durée" value={formatDuration(ticket.endPoint.duration)} />
                <View style={styles.factDivider} />
                <Fact icon="navigate-outline" label="Distance" value={formatDistance(ticket.endPoint.distance)} />
                <View style={styles.factDivider} />
                <Fact icon="pricetag-outline" label="Par place" value={priceFormat(ticket.endPoint.price)} highlight />
            </View>
        </View>
    )
}

function Fact({ icon, label, value, highlight }: {
    icon: keyof typeof Ionicons.glyphMap
    label: string
    value: string
    highlight?: boolean
}) {
    return (
        <View style={styles.fact}>
            <Ionicons name={icon} size={18} color="#22812B" />
            <Text style={styles.factLabel}>{label}</Text>
            <Text style={[styles.factValue, highlight && styles.factValueHighlight]} numberOfLines={1}>{value}</Text>
        </View>
    )
}

const GREEN = '#22812B'

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        padding: 18,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    companyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 18,
    },
    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#E8F3E9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: '700',
        color: GREEN,
    },
    company: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    day: {
        fontSize: 15,
        color: '#4B5563',
        marginTop: 2,
    },

    timeline: {
        marginBottom: 18,
    },
    stop: {
        flexDirection: 'row',
        minHeight: 56,
    },
    timeColumn: {
        width: 64,
    },
    time: {
        width: 64,
        fontSize: 17,
        fontWeight: '700',
        color: '#111827',
    },
    timeMuted: {
        color: '#4B5563',
        fontWeight: '600',
    },
    nextDay: {
        fontSize: 12,
        color: '#B45309',
        marginTop: 2,
    },
    markerColumn: {
        width: 24,
        alignItems: 'center',
    },
    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        marginTop: 4,
    },
    dotStart: {
        borderWidth: 3,
        borderColor: GREEN,
        backgroundColor: '#fff',
    },
    dotEnd: {
        backgroundColor: GREEN,
    },
    line: {
        flex: 1,
        width: 2,
        marginVertical: 3,
        backgroundColor: '#BBD9BD',
    },
    stopText: {
        flex: 1,
        paddingLeft: 8,
        paddingBottom: 10,
    },
    city: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    stopHint: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 1,
    },

    facts: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F7FAF7',
        borderRadius: 12,
        paddingVertical: 12,
    },
    fact: {
        flex: 1,
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 4,
    },
    factDivider: {
        width: 1,
        alignSelf: 'stretch',
        backgroundColor: '#E5E7EB',
    },
    factLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    factValue: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
    },
    factValueHighlight: {
        color: GREEN,
    },
})
