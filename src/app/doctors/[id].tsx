import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BookAppointmentModal,
  type BookingDayId,
  DoctorAboutSection,
  DoctorClinicsScheduleSection,
  DoctorCredentialsSection,
  DoctorErrorState,
  DoctorHeroSummaryCard,
  DoctorProfileSkeleton,
  type DoctorProfileTabId,
  DoctorSectionTabs,
  DoctorsHeader,
  LocationPickerModal,
  ProfileBookingCard,
  ProfileReviewsSection,
  toBookingDoctorTarget,
} from '@/components/doctors';
import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import {
  detectCurrentLocation,
  fetchDoctorById,
  selectDoctorDetailError,
  selectDoctorDetailStatus,
  selectLocationError,
  selectLocationLabel,
  selectLocationPermission,
  selectLocationSource,
  selectLocationStatus,
  selectPatientCoords,
  selectSelectedDoctor,
  selectSelectedDoctorId,
  setManualLocation,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';
import type { ConsultationMode } from '@/types/doctors';

/**
 * Dynamic Doctor Details Screen (`/doctors/[id]`).
 * Fetches `GET /v1/doctors/:doctorId` via Redux Toolkit (`fetchDoctorById`),
 * mirroring `DoctorProfilePage.tsx` on the DrPlus website:
 * - Desktop (`>=1024dp`): 2-column layout with right booking sidebar
 * - Mobile & Tablet (`<1024dp`): Full-width responsive cards + sticky bottom booking bar
 */
export default function DoctorDetailsScreen() {
  const { id = '', book } = useLocalSearchParams<{ id?: string; book?: string }>();
  const doctorId = typeof id === 'string' ? id : '';

  const dispatch = useAppDispatch();
  const doctor = useAppSelector(selectSelectedDoctor);
  const selectedDoctorId = useAppSelector(selectSelectedDoctorId);
  const detailStatus = useAppSelector(selectDoctorDetailStatus);
  const detailError = useAppSelector(selectDoctorDetailError);

  const patientCoords = useAppSelector(selectPatientCoords);
  const locationLabel = useAppSelector(selectLocationLabel);
  const locationSource = useAppSelector(selectLocationSource);
  const locationStatus = useAppSelector(selectLocationStatus);
  const locationPermission = useAppSelector(selectLocationPermission);
  const locationError = useAppSelector(selectLocationError);

  const insets = useSafeAreaInsets();
  const { isMobile, isDesktop } = useBreakpoint();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DoctorProfileTabId>('about');
  const [bookingModal, setBookingModal] = useState<{
    readonly open: boolean;
    readonly mode?: ConsultationMode | undefined;
    readonly clinicId?: string | undefined;
    readonly day?: BookingDayId | undefined;
  }>({ open: book === '1' });

  const [sectionOffsets, setSectionOffsets] = useState<Partial<Record<DoctorProfileTabId, number>>>(
    {},
  );
  const [prevDoctorId, setPrevDoctorId] = useState(doctorId);

  // Reset tab & modal state when opening a different doctor profile.
  if (doctorId !== prevDoctorId) {
    setPrevDoctorId(doctorId);
    setActiveTab('about');
    setBookingModal({ open: book === '1' });
  }

  // Request patient GPS coordinates on first visit if not yet prompted.
  useEffect(() => {
    if (locationPermission === 'undetermined' && locationStatus === 'idle') {
      void dispatch(detectCurrentLocation());
    }
  }, [dispatch, locationPermission, locationStatus]);

  // Fetch doctor profile via Redux thunk whenever `doctorId` changes.
  useEffect(() => {
    if (doctorId === '') return;
    if (selectedDoctorId !== doctorId || detailStatus === 'idle') {
      void dispatch(fetchDoctorById(doctorId));
    }
  }, [detailStatus, dispatch, doctorId, selectedDoctorId]);

  const isLoading =
    doctorId !== '' &&
    (detailStatus === 'idle' ||
      detailStatus === 'loading' ||
      (selectedDoctorId !== doctorId && detailStatus !== 'failed'));

  function handleBackToDoctors() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.navigate('/doctors');
    }
  }

  function handleSelectTab(tab: DoctorProfileTabId) {
    setActiveTab(tab);
    const offset = sectionOffsets[tab];
    if (offset !== undefined) {
      scrollRef.current?.scrollTo({
        y: Math.max(0, offset - theme.spacing.md),
        animated: true,
      });
    }
  }

  function openBookingModal(preset?: {
    readonly mode: ConsultationMode;
    readonly clinicId: string;
    readonly day: BookingDayId;
  }) {
    setBookingModal({
      open: true,
      mode: preset?.mode,
      clinicId: preset?.clinicId,
      day: preset?.day,
    });
  }

  const activeDoctor = !isLoading && selectedDoctorId === doctorId ? doctor : null;
  const bookingTarget = activeDoctor ? toBookingDoctorTarget(activeDoctor) : null;

  const defaultFeeDisplay =
    activeDoctor?.consultationOptions[0]?.feeDisplay ??
    (activeDoctor ? `₹${String(activeDoctor.consultationOptions[0]?.feeAmount ?? 0)}` : '');

  return (
    <View style={styles.screen}>
      <DoctorsHeader
        location={locationLabel}
        showLocation={isMobile}
        onLocationPress={() => setLocationOpen(true)}
        onProfilePress={() => router.navigate('/profile')}
        onLogoPress={() => router.navigate('/')}
      />

      {/* Sub-header Breadcrumb & Back Bar */}
      <View style={styles.subHeaderWrap}>
        <View style={styles.subHeaderInner}>
          <View style={styles.crumbRow}>
            <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" hitSlop={6}>
              <Text style={styles.crumbLink}>Home</Text>
            </Pressable>
            <Icon name="chevron-right" size={12} color={theme.colors.textMuted} />
            <Pressable
              onPress={() => router.navigate('/doctors')}
              accessibilityRole="link"
              hitSlop={6}>
              <Text style={styles.crumbLink}>Find Doctors</Text>
            </Pressable>
            {activeDoctor && !isMobile ? (
              <>
                <Icon name="chevron-right" size={12} color={theme.colors.textMuted} />
                <Text style={styles.crumbLink}>{activeDoctor.specialization}</Text>
                <Icon name="chevron-right" size={12} color={theme.colors.textMuted} />
                <Text style={styles.crumbCurrent} numberOfLines={1}>
                  {activeDoctor.fullName}
                </Text>
              </>
            ) : null}
          </View>

          <Pressable
            onPress={handleBackToDoctors}
            accessibilityRole="button"
            accessibilityLabel="Back to doctors"
            hitSlop={8}
            style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}>
            <Icon name="chevron-left" size={15} color={theme.colors.primary} />
            <Text style={styles.backLinkText}>Back to doctors</Text>
          </Pressable>
        </View>
      </View>

      {isLoading ? (
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <DoctorProfileSkeleton />
        </ScrollView>
      ) : detailStatus === 'failed' || activeDoctor === null ? (
        <View style={styles.errorWrap}>
          <View style={styles.errorContainer}>
            <DoctorErrorState
              title="Could not load doctor profile"
              message={detailError ?? 'This doctor profile could not be loaded right now.'}
              onRetry={() => {
                if (doctorId !== '') {
                  void dispatch(fetchDoctorById(doctorId));
                }
              }}
              secondaryLabel="Browse All Doctors"
              onSecondaryPress={() => router.navigate('/doctors')}
            />
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              !isDesktop && { paddingBottom: theme.spacing.section + 88 },
            ]}
            showsVerticalScrollIndicator={false}>
            <View style={[styles.mainContainer, isDesktop && styles.mainContainerDesktop]}>
              {/* Left / Main Details Column */}
              <View style={styles.leftColumn}>
                <DoctorHeroSummaryCard doctor={activeDoctor} />

                <DoctorSectionTabs activeTab={activeTab} onSelectTab={handleSelectTab} />

                <View
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    setSectionOffsets((prev) => ({ ...prev, about: y }));
                  }}>
                  <DoctorAboutSection doctor={activeDoctor} />
                </View>

                <View
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    setSectionOffsets((prev) => ({ ...prev, credentials: y }));
                  }}>
                  <DoctorCredentialsSection doctor={activeDoctor} />
                </View>

                <View
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    setSectionOffsets((prev) => ({ ...prev, clinic: y }));
                  }}>
                  <DoctorClinicsScheduleSection doctor={activeDoctor} />
                </View>

                {/* Inline Booking Card on Phones & Tablets */}
                {!isDesktop ? (
                  <ProfileBookingCard
                    doctor={activeDoctor}
                    onOpenBookingModal={openBookingModal}
                  />
                ) : null}

                <View
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    setSectionOffsets((prev) => ({ ...prev, reviews: y }));
                  }}>
                  <ProfileReviewsSection rating={activeDoctor.rating} />
                </View>
              </View>

              {/* Right Booking Column on Desktop / Wide Screens */}
              {isDesktop ? (
                <View style={styles.rightBookingColumn}>
                  <ProfileBookingCard
                    doctor={activeDoctor}
                    onOpenBookingModal={openBookingModal}
                  />
                </View>
              ) : null}
            </View>
          </ScrollView>

          {/* Persistent Sticky Bottom Booking Bar on Phones & Tablets */}
          {!isDesktop ? (
            <View
              style={[
                styles.stickyBottomBar,
                { paddingBottom: Math.max(insets.bottom, theme.spacing.md) },
              ]}>
              <View>
                <Text style={styles.stickyFeeCaption}>Consultation Fee</Text>
                <Text style={styles.stickyFeeValue}>{defaultFeeDisplay}</Text>
              </View>

              <Pressable
                onPress={() => openBookingModal()}
                accessibilityRole="button"
                accessibilityLabel="Book Appointment"
                style={({ pressed }) => [styles.stickyBookBtn, pressed && styles.primaryBtnPressed]}>
                <Text style={styles.primaryBtnText}>Book Appointment</Text>
              </Pressable>
            </View>
          ) : null}
        </>
      )}

      <LocationPickerModal
        visible={locationOpen}
        selectedLabel={locationLabel}
        isLiveGps={locationSource === 'gps'}
        isDetecting={locationStatus === 'loading'}
        coords={patientCoords}
        errorMessage={locationError}
        onDetectGps={() => {
          void dispatch(detectCurrentLocation());
        }}
        onSelectArea={(area) => {
          dispatch(setManualLocation(area));
        }}
        onClose={() => setLocationOpen(false)}
      />

      <BookAppointmentModal
        visible={bookingModal.open && bookingTarget !== null}
        doctor={bookingTarget}
        initialMode={bookingModal.mode}
        initialClinicId={bookingModal.clinicId}
        initialDay={bookingModal.day}
        onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  subHeaderWrap: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  subHeaderInner: {
    width: '100%',
    maxWidth: theme.layout.maxWideContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingVertical: theme.spacing.md,
  },
  crumbRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.xs,
    flex: 1,
  },
  crumbLink: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  crumbCurrent: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
    maxWidth: 200,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backLinkText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: theme.spacing.lg,
    paddingBottom: theme.spacing.section,
  },
  mainContainer: {
    width: '100%',
    maxWidth: theme.layout.maxWideContentWidth,
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    gap: theme.spacing.xl,
  },
  mainContainerDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  leftColumn: {
    flex: 1,
    minWidth: 0,
    gap: theme.spacing.lg,
  },
  rightBookingColumn: {
    width: 368,
  },
  stickyBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    ...theme.shadows.floating,
  },
  stickyFeeCaption: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  stickyFeeValue: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  stickyBookBtn: {
    minHeight: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.layout.screenPaddingHorizontal,
  },
  errorContainer: {
    width: '100%',
    maxWidth: 440,
  },
  primaryBtnPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryBtnText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.8,
  },
});
