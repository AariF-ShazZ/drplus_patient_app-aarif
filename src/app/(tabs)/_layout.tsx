import { Tabs } from 'expo-router';

import { BottomNavigation } from '@/components/navigation/BottomNavigation';
import { theme } from '@/theme';

/**
 * Ensures the `index` (Home) tab is always the default starting tab
 * and back navigation from other tabs returns to Home first.
 */
export const unstable_settings = {
  anchor: 'index',
};

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="doctors" options={{ title: 'Find Doctors' }} />
      <Tabs.Screen name="appointments" options={{ title: 'Appointments' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
