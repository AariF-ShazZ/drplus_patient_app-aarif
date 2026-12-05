import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  DoctorSearchBar,
  HeroHighlightsStrip,
  HomeCTA,
  HomeHeader,
  HomeHero,
  HomeServicesSection,
  UpcomingServicesSection,
} from '@/components/home';
import { selectIsAuthenticated, useAppSelector } from '@/store';
import { theme } from '@/theme';

/**
 * DrPlus Patient Mobile Home Screen.
 * Adapts the existing DrPlus patient website homepage for native mobile devices
 * using the centralized `@/theme` design system.
 */
export default function HomeScreen() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [servicesOffsetY, setServicesOffsetY] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  function scrollToServices() {
    scrollRef.current?.scrollTo({
      y: Math.max(0, servicesOffsetY - theme.spacing.md),
      animated: true,
    });
  }

  function navigateToFindDoctors() {
    router.navigate('/doctors');
  }

  /** Opens Find Doctors with the text typed in the Home search bar. */
  function handleSearchSubmit(searchText: string) {
    router.navigate({
      pathname: '/doctors',
      params: searchText === '' ? {} : { q: searchText },
    });
  }

  function navigateToProfile() {
    router.navigate('/profile');
  }

  return (
    <View style={styles.screen}>
      <HomeHeader onProfilePress={navigateToProfile} />

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <HomeHero
          onExploreServicesPress={scrollToServices}
          onFindDoctorsPress={navigateToFindDoctors}
        />

        <View style={styles.mainBody}>
          <View style={styles.searchOverlap}>
            <DoctorSearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitSearch={handleSearchSubmit}
            />
          </View>

          <HeroHighlightsStrip />

          <View
            onLayout={(event) => {
              setServicesOffsetY(event.nativeEvent.layout.y);
            }}>
            <HomeServicesSection
              onServicePress={navigateToFindDoctors}
              onViewAllPress={navigateToFindDoctors}
            />
          </View>

          <UpcomingServicesSection />

          <HomeCTA
            onGetStartedPress={() =>
              isAuthenticated ? router.navigate('/doctors') : router.push('/(auth)/register')
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.xxxl,
  },
  mainBody: {
    maxWidth: theme.layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    gap: theme.layout.sectionGap,
  },
  searchOverlap: {
    marginTop: -theme.spacing.xxl,
  },
});
