import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ImageBackground, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow, gradients } from '../../src/theme';
import { api } from '../../src/api';

export default function CreateTrip() {
  const params = useLocalSearchParams<{ dest?: string }>();
  const [destinations, setDestinations] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>(params.dest || '');
  const [days, setDays] = useState('4');
  const [startDate, setStartDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.listDestinations().then(setDestinations).catch(() => {}); }, []);

  const submit = async () => {
    if (!selected || !days || parseInt(days) < 1) return;
    setLoading(true);
    try {
      const trip = await api.createTrip({ destination_id: selected, num_days: parseInt(days), start_date: startDate });
      router.replace(`/trip/${trip.id}` as any);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.head}>
        <TouchableOpacity testID="create-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={typo.eyebrow}>New trip</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 140 }}>
        <Text style={[typo.h1, { marginTop: space.sm }]}>Where to?</Text>
        <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>Pick a spot, I'll handle the rest.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: space.lg, marginHorizontal: -space.lg }} contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md }}>
          {destinations.map((d) => (
            <TouchableOpacity key={d.id} testID={`destination-pick-${d.id}`} onPress={() => setSelected(d.id)} activeOpacity={0.9} style={[styles.destCard, selected === d.id && styles.destCardActive]}>
              <ImageBackground source={{ uri: d.image }} style={styles.destImg} imageStyle={{ borderRadius: radius.lg }}>
                <LinearGradient colors={['rgba(14,11,8,0.1)', 'rgba(14,11,8,0.9)']} style={styles.destOverlay}>
                  <View style={[styles.country, selected === d.id && { borderColor: '#fff' }]}>
                    <Text style={styles.countryText}>{d.country.toUpperCase()}</Text>
                  </View>
                  <View>
                    <Text style={{ ...typo.h2, color: '#fff' }}>{d.name}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 }}>{d.tagline}</Text>
                  </View>
                </LinearGradient>
                {selected === d.id && (
                  <View style={styles.selectedBadge}>
                    <Feather name="check" size={16} color={colors.bg} />
                  </View>
                )}
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={[typo.caption, { marginTop: space.xl }]}>How many days</Text>
        <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
          {['2', '3', '4', '5', '7'].map((n) => (
            <TouchableOpacity key={n} testID={`days-${n}`} onPress={() => setDays(n)} style={[styles.numChip, days === n && styles.numChipActive]}>
              <Text style={[styles.numText, days === n && { color: colors.bg }]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[typo.caption, { marginTop: space.xl }]}>Start date (optional)</Text>
        <TextInput testID="start-date-input" style={styles.input} placeholder="14 Mar" placeholderTextColor={colors.textTertiary} value={startDate} onChangeText={setStartDate} />
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity testID="generate-trip-btn" disabled={!selected || loading} onPress={submit} activeOpacity={0.85} style={[{ borderRadius: radius.pill, overflow: 'hidden' }, (!selected || loading) && { opacity: 0.4 }]}>
          <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.genBtn}>
            {loading ? <ActivityIndicator color="#1A0F0A" /> : <>
              <Feather name="zap" size={18} color="#1A0F0A" />
              <Text style={styles.genText}>Auto-generate itinerary</Text>
            </>}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  destCard: { width: 220, height: 280, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 2, borderColor: 'transparent' },
  destCardActive: { borderColor: colors.primary },
  destImg: { flex: 1 },
  destOverlay: { flex: 1, padding: space.md, justifyContent: 'space-between', borderRadius: radius.lg },
  country: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, backgroundColor: 'rgba(14,11,8,0.45)', borderRadius: 4, borderWidth: 1, borderColor: 'rgba(245,233,211,0.5)' },
  countryText: { color: '#F5E9D3', fontSize: 9, fontWeight: '800', letterSpacing: 1.6 },
  selectedBadge: { position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numChip: { width: 56, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  numChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  numText: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, fontFamily: typo.h3.fontFamily },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space.md, fontSize: 16, color: colors.textPrimary, marginTop: space.sm },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 24, paddingHorizontal: space.lg },
  genBtn: { height: 58, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm },
  genText: { color: '#1A0F0A', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
});
