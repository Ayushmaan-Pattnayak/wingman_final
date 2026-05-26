import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow, gradients } from '../src/theme';
import { api } from '../src/api';

const STYLES = [
  { id: 'budget', label: 'Budget', sub: 'street food, hostels', icon: 'dollar-sign' },
  { id: 'luxury', label: 'Luxury', sub: 'suites, fine-dining', icon: 'star' },
  { id: 'explorer', label: 'Explorer', sub: 'off-grid, adventures', icon: 'compass' },
  { id: 'chill', label: 'Chill', sub: 'cafés, slow days', icon: 'coffee' },
] as const;
const INTERESTS = ['food', 'nightlife', 'nature', 'history', 'shopping', 'adventure', 'beach', 'chill', 'art', 'architecture', 'hidden-gems'];
const COMPANIONS = [
  { id: 'Solo', sub: 'flying solo', icon: 'user' },
  { id: 'Friends', sub: 'with the crew', icon: 'users' },
  { id: 'Family', sub: 'family-style', icon: 'home' },
];
const NARRATION = [
  { id: 'soulful', label: 'Soulful storyteller', sub: 'lyrical, evocative, slow' },
  { id: 'funfacts', label: 'Fun facts', sub: 'quirky, surprising, snappy' },
  { id: 'academic', label: 'Academic', sub: 'history, dates, depth' },
  { id: 'casual', label: 'Casual friend', sub: 'chill, like a local mate' },
];

const HERO = 'https://images.unsplash.com/photo-1772171754163-d80b50cc3cec?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwyfHxmcmllbmRzJTIwdHJhdmVsbGluZyUyMG1vdW50YWluJTIwbGFuZHNjYXBlfGVufDB8fHx8MTc3ODY3OTg4OHww&ixlib=rb-4.1.0&q=85';

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [travelStyle, setTravelStyle] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [narrationStyle, setNarrationStyle] = useState('');
  const [travelWith, setTravelWith] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleInterest = (i: string) => setInterests((arr) => arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i]);
  const TOTAL_STEPS = 5;

  const canNext = () => {
    if (step === 0) return name.trim().length > 0 && /^\d+$/.test(age) && parseInt(age) >= 13;
    if (step === 1) return !!travelStyle;
    if (step === 2) return interests.length > 0;
    if (step === 3) return !!narrationStyle;
    if (step === 4) return !!travelWith;
    return true;
  };

  const finish = async () => {
    setSaving(true);
    try {
      await api.saveProfile({ name, age: parseInt(age), travel_style: travelStyle, interests, travel_with: travelWith, narration_style: narrationStyle });
      router.replace('/(tabs)');
    } catch (e: any) {
      alert('Failed to save: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.safe}>
      {step === 0 && (
        <ImageBackground source={{ uri: HERO }} style={StyleSheet.absoluteFill} imageStyle={{ opacity: 0.45 }}>
          <LinearGradient colors={gradients.overlay} style={StyleSheet.absoluteFill} />
        </ImageBackground>
      )}
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.progress}>
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <View key={i} style={[styles.dot, i <= step && styles.dotActive]} />
            ))}
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {step === 0 && (
              <View style={{ marginTop: 60 }}>
                <Text style={typo.eyebrow}>Wingman · est. 2026</Text>
                <Text style={[typo.display, { marginTop: space.md }]}>Plan trips{'\n'}like you mean it.</Text>
                <Text style={[typo.bodyMuted, { marginTop: space.md, color: '#D8C7AC' }]}>I'll handle the boring bits — itineraries, costs, group polls, splits. You bring the playlists.</Text>
                <Text style={styles.label}>Your name</Text>
                <TextInput testID="onboarding-name-input" style={styles.input} placeholder="e.g. Aarav" placeholderTextColor={colors.textTertiary} value={name} onChangeText={setName} />
                <Text style={styles.label}>Age</Text>
                <TextInput testID="onboarding-age-input" style={styles.input} placeholder="22" placeholderTextColor={colors.textTertiary} keyboardType="number-pad" value={age} onChangeText={setAge} />
              </View>
            )}
            {step === 1 && (
              <View>
                <Text style={typo.eyebrow}>Chapter 02</Text>
                <Text style={[typo.h1, { marginTop: space.sm }]}>How do you travel?</Text>
                <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>Pick the one that's most you.</Text>
                <View style={{ marginTop: space.xl, gap: space.md }}>
                  {STYLES.map((s) => (
                    <TouchableOpacity key={s.id} testID={`onboarding-style-${s.id}`} onPress={() => setTravelStyle(s.id)} style={[styles.styleRow, travelStyle === s.id && styles.styleRowActive]}>
                      <View style={[styles.styleIcon, travelStyle === s.id && { backgroundColor: colors.primary }]}>
                        <Feather name={s.icon as any} size={20} color={travelStyle === s.id ? colors.bg : colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[typo.h3, { fontSize: 22 }]}>{s.label}</Text>
                        <Text style={typo.small}>{s.sub}</Text>
                      </View>
                      {travelStyle === s.id && <Feather name="check-circle" size={22} color={colors.primary} />}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {step === 2 && (
              <View>
                <Text style={typo.eyebrow}>Chapter 03</Text>
                <Text style={[typo.h1, { marginTop: space.sm }]}>What makes you{'\n'}book the ticket?</Text>
                <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>Tap everything that excites you.</Text>
                <View style={styles.chipWrap}>
                  {INTERESTS.map((i) => (
                    <TouchableOpacity key={i} testID={`onboarding-interest-${i}`} onPress={() => toggleInterest(i)} style={[styles.chip, interests.includes(i) && styles.chipActive]}>
                      <Text style={[styles.chipText, interests.includes(i) && styles.chipTextActive]}>{i}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {step === 3 && (
              <View>
                <Text style={typo.eyebrow}>Chapter 04</Text>
                <Text style={[typo.h1, { marginTop: space.sm }]}>How should I{'\n'}tell stories?</Text>
                <Text style={[typo.bodyMuted, { marginTop: space.sm }]}>Pick the voice for your place narrations.</Text>
                <View style={{ marginTop: space.xl, gap: space.md }}>
                  {NARRATION.map((n) => (
                    <TouchableOpacity key={n.id} testID={`onboarding-narration-${n.id}`} onPress={() => setNarrationStyle(n.id)} style={[styles.styleRow, narrationStyle === n.id && styles.styleRowActive]}>
                      <View style={[styles.styleIcon, narrationStyle === n.id && { backgroundColor: colors.primary }]}>
                        <Feather name={n.id === 'soulful' ? 'feather' : n.id === 'funfacts' ? 'zap' : n.id === 'academic' ? 'book-open' : 'message-square'} size={20} color={narrationStyle === n.id ? colors.bg : colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[typo.h3, { fontSize: 20 }]}>{n.label}</Text>
                        <Text style={typo.small}>{n.sub}</Text>
                      </View>
                      {narrationStyle === n.id && <Feather name="check-circle" size={22} color={colors.primary} />}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {step === 4 && (
              <View>
                <Text style={typo.eyebrow}>Chapter 05 · last one</Text>
                <Text style={[typo.h1, { marginTop: space.sm }]}>Who's coming?</Text>
                <View style={{ marginTop: space.xl, gap: space.md }}>
                  {COMPANIONS.map((c) => (
                    <TouchableOpacity key={c.id} testID={`onboarding-companion-${c.id}`} onPress={() => setTravelWith(c.id)} style={[styles.styleRow, travelWith === c.id && styles.styleRowActive]}>
                      <View style={[styles.styleIcon, travelWith === c.id && { backgroundColor: colors.primary }]}>
                        <Feather name={c.icon as any} size={20} color={travelWith === c.id ? colors.bg : colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[typo.h3, { fontSize: 22 }]}>{c.id}</Text>
                        <Text style={typo.small}>{c.sub}</Text>
                      </View>
                      {travelWith === c.id && <Feather name="check-circle" size={22} color={colors.primary} />}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
          <View style={styles.footer}>
            {step > 0 && (
              <TouchableOpacity testID="onboarding-back-btn" onPress={() => setStep(step - 1)} style={styles.backBtn}>
                <Feather name="arrow-left" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              testID="onboarding-next-btn"
              disabled={!canNext() || saving}
              activeOpacity={0.85}
              onPress={() => (step < TOTAL_STEPS - 1 ? setStep(step + 1) : finish())}
              style={[{ flex: 1, borderRadius: radius.pill, overflow: 'hidden' }, (!canNext() || saving) && { opacity: 0.4 }]}
            >
              <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.nextBtn}>
                <Text style={styles.nextBtnText}>{step < TOTAL_STEPS - 1 ? 'Continue' : saving ? 'Saving…' : "Let's go →"}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  progress: { flexDirection: 'row', gap: 6, paddingHorizontal: space.lg, paddingTop: space.md },
  dot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(245,233,211,0.15)' },
  dotActive: { backgroundColor: colors.primary },
  content: { padding: space.lg, paddingBottom: 130 },
  label: { ...typo.caption, marginTop: space.lg, marginBottom: space.sm, color: colors.textSecondary },
  input: { backgroundColor: 'rgba(245,233,211,0.06)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space.md, fontSize: 17, color: colors.textPrimary },
  styleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  styleRowActive: { borderColor: colors.primary, backgroundColor: colors.surface2 },
  styleIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xl },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 20, height: 46, justifyContent: 'center' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  chipTextActive: { color: colors.bg },
  footer: { position: 'absolute', bottom: 28, left: space.lg, right: space.lg, flexDirection: 'row', gap: space.md },
  backBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  nextBtn: { height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  nextBtnText: { color: '#0E0B08', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
});
