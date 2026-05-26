import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, space, radius, typo, shadow, gradients } from '../../src/theme';
import { api } from '../../src/api';

const QUICK_ACTIONS = [
  'What should I do nearby?',
  'Find good food under ₹500',
  'Adjust my plan due to rain',
  'Pack light for 3 days',
  'Cheapest way to airport',
];

type Msg = { role: 'user' | 'assistant'; text: string };

export default function Assistant() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', text: "I'm Wingman. Your IRL travel buddy.\n\nAsk me anything — food, transport, plan tweaks. Try a quick prompt below ↓" },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const sessionId = useRef('chat-' + Date.now()).current;
  const scrollRef = useRef<ScrollView>(null);

  const send = async (text: string) => {
    if (!text.trim() || sending) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setSending(true);
    try {
      const res = await api.chat(sessionId, text);
      setMessages((m) => [...m, { role: 'assistant', text: res.reply }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', text: '⚠️ Couldn\'t reach Wingman. Try again in a moment.' }]);
    } finally {
      setSending(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    }
  };

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.signet}>
          <Text style={styles.signetText}>W</Text>
        </View>
        <View>
          <Text style={typo.eyebrow}>Always on · live</Text>
          <Text style={typo.h2}>Wingman</Text>
        </View>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }} keyboardVerticalOffset={80}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.list}>
          {messages.map((m, i) => (
            <View key={i} style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.aiBubble]}>
              {m.role === 'assistant' && <Text style={[typo.eyebrow, { fontSize: 9 }]}>WINGMAN</Text>}
              <Text style={[styles.bubbleText, m.role === 'user' && { color: '#1A0F0A' }]}>{m.text}</Text>
            </View>
          ))}
          {sending && (
            <View style={[styles.bubble, styles.aiBubble, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={typo.small}>Wingman is thinking…</Text>
            </View>
          )}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={{ paddingHorizontal: space.md, gap: space.sm }}>
          {QUICK_ACTIONS.map((q) => (
            <TouchableOpacity key={q} testID={`quick-${q}`} style={styles.qChip} onPress={() => send(q)} disabled={sending}>
              <Text style={styles.qChipText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.inputRow}>
          <TextInput
            testID="chat-input"
            style={styles.input}
            placeholder="Ask Wingman anything…"
            placeholderTextColor={colors.textTertiary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send(input)}
          />
          <TouchableOpacity testID="chat-send-btn" onPress={() => send(input)} disabled={sending} activeOpacity={0.85} style={{ borderRadius: 24, overflow: 'hidden' }}>
            <LinearGradient colors={gradients.sunset} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.sendBtn}>
              <Feather name="arrow-up" size={20} color="#1A0F0A" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  signet: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadow.primary },
  signetText: { color: colors.bg, fontSize: 22, fontWeight: '800', fontFamily: typo.h2.fontFamily },
  list: { padding: space.lg, gap: space.md, paddingBottom: space.md },
  bubble: { maxWidth: '88%', padding: space.md, borderRadius: radius.lg },
  userBubble: { backgroundColor: colors.primary, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  aiBubble: { backgroundColor: colors.surface, alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border, gap: 6 },
  bubbleText: { fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  chipScroll: { maxHeight: 56, marginBottom: space.sm },
  qChip: { borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.pill, paddingHorizontal: 16, height: 38, justifyContent: 'center', backgroundColor: colors.surface },
  qChipText: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  inputRow: { flexDirection: 'row', gap: space.sm, padding: space.md, paddingTop: 0 },
  input: { flex: 1, height: 52, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 26, paddingHorizontal: space.md, fontSize: 15, color: colors.textPrimary },
  sendBtn: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
});
