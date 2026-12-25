// Qo'llab-quvvatlanadigan tillar.
// Yangi til: shu yerga qo'shing va words.js yoki extra.js ga tarjimalarini yozing.
export const LANGS = {
  en: { name: 'English', code: 'EN', speech: 'en-US', special: [] },
  uz: { name: 'O‘zbekcha', code: 'UZ', speech: 'uz-UZ', special: ['‘', 'ʼ'] },
  ru: { name: 'Русский', code: 'RU', speech: 'ru-RU', special: ['ё', 'й', 'ъ', 'ь'] },
  de: { name: 'Deutsch', code: 'DE', speech: 'de-DE', special: ['ä', 'ö', 'ü', 'ß'] },
  tr: { name: 'Türkçe', code: 'TR', speech: 'tr-TR', special: ['ç', 'ğ', 'ı', 'ö', 'ş', 'ü'] },
  fr: { name: 'Français', code: 'FR', speech: 'fr-FR', special: ['é', 'è', 'ê', 'à', 'ç', 'œ', 'î'] },
  es: { name: 'Español', code: 'ES', speech: 'es-ES', special: ['á', 'é', 'í', 'ó', 'ú', 'ñ'] },
  it: { name: 'Italiano', code: 'IT', speech: 'it-IT', special: ['à', 'è', 'é', 'ì', 'ò', 'ù'] },
  pt: { name: 'Português', code: 'PT', speech: 'pt-BR', special: ['ã', 'õ', 'á', 'â', 'é', 'ê', 'ç', 'ó', 'ô'] },
  uk: { name: 'Українська', code: 'UK', speech: 'uk-UA', special: ['є', 'і', 'ї', 'ґ', '’'] },
  pl: { name: 'Polski', code: 'PL', speech: 'pl-PL', special: ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'] },
  kk: { name: 'Қазақша', code: 'KK', speech: 'kk-KZ', special: ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'һ', 'і'] },
  az: { name: 'Azərbaycanca', code: 'AZ', speech: 'az-AZ', special: ['ə', 'ç', 'ğ', 'ı', 'ö', 'ş', 'ü'] },
  ar: { name: 'العربية', code: 'AR', speech: 'ar-SA', special: [], rtl: true },
  fa: { name: 'فارسی', code: 'FA', speech: 'fa-IR', special: [], rtl: true },
  hi: { name: 'हिन्दी', code: 'HI', speech: 'hi-IN', special: [] },
  zh: { name: '中文', code: 'ZH', speech: 'zh-CN', special: [] },
  ja: { name: '日本語', code: 'JA', speech: 'ja-JP', special: [] },
  ko: { name: '한국어', code: 'KO', speech: 'ko-KR', special: [] },
  in: { name: 'Bahasa Indonesia', code: 'ID', speech: 'id-ID', special: [] },
}

export const LANG_KEYS = Object.keys(LANGS)
