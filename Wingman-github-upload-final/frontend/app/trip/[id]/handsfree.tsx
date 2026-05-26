import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { colors, space, radius, typo, gradients } from '../../../src/theme';
import { api } from '../../../src/api';

const AUTO_ADVANCE_MS = 45000; // 45s per place — enough to read narration

export default function HandsFree() {
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [trip, setTrip] = useState<any>(null);
  const [places, setPlaces] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const [narration, setNarration] = useState<string>('');
  const [style, setStyle] = useState<string>('casual');
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(true);
  const [generating, setGenerating] = useState(false);
  const timerRef = useRef<any>(null);

  // Load trip + flatten places
  useEffect(() => {
    (async () => {
      if (!id) return;
      try {
        const t = await api.getTrip(id as string);
        setTrip(t);
        const all: any[] = [];
        (t.days || []).forEach((d: any) => (d.places || []).forEach((p: any) => all.push({ ...p, day: d.day })));
        setPlaces(all);
      } catch {}
      setLoading(false);
    })();
  }, [id]);

  // Fetch narration whenever place changes
  const fetchNarration = useCallback(async (place: any) => {
    if (!place || !trip) return;
    setGenerating(true);
    setNarration('');
    try {
      const res = await api.narrate(place.name, place.description, trip.destination_name);
      setNarration(res.text);
      setStyle(res.style);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      setNarration("Couldn't load the story — tap next to continue.");
    } finally {
      setGenerating(false);
    }
  }, [trip]);

  useEffect(() => {
    if (places[idx]) fetchNarration(places[idx]);
  }, [idx, places, fetchNarration]);

  // Auto-advance timer
  useEffect(() => {
    if (paused || !places.length) return;
    timerRef.current = setTimeout(() => {
      if (idx < places.length - 1) setIdx(idx + 1);
      else setPaused(true);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timerRef.current);
  }, [idx, paused, places.length]);

  const haptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  const prev = () => { if (idx > 0) { haptic(); setIdx(idx - 1); } };
  const next = () => { if (idx < places.length - 1) { haptic(); setIdx(idx + 1); } };
  const togglePause = () => { haptic(); setPaused((p) => !p); };

  if (loading) return <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>;
  if (!places.length) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={typo.h3}>No places yet</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.exitFallback}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const cur = places[idx];

  return (
    <View style={styles.safe}>
      <LinearGradient colors={['rgba(255,122,92,0.15)', 'rgba(14,11,8,1)', 'rgba(14,11,8,1)']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity testID="handsfree-exit" onPress={() => router.back()} style={styles.exitBtn}>
            <Feather name="x" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.styleBadge}>
            <Feather name="feather" size={11} color={colors.primary} />
            <Text style={styles.styleBadgeText}>{style.toUpperCase()}</Text>
          </View>
          <Text style={typo.caption}>{String(idx + 1).padStart(2, '0')} / {String(places.length).padStart(2, '0')}</Text>
        </View>

        {/* Center content */}
        <View style={styles.center}>
          <Text style={typo.eyebrow}>Day {cur.day} · {cur.best_time}</Text>
          <Text style={[typo.display, { fontSize: 48, textAlign: 'center', marginTop: space.md, paddingHorizontal: space.lg }]}>{cur.name}</Text>
          <View style={styles.narrationBox}>
            {generating ? (
              <View style={{ alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color={colors.primary} />
                <Text style={typo.small}>Wingman is finding the story…</Text>
              </View>
            ) : (
              <Text style={styles.narrationText}>{narration}</Text>
            )}
          </View>
        </View>

        {/* Giant controls */}
        <View style={styles.controls}>
          <TouchableOpacity testID="handsfree-prev" onPress={prev} disabled={idx === 0} style={[styles.sideBtn, idx === 0 && { opacity: 0.3 }]}>
            <Feather name="skip-back" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity testID="handsfree-pause" onPress={togglePause} activeOpacity={0.85} style={{ borderRadius: 50 }}>
            <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bigBtn}>
              <Feather name={paused ? 'play' : 'pause'} size={34} color="#1A0F0A" />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity testID="handsfree-next" onPress={next} disabled={idx === places.length - 1} style={[styles.sideBtn, idx === places.length - 1 && { opacity: 0.3 }]}>
            <Feather name="skip-forward" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={[typo.small, { textAlign: 'center', paddingHorizontal: space.lg, marginBottom: space.md }]}>
          {paused ? '⏸  Paused — tap play for auto-advance' : '▶  Auto-advancing every 45s · phone in pocket'}
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: space.md },
  exitBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(245,233,211,0.1)', alignItems: 'center', justifyContent: 'center' },
  styleBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,122,92,0.15)', borderWidth: 1, borderColor: 'rgba(255,122,92,0.4)' },
  styleBadgeText: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  narrationBox: { marginTop: space.xl, paddingHorizontal: space.lg, paddingVertical: space.lg, maxWidth: 360 },
  narrationText: { color: colors.textPrimary, fontSize: 18, lineHeight: 30, textAlign: 'center', fontFamily: typo.body.fontFamily },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xl, paddingVertical: space.lg },
  sideBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(245,233,211,0.08)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  bigBtn: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
  exitFallback: { marginTop: space.lg, padding: space.md },
});
