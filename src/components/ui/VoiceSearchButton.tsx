import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useVoiceSearch } from '@/hooks/use-voice-search';
import { theme } from '@/theme';

const QUICK_VOICE_PROMPTS: readonly string[] = [
  'Cardiologist',
  'Dermatologist',
  'General Physician',
  'Pediatrician',
  'Orthopedics',
  'Gynecology',
];

export interface VoiceSearchButtonProps {
  /** Called live with interim transcript as the user speaks. */
  readonly onPartialTranscript?: (text: string) => void;
  /** Called once the user finishes speaking (or picks a quick prompt). */
  readonly onFinalTranscript: (text: string) => void;
  /** Compact size inside inline search bars. */
  readonly size?: 'sm' | 'md';
}

/**
 * Reusable Voice-to-Text microphone button + pulsing listening modal.
 * Drop inside any search input (Home search bar & Find Doctors search bar).
 */
export function VoiceSearchButton({
  onPartialTranscript,
  onFinalTranscript,
  size = 'md',
}: VoiceSearchButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [pulse] = useState(() => new Animated.Value(1));

  const {
    engine,
    isListening,
    transcript,
    errorMessage,
    startListening,
    stopListening,
    cancelListening,
  } = useVoiceSearch({
    language: 'en-IN',
    onPartialResult: (text) => {
      onPartialTranscript?.(text);
    },
    onFinalResult: (text) => {
      onFinalTranscript(text);
      setModalOpen(false);
    },
  });

  useEffect(() => {
    if (!isListening) {
      pulse.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.18,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [isListening, pulse]);

  function handleOpen() {
    setModalOpen(true);
    void startListening();
  }

  function handleClose() {
    cancelListening();
    setModalOpen(false);
  }

  function handleApplyPrompt(prompt: string) {
    cancelListening();
    onPartialTranscript?.(prompt);
    onFinalTranscript(prompt);
    setModalOpen(false);
  }

  return (
    <>
      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel="Search doctors by voice"
        hitSlop={6}
        style={({ pressed }) => [
          styles.micTrigger,
          size === 'sm' && styles.micTriggerSm,
          isListening && styles.micTriggerActive,
          pressed && styles.pressed,
        ]}>
        <Icon
          name="mic"
          size={size === 'sm' ? 17 : 19}
          color={isListening ? theme.colors.textInverse : theme.colors.primary}
        />
      </Pressable>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={handleClose}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} accessibilityLabel="Close" />

          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>Voice Search</Text>
              <Pressable
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel="Close voice search"
                hitSlop={8}
                style={styles.closeBtn}>
                <Icon name="close" size={17} color={theme.colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.body}>
              {/* Pulsing Mic Visual */}
              <Pressable
                onPress={() => {
                  if (isListening) {
                    stopListening();
                  } else {
                    void startListening();
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={isListening ? 'Stop listening' : 'Start listening'}
                style={styles.micStage}>
                <Animated.View
                  style={[
                    styles.pulseRing,
                    isListening && styles.pulseRingActive,
                    { transform: [{ scale: pulse }] },
                  ]}>
                  <View style={[styles.micCircle, isListening && styles.micCircleActive]}>
                    <Icon
                      name="mic"
                      size={30}
                      color={isListening ? theme.colors.textInverse : theme.colors.primary}
                    />
                  </View>
                </Animated.View>
              </Pressable>

              <Text style={styles.statusHeading}>
                {isListening
                  ? 'Listening… Speak now'
                  : engine === 'unavailable'
                    ? 'Voice Mic Ready for APK Build'
                    : 'Tap microphone to speak'}
              </Text>

              <Text style={styles.transcriptBox}>
                {transcript !== ''
                  ? `“${transcript}”`
                  : 'Try saying: “Cardiologist”, “Dermatologist”, or a doctor’s name'}
              </Text>

              {errorMessage ? (
                <View style={styles.infoBanner}>
                  <Icon name="info" size={15} color={theme.colors.primary} />
                  <Text style={styles.infoText}>{errorMessage}</Text>
                </View>
              ) : null}

              {/* Quick Voice Suggestions (helpful on all platforms & Expo Go) */}
              <View style={styles.quickSection}>
                <Text style={styles.quickLabel}>QUICK SUGGESTIONS</Text>
                <View style={styles.quickGrid}>
                  {QUICK_VOICE_PROMPTS.map((item) => (
                    <Pressable
                      key={item}
                      onPress={() => handleApplyPrompt(item)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.quickChip, pressed && styles.pressed]}>
                      <Text style={styles.quickChipText}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.footer}>
              <Pressable
                onPress={handleClose}
                accessibilityRole="button"
                style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>

              {isListening ? (
                <Pressable
                  onPress={stopListening}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}>
                  <Text style={styles.primaryBtnText}>Stop &amp; Search</Text>
                </Pressable>
              ) : engine !== 'unavailable' ? (
                <Pressable
                  onPress={() => {
                    void startListening();
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}>
                  <Text style={styles.primaryBtnText}>Speak Again</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  micTrigger: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micTriggerSm: {
    width: 34,
    height: 34,
  },
  micTriggerActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  micStage: {
    paddingVertical: theme.spacing.sm,
  },
  pulseRing: {
    width: 88,
    height: 88,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRingActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  micCircle: {
    width: 64,
    height: 64,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micCircleActive: {
    backgroundColor: theme.colors.primary,
  },
  statusHeading: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  transcriptBox: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    width: '100%',
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
  },
  infoText: {
    flex: 1,
    ...theme.typography.variants.caption,
    color: theme.colors.primaryDark,
  },
  quickSection: {
    width: '100%',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  quickLabel: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  quickChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  quickChipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  primaryBtn: {
    flex: 1.2,
    minHeight: 42,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryBtnText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
