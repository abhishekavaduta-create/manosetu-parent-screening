import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import {
  APP_CONFIG,
  MANOSETU_APP_STORE_URL,
  MANOSETU_PLAY_STORE_URL,
} from '../config/constants';
import { useLanguage } from '../i18n/LanguageContext';

interface QrCodeSvgProps {
  value: string;
  label: string;
  sizeClassName?: string;
}

/**
 * Generates a standard ISO/IEC 18004 scannable QR code synchronously as a crisp inline SVG.
 * Uses ECC Level M and a 4-module white quiet zone for reliable scanning across phone cameras
 * with zero external network dependencies (works offline and in standalone HTML).
 */
export function buildQrSvgData(value: string, quietZone = 4): {
  viewBoxSize: number;
  pathData: string;
  moduleCount: number;
} {
  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
  const moduleCount = qr.modules.size;
  const viewBoxSize = moduleCount + quietZone * 2;
  const parts: string[] = [];

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.modules.get(row, col)) {
        const x = col + quietZone;
        const y = row + quietZone;
        parts.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }

  return {
    viewBoxSize,
    pathData: parts.join(''),
    moduleCount,
  };
}

const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  label,
  sizeClassName = 'w-24 h-24 sm:w-28 sm:h-28',
}) => {
  const { viewBoxSize, pathData } = useMemo(() => buildQrSvgData(value, 4), [value]);

  return (
    <svg
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      className={`${sizeClassName} block rounded-lg bg-white`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      <path d={pathData} fill="#111827" />
    </svg>
  );
};

interface ManoSetuAppPromoSectionProps {
  embedded?: boolean;
}

export const ManoSetuAppPromoSection: React.FC<ManoSetuAppPromoSectionProps> = ({
  embedded = false,
}) => {
  const { t } = useLanguage();

  return (
    <section
      aria-label="ManoSetu Mobile App"
      data-testid="manosetu-app-promo"
      className={`${
        embedded
          ? 'bg-[#fffaf5] rounded-2xl p-4 sm:p-5 border border-[#EFE2D3]'
          : 'bg-white rounded-3xl p-5 sm:p-7 border border-[#EFE2D3] shadow-[0_6px_28px_rgba(29,178,199,0.06)] mb-6'
      } print:hidden overflow-hidden`}
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-5">
        {/* Left: Original ManoSetu Logo + Concise Copy + Clickable Store Badges */}
        <div className="flex-1 min-w-0 space-y-3.5">
          <div className="flex items-start gap-3">
            <img
              src={APP_CONFIG.logoUrl}
              alt="ManoSetu"
              className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0 rounded-xl"
            />
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-[17px] text-[#006879] leading-snug">
                {t('report.play_headline')}
              </h2>
              <p className="text-xs sm:text-[13px] text-[#3d494c] leading-relaxed mt-1">
                {t('report.play_body')}
              </p>
            </div>
          </div>

          {/* Clickable Official Store Badges (Android & iOS) */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <a
              href={MANOSETU_PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get ManoSetu on Google Play (Android)"
              className="ms-btn-primary inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1b1c1c] hover:bg-[#004e5c] text-white shadow-xs no-underline shrink-0"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3.609 1.814L13.793 12 3.61 22.186A2.215 2.215 0 0 1 3 20.615V3.385c0-.62.233-1.187.609-1.571z"
                  fill="#00D2FF"
                />
                <path
                  d="M17.186 8.607L4.415.753A2.217 2.217 0 0 0 3.61 1.814L13.793 12l3.393-3.393z"
                  fill="#00E676"
                />
                <path
                  d="M3.61 22.186c.245.228.536.388.805.474l12.771-7.854L13.793 12 3.61 22.186z"
                  fill="#FF3B30"
                />
                <path
                  d="M21.196 11.085l-4.01-2.478L13.793 12l3.393 3.393 4.01-2.478c.95-.586.95-1.542 0-2.228v-.002z"
                  fill="#FFD000"
                />
              </svg>
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-semibold text-white/80 tracking-wide">
                  {t('report.app_android_label')}
                </span>
                <span className="block font-display font-bold text-xs sm:text-[13px] text-white whitespace-nowrap">
                  {t('report.app_google_play_cta')}
                </span>
              </span>
            </a>

            <a
              href={MANOSETU_APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download ManoSetu on the Apple App Store (iOS)"
              className="ms-btn-primary inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1b1c1c] hover:bg-[#004e5c] text-white shadow-xs no-underline shrink-0"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.83 1.14-1.98 1.01-3.13-.98.04-2.17.65-2.87 1.48-.63.72-1.18 1.89-1.03 3.01 1.1.08 2.21-.53 2.89-1.36z" />
              </svg>
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-semibold text-white/80 tracking-wide">
                  {t('report.app_ios_label')}
                </span>
                <span className="block font-display font-bold text-xs sm:text-[13px] text-white whitespace-nowrap">
                  {t('report.app_app_store_cta')}
                </span>
              </span>
            </a>
          </div>
        </div>

        {/* Right: Separate Balanced Scannable QR Codes for Android and iOS */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0 self-center md:self-auto w-full max-w-[260px] sm:max-w-[280px] md:w-auto">
          <a
            href={MANOSETU_PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ms-card-subtle flex flex-col items-center p-2 rounded-xl bg-white border border-[#f2dfd0] hover:border-[#1DB2C7] hover:-translate-y-0.5 active:translate-y-0 no-underline group"
          >
            <div className="p-1 rounded-lg bg-white border border-[#EFE2D3] transition-colors duration-150 group-hover:border-[#1DB2C7]/45">
              <QrCodeSvg
                value={MANOSETU_PLAY_STORE_URL}
                label="QR code to download ManoSetu on Google Play for Android"
              />
            </div>
            <span className="font-display font-bold text-[11px] sm:text-xs text-[#006879] mt-1.5 leading-tight">
              {t('report.app_android_label')}
            </span>
            <span className="text-[10px] sm:text-[11px] text-[#556063] group-hover:text-[#006879] transition-colors duration-150 text-center leading-tight mt-0.5">
              {t('report.app_scan_android')}
            </span>
          </a>

          <a
            href={MANOSETU_APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ms-card-subtle flex flex-col items-center p-2 rounded-xl bg-white border border-[#f2dfd0] hover:border-[#1DB2C7] hover:-translate-y-0.5 active:translate-y-0 no-underline group"
          >
            <div className="p-1 rounded-lg bg-white border border-[#EFE2D3] transition-colors duration-150 group-hover:border-[#1DB2C7]/45">
              <QrCodeSvg
                value={MANOSETU_APP_STORE_URL}
                label="QR code to download ManoSetu on the Apple App Store for iOS"
              />
            </div>
            <span className="font-display font-bold text-[11px] sm:text-xs text-[#006879] mt-1.5 leading-tight">
              {t('report.app_ios_label')}
            </span>
            <span className="text-[10px] sm:text-[11px] text-[#556063] group-hover:text-[#006879] transition-colors duration-150 text-center leading-tight mt-0.5">
              {t('report.app_scan_ios')}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};
