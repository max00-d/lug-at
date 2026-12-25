import { EXTRA, EXTRA_COLS } from './extra'
import { MORE, MORE_COLS } from './more'
import { MORE2 } from './more2'

// Ustunlar tartibi: en, uz, ru, de, tr, fr, es
const COLS = ['en', 'uz', 'ru', 'de', 'tr', 'fr', 'es']

const RAW = {
  animals: [
    ['cat', 'mushuk', 'кошка', 'Katze', 'kedi', 'chat', 'gato'],
    ['dog', 'it', 'собака', 'Hund', 'köpek', 'chien', 'perro'],
    ['horse', 'ot', 'лошадь', 'Pferd', 'at', 'cheval', 'caballo'],
    ['cow', 'sigir', 'корова', 'Kuh', 'inek', 'vache', 'vaca'],
    ['bird', 'qush', 'птица', 'Vogel', 'kuş', 'oiseau', 'pájaro'],
    ['fish', 'baliq', 'рыба', 'Fisch', 'balık', 'poisson', 'pez'],
    ['lion', 'sher', 'лев', 'Löwe', 'aslan', 'lion', 'león'],
    ['bear', 'ayiq', 'медведь', 'Bär', 'ayı', 'ours', 'oso'],
    ['rabbit', 'quyon', 'кролик', 'Kaninchen', 'tavşan', 'lapin', 'conejo'],
    ['monkey', 'maymun', 'обезьяна', 'Affe', 'maymun', 'singe', 'mono'],
    ['elephant', 'fil', 'слон', 'Elefant', 'fil', 'éléphant', 'elefante'],
    ['sheep', 'qo‘y', 'овца', 'Schaf', 'koyun', 'mouton', 'oveja'],
  ],
  food: [
    ['apple', 'olma', 'яблоко', 'Apfel', 'elma', 'pomme', 'manzana'],
    ['bread', 'non', 'хлеб', 'Brot', 'ekmek', 'pain', 'pan'],
    ['water', 'suv', 'вода', 'Wasser', 'su', 'eau', 'agua'],
    ['milk', 'sut', 'молоко', 'Milch', 'süt', 'lait', 'leche'],
    ['egg', 'tuxum', 'яйцо', 'Ei', 'yumurta', 'œuf', 'huevo'],
    ['meat', 'go‘sht', 'мясо', 'Fleisch', 'et', 'viande', 'carne'],
    ['rice', 'guruch', 'рис', 'Reis', 'pirinç', 'riz', 'arroz'],
    ['tea', 'choy', 'чай', 'Tee', 'çay', 'thé', 'té'],
    ['cheese', 'pishloq', 'сыр', 'Käse', 'peynir', 'fromage', 'queso'],
    ['grape', 'uzum', 'виноград', 'Traube', 'üzüm', 'raisin', 'uva'],
    ['melon', 'qovun', 'дыня', 'Melone', 'kavun', 'melon', 'melón'],
    ['carrot', 'sabzi', 'морковь', 'Karotte', 'havuç', 'carotte', 'zanahoria'],
  ],
  colors: [
    ['red', 'qizil', 'красный', 'rot', 'kırmızı', 'rouge', 'rojo'],
    ['blue', 'ko‘k', 'синий', 'blau', 'mavi', 'bleu', 'azul'],
    ['green', 'yashil', 'зелёный', 'grün', 'yeşil', 'vert', 'verde'],
    ['yellow', 'sariq', 'жёлтый', 'gelb', 'sarı', 'jaune', 'amarillo'],
    ['black', 'qora', 'чёрный', 'schwarz', 'siyah', 'noir', 'negro'],
    ['white', 'oq', 'белый', 'weiß', 'beyaz', 'blanc', 'blanco'],
    ['orange', 'to‘q sariq', 'оранжевый', 'orange', 'turuncu', 'orange', 'naranja'],
    ['purple', 'binafsha', 'фиолетовый', 'lila', 'mor', 'violet', 'morado'],
    ['brown', 'jigarrang', 'коричневый', 'braun', 'kahverengi', 'marron', 'marrón'],
    ['pink', 'pushti', 'розовый', 'rosa', 'pembe', 'rose', 'rosa'],
  ],
  family: [
    ['mother', 'ona', 'мать', 'Mutter', 'anne', 'mère', 'madre'],
    ['father', 'ota', 'отец', 'Vater', 'baba', 'père', 'padre'],
    ['brother', 'aka', 'брат', 'Bruder', 'erkek kardeş', 'frère', 'hermano'],
    ['sister', 'opa', 'сестра', 'Schwester', 'kız kardeş', 'sœur', 'hermana'],
    ['son', 'o‘g‘il', 'сын', 'Sohn', 'oğul', 'fils', 'hijo'],
    ['daughter', 'qiz', 'дочь', 'Tochter', 'kız', 'fille', 'hija'],
    ['grandmother', 'buvi', 'бабушка', 'Großmutter', 'büyükanne', 'grand-mère', 'abuela'],
    ['grandfather', 'bobo', 'дедушка', 'Großvater', 'büyükbaba', 'grand-père', 'abuelo'],
    ['friend', 'do‘st', 'друг', 'Freund', 'arkadaş', 'ami', 'amigo'],
    ['child', 'bola', 'ребёнок', 'Kind', 'çocuk', 'enfant', 'niño'],
  ],
  body: [
    ['head', 'bosh', 'голова', 'Kopf', 'baş', 'tête', 'cabeza'],
    ['eye', 'ko‘z', 'глаз', 'Auge', 'göz', 'œil', 'ojo'],
    ['ear', 'quloq', 'ухо', 'Ohr', 'kulak', 'oreille', 'oreja'],
    ['nose', 'burun', 'нос', 'Nase', 'burun', 'nez', 'nariz'],
    ['mouth', 'og‘iz', 'рот', 'Mund', 'ağız', 'bouche', 'boca'],
    ['hand', 'qo‘l', 'рука', 'Hand', 'el', 'main', 'mano'],
    ['foot', 'oyoq', 'нога', 'Fuß', 'ayak', 'pied', 'pie'],
    ['heart', 'yurak', 'сердце', 'Herz', 'kalp', 'cœur', 'corazón'],
    ['tooth', 'tish', 'зуб', 'Zahn', 'diş', 'dent', 'diente'],
    ['hair', 'soch', 'волосы', 'Haar', 'saç', 'cheveux', 'pelo'],
  ],
  home: [
    ['house', 'uy', 'дом', 'Haus', 'ev', 'maison', 'casa'],
    ['door', 'eshik', 'дверь', 'Tür', 'kapı', 'porte', 'puerta'],
    ['window', 'deraza', 'окно', 'Fenster', 'pencere', 'fenêtre', 'ventana'],
    ['table', 'stol', 'стол', 'Tisch', 'masa', 'table', 'mesa'],
    ['chair', 'stul', 'стул', 'Stuhl', 'sandalye', 'chaise', 'silla'],
    ['bed', 'karavot', 'кровать', 'Bett', 'yatak', 'lit', 'cama'],
    ['book', 'kitob', 'книга', 'Buch', 'kitap', 'livre', 'libro'],
    ['key', 'kalit', 'ключ', 'Schlüssel', 'anahtar', 'clé', 'llave'],
    ['phone', 'telefon', 'телефон', 'Telefon', 'telefon', 'téléphone', 'teléfono'],
    ['clock', 'soat', 'часы', 'Uhr', 'saat', 'horloge', 'reloj'],
  ],
  nature: [
    ['sun', 'quyosh', 'солнце', 'Sonne', 'güneş', 'soleil', 'sol'],
    ['moon', 'oy', 'луна', 'Mond', 'ay', 'lune', 'luna'],
    ['star', 'yulduz', 'звезда', 'Stern', 'yıldız', 'étoile', 'estrella'],
    ['tree', 'daraxt', 'дерево', 'Baum', 'ağaç', 'arbre', 'árbol'],
    ['flower', 'gul', 'цветок', 'Blume', 'çiçek', 'fleur', 'flor'],
    ['mountain', 'tog‘', 'гора', 'Berg', 'dağ', 'montagne', 'montaña'],
    ['sea', 'dengiz', 'море', 'Meer', 'deniz', 'mer', 'mar'],
    ['rain', 'yomg‘ir', 'дождь', 'Regen', 'yağmur', 'pluie', 'lluvia'],
    ['snow', 'qor', 'снег', 'Schnee', 'kar', 'neige', 'nieve'],
    ['fire', 'olov', 'огонь', 'Feuer', 'ateş', 'feu', 'fuego'],
    ['wind', 'shamol', 'ветер', 'Wind', 'rüzgar', 'vent', 'viento'],
    ['river', 'daryo', 'река', 'Fluss', 'nehir', 'rivière', 'río'],
  ],
  verbs: [
    ['eat', 'yemoq', 'есть', 'essen', 'yemek', 'manger', 'comer'],
    ['drink', 'ichmoq', 'пить', 'trinken', 'içmek', 'boire', 'beber'],
    ['sleep', 'uxlamoq', 'спать', 'schlafen', 'uyumak', 'dormir', 'dormir'],
    ['run', 'yugurmoq', 'бегать', 'laufen', 'koşmak', 'courir', 'correr'],
    ['read', 'o‘qimoq', 'читать', 'lesen', 'okumak', 'lire', 'leer'],
    ['write', 'yozmoq', 'писать', 'schreiben', 'yazmak', 'écrire', 'escribir'],
    ['speak', 'gapirmoq', 'говорить', 'sprechen', 'konuşmak', 'parler', 'hablar'],
    ['go', 'bormoq', 'идти', 'gehen', 'gitmek', 'aller', 'ir'],
    ['see', 'ko‘rmoq', 'видеть', 'sehen', 'görmek', 'voir', 'ver'],
    ['love', 'sevmoq', 'любить', 'lieben', 'sevmek', 'aimer', 'amar'],
    ['swim', 'suzmoq', 'плавать', 'schwimmen', 'yüzmek', 'nager', 'nadar'],
    ['sing', 'kuylamoq', 'петь', 'singen', 'şarkı söylemek', 'chanter', 'cantar'],
  ],
  adjectives: [
    ['big', 'katta', 'большой', 'groß', 'büyük', 'grand', 'grande'],
    ['small', 'kichik', 'маленький', 'klein', 'küçük', 'petit', 'pequeño'],
    ['good', 'yaxshi', 'хороший', 'gut', 'iyi', 'bon', 'bueno'],
    ['bad', 'yomon', 'плохой', 'schlecht', 'kötü', 'mauvais', 'malo'],
    ['hot', 'issiq', 'горячий', 'heiß', 'sıcak', 'chaud', 'caliente'],
    ['cold', 'sovuq', 'холодный', 'kalt', 'soğuk', 'froid', 'frío'],
    ['new', 'yangi', 'новый', 'neu', 'yeni', 'nouveau', 'nuevo'],
    ['old', 'eski', 'старый', 'alt', 'eski', 'vieux', 'viejo'],
    ['fast', 'tez', 'быстрый', 'schnell', 'hızlı', 'rapide', 'rápido'],
    ['slow', 'sekin', 'медленный', 'langsam', 'yavaş', 'lent', 'lento'],
    ['happy', 'xursand', 'счастливый', 'glücklich', 'mutlu', 'heureux', 'feliz'],
    ['beautiful', 'chiroyli', 'красивый', 'schön', 'güzel', 'beau', 'hermoso'],
  ],
  numbers: [
    ['one', 'bir', 'один', 'eins', 'bir', 'un', 'uno'],
    ['two', 'ikki', 'два', 'zwei', 'iki', 'deux', 'dos'],
    ['three', 'uch', 'три', 'drei', 'üç', 'trois', 'tres'],
    ['four', 'to‘rt', 'четыре', 'vier', 'dört', 'quatre', 'cuatro'],
    ['five', 'besh', 'пять', 'fünf', 'beş', 'cinq', 'cinco'],
    ['six', 'olti', 'шесть', 'sechs', 'altı', 'six', 'seis'],
    ['seven', 'yetti', 'семь', 'sieben', 'yedi', 'sept', 'siete'],
    ['eight', 'sakkiz', 'восемь', 'acht', 'sekiz', 'huit', 'ocho'],
    ['nine', 'to‘qqiz', 'девять', 'neun', 'dokuz', 'neuf', 'nueve'],
    ['ten', 'o‘n', 'десять', 'zehn', 'on', 'dix', 'diez'],
  ],
  city: [
    ['car', 'mashina', 'машина', 'Auto', 'araba', 'voiture', 'coche'],
    ['bus', 'avtobus', 'автобус', 'Bus', 'otobüs', 'bus', 'autobús'],
    ['train', 'poyezd', 'поезд', 'Zug', 'tren', 'train', 'tren'],
    ['airplane', 'samolyot', 'самолёт', 'Flugzeug', 'uçak', 'avion', 'avión'],
    ['school', 'maktab', 'школа', 'Schule', 'okul', 'école', 'escuela'],
    ['hospital', 'kasalxona', 'больница', 'Krankenhaus', 'hastane', 'hôpital', 'hospital'],
    ['shop', 'do‘kon', 'магазин', 'Geschäft', 'dükkan', 'magasin', 'tienda'],
    ['road', 'yo‘l', 'дорога', 'Straße', 'yol', 'route', 'carretera'],
    ['city', 'shahar', 'город', 'Stadt', 'şehir', 'ville', 'ciudad'],
    ['money', 'pul', 'деньги', 'Geld', 'para', 'argent', 'dinero'],
  ],
}

export const CATEGORIES = Object.keys(RAW)

const BASE = Object.entries(RAW).flatMap(([cat, rows]) =>
  rows.map((vals) => {
    const w = { id: vals[0], cat }
    COLS.forEach((lang, i) => (w[lang] = vals[i]))
    const extra = EXTRA[w.id]
    if (extra) extra.split('|').forEach((v, i) => (w[EXTRA_COLS[i]] = v))
    return w
  })
)

// Qo'shimcha so'zlar (more.js) — har bir mavzuga
const ADDED = [...Object.entries(MORE), ...Object.entries(MORE2)].flatMap(([cat, rows]) =>
  rows.map((row) => {
    const vals = row.split('|')
    const w = { id: vals[0], cat }
    MORE_COLS.forEach((lang, i) => (w[lang] = vals[i]))
    return w
  })
)

export const WORDS = [...BASE, ...ADDED]
