import { priceFormat, toFirstUpperCase } from '@/helpers'
import { BoughtTicket } from '@/types/boughtTicket'
import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { bookingStatus } from './status'

type Props = {
  boughtTicket: BoughtTicket
  onPress: (ticket: BoughtTicket) => void
  /** Voyage déjà passé : carte atténuée */
  past?: boolean
}

const formatDay = (date: Date) =>
  toFirstUpperCase(date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }))

const formatTime = (date: Date) =>
  date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')

/** Carte d'une réservation dans « Mes billets ». */
export default function BoughtTicketCard({ boughtTicket, onPress, past }: Props) {
  const departure = new Date(boughtTicket.forDate)
  const status = bookingStatus(boughtTicket.paymentStatus)
  const company = boughtTicket.axis.associatedPartner.companyName
  const places = boughtTicket.countOfBoughtPlaces || boughtTicket.passengers?.length || 1
  const from = boughtTicket.axis.startCity.cityName
  const to = boughtTicket.endPoint.city.cityName

  return (
    <Pressable
      onPress={() => onPress(boughtTicket)}
      accessibilityRole="button"
      accessibilityLabel={`${from} vers ${to}, ${formatDay(departure)} à ${formatTime(departure)}, ${company}, ${status.label}`}
      style={({ pressed }) => [styles.card, past && styles.cardPast, pressed && styles.cardPressed]}
    >
      {/* Compagnie + statut */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{company.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.company} numberOfLines={1}>{company}</Text>
        <View style={[styles.badge, { backgroundColor: status.background }]}>
          <Ionicons name={status.icon} size={14} color={status.color} />
          <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      {/* Trajet */}
      <View style={styles.route}>
        <View style={styles.cityBlock}>
          <Text style={styles.time}>{formatTime(departure)}</Text>
          <Text style={styles.city} numberOfLines={1}>{from}</Text>
        </View>
        <View style={styles.routeLine}>
          <View style={[styles.dot, styles.dotStart]} />
          <View style={styles.line} />
          <Ionicons name="bus" size={16} color="#22812B" />
          <View style={styles.line} />
          <View style={[styles.dot, styles.dotEnd]} />
        </View>
        <View style={[styles.cityBlock, { alignItems: 'flex-end' }]}>
          <Text style={styles.timeHint}>Arrivée</Text>
          <Text style={[styles.city, { textAlign: 'right' }]} numberOfLines={1}>{to}</Text>
        </View>
      </View>

      {/* Pied : date, places, montant */}
      <View style={styles.footer}>
        <View style={styles.meta}>
          <Ionicons name="calendar-outline" size={15} color="#6B7280" />
          <Text style={styles.metaText}>{formatDay(departure)}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Ionicons name="people-outline" size={15} color="#6B7280" />
          <Text style={styles.metaText}>{places} {places > 1 ? 'billets' : 'billet'}</Text>
        </View>
        <Text style={styles.price}>{priceFormat(boughtTicket.payedPrice)}</Text>
        <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
      </View>
    </Pressable>
  )
}

const GREEN = '#22812B'

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  cardPast: {
    opacity: 0.7,
  },
  cardPressed: {
    backgroundColor: '#F9FAFB',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E8F3E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
    color: GREEN,
  },
  company: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },

  route: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 14,
  },
  cityBlock: {
    flex: 1,
  },
  time: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  timeHint: {
    fontSize: 13,
    color: '#6B7280',
  },
  city: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2,
  },
  routeLine: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: '#BBD9BD',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotStart: {
    borderWidth: 2.5,
    borderColor: GREEN,
    backgroundColor: '#fff',
  },
  dotEnd: {
    backgroundColor: GREEN,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  meta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#4B5563',
  },
  metaDot: {
    marginHorizontal: 2,
    color: '#9CA3AF',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: GREEN,
  },
})
