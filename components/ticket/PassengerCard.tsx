import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native'

export type Passenger = {
    firstname: string
    lastname: string
    phonenumber?: string
}

type Props = {
    index: number
    passenger: Passenger
    onChange: (field: keyof Passenger, value: string) => void
    /** Afficher les champs obligatoires vides en erreur */
    showErrors: boolean
    /** Passager 1 : prérempli avec le profil, avec le téléphone de contact */
    isMain: boolean
}

/** Liste des champs manquants d'un passager. */
export const missingFields = (passenger: Passenger, isMain: boolean) => {
    const missing: (keyof Passenger)[] = []
    if (!passenger.firstname.trim()) missing.push('firstname')
    if (!passenger.lastname.trim()) missing.push('lastname')
    if (isMain && !passenger.phonenumber?.trim()) missing.push('phonenumber')
    return missing
}

export default function PassengerCard({ index, passenger, onChange, showErrors, isMain }: Props) {
    const missing = showErrors ? missingFields(passenger, isMain) : []

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{index + 1}</Text>
                </View>
                <Text style={styles.title}>Passager {index + 1}</Text>
                {isMain && <Text style={styles.tag}>Contact</Text>}
            </View>

            <View style={styles.row}>
                <Field
                    label="Prénom"
                    value={passenger.firstname}
                    onChangeText={text => onChange('firstname', text)}
                    error={missing.includes('firstname')}
                    autoCapitalize="words"
                    style={{ flex: 1 }}
                />
                <Field
                    label="Nom"
                    value={passenger.lastname}
                    onChangeText={text => onChange('lastname', text)}
                    error={missing.includes('lastname')}
                    autoCapitalize="words"
                    style={{ flex: 1 }}
                />
            </View>

            {isMain && (
                <Field
                    label="Téléphone"
                    icon="call-outline"
                    value={passenger.phonenumber ?? ''}
                    onChangeText={text => onChange('phonenumber', text)}
                    error={missing.includes('phonenumber')}
                    keyboardType="phone-pad"
                    hint="Numéro de contact pour cette réservation."
                />
            )}

            {missing.length > 0 && (
                <Text style={styles.errorText}>Complétez les champs en rouge.</Text>
            )}
        </View>
    )
}

function Field({ label, value, onChangeText, error, keyboardType, autoCapitalize, icon, hint, style }: {
    label: string
    value: string
    onChangeText: (text: string) => void
    error: boolean
    keyboardType?: KeyboardTypeOptions
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
    icon?: keyof typeof Ionicons.glyphMap
    hint?: string
    style?: object
}) {
    const [focused, setFocused] = useState(false)

    return (
        <View style={[styles.field, style]}>
            <Text style={styles.label}>{label}</Text>
            <View style={[
                styles.inputRow,
                focused && styles.inputRowFocused,
                error && styles.inputRowError,
            ]}>
                {icon && <Ionicons name={icon} size={18} color="#22812B" style={{ marginRight: 8 }} />}
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    autoCorrect={false}
                    placeholderTextColor="#9CA3AF"
                    accessibilityLabel={label}
                />
            </View>
            {hint && <Text style={styles.hint}>{hint}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        padding: 14,
        marginBottom: 12,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    badge: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#22812B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        flex: 1,
    },
    tag: {
        fontSize: 12,
        fontWeight: '600',
        color: '#22812B',
        backgroundColor: '#E8F3E9',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        overflow: 'hidden',
    },
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    field: {
        marginBottom: 10,
    },
    label: {
        fontSize: 13,
        color: '#4B5563',
        marginBottom: 4,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 48,
        paddingHorizontal: 12,
        borderWidth: 1.5,
        borderColor: '#9CA3AF',
        borderRadius: 10,
        backgroundColor: '#F7FAF7',
    },
    inputRowFocused: {
        borderColor: '#22812B',
        backgroundColor: '#fff',
    },
    inputRowError: {
        borderColor: '#DC2626',
        backgroundColor: '#FEF2F2',
    },
    input: {
        flex: 1,
        fontSize: 17,
        color: '#111827',
        paddingVertical: 0,
    },
    hint: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 4,
    },
    errorText: {
        fontSize: 13,
        color: '#DC2626',
    },
})
