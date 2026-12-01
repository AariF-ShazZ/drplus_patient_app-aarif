import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { theme } from '@/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_CONFIG: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Home', icon: 'home' },
  doctors: { label: 'Find Doctors', icon: 'search' },
  appointments: { label: 'Appointments', icon: 'calendar' },
  profile: { label: 'Profile', icon: 'user' },
};

/**
 * Persistent DrPlus bottom navigation bar for Expo Router `Tabs` (SDK 58 / React Navigation v8).
 * Respects iOS/Android safe-area insets, uses DrPlus primary teal for the active tab,
 * and neutral gray for inactive tabs.
 */
export function BottomNavigation({ state, descriptors, emitter, navigateToTab, insets }: TabBarProps) {
  const bottomPadding = Math.max(insets.bottom, theme.spacing.sm);

  return (
    <View style={[styles.wrapper, { paddingBottom: bottomPadding }]}>
      <View style={styles.row} role="tablist">
        {state.routes.map((route, index) => {
          const config = TAB_CONFIG[route.name];
          if (!config) {
            return null;
          }

          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const color = isFocused ? theme.colors.primary : theme.colors.textSecondary;

          function handlePress() {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          function handleLongPress() {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? config.label}
              onPress={handlePress}
              onLongPress={handleLongPress}
              style={({ pressed }) => [styles.tabItem, pressed && styles.tabItemPressed]}>
              <Icon
                name={config.icon}
                size={22}
                color={color}
                filled={isFocused && config.icon === 'home'}
              />
              <Text
                style={[styles.tabLabel, { color }, isFocused && styles.tabLabelActive]}
                numberOfLines={1}>
                {config.label}
              </Text>
              <View style={[styles.activeIndicator, isFocused && styles.activeIndicatorVisible]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.colors.surface,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.borderLight,
    ...theme.shadows.sm,
  },
  row: {
    maxWidth: theme.layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
  },
  tabItem: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xxs,
  },
  tabItemPressed: {
    opacity: 0.75,
  },
  tabLabel: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    lineHeight: theme.typography.lineHeight.xxs,
  },
  tabLabelActive: {
    fontWeight: theme.typography.fontWeight.semibold,
  },
  activeIndicator: {
    marginTop: theme.spacing.xxs,
    width: 40,
    height: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.transparent,
  },
  activeIndicatorVisible: {
    backgroundColor: theme.colors.primary,
  },
});
