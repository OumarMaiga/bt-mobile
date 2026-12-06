import { Partner } from "@/types/partner";
import { Image } from "expo-image";
import { Text, TouchableOpacity } from "react-native";

export default function PartnerItem({partner, width = 100, handelItemPress}: {partner: Partner, width?: number, handelItemPress: (partner: Partner) => void}) {
    return (
        <TouchableOpacity style={{ width }}
            onPress={() => handelItemPress(partner)}>
            <Image style={{width, height: width, borderRadius: 10, backgroundColor: '#c4c4c4'}} 
                source={{uri: partner.imagePath}}
                contentFit="cover" />
            <Text style={{fontSize: 16, marginTop: 6}} numberOfLines={1}>{partner.companyName}</Text>
        </TouchableOpacity>
    )
}
