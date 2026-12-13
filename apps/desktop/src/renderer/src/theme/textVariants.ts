import fonts from './fonts';

const textVariants = {
  heading: { fontSize: '28px', fontWeight: 600, lineHeight: '36px', letterSpacing: '-0.01em' },
  title: { fontSize: '20px', fontWeight: 600, lineHeight: '28px' },
  subtitle: { fontSize: '16px', fontWeight: 500, lineHeight: '24px' },
  quote: { fontSize: '16px', fontWeight: 400, lineHeight: '24px', fontFamily: fonts.reading },
  body: { fontSize: '14px', fontWeight: 400, lineHeight: '20px' },
  bodyMedium: { fontSize: '14px', fontWeight: 500, lineHeight: '20px' },
  caption: { fontSize: '12px', fontWeight: 400, lineHeight: '16px' },
  mono: { fontSize: '12px', fontWeight: 400, lineHeight: '20px', fontFamily: fonts.mono },
  keycap: { fontSize: '12px', fontWeight: 500, lineHeight: '16px' },
} as const;

export default textVariants;
