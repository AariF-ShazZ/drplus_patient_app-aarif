import type { IconName } from '@/components/ui/Icon';

/**
 * Exact homepage copy & items adapted directly from the DrPlus patient website
 * (`doctorplus-aarif/src/features/home/content.ts` & section components).
 *
 * Do not replace with generic healthcare placeholder text — keep web & mobile unified.
 */

export interface HeroFeatureItem {
  readonly id: string;
  readonly icon: IconName;
  readonly title: string;
  readonly detail: string;
}

export interface ServiceItem {
  readonly id: string;
  readonly icon: IconName;
  readonly title: string;
  readonly body: string;
}

export interface UpcomingServiceItem {
  readonly id: string;
  readonly title: string;
}

export const HOME_HERO_CONTENT = {
  eyebrow: 'Your Health, Our Priority',
  heading: 'Better Healthcare for a Healthier Tomorrow',
  description:
    'DrPlus connects you with trusted healthcare services, expert doctors and innovative solutions.',
  primaryCtaLabel: 'Explore Services',
  secondaryCtaLabel: 'Find Doctors',
  doctorImageAlt: 'A doctor in a white coat, smiling with arms crossed.',
} as const;

export const HOME_SEARCH_CONTENT = {
  placeholder: 'Search doctors, specialties, clinics...',
  accessibilityLabel: 'Search doctors, specialties, and clinics',
} as const;

export const HERO_FEATURES: readonly HeroFeatureItem[] = [
  { id: 'expert-doctors', icon: 'stethoscope', title: 'Expert Doctors', detail: 'Consultation' },
  { id: 'online-booking', icon: 'calendar', title: 'Online Appointment', detail: 'Booking' },
  { id: 'secure-data', icon: 'shield', title: 'Secure & Private', detail: 'Health Data' },
  { id: 'support-24-7', icon: 'headset', title: '24/7 Health', detail: 'Support' },
  { id: 'comprehensive', icon: 'heart', title: 'Comprehensive', detail: 'Health Services' },
] as const;

export const HOME_SERVICES_CONTENT = {
  eyebrow: 'Our Services',
  heading: 'Comprehensive Healthcare Services for You',
  description:
    'From consultation to advanced care, DrPlus offers a wide range of healthcare services.',
  viewAllLabel: 'View All Services',
} as const;

export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'service-general',
    icon: 'stethoscope',
    title: 'General Consultation',
    body: 'Get expert advice from qualified doctors.',
  },
  {
    id: 'service-diagnostics',
    icon: 'flask',
    title: 'Diagnostics & Tests',
    body: 'Accurate and reliable test results.',
  },
  {
    id: 'service-telemedicine',
    icon: 'video',
    title: 'Telemedicine',
    body: 'Consult with doctors from anywhere.',
  },
  {
    id: 'service-preventive',
    icon: 'shield',
    title: 'Preventive Care',
    body: 'Stay healthy with proactive care.',
  },
] as const;

export const HOME_UPCOMING_CONTENT = {
  eyebrow: 'Upcoming Services',
  badgeLabel: 'Coming Soon',
  heading: 'Innovative Healthcare Solutions Coming Soon',
  description:
    'We are working on more advanced services to make your healthcare journey even better.',
  ctaLabel: 'Stay Updated',
  imageAlt: 'A dentist examining a smiling child in a clinic.',
} as const;

export const UPCOMING_SERVICES: readonly UpcomingServiceItem[] = [
  { id: 'upcoming-ai', title: 'AI Health Assistant' },
  { id: 'upcoming-monitoring', title: 'Smart Health Monitoring' },
  { id: 'upcoming-plans', title: 'Personalized Health Plans' },
  { id: 'upcoming-more', title: 'And More…' },
] as const;

export const HOME_CTA_CONTENT = {
  heading: 'Your Health Matters to Us',
  description: 'Join DrPlus today and take the first step towards better health.',
  ctaLabel: 'Get Started',
} as const;
