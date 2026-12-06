import { Partner } from "@/types/partner";
import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import PartnerItem from "./PartnerItem";

const SIDE_PADDING = 20
const GAP = 12
/** Nombre de cartes visibles : la dernière est coupée pour montrer que la liste défile */
const VISIBLE_ITEMS = 3.4

export default function PartnersList({partners, handelItemPress}: {partners: Partner[], handelItemPress: (partner: Partner) => void}) {
    const { width } = useWindowDimensions()
    const listRef = useRef<FlatList<Partner>>(null)
    const offset = useRef(0)

    const itemWidth = (width - SIDE_PADDING - GAP * Math.floor(VISIBLE_ITEMS)) / VISIBLE_ITEMS
    const canScroll = partners.length > Math.floor(VISIBLE_ITEMS)

    // La flèche fait avancer la liste d'environ 3 cartes
    const scrollForward = () => {
        listRef.current?.scrollToOffset({
            offset: offset.current + (itemWidth + GAP) * 3,
            animated: true,
        })
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Vos compagnies</Text>
                {canScroll && (
                    <Pressable onPress={scrollForward} hitSlop={10} style={styles.more}
                        accessibilityLabel="Voir les compagnies suivantes">
                        <Text style={styles.moreText}>{partners.length} compagnies</Text>
                        <Ionicons name="chevron-forward" size={18} color="#22812B" />
                    </Pressable>
                )}
            </View>
            <FlatList
                ref={listRef}
                data={partners}
                renderItem={({item}) => <PartnerItem partner={item} width={itemWidth} handelItemPress={handelItemPress} />}
                keyExtractor={(item) => item.shareableId}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: SIDE_PADDING, gap: GAP }}
                onScroll={e => { offset.current = e.nativeEvent.contentOffset.x }}
                scrollEventThrottle={100}
                decelerationRate="fast"
                snapToInterval={itemWidth + GAP}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginVertical: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SIDE_PADDING,
        marginBottom: 10,
    },
    title: {
        fontSize: 22,
    },
    more: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    moreText: {
        color: '#22812B',
        fontSize: 15,
        fontWeight: '600',
    },
})
