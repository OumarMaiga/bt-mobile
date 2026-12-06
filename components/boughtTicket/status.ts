import { Ionicons } from '@expo/vector-icons'

export type BookingStatus = {
    /** Badge court (liste) */
    label: string
    /** Titre et explication (détail) */
    title: string
    message: string
    icon: keyof typeof Ionicons.glyphMap
    color: string
    background: string
}

/**
 * Statut d'une réservation d'après paymentStatus de l'API :
 * 0 = en attente (à confirmer par téléphone), 1 = payé, 2 = échoué.
 */
export const bookingStatus = (paymentStatus: number): BookingStatus => {
    switch (paymentStatus) {
        case 1:
            return {
                label: 'Confirmé',
                title: 'Billet confirmé',
                message: 'Présentez la référence ci-dessous à la gare pour récupérer votre billet.',
                icon: 'checkmark-circle', color: '#15803D', background: '#DCFCE7',
            }
        case 2:
            return {
                label: 'Échoué',
                title: 'Paiement échoué',
                message: "Le paiement n'a pas abouti. Aucun billet n'a été émis pour cette réservation.",
                icon: 'close-circle', color: '#B91C1C', background: '#FEE2E2',
            }
        default:
            return {
                label: 'En attente',
                title: 'Réservation en attente',
                message: 'Appelez Billet Teliman pour confirmer votre réservation et donnez la référence ci-dessous.',
                icon: 'time', color: '#B45309', background: '#FEF3C7',
            }
    }
}

export const isPendingBooking = (paymentStatus: number) => paymentStatus !== 1 && paymentStatus !== 2
