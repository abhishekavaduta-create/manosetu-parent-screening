/**
 * ManoSetu Production Configuration & Constants
 *
 * This file centralizes all production URLs, brand assets, and configuration items.
 * Update these constants when deploying to different environments.
 */

// Production Google Play Store App URL for ManoSetu Parent App
export const MANOSETU_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=org.manosetu.parent';

// Brand Identity Constants
export const APP_CONFIG = {
  appName: 'ManoSetu',
  appTagline: 'Child Development & Screening',
  brandColorDeepTeal: '#006879',
  brandColorBrightCyan: '#20A7C1',
  brandColorAccentOrange: '#FFAB69',
  brandColorWarmSand: '#FFF8F4',
  brandColorPeachTint: '#FFF1E5',
  logoUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBhpmdfcJBOR_vET17B86Y43lUIrHRPMxtT7GIGhBI9_gqyJot1pQl9txC8geSOs9yyI6HyMZRob5oPU0Zp_TFapKK4baY1U1gs550kCz063M7LA-i70YRYf79QDcqFmspnKCyhZkDsmmVkfuxU1QfDqbpSEOsj6BhdkHxwtpb0ynhE5miItojvMZXAmQmvN-NDrCGZcs47-iQPe0kTdg_RzymByLYP0QA__HcRiqZekylu8Jx7jOz4t2ENRgvW6Mc1',
  supportEmail: 'care@manosetu.org',
  websiteUrl: 'https://manosetu.org',
  turnaroundTimeHours: '24–48',
  defaultCountryCode: '+91',
} as const;

// Environment / API Base URL configuration placeholder
export const API_CONFIG = {
  baseUrl:
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL
      ? (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL
      : '/api/v1',
  timeoutMs: 15000,
  enableMockFallback: true, // Set to false in production once backend endpoints are live
} as const;
