import React, { useId, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { GreetingCard } from '../types/greeting';

interface GreetingCardItemProps {
  card: GreetingCard;
  isAdmin: boolean;
  onDeleteCard?: (cardId: string) => Promise<void>;
  isPreview?: boolean;
}

const SOLDIER_WATERMARK_IMAGE = '/assets/aistudio/_____2_b7452a57.jpg';

const CARD_SURFACE: Record<GreetingCard['cardStyle'], string> = {
  emerald: 'bg-[#0B3B28] border-emerald-300/35 text-stone-50',
  gold: 'bg-gradient-to-br from-[#F6E29B] via-[#E4BE53] to-[#C89728] border-[#8A6615]/60 text-[#1A1204]',
  ivory: 'bg-white border-[#B99746]/55 text-stone-900',
};

const CARD_META_TEXT: Record<GreetingCard['cardStyle'], string> = {
  emerald: 'text-emerald-200/90',
  gold: 'text-[#443006]',
  ivory: 'text-[#0E5A38]',
};

const CARD_DIVIDER: Record<GreetingCard['cardStyle'], string> = {
  emerald: 'border-emerald-300/25',
  gold: 'border-[#7A5910]/30',
  ivory: 'border-[#B99746]/30',
};

const SADU_ACCENT_COLOR: Record<GreetingCard['cardStyle'], string> = {
  emerald: '#D4AF37',
  gold: '#5C4008',
  ivory: '#0E5A38',
};

function formatArabicDate(ms: number): string {
  if (!ms) return 'الآن';
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'اليوم';
  }
}

export const GreetingCardItem: React.FC<GreetingCardItemProps> = ({
  card,
  isAdmin,
  onDeleteCard,
  isPreview = false,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [watermarkFailed, setWatermarkFailed] = useState(false);
  const patternId = useId();

  const handleConfirmDelete = async () => {
    if (!onDeleteCard) return;
    setDeleting(true);
    try {
      await onDeleteCard(card.id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article
      className={`relative overflow-hidden rounded-xl border p-6 shadow-lg flex flex-col justify-between gap-5 transition-transform duration-200 ${
        isPreview ? '' : 'hover:-translate-y-0.5'
      } ${CARD_SURFACE[card.cardStyle]}`}
    >
      {/* Subtle Saudi Soldier Background Photo on Gold Card */}
      {card.cardStyle === 'gold' && !watermarkFailed && (
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={SOLDIER_WATERMARK_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setWatermarkFailed(true)}
            className="w-full h-full object-cover object-[50%_20%] opacity-30 mix-blend-multiply sepia-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#E2BA4E]/60 via-[#F5E096]/25 to-[#D9AA3A]/50" />
        </div>
      )}

      {/* Saudi Geometric Sadu Top & Bottom Ornament */}
      <svg
        className="absolute inset-x-0 top-0 w-full h-3 pointer-events-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`sadu-top-${patternId}`}
            width="24"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <polygon
              points="12,1 23,6 12,11 1,6"
              fill={SADU_ACCENT_COLOR[card.cardStyle]}
              fillOpacity="0.45"
            />
            <circle
              cx="12"
              cy="6"
              r="1.8"
              fill={SADU_ACCENT_COLOR[card.cardStyle]}
              fillOpacity="0.9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="12" fill={`url(#sadu-top-${patternId})`} />
      </svg>

      {/* Saudi Najdi/Sadu Background Pattern for White (أبيض) and Gold Cards */}
      {(card.cardStyle === 'ivory' || card.cardStyle === 'gold') && (
        <svg
          className={`absolute inset-0 w-full h-full pointer-events-none ${
            card.cardStyle === 'ivory' ? 'opacity-[0.09]' : 'opacity-[0.07]'
          }`}
          aria-hidden="true"
        >
          <defs>
            <pattern
              id={`najd-bg-${patternId}`}
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M24 4 L44 24 L24 44 L4 24 Z M24 14 L34 24 L24 34 L14 24 Z"
                fill="none"
                stroke={card.cardStyle === 'ivory' ? '#0B3B28' : '#4A3205'}
                strokeWidth="1.6"
              />
              <circle
                cx="24"
                cy="24"
                r="2.5"
                fill={card.cardStyle === 'ivory' ? '#B99746' : '#4A3205'}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#najd-bg-${patternId})`} />
        </svg>
      )}

      {/* Top Unboxed Metadata */}
      <div className="relative z-10 space-y-3 pt-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold leading-snug truncate">
              {card.senderName}
            </h3>
            <div
              className={`mt-1 flex items-center gap-2 text-xs font-medium ${CARD_META_TEXT[card.cardStyle]}`}
            >
              <span>{card.senderRole}</span>
              <span aria-hidden="true">·</span>
              <time className="tabular-nums">
                {isPreview ? 'الآن' : formatArabicDate(card.createdAtMs)}
              </time>
            </div>
          </div>
        </div>

        {/* Message Body */}
        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words font-semibold">
          {card.message}
        </p>
      </div>

      {/* Bottom Institutional Attribution & Optional Admin Delete */}
      <div
        className={`relative z-10 pt-3.5 border-t flex items-center justify-between gap-3 text-xs font-medium ${CARD_DIVIDER[card.cardStyle]} ${CARD_META_TEXT[card.cardStyle]}`}
      >
        <span>ابتدائية العش · جدار العز</span>

        {!isPreview && isAdmin && onDeleteCard && (
          <div className="flex items-center gap-2">
            {confirmingDelete ? (
              <>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="px-2.5 py-1 rounded bg-red-700 hover:bg-red-600 text-white font-medium cursor-pointer disabled:opacity-50"
                >
                  {deleting ? 'جارٍ الحذف...' : 'تأكيد الحذف'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="px-2 py-1 rounded border border-current/25 hover:opacity-80 cursor-pointer"
                >
                  إلغاء
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={`حذف بطاقة ${card.senderName}`}
                className="inline-flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
