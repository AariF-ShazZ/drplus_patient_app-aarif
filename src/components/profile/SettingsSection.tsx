import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import {
  DATE_FORMAT_OPTIONS,
  FACILITY_OPTIONS,
  FONT_SIZE_OPTIONS,
  type FontSizePreference,
  LANGUAGE_OPTIONS,
  SETTINGS_COPY,
  THEME_MODE_OPTIONS,
  type ThemeModePreference,
  TIME_ZONE_OPTIONS,
} from '@/constants/profile-content';
import { theme } from '@/theme';

import {
  AccountBreadcrumbs,
  AccountInfoBanner,
  AccountSelectField,
  DeleteAccountModal,
  PreferenceToggleRow,
} from './AccountSharedPrimitives';

/**
 * Full responsive adaptation of `SettingsPage.tsx` (Screenshots 2 & 3):
 * - Account Preferences (Language, Date Format, Time Zone, Preferred Healthcare Facility)
 * - Notification Settings (Email, Push, SMS, Appointment Reminders switches)
 * - Privacy & Security (2FA Enable, Download My Data, Delete Account + confirm dialog)
 * - Appearance (Theme Mode & Font Size pill chips)
 * - Bottom informational banner
 */
export function SettingsSection() {
  const { width } = useWindowDimensions();
  const isTwoCol = width >= 620;

  const [language, setLanguage] = useState('en');
  const [dateFormat, setDateFormat] = useState('dd-mmm-yyyy');
  const [timeZone, setTimeZone] = useState('Asia/Kolkata');
  const [facility, setFacility] = useState('any');

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [appointmentReminders, setAppointmentReminders] = useState(true);

  const [themeMode, setThemeMode] = useState<ThemeModePreference>('light');
  const [fontSize, setFontSize] = useState<FontSizePreference>('medium');

  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  return (
    <View style={styles.section}>
      <AccountBreadcrumbs current="Settings" />

      <View style={styles.titleGroup}>
        <Text style={styles.pageTitle}>{SETTINGS_COPY.pageTitle}</Text>
        <Text style={styles.pageSubtitle}>{SETTINGS_COPY.pageSubtitle}</Text>
      </View>

      {/* Account Preferences Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderStack}>
          <View style={styles.cardTitleRow}>
            <Icon name="settings" size={18} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>{SETTINGS_COPY.preferencesTitle}</Text>
          </View>
          <Text style={styles.cardSubtitle}>{SETTINGS_COPY.preferencesSubtitle}</Text>
        </View>

        <View style={[styles.grid, isTwoCol && styles.gridTwoCol]}>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <AccountSelectField
              icon="globe"
              label="Language"
              value={language}
              options={LANGUAGE_OPTIONS}
              onChange={setLanguage}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <AccountSelectField
              icon="calendar"
              label="Date Format"
              value={dateFormat}
              options={DATE_FORMAT_OPTIONS}
              onChange={setDateFormat}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <AccountSelectField
              icon="clock"
              label="Time Zone"
              value={timeZone}
              options={TIME_ZONE_OPTIONS}
              onChange={setTimeZone}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <AccountSelectField
              icon="building"
              label="Preferred Healthcare Facility"
              value={facility}
              options={FACILITY_OPTIONS}
              onChange={setFacility}
            />
          </View>
        </View>
      </View>

      {/* Notification Settings Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderStack}>
          <View style={styles.cardTitleRow}>
            <Icon name="bell" size={18} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>{SETTINGS_COPY.notificationsTitle}</Text>
          </View>
          <Text style={styles.cardSubtitle}>{SETTINGS_COPY.notificationsSubtitle}</Text>
        </View>

        <View style={[styles.toggleGrid, isTwoCol && styles.gridTwoCol]}>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <PreferenceToggleRow
              icon="mail"
              title="Email Notifications"
              description="Receive updates via email"
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <PreferenceToggleRow
              icon="bell"
              title="Push Notifications"
              description="Get real-time updates"
              checked={pushNotifications}
              onCheckedChange={setPushNotifications}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <PreferenceToggleRow
              icon="message"
              title="SMS Notifications"
              description="Get important alerts via SMS"
              checked={smsNotifications}
              onCheckedChange={setSmsNotifications}
            />
          </View>
          <View style={isTwoCol ? styles.halfCol : undefined}>
            <PreferenceToggleRow
              icon="calendar"
              title="Appointment Reminders"
              description="Receive reminders for your appointments"
              checked={appointmentReminders}
              onCheckedChange={setAppointmentReminders}
            />
          </View>
        </View>
      </View>

      {/* Privacy & Security Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderStack}>
          <View style={styles.cardTitleRow}>
            <Icon name="shield" size={18} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>{SETTINGS_COPY.privacyTitle}</Text>
          </View>
          <Text style={styles.cardSubtitle}>{SETTINGS_COPY.privacySubtitle}</Text>
        </View>

        <View style={styles.securityStack}>
          <View style={styles.securityRow}>
            <View style={styles.securityIconTeal}>
              <Icon name="lock" size={16} color={theme.colors.primary} />
            </View>
            <View style={styles.securityTextCol}>
              <Text style={styles.securityItemTitle}>Two-Factor Authentication</Text>
              <Text style={styles.securityItemCaption}>Add an extra layer of security</Text>
            </View>
            <Pressable
              onPress={() => setPrivacyNotice('Two-factor authentication is not available yet.')}
              accessibilityRole="button"
              accessibilityLabel="Enable Two-Factor Authentication"
              style={({ pressed }) => [styles.outlinePillBtn, pressed && styles.pressedOpacity]}>
              <Text style={styles.outlinePillText}>Enable</Text>
            </Pressable>
          </View>

          <View style={styles.securityRow}>
            <View style={styles.securityIconTeal}>
              <Icon name="download" size={16} color={theme.colors.primary} />
            </View>
            <View style={styles.securityTextCol}>
              <Text style={styles.securityItemTitle}>Download My Data</Text>
              <Text style={styles.securityItemCaption}>Get a copy of your data</Text>
            </View>
            <Pressable
              onPress={() => setPrivacyNotice('Data download is not available yet.')}
              accessibilityRole="button"
              accessibilityLabel="Download My Data"
              style={({ pressed }) => [styles.outlinePillBtn, pressed && styles.pressedOpacity]}>
              <Text style={styles.outlinePillText}>Download</Text>
            </Pressable>
          </View>

          <View style={styles.securityRow}>
            <View style={styles.securityIconDanger}>
              <Icon name="trash" size={16} color={theme.colors.error} />
            </View>
            <View style={styles.securityTextCol}>
              <Text style={styles.securityItemTitle}>Delete Account</Text>
              <Text style={styles.securityItemCaption}>Permanently delete your account</Text>
            </View>
            <Pressable
              onPress={() => setDeleteModalOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Delete Account"
              style={({ pressed }) => [styles.dangerPillBtn, pressed && styles.pressedOpacity]}>
              <Text style={styles.dangerPillText}>Delete Account</Text>
            </Pressable>
          </View>

          {privacyNotice ? <Text style={styles.inlineFeedback}>{privacyNotice}</Text> : null}
        </View>
      </View>

      {/* Appearance Card */}
      <View style={styles.card}>
        <View style={styles.cardHeaderStack}>
          <View style={styles.cardTitleRow}>
            <Icon name="sun" size={18} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>{SETTINGS_COPY.appearanceTitle}</Text>
          </View>
          <Text style={styles.cardSubtitle}>{SETTINGS_COPY.appearanceSubtitle}</Text>
        </View>

        <View style={[styles.grid, isTwoCol && styles.gridTwoCol]}>
          <View style={[styles.appearanceGroup, isTwoCol && styles.halfCol]}>
            <View style={styles.appearanceLabelRow}>
              <Icon name="sun" size={15} color={theme.colors.primary} />
              <Text style={styles.appearanceGroupTitle}>Theme Mode</Text>
            </View>
            <Text style={styles.appearanceGroupCaption}>Select your theme preference</Text>
            <View style={styles.chipRow}>
              {THEME_MODE_OPTIONS.map((opt) => (
                <ChoiceChip
                  key={opt.value}
                  label={opt.label}
                  selected={themeMode === opt.value}
                  onPress={() => setThemeMode(opt.value)}
                />
              ))}
            </View>
          </View>

          <View style={[styles.appearanceGroup, isTwoCol && styles.halfCol]}>
            <View style={styles.appearanceLabelRow}>
              <Icon name="user" size={15} color={theme.colors.primary} />
              <Text style={styles.appearanceGroupTitle}>Font Size</Text>
            </View>
            <Text style={styles.appearanceGroupCaption}>
              Adjust text size for better readability
            </Text>
            <View style={styles.chipRow}>
              {FONT_SIZE_OPTIONS.map((opt) => (
                <ChoiceChip
                  key={opt.value}
                  label={opt.label}
                  selected={fontSize === opt.value}
                  onPress={() => setFontSize(opt.value)}
                />
              ))}
            </View>
          </View>
        </View>
      </View>

      <AccountInfoBanner message={SETTINGS_COPY.infoNote} />

      <DeleteAccountModal
        visible={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          setDeleteModalOpen(false);
          setPrivacyNotice('Account deletion is not available yet.');
        }}
      />
    </View>
  );
}

function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.choiceChip,
        selected && styles.choiceChipSelected,
        pressed && styles.pressedOpacity,
      ]}>
      {selected ? (
        <Icon name="check" size={14} color={theme.colors.textInverse} strokeWidth={2.5} />
      ) : null}
      <Text style={[styles.choiceChipText, selected && styles.choiceChipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.lg,
  },
  titleGroup: {
    gap: theme.spacing.xxs,
  },
  pageTitle: {
    ...theme.typography.variants.screenTitle,
    color: theme.colors.textPrimary,
  },
  pageSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.card,
  },
  cardHeaderStack: {
    gap: theme.spacing.xxs,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  cardTitle: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  cardSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  grid: {
    gap: theme.spacing.md,
  },
  toggleGrid: {
    gap: theme.spacing.xs,
  },
  gridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: theme.spacing.md,
  },
  halfCol: {
    width: '48.5%',
  },
  securityStack: {
    gap: theme.spacing.md,
  },
  securityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  securityIconTeal: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityIconDanger: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityTextCol: {
    flex: 1,
    minWidth: 150,
    gap: 2,
  },
  securityItemTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  securityItemCaption: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  outlinePillBtn: {
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinePillText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  dangerPillBtn: {
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerPillText: {
    ...theme.typography.variants.label,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  inlineFeedback: {
    ...theme.typography.variants.caption,
    color: theme.colors.primary,
  },
  appearanceGroup: {
    gap: theme.spacing.xs,
  },
  appearanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  appearanceGroupTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  appearanceGroupCaption: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xxs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  choiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: theme.layout.buttonHeightSm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  choiceChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  choiceChipText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  choiceChipTextSelected: {
    color: theme.colors.textInverse,
  },
  pressedOpacity: {
    opacity: 0.8,
  },
});
