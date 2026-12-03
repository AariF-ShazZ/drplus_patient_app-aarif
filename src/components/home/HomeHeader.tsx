import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { BrandMark } from '@/components/ui/BrandMark';
import { Icon } from '@/components/ui/Icon';
import { getInitials } from '@/constants/profile-content';
import { selectAuthUser, useAppSelector } from '@/store';
import { theme } from '@/theme';

export interface HomeHeaderProps {
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  hasUnreadNotifications?: boolean;
}

/**
 * Compact sticky mobile header for the DrPlus Home Screen.
 * Shows the signed-in patient's initials inside the avatar ring when authenticated.
 */
export function HomeHeader({
  onNotificationPress,
  onProfilePress,
  hasUnreadNotifications = true,
}: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const user = useAppSelector(selectAuthUser);

  return (
    <View style={[styles.wrapper, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <BrandMark />

        <View style={styles.actions}>
          <Pressable
            onPress={onNotificationPress}
            accessibilityRole="button"
            accessibilityLabel={
              hasUnreadNotifications ? 'Notifications, unread alerts available' : 'Notifications'
            }
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}>
            <View>
              <Icon name="bell" size={theme.layout.iconSize.lg} color={theme.colors.textPrimary} />
              {hasUnreadNotifications ? <View style={styles.unreadDot} /> : null}
            </View>
          </Pressable>

          <Pressable
            onPress={onProfilePress}
            accessibilityRole="button"
            accessibilityLabel={user ? `Profile: ${user.displayName}` : 'Open patient profile'}
            style={({ pressed }) => [styles.avatarButton, pressed && styles.avatarButtonPressed]}>
            <View style={[styles.avatarCircle, user && styles.avatarCircleActive]}>
              {user ? (
                <Text style={styles.avatarInitials}>{getInitials(user.displayName)}</Text>
              ) : (
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" accessible={false}>
                  <Circle cx="12" cy="8.5" r="3.6" fill={theme.colors.primary} />
                  <Path
                    d="M5.5 19.5c0-3.2 2.9-5.5 6.5-5.5s6.5 2.3 6.5 5.5"
                    fill={theme.colors.primary}
                  />
                </Svg>
              )}
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
  },
  bar: {
    height: theme.layout.headerHeight,
    maxWidth: theme.layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  iconButton: {
    width: theme.layout.minTouchTarget,
    height: theme.layout.minTouchTarget,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  unreadDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 9,
    height: 9,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.error,
    borderWidth: 1.5,
    borderColor: theme.colors.surface,
  },
  avatarButton: {
    width: theme.layout.minTouchTarget,
    height: theme.layout.minTouchTarget,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButtonPressed: {
    opacity: 0.8,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarCircleActive: {
    borderColor: theme.colors.primary,
  },
  avatarInitials: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
});
