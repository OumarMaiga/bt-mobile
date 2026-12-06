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
            style={[styles.search_section, { zIndex: 10, elevation: 10 }, style]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons style={{ padding: 10, paddingLeft: 20 }} name="search-outline" size={20} color="#000" />
                <View style={styles.search_input}>
                    <Text style={{ color: '#D9D9D9', fontSize: 18 }}>{label}</Text>
                </View>
            </View>
        </Pressable>
    )
}
