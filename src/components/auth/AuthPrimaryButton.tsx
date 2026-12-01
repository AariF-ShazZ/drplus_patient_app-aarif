import { Pressable, StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

export interface AuthPrimaryButtonProps {
  label: string;
  onPress?: () => void;
}

/**
 * Full-width primary pill button for DrPlus authentication forms ("Sign In", "Register").
 */
export function AuthPrimaryButton({ label, onPress }: AuthPrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xs,
  },
  buttonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  buttonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
});
