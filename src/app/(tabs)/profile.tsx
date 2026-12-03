import { router } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AccountPromoCard,
  AccountSidebarCard,
  ChangePasswordSection,
  ProfileSection,
  SettingsSection,
} from '@/components/profile';
import { BrandMark } from '@/components/ui/BrandMark';
import { Icon } from '@/components/ui/Icon';
import type { AccountSectionKey } from '@/constants/profile-content';
import {
  fetchPatientProfile,
  fetchSession,
  logoutUser,
  selectAuthStatus,
  selectAuthUser,
  selectPatientProfile,
  selectProfileStatus,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';

const MAX_ACCOUNT_SHELL_WIDTH = 1140;

/**
 * DrPlus Patient Profile & My Account Screen — connected to Redux Toolkit & `GET /v1/auth/me` + `POST /v1/auth/logout`.
 * - Signed in: loads live patient profile from `/v1/auth/me` and renders Profile, Settings, and Change Password.
 * - Signed out: prompts patient to Sign In (`/(auth)/sign-in?returnTo=profile`) or Create Account (`/(auth)/register`).
 */
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 768;

  const dispatch = useAppDispatch();
  const authStatus = useAppSelector(selectAuthStatus);
  const authUser = useAppSelector(selectAuthUser);
  const profile = useAppSelector(selectPatientProfile);
  const profileStatus = useAppSelector(selectProfileStatus);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [activeSection, setActiveSection] = useState<AccountSectionKey>('profile');
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAuthenticated = authStatus === 'authenticated' && authUser !== null;

  useEffect(() => {
    if (isAuthenticated && profileStatus === 'idle') {
      void dispatch(fetchPatientProfile());
    }
  }, [dispatch, isAuthenticated, profileStatus]);

  function handleSelectSection(next: AccountSectionKey) {
    setActiveSection(next);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  async function handleSignOut() {
    setLoggingOut(true);
    try {
      await dispatch(logoutUser());
      setNameDraft(null);
      setPhoneDraft(null);
      setActiveSection('profile');
    } finally {
      setLoggingOut(false);
    }
  }

  const displayName = nameDraft ?? profile?.displayName ?? authUser?.displayName ?? '';
  const patientId = profile?.id ?? authUser?.id ?? '';
  const email = profile?.email ?? '';
  const phone = phoneDraft ?? profile?.mobileNumber ?? '';
  const verified = profile?.verified ?? false;

  return (
    <View style={styles.screen}>
      {/* Sticky Header */}
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.navigate('/')}
            accessibilityRole="link"
            accessibilityLabel="Doctor Plus Home">
            <BrandMark variant="tile" />
          </Pressable>

          {isAuthenticated ? (
            <Pressable
              onPress={() => void handleSignOut()}
              disabled={loggingOut}
              accessibilityRole="button"
              accessibilityLabel="Sign Out"
              style={({ pressed }) => [styles.signOutBtn, pressed && styles.pressedOpacity]}>
              {loggingOut ? (
                <ActivityIndicator size="small" color={theme.colors.error} />
              ) : (
                <>
                  <Icon name="log-out" size={15} color={theme.colors.error} />
                  <Text style={styles.signOutText}>Sign Out</Text>
                </>
              )}
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Loading Session State */}
      {authStatus === 'idle' || authStatus === 'loading' ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.stateSubtitle}>Checking your session…</Text>
        </View>
      ) : !isAuthenticated ? (
        /* Signed-Out / Session Error Prompt */
        <ScrollView contentContainerStyle={styles.guestScroll}>
          <View style={styles.guestCard}>
            <View style={styles.guestIconCircle}>
              <Icon name="user" size={theme.layout.iconSize.xl} color={theme.colors.primary} />
            </View>

            <Text style={styles.guestTitle}>
              {authStatus === 'error' ? "Couldn't verify your session" : 'My Account'}
            </Text>
            <Text style={styles.guestSubtitle}>
              {authStatus === 'error'
                ? 'Check that your backend server is running, or sign in to access your patient profile.'
                : 'Sign in to view your DrPlus profile, manage preferences, and update your password.'}
            </Text>

            <View style={styles.guestActions}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/(auth)/sign-in',
                    params: { returnTo: 'profile' },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel="Sign In"
                style={({ pressed }) => [
                  styles.guestPrimaryBtn,
                  pressed && styles.guestPrimaryPressed,
                ]}>
                <Text style={styles.guestPrimaryText}>Sign In</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/(auth)/register')}
                accessibilityRole="button"
                accessibilityLabel="Create Account"
                style={({ pressed }) => [
                  styles.guestSecondaryBtn,
                  pressed && styles.pressedOpacity,
                ]}>
                <Text style={styles.guestSecondaryText}>Create Account</Text>
              </Pressable>

              {authStatus === 'error' ? (
                <Pressable
                  onPress={() => void dispatch(fetchSession())}
                  accessibilityRole="button"
                  style={styles.retryLink}>
                  <Text style={styles.retryLinkText}>Try session check again</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </ScrollView>
      ) : (
        /* Signed-In Account Shell */
        <KeyboardAvoidingView
          style={styles.keyboardAvoid}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            ref={scrollRef}
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <View style={[styles.shellContainer, isWideLayout && styles.shellContainerWide]}>
              <View style={isWideLayout ? styles.sidebarColumnWide : styles.sidebarColumnMobile}>
                <AccountSidebarCard
                  displayName={displayName}
                  patientId={patientId}
                  activeSection={activeSection}
                  onSelectSection={handleSelectSection}
                  isWideLayout={isWideLayout}
                />
                {isWideLayout ? <AccountPromoCard /> : null}
              </View>

              <View style={styles.contentColumn}>
                {activeSection === 'profile' ? (
                  profileStatus === 'loading' && !profile ? (
                    <View style={styles.loadingCard}>
                      <ActivityIndicator size="small" color={theme.colors.primary} />
                      <Text style={styles.stateSubtitle}>Loading profile…</Text>
                    </View>
                  ) : profileStatus === 'failed' && !profile ? (
                    <View style={styles.loadingCard}>
                      <Text style={styles.guestTitle}>Profile could not be loaded</Text>
                      <Text style={styles.stateSubtitle}>
                        We ran into a connection or service problem.
                      </Text>
                      <Pressable
                        onPress={() => void dispatch(fetchPatientProfile())}
                        accessibilityRole="button"
                        style={styles.retryButton}>
                        <Text style={styles.guestPrimaryText}>Try Again</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <ProfileSection
                      fullName={displayName}
                      email={email}
                      phone={phone}
                      verified={verified}
                      onChangeFullName={setNameDraft}
                      onChangePhone={setPhoneDraft}
                    />
                  )
                ) : null}

                {activeSection === 'settings' ? <SettingsSection /> : null}

                {activeSection === 'change-password' ? <ChangePasswordSection /> : null}

                {!isWideLayout ? <AccountPromoCard /> : null}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.primarySoft,
  },
  headerWrapper: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
  },
  headerBar: {
    height: theme.layout.headerHeight,
    maxWidth: MAX_ACCOUNT_SHELL_WIDTH,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.errorLight,
  },
  signOutText: {
    ...theme.typography.variants.caption,
    color: theme.colors.error,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  pressedOpacity: {
    opacity: 0.8,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.xl,
  },
  stateSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  guestScroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingVertical: theme.spacing.xxl,
  },
  guestCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xxl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  guestIconCircle: {
    width: theme.layout.avatarSize.lg,
    height: theme.layout.avatarSize.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    ...theme.typography.variants.sectionTitle,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  guestSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  guestActions: {
    width: '100%',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  guestPrimaryBtn: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestPrimaryPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  guestPrimaryText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  guestSecondaryBtn: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestSecondaryText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  retryLink: {
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  retryLinkText: {
    ...theme.typography.variants.label,
    color: theme.colors.primary,
  },
  retryButton: {
    minHeight: 42,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.xs,
  },
  loadingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.sm,
    ...theme.shadows.card,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
  },
  shellContainer: {
    maxWidth: MAX_ACCOUNT_SHELL_WIDTH,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    gap: theme.spacing.xl,
  },
  shellContainerWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sidebarColumnWide: {
    width: 276,
    gap: theme.spacing.lg,
  },
  sidebarColumnMobile: {
    width: '100%',
  },
  contentColumn: {
    flex: 1,
    gap: theme.spacing.xl,
  },
});
