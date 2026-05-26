import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, ImageBackground, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow } from '../../src/theme';
import { api } from '../../src/api';

export default function Explore() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.listDestinations(q).then((d) => { if (active) { setItems(d); setLoading(false); } }).catch(() => setLoading(false));
    return () => { active = false; };
  }, [q]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }}>
        <View style={styles.head}>
          <Text style={typo.eyebrow}>Worth-the-flight</Text>
          <Text style={[typo.h1, { marginTop: 4 }]}>Discover</Text>
          <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>Hand-picked spots for the 18-30 crowd. Tap to plan.</Text>
        </View>
        <View style={styles.searchWrap}>
          <Feather name="search" size={18} color={colors.textTertiary} />
          <TextInput
            testID="explore-search-input"
            value={q}
            onChangeText={setQ}
            placeholder="Goa, Tokyo, beach…"
            placeholderTextColor={colors.textTertiary}
            style={styles.search}
          />
        </View>

        {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: space.xl }} /> : (
          <View style={styles.grid}>
            {items.map((d, i) => (
              <TouchableOpacity
                key={d.id}
                testID={`destination-${d.id}`}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/trip/create', params: { dest: d.id } })}
                style={[styles.card, shadow.lift, i === 0 ? styles.cardFull : styles.cardHalf]}
              >
                <ImageBackground source={{ uri: d.image }} style={styles.img} imageStyle={{ borderRadius: radius.lg }}>
                  <LinearGradient colors={['rgba(14,11,8,0.1)', 'rgba(14,11,8,0.85)']} style={styles.imgOverlay}>
                    <View style={styles.country}>
                      <Text style={styles.countryText}>{d.country.toUpperCase()}</Text>
                    </View>
                    <View>
                      <Text style={{ ...typo.h2, color: '#fff', fontSize: i === 0 ? 32 : 22 }}>{d.name}</Text>
                      <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 2, fontSize: 12 }}>{d.tagline}</Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: space.lg, paddingTop: space.md },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surface, marginHorizontal: space.lg, marginTop: space.lg, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, height: 52 },
  search: { flex: 1, fontSize: 15, color: colors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: space.lg, gap: space.md },
  card: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface },
  cardFull: { width: '100%', height: 220 },
  cardHalf: { width: '47.5%', height: 180 },
  img: { flex: 1, justifyContent: 'space-between' },
  imgOverlay: { flex: 1, padding: space.md, justifyContent: 'space-between', borderRadius: radius.lg },
  country: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, backgroundColor: 'rgba(14,11,8,0.45)', borderRadius: 4, borderWidth: 1, borderColor: 'rgba(245,233,211,0.4)' },
  countryText: { color: '#F5E9D3', fontSize: 9, fontWeight: '800', letterSpacing: 1.6 },
});
