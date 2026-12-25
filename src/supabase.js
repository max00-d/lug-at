import { createClient } from '@supabase/supabase-js'

// Publishable (ochiq) kalit — brauzerda ishlatish uchun mo'ljallangan, xavfsizlik RLS qoidalarida.
// Boshqa loyihaga ulash uchun .env faylida VITE_SUPABASE_URL va VITE_SUPABASE_KEY ni o'zgartiring.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://wlevqqktjsifhjamynvs.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_Axho4t22fXwRHR73OKByFA_u_burJIi'

export const supabase = createClient(URL, KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'lugat-auth' },
})

// Admin hisobi Supabase'da oddiy foydalanuvchi sifatida turadi (is_admin = true).
// Supabase paroli kamida 6 belgi bo'lishi kerak, shuning uchun kiritilgan parolga prefiks qo'shiladi.
export const ADMIN_USER = 'yursinaliyev'
export const ADMIN_EMAIL = 'yursinaliyev@lugat-admin.app'
export const adminPassword = (pass) => `lugat-admin-${pass}`
// Admin paroli (9090) kodda ochiq yozilmagan — faqat xeshi. Admin hisobi faqat shu parol bilan yaratiladi.
export const ADMIN_HASH = '3e2e2a46'
// Oldingi parol (123123) bilan yaratilgan admin hisobi birinchi kirishda yangi parolga o'tkaziladi
export const ADMIN_OLD_PASSWORD = adminPassword('123123')

// Foydalanuvchilar nik + parol bilan kiradi. Supabase email talab qilgani uchun
// nikdan ichki email yasaymiz (foydalanuvchi uni ko'rmaydi, xat yuborilmaydi — email tasdiqlash o'chiq).
export const USER_DOMAIN = 'lugat-user.app'
export const NICK_RE = /^[a-z0-9_.]{3,20}$/
export const normNick = (nick) => (nick || '').trim().toLowerCase()
export const nickToEmail = (nick) => `${normNick(nick)}@${USER_DOMAIN}`
export const emailToNick = (email) => (email || '').split('@')[0]
export const RESERVED_NICKS = ['admin', 'administrator', ADMIN_USER, 'lugat', 'support']

// 4 xonali kirish kodi. Supabase paroli kamida 6 belgi bo'lishi kerak — koddan ichki parol yasaymiz.
export const PIN_LENGTH = 4
export const pinPassword = (pin) => `lugat-pin-${pin}`
