import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

/**
 * Patient Profile tab entry screen — provides quick navigation to Sign In & Create Account
 * until `/me` session state is wired in an upcoming stage.
 */
export default function ProfilePlaceholderScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Icon name="user" size={theme.layout.iconSize.xl} color={theme.colors.primary} />
          </View>

          <Text style={styles.title}>Patient Account</Text>
          <Text style={styles.description}>
            Sign in to access your DrPlus profile and appointments, or create a new patient account.
          </Text>

          <View style={styles.actionsColumn}>
            <Pressable
              onPress={() => router.push('/(auth)/sign-in')}
              accessibilityRole="button"
              accessibilityLabel="Sign In"
              style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}>
              <Text style={styles.primaryButtonText}>Sign In</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(auth)/register')}
              accessibilityRole="button"
              accessibilityLabel="Create Account"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}>
              <Text style={styles.secondaryButtonText}>Create Account</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  iconCircle: {
    width: theme.layout.avatarSize.lg,
    height: theme.layout.avatarSize.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...theme.typography.variants.sectionTitle,
    textAlign: 'center',
  },
  description: {
    ...theme.typography.variants.bodySecondary,
    textAlign: 'center',
  },
  actionsColumn: {
    width: '100%',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  primaryButton: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryButtonText: {
    ...theme.typography.variants.button,
  },
  secondaryButton: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  secondaryButtonText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
