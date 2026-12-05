import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  BookAppointmentModal,
  type BookingDoctorTarget,
  DiscoveryHero,
  DoctorCard,
  DoctorCardSkeletonList,
  DoctorEmptyState,
  DoctorErrorState,
  DoctorPagination,
  DoctorsHeader,
  type DoctorsViewMode,
  FilterPillGroups,
  FilterSidebar,
  LocationPickerModal,
  MobileFilterSheet,
  ResultsToolbar,
  toBookingDoctorTarget,
} from '@/components/doctors';
import { haversineDistanceKm, NearbyDoctorsMap } from '@/components/maps';
import {
  buildActiveFilterChips,
  buildDoctorsQuery,
  countActiveFilters,
  DEFAULT_PAGE_SIZE,
  EMPTY_DOCTOR_FILTERS,
  filterDoctorsClientSide,
  hasClientOnlyRefinement,
  MAX_BACKEND_PAGE_LIMIT,
} from '@/constants/doctors-filters';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import {
  detectCurrentLocation,
  fetchDoctors,
  selectDoctors,
  selectDoctorsCursorsByPage,
  selectDoctorsError,
  selectDoctorsExactTotal,
  selectDoctorsKnownMaxPage,
  selectDoctorsNextCursor,
  selectDoctorsStatus,
  selectLocationError,
  selectLocationLabel,
  selectLocationPermission,
  selectLocationSource,
  selectLocationStatus,
  selectPatientCoords,
  setManualLocation,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';
import type { Doctor, DoctorFilterState, DoctorSortOption } from '@/types/doctors';

/**
 * Find Doctors — live doctor discovery screen connected to `GET /v1/doctors`,
 * `expo-location` GPS coordinates, and Ola/Uber-style `<NearbyDoctorsMap />`.
 */
export default function FindDoctorsScreen() {
  const dispatch = useAppDispatch();
  const doctors = useAppSelector(selectDoctors);
  const status = useAppSelector(selectDoctorsStatus);
  const errorMessage = useAppSelector(selectDoctorsError);
  const nextCursor = useAppSelector(selectDoctorsNextCursor);
  const cursorsByPage = useAppSelector(selectDoctorsCursorsByPage);
  const knownMaxPage = useAppSelector(selectDoctorsKnownMaxPage);
  const exactTotal = useAppSelector(selectDoctorsExactTotal);

  const patientCoords = useAppSelector(selectPatientCoords);
  const locationLabel = useAppSelector(selectLocationLabel);
  const locationSource = useAppSelector(selectLocationSource);
  const locationStatus = useAppSelector(selectLocationStatus);
  const locationPermission = useAppSelector(selectLocationPermission);
  const locationError = useAppSelector(selectLocationError);
  const isLiveGps = locationSource === 'gps';

  const { q, spec } = useLocalSearchParams<{ q?: string; spec?: string }>();
  const { breakpoint, isMobile, isTablet, isDesktop } = useBreakpoint();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const incomingQuery = typeof q === 'string' ? q : undefined;
  const incomingSpec = typeof spec === 'string' ? spec : undefined;

  const [searchInput, setSearchInput] = useState(incomingQuery ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(incomingQuery ?? '');
  const [activeSpecialty, setActiveSpecialty] = useState<string | null>(
    incomingSpec && incomingSpec.trim() !== '' ? incomingSpec.trim() : null,
  );
  const [prevIncomingQuery, setPrevIncomingQuery] = useState(incomingQuery);
  const [prevIncomingSpec, setPrevIncomingSpec] = useState(incomingSpec);
  const [filters, setFilters] = useState<DoctorFilterState>(EMPTY_DOCTOR_FILTERS);
  const [sortBy, setSortBy] = useState<DoctorSortOption>('RELEVANCE');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [viewMode, setViewMode] = useState<DoctorsViewMode>('list');

  const [locationOpen, setLocationOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<DoctorFilterState>(EMPTY_DOCTOR_FILTERS);
  const [tabletPanelOpen, setTabletPanelOpen] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState<BookingDoctorTarget | null>(null);

  // Sync incoming search text or specialty when navigated from the Home screen.
  if (incomingQuery !== prevIncomingQuery) {
    setPrevIncomingQuery(incomingQuery);
    if (incomingQuery !== undefined) {
      setSearchInput(incomingQuery);
      setDebouncedQuery(incomingQuery);
      setPage(1);
    }
  }

  if (incomingSpec !== prevIncomingSpec) {
    setPrevIncomingSpec(incomingSpec);
    if (incomingSpec !== undefined) {
      const trimmed = incomingSpec.trim();
      setActiveSpecialty(trimmed !== '' ? trimmed : null);
      setPage(1);
    }
  }

  // Automatically ask for patient GPS permission once on first visit.
  useEffect(() => {
    if (locationPermission === 'undetermined' && locationStatus === 'idle') {
      void dispatch(detectCurrentLocation());
    }
  }, [dispatch, locationPermission, locationStatus]);

  // Debounce search text by 300ms.
  useEffect(() => {
    if (searchInput.trim() === debouncedQuery.trim()) return undefined;
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, [searchInput, debouncedQuery]);

  // In Map View or when client-only refinements are active, load up to 50 nearby doctors at once.
  const clientRefinementActive =
    viewMode === 'map' || hasClientOnlyRefinement(filters, sortBy);
  const currentCursor = !clientRefinementActive && page > 1 ? cursorsByPage[page] : undefined;
  const requestLimit = clientRefinementActive ? MAX_BACKEND_PAGE_LIMIT : pageSize;
  const requestPage = clientRefinementActive ? 1 : page;

  const apiQuery = useMemo(
    () =>
      buildDoctorsQuery({
        searchQuery: debouncedQuery,
        specialty: activeSpecialty,
        location: locationLabel,
        userCoords: patientCoords,
        isLiveGps,
        filters,
        sortBy,
        limit: requestLimit,
        cursor: currentCursor,
        page: requestPage,
      }),
    [
      activeSpecialty,
      currentCursor,
      debouncedQuery,
      filters,
      isLiveGps,
      locationLabel,
      patientCoords,
      requestLimit,
      requestPage,
      sortBy,
    ],
  );

  // Fetch doctors from backend whenever query parameters, GPS coords, limit, or cursor change.
  useEffect(() => {
    void dispatch(fetchDoctors(apiQuery));
  }, [apiQuery, dispatch]);

  // Enrich each doctor's clinic with live distance from patientCoords if not already populated.
  const doctorsWithDistance = useMemo<readonly Doctor[]>(() => {
    return doctors.map((doc) => {
      if (
        doc.clinic.distanceKm !== undefined ||
        doc.clinic.latitude === undefined ||
        doc.clinic.longitude === undefined
      ) {
        return doc;
      }
      const km = haversineDistanceKm(patientCoords, {
        latitude: doc.clinic.latitude,
        longitude: doc.clinic.longitude,
      });
      return {
        ...doc,
        clinic: {
          ...doc.clinic,
          distanceKm: km,
        },
      };
    });
  }, [doctors, patientCoords]);

  const filteredDoctors = useMemo(
    () => filterDoctorsClientSide(doctorsWithDistance, filters, sortBy),
    [doctorsWithDistance, filters, sortBy],
  );

  const isLoading = status === 'idle' || status === 'loading';

  const paginationState = useMemo(() => {
    if (clientRefinementActive) {
      const totalFiltered = filteredDoctors.length;
      const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
      const currentPage = Math.min(page, totalPages);
      const items = filteredDoctors.slice((currentPage - 1) * pageSize, currentPage * pageSize);
      const startItem = items.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
      const endItem = items.length === 0 ? 0 : (currentPage - 1) * pageSize + items.length;

      return {
        currentPage,
        totalPages,
        pageItems: items,
        startItem,
        endItem,
        exactTotalItems: totalFiltered,
        toolbarCount: totalFiltered,
        toolbarHasMore: false,
        canPrev: currentPage > 1,
        canNext: currentPage < totalPages,
      };
    }

    const totalPages = Math.max(knownMaxPage, nextCursor !== null ? page + 1 : page);
    const currentPage = Math.min(page, totalPages);
    const items = filteredDoctors;
    const startItem = items.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endItem = items.length === 0 ? 0 : (currentPage - 1) * pageSize + items.length;
    const hasMoreAhead = nextCursor !== null || currentPage < totalPages;

    return {
      currentPage,
      totalPages,
      pageItems: items,
      startItem,
      endItem,
      exactTotalItems: exactTotal,
      toolbarCount: exactTotal ?? endItem,
      toolbarHasMore: exactTotal === null && nextCursor !== null,
      canPrev: currentPage > 1,
      canNext: hasMoreAhead && currentPage < totalPages,
    };
  }, [
    clientRefinementActive,
    exactTotal,
    filteredDoctors,
    knownMaxPage,
    nextCursor,
    page,
    pageSize,
  ]);

  const activeFilterCount = countActiveFilters(filters) + (activeSpecialty ? 1 : 0);

  function applyFilters(next: DoctorFilterState) {
    setFilters(next);
    setPage(1);
  }

  function clearAllFilters() {
    setSearchInput('');
    setDebouncedQuery('');
    setActiveSpecialty(null);
    setDraftFilters(EMPTY_DOCTOR_FILTERS);
    setFilters(EMPTY_DOCTOR_FILTERS);
    setPage(1);
  }

  function handleQueryChange(value: string) {
    setSearchInput(value);
    if (value === '') {
      setDebouncedQuery('');
    }
    setPage(1);
  }

  function handleSelectArea(nextArea: string) {
    dispatch(setManualLocation(nextArea));
    setPage(1);
  }

  function handleDetectGps() {
    void dispatch(detectCurrentLocation());
    setPage(1);
  }

  function handleSortChange(next: DoctorSortOption) {
    setSortBy(next);
    setPage(1);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > paginationState.totalPages || nextPage === page) return;
    setPage(nextPage);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function handlePageSizeChange(size: number) {
    setPageSize(size);
    setPage(1);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function openFilterSheet() {
    setDraftFilters(filters);
    setSheetOpen(true);
  }

  function applyFilterSheet() {
    applyFilters(draftFilters);
    setSheetOpen(false);
  }

  const activeChips = useMemo(
    () =>
      buildActiveFilterChips(filters, applyFilters, activeSpecialty, () => {
        setActiveSpecialty(null);
        setPage(1);
      }),
    [activeSpecialty, filters],
  );

  return (
    <View style={styles.screen}>
      <DoctorsHeader
        location={locationLabel}
        showLocation={isMobile}
        onLocationPress={() => setLocationOpen(true)}
        onProfilePress={() => router.navigate('/profile')}
        onLogoPress={() => router.navigate('/')}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <DiscoveryHero
          query={searchInput}
          onQueryChange={handleQueryChange}
          location={locationLabel}
          onLocationPress={() => setLocationOpen(true)}
          wide={!isMobile}
          showTrustBadges={isDesktop}
        />

        <View style={[styles.body, isDesktop && styles.bodyDesktop]}>
          {isDesktop ? (
            <View style={styles.sidebar}>
              <FilterSidebar
                filters={filters}
                activeCount={activeFilterCount}
                onChange={applyFilters}
                onClearAll={clearAllFilters}
              />
            </View>
          ) : null}

          <View style={styles.results}>
            <ResultsToolbar
              breakpoint={breakpoint}
              totalItems={isLoading ? 0 : paginationState.toolbarCount}
              hasMoreItems={!isLoading && paginationState.toolbarHasMore}
              activeFilterCount={activeFilterCount}
              activeChips={activeChips}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onClearAll={clearAllFilters}
              onOpenFilterSheet={openFilterSheet}
              tabletPanelOpen={tabletPanelOpen}
              onToggleTabletPanel={() => setTabletPanelOpen((open) => !open)}
            />

            {isTablet && tabletPanelOpen ? (
              <View style={styles.tabletPanel}>
                <FilterPillGroups filters={filters} onChange={applyFilters} layout="columns" />
              </View>
            ) : null}

            {isLoading ? (
              <DoctorCardSkeletonList count={Math.min(pageSize, 4)} />
            ) : status === 'failed' ? (
              <DoctorErrorState
                title="Could not load doctors"
                message={errorMessage ?? 'Please try again in a moment.'}
                onRetry={() => {
                  void dispatch(fetchDoctors(apiQuery));
                }}
              />
            ) : filteredDoctors.length === 0 ? (
              <DoctorEmptyState
                onClearFilters={clearAllFilters}
                onBackToHome={() => router.navigate('/')}
              />
            ) : viewMode === 'map' ? (
              <NearbyDoctorsMap
                doctors={filteredDoctors}
                patientCoords={patientCoords}
                patientLabel={locationLabel}
                isLiveGps={isLiveGps}
                radiusKm={filters.distanceKm}
                onRequestLiveGps={handleDetectGps}
                onViewProfile={(doc) =>
                  router.push({
                    pathname: '/doctors/[id]',
                    params: { id: doc.doctorId },
                  })
                }
                onBookAppointment={(doc) => setBookingDoctor(toBookingDoctorTarget(doc))}
              />
            ) : (
              <>
                <View style={styles.list}>
                  {paginationState.pageItems.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      onViewProfile={(doc) =>
                        router.push({
                          pathname: '/doctors/[id]',
                          params: { id: doc.doctorId },
                        })
                      }
                      onBookAppointment={(doc) => setBookingDoctor(toBookingDoctorTarget(doc))}
                    />
                  ))}
                </View>

                <DoctorPagination
                  page={paginationState.currentPage}
                  totalPages={paginationState.totalPages}
                  startItem={paginationState.startItem}
                  endItem={paginationState.endItem}
                  totalItems={paginationState.exactTotalItems}
                  canPrev={paginationState.canPrev}
                  canNext={paginationState.canNext}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <MobileFilterSheet
        open={sheetOpen && isMobile}
        draftFilters={draftFilters}
        onDraftChange={setDraftFilters}
        onApply={applyFilterSheet}
        onClose={() => setSheetOpen(false)}
      />

      <LocationPickerModal
        visible={locationOpen}
        selectedLabel={locationLabel}
        isLiveGps={isLiveGps}
        isDetecting={locationStatus === 'loading'}
        coords={patientCoords}
        errorMessage={locationError}
        onDetectGps={handleDetectGps}
        onSelectArea={handleSelectArea}
        onClose={() => setLocationOpen(false)}
      />

      <BookAppointmentModal
        visible={bookingDoctor !== null}
        doctor={bookingDoctor}
        onClose={() => setBookingDoctor(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing.section,
  },
  body: {
    width: '100%',
    maxWidth: theme.layout.maxWideContentWidth,
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingTop: theme.spacing.lg,
  },
  bodyDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xl,
    paddingTop: theme.spacing.xl,
  },
  sidebar: {
    width: 276,
  },
  results: {
    flex: 1,
    minWidth: 0,
    gap: theme.spacing.lg,
  },
  tabletPanel: {
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  list: {
    gap: theme.spacing.md,
  },
});
