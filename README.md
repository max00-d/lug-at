# Lug‘at — o‘ynab so‘z yodlash

Backendsiz, faqat React (Vite) bilan yozilgan ko‘p tilli lug‘at ilovasi. Barcha natijalar brauzerning `localStorage` xotirasida saqlanadi.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ papkasiga tayyor sayt (istalgan static hostingga joylash mumkin)
```

## Imkoniyatlar

- **20 til**: English, O‘zbekcha, Русский, Deutsch, Türkçe, Français, Español, Italiano, Português, Українська, Polski, Қазақша, Azərbaycanca, العربية, فارسی, हिन्दी, 中文, 日本語, 한국어, Bahasa Indonesia — istalgan juftlikda.
- **11 mavzu**, ~120 so‘z + **o‘z so‘zlaringizni qo‘shish**.
- **8 ta o‘yin**: Kartochkalar, Viktorina (3 jon + kombo), Juftlash, Xotira, Yozish, Harf yig‘ish, Tezkor (60 soniya), Tinglash.
- XP, darajalar, kunlik maqsad, ketma-ket kunlar (streak), har bir o‘yin rekordi.
- So‘zlarni talaffuz qilish (brauzerning Speech API), ovoz effektlari (WebAudio).
- Zaif so‘zlar ko‘proq chiqadi (oddiy takrorlash tizimi).
- Interfeys tili: o‘zbek / rus / ingliz.

## Kengaytirish

- **Yangi so‘z**: `src/data/words.js` ga qator qo‘shing.
- **Yangi til**: `src/data/languages.js` ga til qo‘shing, `src/data/extra.js` dagi `EXTRA_COLS` ga kodini va har bir qatorga tarjimasini yozing.
- **Yangi o‘yin**: `src/games/` da komponent yozing va `src/games/index.js` ga qo‘shing.

## Supabase (bulutda saqlash)

Hisoblar va natijalar Supabase'da saqlanadi. Ishga tushirishdan oldin bir marta:

1. **Jadvalni yarating:** Supabase Dashboard → **SQL Editor** → New query → `supabase/schema.sql` faylini to'liq qo'yib **Run** bosing.
2. **Email tasdiqlashni o'chiring:** Dashboard → **Authentication** → **Sign In / Providers** → **Email** → **Confirm email** ni o'chirib, **Save** bosing.
3. **Admin hisobini darhol yarating:** ilovada kirish ekranidagi logotipni 5 marta bosing (yoki manzilga `#admin` qo'shing), login `yursinaliyev`, parol `123123`. Birinchi kirishda admin hisobi avtomatik yaratiladi.

Boshqa Supabase loyihasiga ulash uchun `.env.example` ni `.env` ga nusxalab, qiymatlarni o'zgartiring.
