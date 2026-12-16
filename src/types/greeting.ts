export const SENDER_NAME_MIN = 2;
export const SENDER_NAME_MAX = 80;
export const MESSAGE_MIN = 4;
export const MESSAGE_MAX = 450;

export const SENDER_ROLES = [
  'طالبة',
  'معلمة',
  'ولي أمر',
  'إدارية',
  'ضيف',
] as const;

export type SenderRole = (typeof SENDER_ROLES)[number];

export const CARD_STYLES = ['emerald', 'gold', 'ivory'] as const;

export type CardStyle = (typeof CARD_STYLES)[number];

export const CARD_STYLE_LABELS: Record<CardStyle, string> = {
  emerald: 'أخضر الوطن',
  gold: 'ذهبي',
  ivory: 'أبيض',
};

export const SOLDIER_PRAYERS: readonly string[] = [
  'اللهم احفظ جنودنا البواسل، وسدد رميهم، وثبت أقدامهم، وانصرهم بنصرك، وردّهم إلى أهلهم سالمين غانمين.',
  'اللهم يا من بيده ملكوت كل شيء، احفظ رجال أمننا وجنودنا على الحدود وفي كل ميدان، وأحطهم بعينك التي لا تنام.',
  'اللهم بارك في جهود جنودنا الأبطال، وقوِّ عزائمهم، واجعلهم حصناً منيعاً لوطننا الغالي ومقدساته.',
  'اللهم احفظ صقورنا البواسل في السماء وجنودنا على الثغور، ووفقهم لما فيه أمن هذا الوطن واستقراره وعزّه.',
  'اللهم ارحم شهداء الواجب من جنودنا، واجعل مثواهم الفردوس الأعلى، واشفِ جرحاهم، واحفظ المرابطين منهم.',
  'اللهم أدم على بلادنا نعمة الأمن والأمان، واجزِ جنودنا المرابطين خير الجزاء على تضحياتهم وبذلهم.',
];

export interface GreetingCard {
  id: string;
  senderName: string;
  senderRole: SenderRole;
  message: string;
  cardStyle: CardStyle;
  isPublished: boolean;
  createdAtMs: number;
}

export interface NewGreetingInput {
  senderName: string;
  senderRole: SenderRole;
  message: string;
  cardStyle: CardStyle;
}

export function validateGreetingInput(input: NewGreetingInput): string | null {
  const name = input.senderName.trim();
  const msg = input.message.trim();

  if (name.length < SENDER_NAME_MIN) {
    return `يرجى كتابة الاسم (${SENDER_NAME_MIN} أحرف على الأقل).`;
  }
  if (name.length > SENDER_NAME_MAX) {
    return `الاسم يجب ألا يتجاوز ${SENDER_NAME_MAX} حرفاً.`;
  }
  if (!SENDER_ROLES.includes(input.senderRole)) {
    return 'يرجى اختيار الصفة المناسبة.';
  }
  if (!CARD_STYLES.includes(input.cardStyle)) {
    return 'يرجى اختيار تصميم البطاقة.';
  }
  if (msg.length < MESSAGE_MIN) {
    return `يرجى كتابة كلمة لا تقل عن ${MESSAGE_MIN} أحرف.`;
  }
  if (msg.length > MESSAGE_MAX) {
    return `الكلمة يجب ألا تتجاوز ${MESSAGE_MAX} حرفاً.`;
  }
  return null;
}
