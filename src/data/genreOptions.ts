import type { AudienceMode } from '../types'

export type GenreFilterField = 'callnumber-label' | 'genre_facet' | 'major_genre_str_mv' | 'topic_facet'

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
// A PIKI shelf: a genre shelf such as FANTASIA, or a library class such as 85.3.
// Older records often have only this, without any genre term.
const shelf = (value: string): GenreFilter => ({ field: 'callnumber-label', value })

// PIKI genres that make a record a children's book. Do not add merged_child_boolean:
// it marks a record merged with other libraries' copies, not a book for children.
const CHILD_BOOK_GENRES = [
  'Lastenkirjallisuus',
  'Kuvakirjat',
  'Paksulehtiset kirjat',
  'Varhaisnuorten kirjat',
  'Barnlitteratur',
  'Bilderböcker',
  'Lastenromaanit',
  'Lastensarjakuvat',
  'Lastenrunot',
  'Lastenlaulut',
  'Lastennäytelmät',
  'Lorut',
  'Iltasadut',
  'Runokuvakirjat',
  'Katselukirjat',
  'Kurkistuskirjat',
  'Koskettelukirjat',
  'Tavukirjat',
  'Suuraakkoskirjat',
  'Aapiset',
  'Tyttökirjat',
  'Poikakirjat',
  'Hevoskirjat',
  'Koululaisromaanit',
  'Kuvaromaanit',
  'Saturomaanit',
  'Satukuunnelmat',
  // Teen books belong to Children mode too.
  'Nuortenkirjallisuus',
  'Nuorten aikuisten kirjat',
  'Nuortensarjakuvat',
  'Ungdomslitteratur',
]

export const CHILD_BOOK_CLAUSE = [
  // Children's shelves: L, fairy tales (85.1) and picture books (85.2).
  'callnumber-label:("L" OR "85.1" OR "85.2")',
  `genre_facet:(${CHILD_BOOK_GENRES.map((value) => `"${value}"`).join(' OR ')})`,
  'topic_facet:"nuorten aikuisten kirjat"',
  // These terms also describe language readers and studies, so they count only on fiction shelves.
  '(callnumber-first:84* AND (genre_facet:"Helppolukuiset kirjat" OR topic_facet:("helppolukuiset kirjat" OR "tyttökirjat" OR "poikakirjat" OR "hevoskirjat" OR "koululaisromaanit")))',
].join(' OR ')

const FANTASY: GenreFilter[] = [
  shelf('FANTASIA'),
  genre('Fantasiakirjallisuus'),
  genre('Romanttinen fantasiakirjallisuus'),
  genre('Miekka ja magia -kirjallisuus'),
  genre('Urbaani fantasia'),
  genre('Fantasiasarjakuvat'),
  topic('fantasiakirjallisuus'),
  topic('fantasiasarjakuvat'),
]

const SCIENCE_FICTION: GenreFilter[] = [
  shelf('SCIFI'),
  genre('Tieteiskirjallisuus'),
  genre('Science fiction'),
  genre('Dystopiat'),
  genre('Avaruusoopperat'),
  genre('Steampunk'),
  genre('Tieteissarjakuvat'),
  topic('tieteiskirjallisuus'),
]

const HORROR: GenreFilter[] = [
  shelf('KAUHU'),
  genre('Kauhukirjallisuus'),
  genre('Psykologinen kauhukirjallisuus'),
  genre('Kummitustarinat'),
  genre('Goottilaiset romaanit'),
  genre('Kauhusarjakuvat'),
  topic('kauhukirjallisuus'),
]

const MYSTERY: GenreFilter[] = [
  genre('Salapoliisikirjallisuus'),
  genre('Pehmodekkarit'),
  genre('Kovaksikeitetty rikoskirjallisuus'),
  topic('salapoliisikirjallisuus'),
]

const ADVENTURE: GenreFilter[] = [
  genre('Seikkailukirjallisuus'),
  genre('Historialliset seikkailuromaanit'),
  genre('Merikirjallisuus (kaunokirjallisuus)'),
  genre('Robinsonadit'),
  genre('Seikkailusarjakuvat'),
  topic('seikkailukirjallisuus'),
  topic('seikkailusarjakuvat'),
]

const HUMOR: GenreFilter[] = [
  shelf('HUUMORI'),
  genre('Huumori'),
  genre('Satiirit'),
  genre('Veijariromaanit'),
  genre('Vitsit'),
  genre('Kaskut'),
  genre('Pakinat'),
  genre('Sketsit'),
  topic('huumori'),
]

const COMICS: GenreFilter[] = [
  shelf('85.3'),
  genre('Sarjakuvat'),
  genre('Sarjakuvaromaanit'),
  genre('Strippisarjakuvat'),
  genre('Mangat'),
  topic('sarjakuvat'),
  topic('mangat'),
]

const MANGA: GenreFilter[] = [genre('Mangat'), topic('mangat')]

const EASY_LANGUAGE: GenreFilter[] = [genre('Selkokirjat'), topic('selkokirjat')]

const NONFICTION: GenreFilter[] = [majorGenre('nonfiction')]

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
    value: 'easy-language',
    labels: { en: 'Easy language', ru: 'Книги на простом языке' },
    finnaFilters: EASY_LANGUAGE,
  },
  {
    value: 'classics',
    labels: { en: 'Classics', ru: 'Классика' },
    finnaFilters: [genre('Klassikot'), topic('klassikot')],
  },
  {
    value: 'short-stories',
    labels: { en: 'Short Stories', ru: 'Рассказы' },
    finnaFilters: [shelf('NOVELLIT'), genre('Novellit'), genre('Lyhytproosa'), topic('novellit')],
  },
  {
    value: 'comics',
    labels: { en: 'Comics', ru: 'Комиксы' },
    finnaFilters: COMICS,
  },
  {
    value: 'graphic-novels',
    labels: { en: 'Graphic Novels', ru: 'Графические романы' },
    finnaFilters: [genre('Sarjakuvaromaanit'), topic('sarjakuvaromaanit')],
  },
  {
    value: 'manga',
    labels: { en: 'Manga', ru: 'Манга' },
    finnaFilters: MANGA,
  },
  {
    value: 'fantasy',
    labels: { en: 'Fantasy', ru: 'Фэнтези' },
    finnaFilters: FANTASY,
  },
  {
    value: 'science-fiction',
    labels: { en: 'Science Fiction', ru: 'Научная фантастика' },
    finnaFilters: SCIENCE_FICTION,
  },
  {
    value: 'cyberpunk',
    labels: { en: 'Cyberpunk', ru: 'Киберпанк' },
    finnaFilters: [genre('Kyberpunk'), topic('kyberpunk')],
  },
  {
    value: 'horror',
    labels: { en: 'Horror', ru: 'Ужасы' },
    finnaFilters: HORROR,
  },
  {
    value: 'crime',
    labels: { en: 'Crime', ru: 'Криминальная литература' },
    finnaFilters: [
      genre('Rikoskirjallisuus'),
      genre('Poliisikirjallisuus'),
      genre('Salapoliisikirjallisuus'),
      genre('Pehmodekkarit'),
      genre('Kovaksikeitetty rikoskirjallisuus'),
      genre('Rikossarjakuvat'),
      topic('rikoskirjallisuus'),
      topic('poliisikirjallisuus'),
      topic('salapoliisikirjallisuus'),
    ],
  },
  {
    value: 'mystery',
    labels: { en: 'Mystery', ru: 'Детективы' },
    finnaFilters: MYSTERY,
  },
  {
    value: 'thriller',
    labels: { en: 'Thriller & Suspense', ru: 'Триллеры и саспенс' },
    finnaFilters: [
      shelf('JÄNNITYS'),
      genre('Jännityskirjallisuus'),
      genre('Psykologinen jännityskirjallisuus'),
      genre('Historiallinen jännityskirjallisuus'),
      genre('Romanttinen jännityskirjallisuus'),
      genre('Poliittinen jännityskirjallisuus'),
      genre('Vakoilukirjallisuus'),
      genre('Jännityssarjakuvat'),
      topic('jännityskirjallisuus'),
      topic('vakoilukirjallisuus'),
    ],
  },
  {
    value: 'romance',
    labels: { en: 'Romance', ru: 'Романтика' },
    finnaFilters: [
      shelf('ROMANTIIKKA'),
      genre('Rakkausromaanit'),
      genre('Historialliset rakkausromaanit'),
      genre('Rakkauskertomukset'),
      genre('Romanttinen fantasiakirjallisuus'),
      genre('Romanttinen jännityskirjallisuus'),
      topic('rakkausromaanit'),
    ],
  },
  {
    value: 'erotica',
    labels: { en: 'Erotica', ru: 'Эротика' },
    finnaFilters: [genre('Eroottinen kirjallisuus'), topic('eroottinen kirjallisuus')],
  },
  {
    value: 'historical-fiction',
    labels: { en: 'Historical Fiction', ru: 'Исторические романы' },
    finnaFilters: [
      shelf('HISTORIA'),
      genre('Historialliset romaanit'),
      genre('Historialliset rakkausromaanit'),
      genre('Historialliset seikkailuromaanit'),
      genre('Historiallinen jännityskirjallisuus'),
      genre('Aikakausiromaanit'),
      genre('Historialliset sarjakuvat'),
      topic('historialliset romaanit'),
    ],
  },
  {
    value: 'war',
    labels: { en: 'War Fiction', ru: 'Военная проза' },
    finnaFilters: [
      shelf('SOTA'),
      genre('Sotakirjallisuus'),
      genre('Sotasarjakuvat'),
      topic('sotakirjallisuus'),
      topic('sotasarjakuvat'),
    ],
  },
  {
    value: 'adventure',
    labels: { en: 'Adventure', ru: 'Приключения' },
    finnaFilters: ADVENTURE,
  },
  {
    value: 'poetry',
    labels: { en: 'Poetry', ru: 'Поэзия' },
    finnaFilters: [
      genre('Runot'),
      genre('Proosarunot'),
      genre('Keskeislyriikka'),
      genre('Kertovat runot'),
      genre('Rakkausrunot'),
      genre('Dikter'),
      topic('runot'),
      topic('lyriikka'),
      topic('proosarunot'),
    ],
  },
  {
    value: 'plays',
    labels: { en: 'Plays', ru: 'Пьесы' },
    finnaFilters: [
      genre('Näytelmät'),
      genre('Tragediat'),
      genre('Komediat'),
      genre('Kuunnelmat'),
      topic('näytelmät'),
      topic('komediat'),
      topic('tragikomediat'),
      topic('kuunnelmat'),
    ],
  },
  {
    value: 'essays',
    labels: { en: 'Essays', ru: 'Эссе' },
    finnaFilters: [genre('Esseet'), genre('Kolumnit'), genre('Pakinat'), topic('esseet')],
  },
  {
    value: 'humor',
    labels: { en: 'Humor & Comedy', ru: 'Юмор и комедия' },
    finnaFilters: HUMOR,
  },
  {
    value: 'chick-lit',
    labels: { en: 'Chick-lit', ru: 'Женская проза' },
    finnaFilters: [
      genre('Chick lit'),
      genre('Viihdekirjallisuus'),
      genre('Ihmissuhderomaanit'),
      genre('Naiskirjallisuus'),
      genre('Feelgood-kirjallisuus'),
      topic('viihdekirjallisuus'),
    ],
  },
  {
    value: 'biography',
    labels: { en: 'Biography', ru: 'Биографии' },
    finnaFilters: [
      shelf('99.1'),
      genre('Elämäkerrat'),
      genre('Henkilökuvat (henkilöhistoria)'),
      genre('Henkilökuvat'),
      genre('Elämäkertasarjakuvat'),
      topic('elämäkerrat'),
    ],
  },
  {
    value: 'memoir',
    labels: { en: 'Memoir', ru: 'Мемуары' },
    finnaFilters: [genre('Muistelmat'), genre('Päiväkirjat'), genre('Memoarer'), topic('muistelmat'), topic('päiväkirjat')],
  },
  {
    value: 'true-crime',
    labels: { en: 'True Crime', ru: 'Реальные преступления' },
    finnaFilters: [genre('True crime'), topic('true crime')],
  },
  {
    value: 'nonfiction',
    labels: { en: 'Nonfiction', ru: 'Нон-фикшн' },
    finnaFilters: NONFICTION,
  },
  {
    value: 'art',
    labels: { en: 'Art', ru: 'Искусство' },
    finnaFilters: [
      shelf('70'),
      shelf('72'),
      shelf('73'),
      shelf('74'),
      shelf('75'),
      genre('Näyttelyjulkaisut'),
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
      topic('taidenäyttelyt'),
      topic('nykytaide'),
    ],
  },
  {
    value: 'business',
    labels: { en: 'Business', ru: 'Бизнес' },
    finnaFilters: [
      shelf('69'),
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
    value: 'computing',
    labels: { en: 'Computing', ru: 'Компьютеры и IT' },
    finnaFilters: [
      topic('tietotekniikka'),
      topic('tietokoneet'),
      topic('tietokoneohjelmat'),
      topic('ohjelmointi'),
      topic('ohjelmointikielet'),
      topic('tekoäly'),
      topic('tietoturva'),
      topic('Internet'),
    ],
  },
  {
    value: 'health',
    labels: { en: 'Health & Wellbeing', ru: 'Здоровье' },
    finnaFilters: [
      shelf('59'),
      genre('Itsehoito-oppaat'),
      topic('terveys'),
      topic('hyvinvointi'),
      topic('ravitsemus'),
      topic('mielenterveys'),
    ],
  },
  {
    value: 'history',
    labels: { en: 'History', ru: 'История' },
    finnaFilters: [
      shelf('90'),
      shelf('91'),
      shelf('92'),
      shelf('93'),
      shelf('94'),
      shelf('95'),
      shelf('96'),
      shelf('97'),
      shelf('98'),
      genre('Paikallishistoriat'),
      topic('historia'),
      topic('sotahistoria'),
      topic('kulttuurihistoria'),
      topic('poliittinen historia'),
    ],
  },
  {
    value: 'languages',
    labels: { en: 'Language Learning', ru: 'Изучение языков' },
    finnaFilters: [
      shelf('87'),
      shelf('88'),
      shelf('89'),
      genre('Kielikurssit'),
      genre('Kielioppikirjat'),
      topic('kielioppi'),
      topic('kieltenopetus'),
    ],
  },
  {
    value: 'music',
    labels: { en: 'Music', ru: 'Музыка' },
    finnaFilters: [
      majorGenre('music'),
      shelf('78'),
      topic('musiikki'),
      topic('muusikot'),
      topic('rock'),
      topic('musiikkikulttuuri'),
      topic('musiikinhistoria'),
      topic('säveltäjät'),
      topic('yhtyeet'),
      topic('laulajat'),
    ],
  },
  {
    value: 'nature',
    labels: { en: 'Nature, Gardening & Pets', ru: 'Природа, сад и животные' },
    finnaFilters: [
      shelf('57'),
      shelf('58'),
      genre('Luonto-oppaat'),
      genre('Kasvioppaat'),
      genre('Lintuoppaat'),
      genre('Sienioppaat'),
      topic('luonto'),
      topic('eläimet'),
      topic('linnut'),
      topic('puutarhanhoito'),
      topic('puutarhat'),
      topic('puutarhakasvit'),
      topic('lemmikkieläimet'),
      topic('koira'),
      topic('kissa'),
    ],
  },
  {
    value: 'parenting',
    labels: { en: 'Parenting', ru: 'Родителям' },
    finnaFilters: [
      genre('Vanhempainoppaat'),
      genre('Kasvatusoppaat'),
      topic('vanhemmuus'),
      topic('vanhempi-lapsisuhde'),
      topic('lapsen kehitys'),
      topic('kasvatus'),
    ],
  },
  {
    value: 'philosophy',
    labels: { en: 'Philosophy', ru: 'Философия' },
    finnaFilters: [shelf('11'), topic('filosofia'), topic('filosofit'), topic('etiikka')],
  },
  {
    value: 'psychology',
    labels: { en: 'Psychology', ru: 'Психология' },
    finnaFilters: [
      shelf('14'),
      genre('Ihmissuhdeoppaat'),
      topic('psykologia'),
      topic('psykoterapia'),
      topic('tunteet'),
      topic('itsetuntemus'),
    ],
  },
  {
    value: 'religion',
    labels: { en: 'Religion', ru: 'Религия' },
    finnaFilters: [
      shelf('20'),
      shelf('21'),
      shelf('22'),
      shelf('23'),
      shelf('24'),
      shelf('25'),
      shelf('26'),
      shelf('27'),
      shelf('28'),
      shelf('29'),
      genre('Pyhät kirjat'),
      genre('Saarnat'),
      genre('Hartauskirjat'),
      topic('uskonto'),
      topic('uskonnot'),
      topic('uskonto ja uskonnot'),
      topic('kristinusko'),
      topic('islam'),
      topic('buddhalaisuus'),
      topic('teologia'),
    ],
  },
  {
    value: 'science',
    labels: { en: 'Science', ru: 'Наука' },
    finnaFilters: [
      shelf('50'),
      shelf('51'),
      shelf('52'),
      shelf('53'),
      shelf('54'),
      shelf('55'),
      shelf('56'),
      topic('tiede'),
      topic('luonnontieteet'),
      topic('fysiikka'),
      topic('kemia'),
      topic('biologia'),
      topic('matematiikka'),
      topic('geologia'),
      topic('tekniikka'),
      topic('teknologia'),
    ],
  },
  {
    value: 'society',
    labels: { en: 'Society & Politics', ru: 'Общество и политика' },
    finnaFilters: [
      shelf('30'),
      shelf('32'),
      topic('yhteiskunta'),
      topic('politiikka'),
      topic('yhteiskuntakehitys'),
      topic('poliittinen historia'),
    ],
  },
  {
    value: 'spirituality',
    labels: { en: 'Spirituality', ru: 'Духовность' },
    finnaFilters: [
      topic('henkisyys'),
      topic('hengellisyys'),
      topic('henkinen kasvu'),
      topic('spiritualiteetti'),
      topic('meditaatio'),
    ],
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
      topic('huippu-urheilu'),
      topic('kuntoliikunta'),
      topic('urheilukilpailut'),
      topic('jalkapalloilijat'),
    ],
  },
  {
    value: 'self-help',
    labels: { en: 'Self Help', ru: 'Саморазвитие' },
    finnaFilters: [
      genre('Elämäntaito-oppaat'),
      genre('Itsehoito-oppaat'),
      genre('Ihmissuhdeoppaat'),
      topic('elämäntaito'),
      topic('elämänhallinta'),
      topic('itsekasvatus'),
    ],
  },
  {
    value: 'cookbooks',
    labels: { en: 'Cookbooks', ru: 'Кулинария и рецепты' },
    finnaFilters: [
      shelf('68.2'),
      genre('Keittokirjat'),
      genre('Ruokaohjeet'),
      genre('Juomareseptit'),
      topic('ruokaohjeet'),
      topic('ruoanvalmistus'),
      topic('leipominen'),
    ],
  },
  {
    value: 'crafts',
    labels: { en: 'Crafts', ru: 'Рукоделие' },
    finnaFilters: [
      shelf('65'),
      genre('Käsityöohjeet'),
      genre('Ompelukaavat'),
      topic('käsityöohjeet'),
      topic('käsityöt'),
      topic('askartelu'),
    ],
  },
  {
    value: 'travel',
    labels: { en: 'Travel', ru: 'Путешествия' },
    finnaFilters: [
      genre('Matkaoppaat'),
      genre('Matkakertomukset (tietokirjallisuus)'),
      genre('Retkeilyoppaat'),
      topic('matkaoppaat'),
      topic('matkakertomukset'),
      topic('matkailu'),
    ],
  },
  {
    value: 'expeditions-exploration',
    labels: { en: 'Expeditions & Exploration', ru: 'Экспедиции и исследования' },
    finnaFilters: [],
    finnaSearchClause: 'major_genre_str_mv:"nonfiction" AND (topic_facet:"tutkimusmatkat" OR topic_facet:"naparetket")',
  },
]

const CHILD_GENRE_OPTIONS: GenreOption[] = [
  {
    value: 'picture-books',
    labels: { en: 'Picture books', ru: 'Книжки с картинками' },
    finnaFilters: [
      shelf('85.2'),
      genre('Kuvakirjat'),
      genre('Runokuvakirjat'),
      genre('Katselukirjat'),
      genre('Bilderböcker'),
      topic('kuvakirjat'),
    ],
  },
  {
    value: 'board-books',
    labels: { en: 'Board & touch books', ru: 'Книги для малышей' },
    finnaFilters: [
      genre('Paksulehtiset kirjat'),
      genre('Koskettelukirjat'),
      genre('Kurkistuskirjat'),
      genre('Muotokirjat'),
      genre('Aukkokirjat'),
      genre('Pop-up-kirjat'),
    ],
  },
  {
    value: 'fairy-tales',
    labels: { en: 'Fairy tales', ru: 'Сказки' },
    finnaFilters: [
      shelf('85.1'),
      genre('Sadut'),
      genre('Kansansadut'),
      genre('Eläinsadut'),
      genre('Iltasadut'),
      genre('Saturomaanit'),
      topic('sadut'),
      topic('kansansadut'),
      topic('eläinsadut'),
    ],
  },
  {
    value: 'early-readers',
    labels: { en: 'Early readers', ru: 'Первое чтение' },
    finnaFilters: [
      genre('Helppolukuiset kirjat'),
      genre('Tavukirjat'),
      genre('Suuraakkoskirjat'),
      genre('Aapiset'),
      topic('helppolukuiset kirjat'),
      topic('suuraakkoskirjat'),
      topic('aapiset'),
    ],
  },
  {
    value: 'middle-grade',
    labels: { en: 'Ages 9–12', ru: 'Книги для 9–12 лет' },
    finnaFilters: [
      genre('Varhaisnuorten kirjat'),
      genre('Lastenromaanit'),
      genre('Koululaisromaanit'),
      genre('Kuvaromaanit'),
      topic('koululaisromaanit'),
      topic('tyttökirjat'),
      topic('poikakirjat'),
      topic('hevoskirjat'),
    ],
  },
  {
    value: 'young-adult',
    labels: { en: 'Young Adult', ru: 'Подростковые книги' },
    finnaFilters: [
      genre('Nuortenkirjallisuus'),
      genre('Nuorten aikuisten kirjat'),
      genre('Ungdomslitteratur'),
      genre('Nuortensarjakuvat'),
      topic('nuorten aikuisten kirjat'),
    ],
  },
  {
    value: 'adventure',
    labels: { en: 'Adventure', ru: 'Приключения' },
    finnaFilters: ADVENTURE,
  },
  {
    value: 'fantasy',
    labels: { en: 'Fantasy', ru: 'Фэнтези' },
    finnaFilters: FANTASY,
  },
  {
    value: 'science-fiction',
    labels: { en: 'Science Fiction', ru: 'Научная фантастика' },
    finnaFilters: SCIENCE_FICTION,
  },
  {
    value: 'mystery',
    labels: { en: 'Mystery', ru: 'Детективы' },
    finnaFilters: [
      shelf('JÄNNITYS'),
      genre('Salapoliisikirjallisuus'),
      genre('Jännityskirjallisuus'),
      genre('Rikoskirjallisuus'),
      topic('salapoliisikirjallisuus'),
      topic('jännityskirjallisuus'),
    ],
  },
  {
    value: 'horror',
    labels: { en: 'Scary stories', ru: 'Страшные истории' },
    finnaFilters: HORROR,
  },
  {
    value: 'animals',
    labels: { en: 'Animals', ru: 'О животных' },
    finnaFilters: [
      genre('Eläinsadut'),
      genre('Hevoskirjat'),
      genre('Eläinsarjakuvat'),
      topic('eläimet'),
      topic('koira'),
      topic('kissa'),
      topic('hevonen'),
      topic('linnut'),
      topic('karhut'),
      topic('dinosaurukset'),
      topic('hevoskirjat'),
      topic('eläinkirjat'),
    ],
  },
  {
    value: 'humor',
    labels: { en: 'Humor', ru: 'Юмор' },
    finnaFilters: HUMOR,
  },
  {
    value: 'poetry',
    labels: { en: 'Poems & rhymes', ru: 'Стихи и потешки' },
    finnaFilters: [
      genre('Runot'),
      genre('Lastenrunot'),
      genre('Lorut'),
      genre('Runokuvakirjat'),
      genre('Dikter'),
      topic('runot'),
      topic('lastenrunot'),
      topic('lorut'),
      topic('runokuvakirjat'),
    ],
  },
  {
    value: 'songs',
    labels: { en: 'Songs', ru: 'Песенки' },
    finnaFilters: [genre('Lastenlaulut'), genre('Laululeikit'), genre('Laulut'), topic('lastenlaulut')],
  },
  {
    value: 'comics',
    labels: { en: 'Comics', ru: 'Комиксы' },
    finnaFilters: [...COMICS, genre('Lastensarjakuvat')],
  },
  {
    value: 'manga',
    labels: { en: 'Manga', ru: 'Манга' },
    finnaFilters: MANGA,
  },
  {
    value: 'nonfiction',
    labels: { en: 'Nonfiction', ru: 'Познавательные книги' },
    finnaFilters: NONFICTION,
  },
  {
    value: 'easy-language',
    labels: { en: 'Easy language', ru: 'Книги на простом языке' },
    finnaFilters: EASY_LANGUAGE,
  },
]

export function getGenreOptions(audience: AudienceMode): GenreOption[] {
  return audience === 'child' ? CHILD_GENRE_OPTIONS : ADULT_GENRE_OPTIONS
}
