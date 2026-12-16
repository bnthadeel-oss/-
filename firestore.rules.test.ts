// Security specification verification cases for firestore.rules
// Maps the 12 Dirty Dozen payloads against Firestore Security Rules invariants.

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  blockingRule: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on GreetingCard create',
    operation: 'create',
    path: '/greetings/card-001',
    payload: {
      senderName: 'سارة',
      senderRole: 'طالبة',
      message: 'دام عزك يا وطن',
      cardStyle: 'emerald',
      isPublished: true,
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: "data.keys().hasOnly(['senderName', 'senderRole', 'message', 'cardStyle', 'isPublished', 'createdAt'])",
  },
  {
    id: 2,
    name: 'Client-Spoofed createdAt timestamp',
    operation: 'create',
    path: '/greetings/card-002',
    payload: {
      senderName: 'نورة',
      senderRole: 'معلمة',
      message: 'فخرنا بوطننا لا يوصف',
      cardStyle: 'gold',
      isPublished: true,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'data.createdAt == request.time',
  },
  {
    id: 3,
    name: 'Oversized message (> 450 chars)',
    operation: 'create',
    path: '/greetings/card-003',
    payload: {
      senderName: 'أمل',
      senderRole: 'طالبة',
      message: 'أ'.repeat(500),
      cardStyle: 'ivory',
      isPublished: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'data.message.size() >= 4 && data.message.size() <= 450',
  },
  {
    id: 4,
    name: 'Under-minimum senderName (< 2 chars)',
    operation: 'create',
    path: '/greetings/card-004',
    payload: {
      senderName: 'أ',
      senderRole: 'طالبة',
      message: 'تحية إجلال وفخر',
      cardStyle: 'emerald',
      isPublished: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'data.senderName.size() >= 2 && data.senderName.size() <= 80',
  },
  {
    id: 5,
    name: 'Unauthorized senderRole enum injection',
    operation: 'create',
    path: '/greetings/card-005',
    payload: {
      senderName: 'مها',
      senderRole: 'مدير النظام',
      message: 'تحية طيبة للجميع',
      cardStyle: 'emerald',
      isPublished: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: "data.senderRole in ['طالبة', 'طالب', 'معلمة', 'ولي أمر', 'إدارية', 'ضيف']",
  },
  {
    id: 6,
    name: 'Invalid cardStyle enum',
    operation: 'create',
    path: '/greetings/card-006',
    payload: {
      senderName: 'ريم',
      senderRole: 'طالبة',
      message: 'حفظ الله بلادنا',
      cardStyle: 'purple-neon',
      isPublished: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: "data.cardStyle in ['emerald', 'gold', 'ivory']",
  },
  {
    id: 7,
    name: 'Creating hidden/unpublished card',
    operation: 'create',
    path: '/greetings/card-007',
    payload: {
      senderName: 'العنود',
      senderRole: 'إدارية',
      message: 'دام عزكم',
      cardStyle: 'gold',
      isPublished: false,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'data.isPublished == true',
  },
  {
    id: 8,
    name: 'ID poisoning with invalid characters or length',
    operation: 'create',
    path: '/greetings/invalid$id!2026',
    payload: {
      senderName: 'فهد',
      senderRole: 'ولي أمر',
      message: 'كل الفخر والاعتزاز',
      cardStyle: 'ivory',
      isPublished: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: "isValidId(cardId)",
  },
  {
    id: 9,
    name: 'Anonymous delete attempt on greeting card',
    operation: 'delete',
    path: '/greetings/card-001',
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'allow delete: if isAdmin() && isValidId(cardId)',
  },
  {
    id: 10,
    name: 'Non-admin update attempt on greeting card',
    operation: 'update',
    path: '/greetings/card-001',
    payload: {
      message: 'تم التعديل',
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'allow update: if isAdmin() && isValidId(cardId) && isValidGreeting(incoming())',
  },
  {
    id: 11,
    name: 'Self-escalation into admins collection',
    operation: 'create',
    path: '/admins/attacker-uid',
    payload: {
      role: 'admin',
    },
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'allow write: if false',
  },
  {
    id: 12,
    name: 'Unauthorized read of admins collection',
    operation: 'list',
    path: '/admins',
    expectedResult: 'PERMISSION_DENIED',
    blockingRule: 'allow read: if isSignedIn() && request.auth.uid == uid',
  },
];
