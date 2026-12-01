import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/ui/BrandMark';
import { theme } from '@/theme';

export interface AuthScreenLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footerPrompt: string;
  footerActionLabel: string;
  onFooterActionPress: () => void;
}

/**
 * Responsive mobile authentication layout matching the DrPlus website auth card:
 * - Soft teal canvas (`primaryLight`)
 * - Keyboard-aware vertical scroll so small phones and landscape orientation never clip inputs
 * - Centered elevated white card (`maxWidth: 440`) that scales cleanly from 320dp phones to tablets
 */
export function AuthScreenLayout({
  title,
  description,
  children,
  footerPrompt,
  footerActionLabel,
  onFooterActionPress,
}: AuthScreenLayoutProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompact && styles.scrollContentCompact,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.card, isCompact && styles.cardCompact]}>
            <Pressable
              onPress={() => router.navigate('/')}
              accessibilityRole="link"
              accessibilityLabel="Doctor Plus, return to Home"
              hitSlop={8}
              style={({ pressed }) => [styles.brandLink, pressed && styles.pressedOpacity]}>
              <BrandMark variant="tile" />
            </Pressable>

            <View style={styles.headerGroup}>
              <Text style={[styles.title, isCompact && styles.titleCompact]}>{title}</Text>
              <Text style={styles.description}>{description}</Text>
            </View>

            <View style={styles.formBody}>{children}</View>

            <View style={styles.footerRow}>
              <Text style={styles.footerPrompt}>{footerPrompt} </Text>
              <Pressable
                onPress={onFooterActionPress}
                accessibilityRole="link"
                accessibilityLabel={footerActionLabel}
                hitSlop={8}
                style={({ pressed }) => pressed && styles.pressedOpacity}>
                <Text style={styles.footerAction}>{footerActionLabel}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.primaryLight,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingVertical: theme.spacing.xxl,
  },
  scrollContentCompact: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xxl,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.xxxl,
    gap: theme.spacing.xxl,
    ...theme.shadows.card,
  },
  cardCompact: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xxl,
    gap: theme.spacing.xl,
  },
  brandLink: {
    alignSelf: 'flex-start',
  },
  pressedOpacity: {
    opacity: 0.75,
  },
  headerGroup: {
    gap: theme.spacing.xs,
  },
  title: {
    ...theme.typography.variants.screenTitle,
    fontSize: theme.typography.fontSize.xxxl,
    lineHeight: theme.typography.lineHeight.xxxl,
    color: theme.colors.textPrimary,
  },
  titleCompact: {
    fontSize: theme.typography.fontSize.xxl,
    lineHeight: theme.typography.lineHeight.xxl,
  },
  description: {
    ...theme.typography.variants.bodySecondary,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  formBody: {
    gap: theme.spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerPrompt: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  footerAction: {
    ...theme.typography.variants.label,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
