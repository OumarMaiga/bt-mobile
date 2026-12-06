import { City } from '@/types/city'
import { Ionicons } from '@expo/vector-icons'
import { BottomSheetTextInput } from '@gorhom/bottom-sheet'
import { useMemo, useState } from 'react'
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native'

type Props = {
  cities: City[] | undefined
  /** Ville sélectionnée (nom exact d'une ville de la liste), ou null */
  value: string | null
  onChange: (cityName: string | null) => void
  placeholder?: string
  /** Icône à gauche du champ */
  icon?: keyof typeof Ionicons.glyphMap
}

const MAX_SUGGESTIONS = 6

/** Minuscules et sans accents, pour que « segou » trouve « Ségou ». */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/**
 * Champ texte avec suggestions de villes, à utiliser dans un BottomSheet.
 * La valeur n'est une ville que si le texte correspond exactement à l'une
 * d'elles (accents et majuscules ignorés) ; sinon elle vaut null.
 */
export default function CityAutocomplete({ cities, value, onChange, placeholder, icon = 'location-outline' }: Props) {
  const [text, setText] = useState(value ?? '')
  const [focused, setFocused] = useState(false)

  const suggestions = useMemo(() => {
    const query = normalize(text)
    if (!cities || !query) return []
    const matching = cities.filter(city => normalize(city.cityName).includes(query))
    // Les villes qui commencent par la saisie d'abord
    matching.sort((a, b) => {
      const aStarts = normalize(a.cityName).startsWith(query) ? 0 : 1
      const bStarts = normalize(b.cityName).startsWith(query) ? 0 : 1
      return aStarts - bStarts || a.cityName.localeCompare(b.cityName, 'fr')
    })
    return matching.slice(0, MAX_SUGGESTIONS)
  }, [cities, text])

  const findCity = (input: string) =>
    cities?.find(city => normalize(city.cityName) === normalize(input))

  const changeText = (input: string) => {
    setText(input)
    onChange(findCity(input)?.cityName ?? null)
  }

  const selectCity = (city: City) => {
    setText(city.cityName)
    onChange(city.cityName)
    Keyboard.dismiss()
  }

  const clear = () => {
    setText('')
    onChange(null)
  }

  // Pas de suggestions quand la saisie est déjà exactement une ville
  const showSuggestions = focused && suggestions.length > 0 && value === null

  return (
    <View style={styles.wrapper}>
      <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
        <Ionicons name={icon} size={20} color="#22812B" style={{ marginRight: 8 }} />
        <BottomSheetTextInput
          style={styles.input}
          value={text}
          onChangeText={changeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor="#6B7280"
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="done"
        />
        {text.length > 0 && (
          <Pressable onPress={clear} hitSlop={10} accessibilityLabel="Effacer">
            <Ionicons name="close-circle" size={20} color="#A3A3A3" />
          </Pressable>
        )}
      </View>

      {showSuggestions && (
        <View style={styles.suggestions}>
          {suggestions.map(city => (
            <Pressable
              key={city.id}
              onPress={() => selectCity(city)}
              style={({ pressed }) => [styles.suggestion, pressed && styles.suggestionPressed]}>
              <Ionicons name="location-outline" size={18} color="#22812B" />
              <Text style={styles.suggestionText}>{city.cityName}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {focused && text.length > 0 && suggestions.length === 0 && (
        <Text style={styles.noResult}>Aucune ville trouvée</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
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
  input: {
    flex: 1,
    fontSize: 18,
    color: '#000',
    paddingVertical: 0,
  },
  suggestions: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 5,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  suggestionPressed: {
    backgroundColor: '#F2F8F2',
  },
  suggestionText: {
    fontSize: 17,
    color: '#000',
  },
  noResult: {
    marginTop: 6,
    color: '#A3A3A3',
    fontSize: 15,
  },
})
