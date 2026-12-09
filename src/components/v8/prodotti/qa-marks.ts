/** Segni "D./R." delle domande e risposte della v8, per lingua (convenzione di ogni lingua). */
const MARKS: Record<string, [string, string]> = {
  it: ['D.', 'R.'], en: ['Q.', 'A.'], de: ['F.', 'A.'], fr: ['Q.', 'R.'], es: ['P.', 'R.'], pt: ['P.', 'R.'],
  nl: ['V.', 'A.'], da: ['Sp.', 'Sv.'], sv: ['F.', 'S.'], nb: ['S.', 'S.'], el: ['Ε.', 'Α.'],
};
export function qaMarks(locale: string): [string, string] {
  return MARKS[locale] ?? MARKS[locale.split('-')[0]] ?? MARKS.en;
}
