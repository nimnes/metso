import type { AudienceMode } from '../types'

export type GenreFilterField = 'genre_facet' | 'major_genre_str_mv' | 'topic_facet'

export type GenreFilter = {
  field: GenreFilterField
  value: string
}

export type GenreOption = {
  value: string
  labels: {
    en: string
    ru: string
  }
  finnaFilters: GenreFilter[]
  finnaSearchClause?: string
}

const genre = (value: string): GenreFilter => ({ field: 'genre_facet', value })
const majorGenre = (value: string): GenreFilter => ({ field: 'major_genre_str_mv', value })
const topic = (value: string): GenreFilter => ({ field: 'topic_facet', value })

// PIKI genres that mark a record as a children's book.
export const CHILD_BOOK_GENRES = [
  'Lastenkirjallisuus',
  'Kuvakirjat',
  'Paksulehtiset kirjat',
  'Varhaisnuorten kirjat',
  'Barnlitteratur',
  'Bilderböcker',
]

const ADULT_GENRE_OPTIONS: GenreOption[] = [
  {
    value: 'fiction',
    labels: { en: 'Fiction', ru: 'Художественная литература' },
    finnaFilters: [
      majorGenre('fiction'),
      genre('Kaunokirjallisuus'),
      genre('Romaanit'),
      genre('Skönlitteratur'),
      genre('Romaner'),
    ],
  },
  {
    value: 'young-adult',
    labels: { en: 'Young Adult', ru: 'Подростковые книги' },
    finnaFilters: [
      genre('Nuortenkirjallisuus'),
      genre('Nuorten aikuisten kirjat'),
      genre('Ungdomslitteratur'),
    ],
  },
  {
    value: 'easy-language',
    labels: { en: 'Easy language', ru: 'Книги на простом языке' },
    finnaFilters: [genre('Selkokirjat'), genre('Helppolukuiset kirjat')],
  },
  {
    value: 'classics',
    labels: { en: 'Classics', ru: 'Классика' },
    finnaFilters: [genre('Klassikot')],
  },
  {
    value: 'comics',
    labels: { en: 'Comics', ru: 'Комиксы' },
    finnaFilters: [genre('Sarjakuvat'), genre('Sarjakuvaromaanit')],
  },
  {
    value: 'graphic-novels',
    labels: { en: 'Graphic Novels', ru: 'Графические романы' },
    finnaFilters: [genre('Sarjakuvaromaanit'), genre('Sarjakuvat')],
  },
  {
    value: 'manga',
    labels: { en: 'Manga', ru: 'Манга' },
    finnaFilters: [topic('manga')],
  },
  {
    value: 'fantasy',
    labels: { en: 'Fantasy', ru: 'Фэнтези' },
    finnaFilters: [genre('Fantasiakirjallisuus')],
  },
  {
    value: 'science-fiction',
    labels: { en: 'Science Fiction', ru: 'Научная фантастика' },
    finnaFilters: [genre('Tieteiskirjallisuus'), genre('Science fiction')],
  },
  {
    value: 'cyberpunk',
    labels: { en: 'Cyberpunk', ru: 'Киберпанк' },
    finnaFilters: [],
    finnaSearchClause: 'genre_facet:"Kyberpunk" OR topic_facet:"kyberpunk"',
  },
  {
    value: 'horror',
    labels: { en: 'Horror', ru: 'Ужасы' },
    finnaFilters: [
      genre('Kauhukirjallisuus'),
      genre('Kauhuromaanit'),
    ],
  },
  {
    value: 'crime',
    labels: { en: 'Crime', ru: 'Криминальная литература' },
    finnaFilters: [
      genre('Rikoskirjallisuus'),
      genre('Rikosromaanit'),
      genre('Dekkarit'),
    ],
  },
  {
    value: 'mystery',
    labels: { en: 'Mystery', ru: 'Детективы' },
    finnaFilters: [
      genre('Salapoliisikirjallisuus'),
      genre('Jännityskirjallisuus'),
      genre('Salapoliisiromaanit'),
      genre('Dekkarit'),
    ],
  },
  {
    value: 'thriller',
    labels: { en: 'Thriller', ru: 'Триллеры' },
    finnaFilters: [
      genre('Trillerit'),
      genre('Thrillers (litteratur)'),
      genre('Jännityskirjallisuus'),
      genre('Jännitysromaanit'),
    ],
  },
  {
    value: 'suspense',
    labels: { en: 'Suspense', ru: 'Саспенс' },
    finnaFilters: [
      genre('Jännityskirjallisuus'),
      genre('Jännitysromaanit'),
    ],
  },
  {
    value: 'romance',
    labels: { en: 'Romance', ru: 'Романтика' },
    finnaFilters: [
      genre('Rakkausromaanit'),
      genre('Rakkauskirjallisuus'),
      genre('Romantiikka'),
    ],
  },
  {
    value: 'historical-fiction',
    labels: { en: 'Historical Fiction', ru: 'Исторические романы' },
    finnaFilters: [
      genre('Historialliset romaanit'),
      genre('Historialliset kertomukset'),
    ],
  },
  {
    value: 'poetry',
    labels: { en: 'Poetry', ru: 'Поэзия' },
    finnaFilters: [genre('Runot'), genre('Dikter')],
  },
  {
    value: 'humor',
    labels: { en: 'Humor & Comedy', ru: 'Юмор и комедия' },
    finnaFilters: [
      genre('Huumori'),
      genre('Huumorikirjallisuus'),
      genre('Satiiri'),
    ],
  },
  {
    value: 'chick-lit',
    labels: { en: 'Chick-lit', ru: 'Женская проза' },
    finnaFilters: [genre('Chick lit'), genre('Viihdekirjallisuus')],
  },
  {
    value: 'biography',
    labels: { en: 'Biography', ru: 'Биографии' },
    finnaFilters: [
      genre('Elämäkerrat'),
      genre('Omaelämäkerrat'),
      genre('Biografier'),
    ],
  },
  {
    value: 'memoir',
    labels: { en: 'Memoir', ru: 'Мемуары' },
    finnaFilters: [
      genre('Muistelmat'),
      genre('Memoarer'),
      genre('Omaelämäkerrat'),
      genre('Päiväkirjat'),
    ],
  },
  {
    value: 'nonfiction',
    labels: { en: 'Nonfiction', ru: 'Нон-фикшн' },
    finnaFilters: [majorGenre('nonfiction')],
  },
  {
    value: 'art',
    labels: { en: 'Art', ru: 'Искусство' },
    finnaFilters: [
      topic('taide'),
      topic('taiteilijat'),
      topic('kuvataide'),
      topic('maalaustaide'),
      topic('taidemaalarit'),
      topic('kuvataiteilijat'),
      topic('kuvateokset'),
      topic('kuvanveisto'),
      topic('kuvanveistäjät'),
      topic('valokuvataide'),
      topic('taidehistoria'),
      topic('taideteollisuus'),
      topic('taidekasvatus'),
    ],
  },
  {
    value: 'business',
    labels: { en: 'Business', ru: 'Бизнес' },
    finnaFilters: [
      topic('liiketalous'),
      topic('yritykset'),
      topic('yrittäjyys'),
      topic('johtaminen'),
      topic('talous'),
      topic('markkinointi'),
      topic('yritystoiminta'),
      topic('kauppa'),
      topic('liikkeenjohto'),
      topic('johtajuus'),
    ],
  },
  {
    value: 'history',
    labels: { en: 'History', ru: 'История' },
    finnaFilters: [
      topic('historia'),
      topic('kulttuurihistoria'),
      topic('sotahistoria'),
      topic('poliittinen historia'),
      topic('maailmanhistoria'),
    ],
  },
  {
    value: 'music',
    labels: { en: 'Music', ru: 'Музыка' },
    finnaFilters: [
      majorGenre('music'),
      topic('musiikki'),
      topic('muusikot'),
      topic('rock'),
      topic('musiikkikulttuuri'),
    ],
  },
  {
    value: 'philosophy',
    labels: { en: 'Philosophy', ru: 'Философия' },
    finnaFilters: [
      topic('filosofia'),
      topic('filosofit'),
      topic('etiikka'),
    ],
  },
  {
    value: 'psychology',
    labels: { en: 'Psychology', ru: 'Психология' },
    finnaFilters: [
      topic('psykologia'),
      topic('psykoterapia'),
      topic('kehityspsykologia'),
      topic('sosiaalipsykologia'),
      topic('tunteet'),
    ],
  },
  {
    value: 'religion',
    labels: { en: 'Religion', ru: 'Религия' },
    finnaFilters: [topic('uskonto'), topic('uskonnot'), topic('kristinusko'), topic('islam'), topic('buddhalaisuus')],
  },
  {
    value: 'science',
    labels: { en: 'Science', ru: 'Наука' },
    finnaFilters: [topic('tiede'), topic('luonnontieteet'), topic('fysiikka'), topic('kemia'), topic('biologia'), topic('matematiikka'), topic('geologia'), topic('tekniikka'), topic('teknologia')],
  },
  {
    value: 'spirituality',
    labels: { en: 'Spirituality', ru: 'Духовность' },
    finnaFilters: [topic('henkisyys'), topic('spiritualiteetti')],
  },
  {
    value: 'sports',
    labels: { en: 'Sports', ru: 'Спорт' },
    finnaFilters: [
      topic('urheilu'),
      topic('liikunta'),
      topic('jalkapallo'),
      topic('jääkiekko'),
      topic('urheilijat'),
      topic('yleisurheilu'),
      topic('tennis'),
      topic('koripallo'),
      topic('hiihto'),
      topic('olympialaiset'),
      topic('uinti'),
      topic('golf'),
      topic('moottoriurheilu'),
      topic('nyrkkeily'),
      topic('paini'),
      topic('voimistelu'),
      topic('pyöräily'),
      topic('ratsastus'),
      topic('lentopallo'),
      topic('käsipallo'),
      topic('baseball'),
      topic('soutu'),
      topic('luistelu'),
      topic('purjehdus'),
      topic('veneily'),
    ],
  },
  {
    value: 'self-help',
    labels: { en: 'Self Help', ru: 'Саморазвитие' },
    finnaFilters: [genre('Elämäntaito-oppaat')],
  },
  {
    value: 'cookbooks',
    labels: { en: 'Cookbooks', ru: 'Кулинария и рецепты' },
    finnaFilters: [genre('Keittokirjat'), genre('Ruokaohjeet')],
  },
  {
    value: 'crafts',
    labels: { en: 'Crafts', ru: 'Рукоделие' },
    finnaFilters: [genre('Käsityöohjeet')],
  },
  {
    value: 'travel',
    labels: { en: 'Travel', ru: 'Путешествия' },
    finnaFilters: [
      genre('Matkaoppaat'),
      genre('Matkakertomukset'),
      topic('matkailu'),
    ],
  },
  {
    value: 'expeditions-exploration',
    labels: { en: 'Expeditions & Exploration', ru: 'Экспедиции и исследования' },
    finnaFilters: [],
    finnaSearchClause: 'major_genre_str_mv:"nonfiction" AND (topic_facet:"tutkimusmatkat" OR topic_facet:"naparetket")',
  },
  {
    value: 'short-stories',
    labels: { en: 'Short Stories', ru: 'Рассказы' },
    finnaFilters: [genre('Novellit'), genre('Noveller')],
  },
  {
    value: 'plays',
    labels: { en: 'Plays', ru: 'Пьесы' },
    finnaFilters: [genre('Näytelmät')],
  },
  {
    value: 'essays',
    labels: { en: 'Essays', ru: 'Эссе' },
    finnaFilters: [genre('Esseet')],
  },
  {
    value: 'adventure',
    labels: { en: 'Adventure', ru: 'Приключения' },
    finnaFilters: [genre('Seikkailukirjallisuus'), genre('Seikkailuromaanit')],
  },
  {
    value: 'war',
    labels: { en: 'War', ru: 'Военная литература' },
    finnaFilters: [genre('Sotakirjallisuus'), genre('Sotaromaanit')],
  },
  {
    value: 'true-crime',
    labels: { en: 'True Crime', ru: 'Реальные преступления' },
    finnaFilters: [genre('True crime'), topic('true crime')],
  },
  {
    value: 'health',
    labels: { en: 'Health & Wellbeing', ru: 'Здоровье' },
    finnaFilters: [topic('terveys'), topic('hyvinvointi'), topic('ravitsemus'), topic('mielenterveys')],
  },
  {
    value: 'parenting',
    labels: { en: 'Parenting', ru: 'Родителям' },
    finnaFilters: [topic('vanhemmuus'), topic('lastenhoito'), topic('kasvatus')],
  },
  {
    value: 'nature',
    labels: { en: 'Nature & Gardening', ru: 'Природа и сад' },
    finnaFilters: [topic('luonto'), topic('eläimet'), topic('kasvit'), topic('puutarhanhoito')],
  },
  {
    value: 'society',
    labels: { en: 'Society & Politics', ru: 'Общество и политика' },
    finnaFilters: [topic('yhteiskunta'), topic('politiikka'), topic('yhteiskuntapolitiikka')],
  },
  {
    value: 'languages',
    labels: { en: 'Language Learning', ru: 'Изучение языков' },
    finnaFilters: [topic('kielen oppiminen'), topic('kielten opiskelu'), topic('kielenopiskelu')],
  },
  {
    value: 'computing',
    labels: { en: 'Computing', ru: 'Компьютеры и IT' },
    finnaFilters: [topic('tietotekniikka'), topic('ohjelmointi'), topic('tekoäly')],
  },
]

const CHILD_GENRE_OPTIONS: GenreOption[] = [
  {
    value: 'picture-books',
    labels: { en: 'Picture books', ru: 'Книжки с картинками' },
    finnaFilters: [genre('Kuvakirjat'), genre('Bilderböcker')],
  },
  {
    value: 'board-books',
    labels: { en: 'Board books', ru: 'Книги для малышей' },
    finnaFilters: [genre('Paksulehtiset kirjat')],
  },
  {
    value: 'fairy-tales',
    labels: { en: 'Fairy tales', ru: 'Сказки' },
    finnaFilters: [genre('Sadut'), genre('Satukirjat'), genre('Kansansadut'), genre('Sagor')],
  },
  {
    value: 'early-readers',
    labels: { en: 'Early readers', ru: 'Первое чтение' },
    finnaFilters: [genre('Helppolukuiset kirjat')],
  },
  {
    value: 'middle-grade',
    labels: { en: 'Ages 9–12', ru: 'Книги для 9–12 лет' },
    finnaFilters: [genre('Varhaisnuorten kirjat')],
  },
  {
    value: 'adventure',
    labels: { en: 'Adventure', ru: 'Приключения' },
    finnaFilters: [genre('Seikkailukirjallisuus'), genre('Seikkailuromaanit')],
  },
  {
    value: 'fantasy',
    labels: { en: 'Fantasy', ru: 'Фэнтези' },
    finnaFilters: [genre('Fantasiakirjallisuus')],
  },
  {
    value: 'science-fiction',
    labels: { en: 'Science Fiction', ru: 'Научная фантастика' },
    finnaFilters: [genre('Tieteiskirjallisuus'), genre('Science fiction')],
  },
  {
    value: 'mystery',
    labels: { en: 'Mystery', ru: 'Детективы' },
    finnaFilters: [genre('Salapoliisikirjallisuus'), genre('Salapoliisiromaanit'), genre('Jännityskirjallisuus'), genre('Rikoskirjallisuus'), genre('Dekkarit')],
  },
  {
    value: 'horror',
    labels: { en: 'Scary stories', ru: 'Страшные истории' },
    finnaFilters: [genre('Kauhukirjallisuus')],
  },
  {
    value: 'animals',
    labels: { en: 'Animals', ru: 'О животных' },
    finnaFilters: [genre('Eläinkirjat'), genre('Eläinsadut'), topic('eläimet'), topic('koirat'), topic('kissat'), topic('hevoset'), topic('dinosaurukset')],
  },
  {
    value: 'humor',
    labels: { en: 'Humor', ru: 'Юмор' },
    finnaFilters: [genre('Huumori'), genre('Huumorikirjallisuus')],
  },
  {
    value: 'poetry',
    labels: { en: 'Poems & rhymes', ru: 'Стихи и потешки' },
    finnaFilters: [genre('Runot'), genre('Lastenrunot'), genre('Lorut'), genre('Dikter')],
  },
  {
    value: 'comics',
    labels: { en: 'Comics', ru: 'Комиксы' },
    finnaFilters: [genre('Sarjakuvat'), genre('Sarjakuvaromaanit')],
  },
  {
    value: 'manga',
    labels: { en: 'Manga', ru: 'Манга' },
    finnaFilters: [topic('manga')],
  },
  {
    value: 'nonfiction',
    labels: { en: 'Nonfiction', ru: 'Познавательные книги' },
    finnaFilters: [majorGenre('nonfiction')],
  },
  {
    value: 'easy-language',
    labels: { en: 'Easy language', ru: 'Книги на простом языке' },
    finnaFilters: [genre('Selkokirjat')],
  },
]

export function getGenreOptions(audience: AudienceMode): GenreOption[] {
  return audience === 'child' ? CHILD_GENRE_OPTIONS : ADULT_GENRE_OPTIONS
}
