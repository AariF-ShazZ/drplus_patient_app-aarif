import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  ChoiceModal,
  DiscoveryHero,
  DoctorCard,
  DoctorCardSkeletonList,
  DoctorEmptyState,
  DoctorErrorState,
  DoctorPagination,
  DoctorsHeader,
  FilterPillGroups,
  FilterSidebar,
  MobileFilterSheet,
  ResultsToolbar,
} from '@/components/doctors';
import {
  buildActiveFilterChips,
  buildDoctorsQuery,
  countActiveFilters,
  DEFAULT_PAGE_SIZE,
  EMPTY_DOCTOR_FILTERS,
  filterDoctorsClientSide,
  LOCATION_OPTIONS,
} from '@/constants/doctors-filters';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import {
  fetchDoctors,
  selectDoctors,
  selectDoctorsError,
  selectDoctorsStatus,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';
import type { DoctorFilterState, DoctorSortOption } from '@/types/doctors';

const DEFAULT_LOCATION = LOCATION_OPTIONS[0] ?? 'Banjara Hills, Hyderabad';

/**
 * Find Doctors — live doctor discovery screen connected to `GET /v1/doctors` via Redux Toolkit.
 * Mirrors `doctorplus-aarif/src/features/doctors/pages/DoctorsPage.tsx`.
 *
 * Layout by width (`useBreakpoint`):
 *   phone   -> filters in a bottom sheet
 *   tablet  -> collapsible filter panel above the results
 *   desktop -> permanent filter sidebar on the left
 */
export default function FindDoctorsScreen() {
  const dispatch = useAppDispatch();
  const doctors = useAppSelector(selectDoctors);
  const status = useAppSelector(selectDoctorsStatus);
  const errorMessage = useAppSelector(selectDoctorsError);

  const { q, spec } = useLocalSearchParams<{ q?: string; spec?: string }>();
  const { breakpoint, isMobile, isTablet, isDesktop } = useBreakpoint();

  const incomingQuery = typeof q === 'string' ? q : undefined;
  const incomingSpec = typeof spec === 'string' ? spec : undefined;

  // `searchInput` updates immediately on each keystroke; `debouncedQuery` triggers the API after 300ms.
  const [searchInput, setSearchInput] = useState(incomingQuery ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(incomingQuery ?? '');
  const [activeSpecialty, setActiveSpecialty] = useState<string | null>(
    incomingSpec && incomingSpec.trim() !== '' ? incomingSpec.trim() : null,
  );
  const [prevIncomingQuery, setPrevIncomingQuery] = useState(incomingQuery);
  const [prevIncomingSpec, setPrevIncomingSpec] = useState(incomingSpec);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [filters, setFilters] = useState<DoctorFilterState>(EMPTY_DOCTOR_FILTERS);
  const [sortBy, setSortBy] = useState<DoctorSortOption>('RELEVANCE');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [locationOpen, setLocationOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<DoctorFilterState>(EMPTY_DOCTOR_FILTERS);
  const [tabletPanelOpen, setTabletPanelOpen] = useState(false);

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

  // Debounce search text by 300ms (same as website `DoctorsPage.tsx`).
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

  // Build backend query parameters for `GET /v1/doctors`.
  const apiQuery = useMemo(
    () =>
      buildDoctorsQuery({
        searchQuery: debouncedQuery,
        specialty: activeSpecialty,
        location,
        filters,
        sortBy,
        limit: pageSize,
      }),
    [activeSpecialty, debouncedQuery, filters, location, pageSize, sortBy],
  );

  // Fetch doctors from backend whenever query parameters change.
  useEffect(() => {
    void dispatch(fetchDoctors(apiQuery));
  }, [apiQuery, dispatch]);

  // Apply secondary client-side refinements (availability rules, rating, multi-band fee, experience sort).
  const visibleDoctors = useMemo(
    () => filterDoctorsClientSide(doctors, filters, sortBy),
    [doctors, filters, sortBy],
  );

  const isLoading = status === 'idle' || status === 'loading';
  const totalItems = visibleDoctors.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = visibleDoctors.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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

  function handleLocationSelect(nextLocation: string) {
    setLocation(nextLocation);
    setPage(1);
  }

  function handleSortChange(next: DoctorSortOption) {
    setSortBy(next);
    setPage(1);
  }

  function handlePageSizeChange(size: number) {
    setPageSize(size);
    setPage(1);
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
        location={location}
        showLocation={isMobile}
        onLocationPress={() => setLocationOpen(true)}
        onProfilePress={() => router.navigate('/profile')}
        onLogoPress={() => router.navigate('/')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <DiscoveryHero
          query={searchInput}
          onQueryChange={handleQueryChange}
          location={location}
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
              totalItems={isLoading ? 0 : totalItems}
              activeFilterCount={activeFilterCount}
              activeChips={activeChips}
              sortBy={sortBy}
              onSortChange={handleSortChange}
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
              <DoctorCardSkeletonList count={4} />
            ) : status === 'failed' ? (
              <DoctorErrorState
                title="Could not load doctors"
                message={errorMessage ?? 'Please try again in a moment.'}
                onRetry={() => {
                  void dispatch(fetchDoctors(apiQuery));
                }}
              />
            ) : pageItems.length === 0 ? (
              <DoctorEmptyState
                onClearFilters={clearAllFilters}
                onBackToHome={() => router.navigate('/')}
              />
            ) : (
              <>
                <View style={styles.list}>
                  {pageItems.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      onViewProfile={(doc) =>
                        router.push({
                          pathname: '/doctors/[id]',
                          params: { id: doc.doctorId },
                        })
                      }
                      onBookAppointment={(doc) =>
                        router.push({
                          pathname: '/doctors/[id]',
                          params: { id: doc.doctorId, book: '1' },
                        })
                      }
                    />
                  ))}
                </View>

                <DoctorPagination
                  page={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  onPageChange={setPage}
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

      <ChoiceModal
        visible={locationOpen}
        title="Choose location"
        options={LOCATION_OPTIONS.map((item) => ({ value: item, label: item }))}
        selectedValue={location}
        onSelect={handleLocationSelect}
        onClose={() => setLocationOpen(false)}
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
