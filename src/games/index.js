import { lazy } from 'react'

// O'yinlar kerak bo'lganda alohida yuklanadi (sayt tezroq ochiladi)
const Flashcards = lazy(() => import('./Flashcards'))
const Quiz = lazy(() => import('./Quiz'))
const Match = lazy(() => import('./Match'))
const Memory = lazy(() => import('./Memory'))
const Typing = lazy(() => import('./Typing'))
const Scramble = lazy(() => import('./Scramble'))
const Speed = lazy(() => import('./Speed'))
const Listen = lazy(() => import('./Listen'))
const Rain = lazy(() => import('./Rain'))

// unlock — o'yin qaysi darajada ochiladi (daraja = yodlangan so'zlar soni bo'yicha, max 100)
export const GAMES = [
  { id: 'flashcards', color: '#e2d4fa', component: Flashcards, min: 2, unlock: 1 },
  { id: 'quiz', color: '#fbd0d3', component: Quiz, min: 4, unlock: 1 },
  { id: 'match', color: '#c8eecf', component: Match, min: 3, unlock: 2 },
  { id: 'memory', color: '#fcebaa', component: Memory, min: 3, unlock: 4 },
  { id: 'typing', color: '#d2e2fb', component: Typing, min: 2, unlock: 6 },
  { id: 'scramble', color: '#fddcc0', component: Scramble, min: 2, unlock: 8 },
  { id: 'listen', color: '#c8eecf', component: Listen, min: 4, unlock: 11 },
  { id: 'speed', color: '#fbd0d3', component: Speed, min: 4, unlock: 15 },
  { id: 'rain', color: '#d2e2fb', component: Rain, min: 4, unlock: 20 },
]

export const isUnlocked = (game, level) => level >= game.unlock
