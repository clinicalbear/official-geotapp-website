/** Etichette accessibili della spunta e della croce, per lingua (le altre ricadono sull'inglese). */
export const YES_NO: Record<string, [string, string]> = {
  it: ['Sì', 'No'],
  en: ['Yes', 'No'],
  de: ['Ja', 'Nein'],
  fr: ['Oui', 'Non'],
  es: ['Sí', 'No'],
  nl: ['Ja', 'Nee'],
  pt: ['Sim', 'Não'],
  da: ['Ja', 'Nej'],
  sv: ['Ja', 'Nej'],
  nb: ['Ja', 'Nei'],
  el: ['Ναι', 'Όχι'],
  ru: ['Да', 'Нет'],
};

export function yesNo(locale: string): [string, string] {
  return YES_NO[locale] ?? YES_NO[locale.split('-')[0]] ?? YES_NO.en;
}
