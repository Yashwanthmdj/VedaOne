export const TRADITION_IDS = [
  'telugu-smarta',
  'sri-vaishnava',
  'madhva',
  'shaiva',
  'shakta',
  'prefer-not-to-say',
] as const;

export type TraditionId = (typeof TRADITION_IDS)[number];

export const TRADITIONS: readonly { id: TraditionId; labelKey: `tradition.${TraditionId}` }[] = [
  { id: 'telugu-smarta', labelKey: 'tradition.telugu-smarta' },
  { id: 'sri-vaishnava', labelKey: 'tradition.sri-vaishnava' },
  { id: 'madhva', labelKey: 'tradition.madhva' },
  { id: 'shaiva', labelKey: 'tradition.shaiva' },
  { id: 'shakta', labelKey: 'tradition.shakta' },
  { id: 'prefer-not-to-say', labelKey: 'tradition.prefer-not-to-say' },
];
