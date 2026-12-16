import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import {
  CARD_STYLES,
  CARD_STYLE_LABELS,
  CardStyle,
  GreetingCard,
  MESSAGE_MAX,
  NewGreetingInput,
  SENDER_NAME_MAX,
  SENDER_ROLES,
  SenderRole,
  SOLDIER_PRAYERS,
  validateGreetingInput,
} from '../types/greeting';
import { GreetingCardItem } from './GreetingCardItem';

interface GreetingFormProps {
  onSubmitGreeting: (input: NewGreetingInput) => Promise<void>;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}

const STYLE_SWATCH_CLASSES: Record<CardStyle, string> = {
  emerald: 'bg-[#0B3B28] border-emerald-400/50',
  gold: 'bg-gradient-to-br from-[#F6E29B] to-[#C89728] border-[#8A6615]',
  ivory: 'bg-white border-stone-300',
};

export const GreetingForm: React.FC<GreetingFormProps> = ({
  onSubmitGreeting,
  nameInputRef,
}) => {
  const [senderName, setSenderName] = useState('');
  const [senderRole, setSenderRole] = useState<SenderRole>('طالبة');
  const [cardStyle, setCardStyle] = useState<CardStyle>('emerald');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  const previewCard: GreetingCard = {
    id: 'preview',
    senderName: senderName.trim() || 'الاسم الكريم',
    senderRole,
    message:
      message.trim() ||
      'اللهم احفظ جنودنا البواسل، وسدد رميهم، وثبت أقدامهم، وانصرهم بنصرك.',
    cardStyle,
    isPublished: true,
    createdAtMs: Date.now(),
  };

  const handleSelectPrayer = (prayer: string) => {
    setMessage(prayer);
    if (errorText) setErrorText(null);
    if (successText) setSuccessText(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSuccessText(null);

    const payload: NewGreetingInput = {
      senderName: senderName.trim(),
      senderRole,
      message: message.trim(),
      cardStyle,
    };

    const validationError = validateGreetingInput(payload);
    if (validationError) {
      setErrorText(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitGreeting(payload);
      setSenderName('');
      setMessage('');
      setSuccessText('تمت إضافة بطاقتك إلى جدار العز بنجاح.');
    } catch (err) {
      console.error('Failed to publish greeting card:', err);
      setErrorText('تعذر نشر البطاقة حالياً، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="compose-card"
      aria-labelledby="compose-heading"
      className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-xl p-6 sm:p-8 shadow-xl"
    >
      <div className="mb-6 pb-5 border-b border-white/10">
        <h2
          id="compose-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-white"
        >
          أضف بطاقة على الجدار
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-stone-300 leading-relaxed">
          دوّن كلمة فخر واعتزاز أو اختر من الأدعية الجاهزة للجنود، وشاهد شكل البطاقة مباشرةً قبل نشرها.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Sender Name */}
            <div>
              <label
                htmlFor="sender-name"
                className="block text-sm font-medium text-stone-100 mb-2"
              >
                الاسم الكريم
              </label>
              <input
                ref={nameInputRef}
                id="sender-name"
                type="text"
                required
                maxLength={SENDER_NAME_MAX}
                value={senderName}
                onChange={(e) => {
                  setSenderName(e.target.value);
                  if (errorText) setErrorText(null);
                  if (successText) setSuccessText(null);
                }}
                placeholder="مثال: سارة بنت محمد العتيبي"
                className="w-full rounded-lg bg-slate-900/85 border border-white/20 px-4 py-3 text-sm sm:text-base text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
              />
            </div>

            {/* Sender Role */}
            <div>
              <span className="block text-sm font-medium text-stone-100 mb-2">
                الصفة
              </span>
              <div
                role="radiogroup"
                aria-label="الصفة"
                className="flex flex-wrap gap-2"
              >
                {SENDER_ROLES.map((role) => {
                  const active = senderRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSenderRole(role)}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                        active
                          ? 'bg-emerald-700 border-emerald-500 text-white'
                          : 'bg-slate-900/75 border-white/15 text-stone-200 hover:bg-slate-800 hover:border-white/30'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Soldier Prayers Field (أدعية للجنود) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="block text-sm font-medium text-stone-100">
                أدعية للجنود (اختر دعاءً لإضافته مباشرة أو اكتب عبارتك أدناه)
              </span>
              {message && (
                <button
                  type="button"
                  onClick={() => setMessage('')}
                  className="text-xs text-stone-400 hover:text-stone-200 underline underline-offset-4 cursor-pointer"
                >
                  مسح النص
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {SOLDIER_PRAYERS.map((prayer, idx) => {
                const selected = message.trim() === prayer;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPrayer(prayer)}
                    aria-pressed={selected}
                    className={`text-right rounded-lg border px-4 py-3 text-xs sm:text-sm leading-relaxed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                      selected
                        ? 'bg-emerald-900/70 border-amber-400 text-white'
                        : 'bg-slate-900/70 border-white/15 text-stone-200 hover:bg-slate-900 hover:border-white/30'
                    }`}
                  >
                    {prayer}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message Textarea */}
          <div>
            <div className="flex items-center justify-between gap-4 mb-2">
              <label
                htmlFor="greeting-message"
                className="block text-sm font-medium text-stone-100"
              >
                كلمة الفخر والاعتزاز أو الدعاء المختار
              </label>
              <span className="text-xs text-stone-400 tabular-nums">
                {message.trim().length} / {MESSAGE_MAX}
              </span>
            </div>
            <textarea
              id="greeting-message"
              rows={4}
              required
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errorText) setErrorText(null);
                if (successText) setSuccessText(null);
              }}
              placeholder="اختر دعاءً من خانة الأدعية أعلاه أو اكتب عبارات الفخر والاعتزاز بحماة الوطن..."
              className="w-full rounded-lg bg-slate-900/85 border border-white/20 px-4 py-3 text-sm sm:text-base text-white placeholder:text-stone-400 leading-relaxed focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors resize-y"
            />
          </div>

          {/* Card Style & Submit Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-stone-200">
                لون البطاقة:
              </span>
              <div
                role="radiogroup"
                aria-label="لون البطاقة"
                className="flex flex-wrap items-center gap-2"
              >
                {CARD_STYLES.map((style) => {
                  const active = cardStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCardStyle(style)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                        active
                          ? 'bg-slate-800 border-amber-400 text-white'
                          : 'bg-slate-900/70 border-white/15 text-stone-300 hover:border-white/30'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-sm border ${STYLE_SWATCH_CLASSES[style]}`}
                        aria-hidden="true"
                      />
                      <span>{CARD_STYLE_LABELS[style]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:bg-emerald-900 disabled:text-stone-300 text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جارٍ إضافة البطاقة...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>إضافة البطاقة إلى الجدار</span>
                </>
              )}
            </button>
          </div>

          {/* Status Messages (explicit icon + text) */}
          {errorText && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-lg bg-red-950/75 border border-red-400/40 px-4 py-3 text-sm text-red-100"
            >
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {successText && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-lg bg-emerald-950/80 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-100"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{successText}</span>
            </div>
          )}
        </form>

        {/* Live Card Preview */}
        <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-24">
          <div className="flex items-center justify-between text-xs sm:text-sm text-stone-300">
            <span className="font-medium">معاينة البطاقة ({CARD_STYLE_LABELS[cardStyle]})</span>
            <span className="text-stone-400">تتغيّر فور اختيار اللون</span>
          </div>
          <GreetingCardItem
            card={previewCard}
            isAdmin={false}
            isPreview
          />
        </aside>
      </div>
    </section>
  );
};
