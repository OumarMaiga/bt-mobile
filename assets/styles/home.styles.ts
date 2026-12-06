import { StyleSheet } from "react-native";

export default StyleSheet.create({
    
    search_section: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginTop: -45,
        marginRight: 20,
        marginLeft: 20,
        marginBottom: 10,
        borderWidth: 1.5,
        borderColor: '#22812B',
        borderRadius: 12,
        paddingRight: 6,
        // Ombre : la barre « flotte » au-dessus du slider et ressemble à un champ
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
    },
    search_input: {
        flex: 1,
        justifyContent: 'center',
        paddingTop: 10,
        paddingRight: 10,
        paddingBottom: 10,
        paddingLeft: 10,
        backgroundColor: '#fff',
        color: '#424242',
        height: 50,
        fontSize: 18,
        borderRadius: 5
    },

    // BottomSheet    
	book_container: {
		backgroundColor: '#fff',
		paddingBottom: 40,
        padding: 20,
		borderTopLeftRadius: 25,
		borderTopRightRadius: 25,
	},
	book_title: {
		fontSize: 22,
		fontWeight: "bold",
		marginBottom: 20
	},
})