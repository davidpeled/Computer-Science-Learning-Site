/** Localization: the code asks for a message by key, and the active language's catalog answers. */
export type Locale = "en" | "ja";

const catalogs: Record<Locale, Record<string, string>> = {
  en: { greeting: "Hello, {name}", "items.one": "{count} item", "items.other": "{count} items" },
  ja: { greeting: "{name}さん、こんにちは", "items.other": "カートに{count}点" },
};

export function createTranslator(locale: Locale) {
  const rules = new Intl.PluralRules(locale);
  const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

  return {
    date: (value: Date) => new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(value),
    t: (key: string, values: Record<string, string | number> = {}) => fill(catalogs[locale][key] ?? key, values),
    plural(key: string, count: number): string {
      const message = catalogs[locale][`${key}.${rules.select(count)}`] ?? catalogs[locale][`${key}.other`];
      return fill(message ?? key, { count });
    },
  };
}
