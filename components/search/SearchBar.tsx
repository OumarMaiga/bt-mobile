import styles from '@/assets/styles/home.styles'
import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native'

type Props = {
    onPress: () => void
    label?: string
    style?: StyleProp<ViewStyle>
}

/** Barre « Où allez-vous ? » qui ouvre la feuille de recherche. */
export default function SearchBar({ onPress, label = 'Où allez-vous ?', style }: Props) {
    return (
        <Pressable
            onPress={onPress}
            hitSlop={8}
            accessibilityRole="search"
            accessibilityLabel={label}
            style={({ pressed }) => [
                styles.search_section,
                { zIndex: 10, elevation: 6 },
                pressed && { opacity: 0.85 },
                style,
            ]}>
            <Ionicons style={{ padding: 10, paddingLeft: 16 }} name="search" size={22} color="#22812B" />
            <View style={styles.search_input}>
                <Text style={{ color: '#4B5563', fontSize: 17 }} numberOfLines={1}>{label}</Text>
            </View>
            {/* Bouton : montre clairement que la barre se touche */}
            <View style={{
                width: 38, height: 38, borderRadius: 19,
                backgroundColor: '#22812B',
                alignItems: 'center', justifyContent: 'center',
            }}>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
            </View>
        </Pressable>
    )
}
