import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ImageBackground, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow, gradients } from '../../src/theme';
import { api, cacheTrips, loadCachedTrips } from '../../src/api';

function placeCount(trip: any) {
  return (trip.days || []).reduce((s: number, d: any) => s + (d.places?.length || 0), 0);
}

export default function Home() {
  const [trips, setTrips] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [p, t] = await Promise.all([api.getProfile().catch(() => null), api.listTrips().catch(() => null)]);
      setProfile(p);
      if (t) { setTrips(t); cacheTrips(t); }
      else { setTrips(await loadCachedTrips()); }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.primary} />}
      >
        {/* Editorial masthead */}
        <View style={styles.masthead}>
          <View style={{ flex: 1 }}>
            <Text style={typo.eyebrow}>{new Date().toLocaleDateString('en-IN', { weekday: 'long' })} · Issue №{new Date().getDate().toString().padStart(2, '0')}</Text>
            <Text style={[typo.h1, { marginTop: 4 }]}>Hey,{'\n'}{profile?.name || 'traveller'}.</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(profile?.name?.[0] || '?').toUpperCase()}</Text>
          </View>
        </View>

        <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>
          {trips.length === 0 ? 'Ready for the first one?' : `${trips.length} trip${trips.length > 1 ? 's' : ''} in your map.`}
        </Text>

        {/* Hero CTA — sunset gradient */}
        <TouchableOpacity testID="create-trip-btn" activeOpacity={0.9} onPress={() => router.push('/trip/create')} style={[styles.heroCta, shadow.primary]}>
          <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCtaInner}>
            <View style={{ flex: 1 }}>
              <Text style={[typo.eyebrow, { color: '#1A0F0A' }]}>New trip</Text>
              <Text style={{ fontFamily: typo.h2.fontFamily, fontSize: 26, color: '#1A0F0A', fontWeight: '700', marginTop: 4, letterSpacing: -0.5 }}>Where to next?</Text>
              <Text style={{ color: '#1A0F0A', opacity: 0.75, marginTop: 4 }}>Auto-itinerary in 10 seconds →</Text>
            </View>
            <View style={styles.heroArrow}>
              <Feather name="arrow-up-right" size={24} color="#1A0F0A" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Section header */}
        <View style={styles.sectionHead}>
          <View style={styles.rule} />
          <Text style={typo.eyebrow}>Your map</Text>
          <View style={styles.rule} />
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: space.xl }} />
        ) : trips.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="airplane-outline" size={36} color={colors.textTertiary} />
            <Text style={[typo.h3, { marginTop: space.md }]}>No trips yet</Text>
            <Text style={[typo.bodyMuted, { textAlign: 'center', marginTop: space.sm }]}>Plan your first one — Wingman drafts the day-wise plan with cost, places & vibe.</Text>
          </View>
        ) : (
          trips.map((t) => (
            <TouchableOpacity key={t.id} testID={`trip-card-${t.id}`} activeOpacity={0.9} onPress={() => router.push(`/trip/${t.id}` as any)} style={[styles.tripCard, shadow.lift]}>
              <ImageBackground source={{ uri: t.destination_image }} style={styles.tripImg} imageStyle={{ borderRadius: radius.lg }}>
                <LinearGradient colors={['rgba(14,11,8,0.05)', 'rgba(14,11,8,0.9)']} style={styles.tripOverlay}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={styles.stamp}>
                      <Text style={styles.stampText}>{t.num_days} DAYS</Text>
                    </View>
                    {t.in_trip_mode && (
                      <View style={styles.liveBadge}>
                        <View style={styles.livePulse} />
                        <Text style={styles.liveBadgeText}>LIVE</Text>
                      </View>
                    )}
                  </View>
                  <View>
                    <Text style={typo.eyebrow}>{t.start_date || 'unscheduled'}</Text>
                    <Text style={{ ...typo.h2, color: '#fff', marginTop: 4 }}>{t.destination_name}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>{placeCount(t)} stops · plan ready</Text>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.lg, paddingBottom: space.xxl },
  masthead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: space.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  heroCta: { borderRadius: radius.lg, marginTop: space.lg, overflow: 'hidden' },
  heroCtaInner: { flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md },
  heroArrow: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(26,15,10,0.18)', alignItems: 'center', justifyContent: 'center' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xl, marginBottom: space.md },
  rule: { flex: 1, height: 1, backgroundColor: colors.border },
  empty: { alignItems: 'center', padding: space.xl, marginTop: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  tripCard: { borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg, backgroundColor: colors.surface },
  tripImg: { width: '100%', height: 240, justifyContent: 'space-between' },
  tripOverlay: { flex: 1, padding: space.lg, justifyContent: 'space-between', borderRadius: radius.lg },
  stamp: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 1.5, borderColor: 'rgba(245,233,211,0.85)', backgroundColor: 'rgba(14,11,8,0.35)' },
  stampText: { color: '#F5E9D3', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  livePulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
});
