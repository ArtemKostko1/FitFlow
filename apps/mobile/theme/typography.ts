import type { TextStyle } from 'react-native';

export const typography = {
  heading: { fontSize: 24, fontWeight: '700', lineHeight: 32 },
  subtitle: { fontSize: 18, fontWeight: '600', lineHeight: 24 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  timer: { fontSize: 48, fontWeight: '700', lineHeight: 64 },
} satisfies Record<string, TextStyle>;
