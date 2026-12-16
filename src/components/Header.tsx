import React from 'react';
import { PenLine } from 'lucide-react';

interface HeaderProps {
  hasEntered: boolean;
  onActionClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ hasEntered, onActionClick }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-slate-950/75 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-x-8 gap-y-2.5">
        {/* Zone 1: Brand Title */}
        <a
          href="#top"
          className="flex items-baseline gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-sm"
        >
          <span className="font-display text-xl sm:text-2xl font-bold text-white tracking-wide">
            جدار العز
          </span>
          <span className="text-stone-400" aria-hidden="true">
            ·
          </span>
          <span className="text-sm sm:text-base font-medium text-amber-300">
            ابتدائية العش
          </span>
        </a>

        {/* Zone 2: School Leadership in Header */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-stone-200">
          <span className="whitespace-nowrap">
            <span className="text-stone-400">مديرة المدرسة: </span>
            <strong className="font-semibold text-white">أ. مها الرشيدي</strong>
          </span>
          <span className="text-stone-500 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="whitespace-nowrap">
            <span className="text-stone-400">الموجهة الطلابية: </span>
            <strong className="font-semibold text-white">أ. العنود العمري</strong>
          </span>
        </div>

        {/* Zone 3: Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <PenLine className="w-4 h-4 shrink-0" />
            <span>{hasEntered ? 'أضف بطاقتك' : 'أدخل جدار العز'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
