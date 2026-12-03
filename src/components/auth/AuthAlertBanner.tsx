import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { theme } from '@/theme';

export type AuthAlertTone = 'error' | 'success' | 'info';

export interface AuthAlertBannerProps {
  tone: AuthAlertTone;
  title?: string;
  message: string;
}

const TONE_CONFIG: Record<
  AuthAlertTone,
  { bg: string; border: string; fg: string; icon: IconName }
> = {
  error: {
    bg: theme.colors.errorLight,
    border: theme.colors.error,
    fg: theme.colors.error,
    icon: 'info',
  },
  success: {
    bg: theme.colors.successLight,
    border: theme.colors.success,
    fg: theme.colors.success,
    icon: 'check',
  },
  info: {
    bg: theme.colors.primarySoft,
    border: theme.colors.primary,
    fg: theme.colors.primaryDark,
    icon: 'info',
  },
};

export function AuthAlertBanner({ tone, title, message }: AuthAlertBannerProps) {
  const palette = TONE_CONFIG[tone];

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.banner,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}>
      <View style={styles.iconOffset}>
        <Icon name={palette.icon} size={18} color={palette.fg} />
      </View>
      <View style={styles.textGroup}>
        {title ? <Text style={[styles.title, { color: palette.fg }]}>{title}</Text> : null}
        <Text style={[styles.message, { color: theme.colors.textPrimary }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  iconOffset: {
    marginTop: 2,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  message: {
    ...theme.typography.variants.bodySecondary,
  },
});
