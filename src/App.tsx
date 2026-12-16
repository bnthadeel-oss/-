import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { Loader2, MessageSquarePlus, Search, ShieldCheck, ShieldOff } from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  CARD_STYLES,
  GreetingCard,
  NewGreetingInput,
  SENDER_ROLES,
  SenderRole,
} from './types/greeting';
import { Header } from './components/Header';
import { GreetingForm } from './components/GreetingForm';
import { GreetingCardItem } from './components/GreetingCardItem';

const MAIN_BG_IMAGE = '/assets/aistudio/______________129c9aa0.jpg';
const PORTRAIT_IMAGE = '/assets/aistudio/_____2_b7452a57.jpg';

export default function App() {
  const [cards, setCards] = useState<GreetingCard[]>([]);
  const [loadingWall, setLoadingWall] = useState(true);
  const [wallError, setWallError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<SenderRole | 'الكل'>('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [hasEntered, setHasEntered] = useState(false);

  const [bgFailed, setBgFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const isAdmin = useMemo(() => {
    return Boolean(
      currentUser &&
        currentUser.email === ADMIN_EMAIL &&
        currentUser.emailVerified,
    );
  }, [currentUser]);

  // Track Firebase Auth readiness
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Subscribe to published greeting cards from Firestore
  useEffect(() => {
    if (!authReady) return;

    const greetingsPath = 'greetings';
    const liveQuery = query(
      collection(db, greetingsPath),
      where('isPublished', '==', true),
      limit(200),
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const nextCards: GreetingCard[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt;
          let createdAtMs = Date.now();
          if (ts instanceof Timestamp) {
            createdAtMs = ts.toMillis();
          } else if (ts && typeof ts.toMillis === 'function') {
            createdAtMs = ts.toMillis();
          }

          const rawRole = String(data.senderRole ?? 'طالبة');
          const senderRole: SenderRole = SENDER_ROLES.includes(rawRole as SenderRole)
            ? (rawRole as SenderRole)
            : 'طالبة';

          const rawStyle = String(data.cardStyle ?? 'emerald');
          const cardStyle = CARD_STYLES.includes(rawStyle as (typeof CARD_STYLES)[number])
            ? (rawStyle as (typeof CARD_STYLES)[number])
            : 'emerald';

          return {
            id: docSnap.id,
            senderName: String(data.senderName ?? ''),
            senderRole,
            message: String(data.message ?? ''),
            cardStyle,
            isPublished: Boolean(data.isPublished),
            createdAtMs,
          };
        });

        nextCards.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCards(nextCards);
        setLoadingWall(false);
        setWallError(null);
      },
      (error) => {
        setLoadingWall(false);
        setWallError('تعذر تحميل البطاقات حالياً، يرجى تحديث الصفحة.');
        handleFirestoreError(error, OperationType.LIST, greetingsPath);
      },
    );

    return unsubscribe;
  }, [authReady]);

  const scrollToCompose = () => {
    const el = document.getElementById('compose-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 300);
  };

  const handleEnterWall = () => {
    setHasEntered(true);
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      nameInputRef.current?.focus();
    }, 120);
  };

  const handlePublishGreeting = async (input: NewGreetingInput) => {
    const greetingsPath = 'greetings';
    try {
      await addDoc(collection(db, greetingsPath), {
        senderName: input.senderName,
        senderRole: input.senderRole,
        message: input.message,
        cardStyle: input.cardStyle,
        isPublished: true,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, greetingsPath);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!isAdmin) return;
    const cardPath = `greetings/${cardId}`;
    try {
      await deleteDoc(doc(db, 'greetings', cardId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, cardPath);
    }
  };

  const handleAdminAuth = async () => {
    setAuthBusy(true);
    try {
      if (currentUser) {
        await signOut(auth);
      } else {
        await signInWithPopup(auth, googleProvider);
      }
    } catch (error) {
      console.error('Authentication action failed:', error);
    } finally {
      setAuthBusy(false);
    }
  };

  const filteredCards = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return cards.filter((card) => {
      if (roleFilter !== 'الكل' && card.senderRole !== roleFilter) {
        return false;
      }
      if (!term) return true;
      return (
        card.senderName.toLowerCase().includes(term) ||
        card.message.toLowerCase().includes(term) ||
        card.senderRole.toLowerCase().includes(term)
      );
    });
  }, [cards, roleFilter, searchQuery]);

  return (
    <div id="top" className="relative min-h-screen flex flex-col text-stone-100">
      {/* Main Background Image with Light Dark Overlay for Text Legibility */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950" aria-hidden="true">
        {!bgFailed ? (
          <img
            src={MAIN_BG_IMAGE}
            alt="خلفية جدار العز - صقور الوطن وطائرة مقاتلة سعودية عند الغروب"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900" />
        )}
        <div className="absolute inset-0 bg-slate-950/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/40 to-slate-950/85" />
      </div>

      {/* Top Bar Header */}
      <Header
        hasEntered={hasEntered}
        onActionClick={hasEntered ? scrollToCompose : handleEnterWall}
      />

      {/* Main Content */}
      {!hasEntered ? (
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center">
          <section
            aria-labelledby="opening-heading"
            className="w-full max-w-3xl bg-slate-950/65 backdrop-blur-md border border-white/15 rounded-2xl px-7 py-12 sm:px-14 sm:py-16 text-center space-y-7 shadow-2xl"
          >
            <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide">
              ابتدائية العش · جدار العز
            </p>

            <div className="space-y-4">
              <h1
                id="opening-heading"
                className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight [text-wrap:balance]"
              >
                يامال العز
              </h1>
              <p className="text-lg sm:text-2xl text-amber-200 font-medium leading-relaxed [text-wrap:balance]">
                يامال العز نرددها..وجنودنا تجسدها
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleEnterWall}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-base sm:text-lg font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              >
                <span>أدخل جدار العز</span>
              </button>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-stone-300">
              <span>
                <span className="text-stone-400">مديرة المدرسة: </span>
                <strong className="font-semibold text-white">أ. مها الرشيدي</strong>
              </span>
              <span className="text-stone-500 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span>
                <span className="text-stone-400">الموجهة الطلابية: </span>
                <strong className="font-semibold text-white">أ. العنود العمري</strong>
              </span>
            </div>
          </section>
        </main>
      ) : (
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
          {/* Compose Form Immediately Available Upon Entering */}
          <GreetingForm
            onSubmitGreeting={handlePublishGreeting}
            nameInputRef={nameInputRef}
          />

          {/* Hero Split Section */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center bg-slate-950/65 backdrop-blur-md border border-white/15 rounded-xl p-7 sm:p-10 space-y-6">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-amber-300 tracking-wide">
                  يامال العز نرددها..وجنودنا تجسدها
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight [text-wrap:balance]">
                  جدار العز - ابتدائية العش
                </h1>
                <p className="text-base sm:text-lg text-stone-200 leading-relaxed max-w-2xl">
                  مساحة تفاعلية تجمع عبارات الفخر والوفاء من طالبات ابتدائية العش ومنسوباتها وأولياء الأمور، تخليداً لمشاعر الاعتزاز بالوطن وحماته.
                </p>
              </div>

              <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-200">
                <span>
                  <span className="text-stone-400">مديرة المدرسة: </span>
                  <strong className="font-semibold text-white">أ. مها الرشيدي</strong>
                </span>
                <span className="text-stone-500 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span>
                  <span className="text-stone-400">الموجهة الطلابية: </span>
                  <strong className="font-semibold text-white">أ. العنود العمري</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={scrollToCompose}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <MessageSquarePlus className="w-4 h-4 shrink-0" />
                  <span>أضف بطاقة على الجدار</span>
                </button>
                <a
                  href="#wall-section"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-white/25 bg-slate-900/60 hover:bg-slate-900/90 text-stone-100 text-sm sm:text-base font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  تصفح الجدار
                </a>
              </div>
            </div>

            <figure className="lg:col-span-5 rounded-xl overflow-hidden border border-white/15 bg-slate-950/75 backdrop-blur-sm flex flex-col">
              <div className="relative flex-1 min-h-[260px] sm:min-h-[320px] overflow-hidden">
                {!portraitFailed ? (
                  <img
                    src={PORTRAIT_IMAGE}
                    alt="طيار سعودي من صقور القوات الجوية الملكية السعودية داخل المقاتلة"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-slate-900 p-8 text-center">
                    <span className="font-display text-2xl text-amber-300">
                      صقورنا البواسل · فخر الوطن
                    </span>
                  </div>
                )}
                <div
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/90 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="px-5 py-3.5 border-t border-white/10 text-xs sm:text-sm text-stone-300 flex items-center justify-between gap-4">
                <span>حماة سماء الوطن · عزّ وفخر</span>
                <span className="text-amber-300 tabular-nums">ابتدائية العش</span>
              </figcaption>
            </figure>
          </section>

          {/* Interactive Wall Section */}
          <section id="wall-section" aria-labelledby="wall-heading" className="space-y-6">
            <div className="bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="wall-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-white"
                >
                  بطاقات على الجدار
                </h2>
                <p className="text-xs sm:text-sm text-stone-300 tabular-nums">
                  إجمالي البطاقات المنشورة: {cards.length}
                </p>
              </div>

            {cards.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Role Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-900/90 border border-white/10">
                  {(['الكل', ...SENDER_ROLES] as const).map((role) => {
                    const active = roleFilter === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRoleFilter(role)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white'
                            : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <div className="relative min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث في البطاقات..."
                    aria-label="ابحث في البطاقات"
                    className="w-full rounded-lg bg-slate-900/85 border border-white/15 pr-9 pl-3 py-2 text-xs sm:text-sm text-white placeholder:text-stone-400 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Wall States */}
          {loadingWall ? (
            <div className="bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-xl p-12 text-center flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-amber-300 animate-spin" />
              <p className="text-sm text-stone-300">جارٍ تحميل بطاقات جدار العز...</p>
            </div>
          ) : wallError ? (
            <div className="bg-red-950/75 backdrop-blur-md border border-red-400/30 rounded-xl p-8 text-center text-sm text-red-100">
              {wallError}
            </div>
          ) : cards.length === 0 ? (
            <div className="bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-xl p-10 sm:p-14 text-center space-y-4">
              <h3 className="font-display text-2xl font-bold text-white">
                لا توجد بطاقات على الجدار بعد
              </h3>
              <p className="text-sm sm:text-base text-stone-300 max-w-lg mx-auto leading-relaxed">
                كن أول من يسطّر مشاعر الفخر والاعتزاز على جدار العز لابتدائية العش عبر النموذج أعلاه، وستظهر بطاقتك هنا مباشرةً.
              </p>
              <div>
                <button
                  type="button"
                  onClick={scrollToCompose}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>اكتب أول بطاقة على الجدار</span>
                </button>
              </div>
            </div>
          ) : filteredCards.length === 0 ? (
            <div className="bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-xl p-10 text-center space-y-3">
              <p className="text-base text-stone-200">
                لا توجد بطاقات مطابقة لخيار البحث أو التصفية المحدد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRoleFilter('الكل');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg border border-white/20 text-xs sm:text-sm text-stone-200 hover:bg-slate-900 cursor-pointer"
              >
                عرض جميع البطاقات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCards.map((card) => (
                <GreetingCardItem
                  key={card.id}
                  card={card}
                  isAdmin={isAdmin}
                  onDeleteCard={handleDeleteCard}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      )}

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-white/15 bg-slate-950/85 backdrop-blur-md">
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center gap-4 text-xs sm:text-sm text-stone-300 ${
            currentUser || (typeof window !== 'undefined' && window.location.search.includes('admin=1'))
              ? 'justify-between'
              : 'justify-center'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-center sm:text-right">
            <span className="font-semibold text-white">جدار العز - ابتدائية العش</span>
            <span className="text-stone-500" aria-hidden="true">
              ·
            </span>
            <span>مديرة المدرسة: أ. مها الرشيدي</span>
            <span className="text-stone-500" aria-hidden="true">
              ·
            </span>
            <span>الموجهة الطلابية: أ. العنود العمري</span>
          </div>

          {(currentUser ||
            (typeof window !== 'undefined' &&
              window.location.search.includes('admin=1'))) && (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleAdminAuth}
              className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              {currentUser ? (
                <>
                  <ShieldOff className="w-3.5 h-3.5" />
                  <span>
                    {isAdmin ? 'تسجيل خروج الإدارة' : 'تسجيل الخروج'}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>دخول الإدارة</span>
                </>
              )}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
