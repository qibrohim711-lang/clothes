import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type SupportedLanguage = 'en' | 'uz' | 'ru';

const LANGUAGE_STORAGE_KEY = 'stylestore_language';

export interface TranslationDictionary {
  nav: {
    home: string;
    women: string;
    men: string;
    about: string;
    contact: string;
    searchPlaceholder: string;
    searchLabel: string;
    saved: string;
    bag: string;
    account: string;
    signIn: string;
    signOut: string;
    adminConsole: string;
    clientProfile: string;
    ordersTracking: string;
    wishlist: string;
    darkMode: string;
    lightMode: string;
    language: string;
  };
  hero: {
    eyebrow: string;
    subtitle: string;
    shopWomen: string;
    shopMen: string;
    metaHouse: string;
    metaLocation: string;
    metaRating: string;
  };
  manifesto: {
    label: string;
    statement: string;
    statClients: string;
    statFibers: string;
    statEditions: string;
    statRating: string;
  };
  collections: {
    label: string;
    heading: string;
    viewCatalog: string;
    explore: string;
    newArrivals: string;
    newArrivalsSub: string;
    womensCollection: string;
    womensCollectionSub: string;
    mensCollection: string;
    mensCollectionSub: string;
    bestSellers: string;
    bestSellersSub: string;
    specialOffers: string;
    specialOffersSub: string;
  };
  showcase: {
    label: string;
    heading: string;
    explore: string;
    rows: Array<{
      number: string;
      title: string;
      subtitle: string;
      countLabel: string;
      slug: string;
      image: string;
    }>;
  };
  sections: {
    seasonArrival: string;
    newArrivals: string;
    permanentIcons: string;
    bestSellers: string;
    viewAll: string;
    archiveSale: string;
    seasonalEditions: string;
    archiveDesc: string;
    shopArchiveSale: string;
    curatedMarkdowns: string;
    housePhilosophy: string;
    atelierTitle: string;
    atelierDesc: string;
    flagshipLocations: string;
    readAtelierStory: string;
    bookPrivateFitting: string;
  };
  product: {
    newTag: string;
    saleTag: string;
    quickAdd: string;
    outOfStock: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    contactCta: string;
    items: Array<{ q: string; a: string }>;
  };
  footer: {
    ctaEyebrow: string;
    ctaTitle: string;
    ctaButton: string;
    privateClienteling: string;
    newsletterDesc: string;
    newsletterPlaceholder: string;
    flagshipBoutiques: string;
    directory: string;
    concierge: string;
    clientPortal: string;
    orderTracking: string;
    wishlistArchive: string;
    terms: string;
    privacy: string;
    marqueeText: string;
  };
}

const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    nav: {
      home: 'HOME',
      women: 'WOMEN',
      men: 'MEN',
      about: 'ABOUT',
      contact: 'CONTACT',
      searchPlaceholder: 'SEARCH PIECES, SILHOUETTES OR COLLECTIONS...',
      searchLabel: 'Search',
      saved: 'Saved',
      bag: 'Bag',
      account: 'Account',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      adminConsole: 'Admin Console',
      clientProfile: 'Client Profile',
      ordersTracking: 'Orders & Tracking',
      wishlist: 'Wishlist',
      darkMode: 'Dark Mode',
      lightMode: 'Sun Mode',
      language: 'Language',
    },
    hero: {
      eyebrow: 'Autumn / Winter 2026 Editorial Flagship',
      subtitle:
        'Monochromatic silhouettes sculpted from traceable Biella virgin wool, unbleached Mongolian cashmere, and architectural Italian leather.',
      shopWomen: 'SHOP WOMEN',
      shopMen: 'SHOP MEN',
      metaHouse: 'CURATED FASHION HOUSE',
      metaLocation: 'TASHKENT, UZBEKISTAN',
      metaRating: '4.9/5 CLIENT RATING',
    },
    manifesto: {
      label: 'Design Philosophy — 01',
      statement:
        'We design architectural essentials stripped of noise. Every stitch, drape, and natural textile is engineered to move seamlessly from private salons to city streets across seasons.',
      statClients: 'Curated Clients',
      statFibers: 'Natural Fibers',
      statEditions: 'Atelier Editions',
      statRating: 'Client Rating',
    },
    collections: {
      label: 'Editorial Lookbook',
      heading: 'Seasonal Curations',
      viewCatalog: 'EXPLORE ALL',
      explore: 'Explore',
      newArrivals: 'NEW ARRIVALS',
      newArrivalsSub: 'Fresh runway silhouettes',
      womensCollection: "WOMEN'S COLLECTION",
      womensCollectionSub: 'Fluid tailoring & silk',
      mensCollection: "MEN'S COLLECTION",
      mensCollectionSub: 'Structured wool & shirts',
      bestSellers: 'BEST SELLERS',
      bestSellersSub: 'Permanent wardrobe icons',
      specialOffers: 'SPECIAL OFFERS',
      specialOffersSub: 'Curated private archive',
    },
    showcase: {
      label: 'Category Index',
      heading: 'Silhouette Architecture',
      explore: 'Browse',
      rows: [
        {
          number: '01',
          title: 'Outerwear & Coats',
          subtitle: 'Double-faced wool overcoats and minimalist cropped silhouettes',
          countLabel: 'Coats / Jackets',
          slug: 'jackets',
          image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '02',
          title: 'Silk & Evening Tailoring',
          subtitle: 'Fluid crepe dresses and sculpted monochrome eveningwear',
          countLabel: 'Dresses / Suits',
          slug: 'dresses',
          image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '03',
          title: 'Shirting & Fine Knitwear',
          subtitle: 'Crisp organic cotton poplin and heavyweight knit essentials',
          countLabel: 'Shirts / T-Shirts',
          slug: 'shirts',
          image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '04',
          title: 'Footwear & Leather Goods',
          subtitle: 'Goodyear-welted boots, architectural totes, and leather belts',
          countLabel: 'Shoes / Leather',
          slug: 'shoes',
          image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85',
        },
      ],
    },
    sections: {
      seasonArrival: 'Season Arrival',
      newArrivals: 'New Arrivals',
      permanentIcons: 'Permanent Icons',
      bestSellers: 'Best Sellers',
      viewAll: 'VIEW ALL',
      archiveSale: 'Private Archive Sale',
      seasonalEditions: 'Seasonal Editions',
      archiveDesc:
        'Selected past-runway outerwear, fine tailoring, and leather goods with live automated pricing across all Tashkent salons.',
      shopArchiveSale: 'Shop Archive Sale',
      curatedMarkdowns: 'Curated Markdowns',
      housePhilosophy: 'House Philosophy',
      atelierTitle: 'Material honesty meets precision fit.',
      atelierDesc:
        'Rooted in quiet luxury proportions, every STYLESTORE piece unites heritage natural mills with real-time omni-channel inventory across our Tashkent flagship boutiques.',
      flagshipLocations: 'Flagship Salons',
      readAtelierStory: 'Read Atelier Story',
      bookPrivateFitting: 'Book Private Fitting',
    },
    product: {
      newTag: 'NEW',
      saleTag: 'SALE',
      quickAdd: 'QUICK ADD +',
      outOfStock: 'OUT OF STOCK',
    },
    faq: {
      eyebrow: 'Client Concierge',
      title: "FAQ'S",
      subtitle:
        'Details regarding salon pickups, complimentary master alterations, international textiles, and white-glove dispatch.',
      contactCta: 'Ask Our Concierge',
      items: [
        {
          q: 'How does same-day Salon Pickup work in Tashkent?',
          a: 'Select "Boutique Pickup" at checkout and choose any active flagship branch. Our inventory engine reserves your exact variant immediately and prepares your order pressed in an archival garment bag within 2 hours.',
        },
        {
          q: 'Are complimentary garment alterations included?',
          a: 'Yes. All wool overcoats, blazers, and tailored trousers include complimentary hem adjustments and sleeve finishing by our in-house master tailors at Tashkent City Flagship.',
        },
        {
          q: 'How is multi-branch stock availability calculated?',
          a: 'Every size and color combination displays live unreserved stock synced with our MongoDB warehouse ledger across all 3 boutiques.',
        },
        {
          q: 'What is your exchange and return guarantee?',
          a: 'Unworn pieces with original tags may be exchanged or returned free of charge within 30 days via courier pickup or directly at any boutique salon.',
        },
      ],
    },
    footer: {
      ctaEyebrow: 'Private Salons & Digital Concierge',
      ctaTitle: 'Experience Sculpted Minimalism in Person.',
      ctaButton: 'EXPLORE COLLECTION',
      privateClienteling: 'Private Clienteling',
      newsletterDesc:
        'Receive priority access to seasonal lookbooks, private archive editions, and Tashkent salon previews.',
      newsletterPlaceholder: 'ENTER EMAIL ADDRESS',
      flagshipBoutiques: 'Flagship Boutiques',
      directory: 'Directory',
      concierge: 'Concierge',
      clientPortal: 'Client Portal',
      orderTracking: 'Order Tracking',
      wishlistArchive: 'Wishlist Archive',
      terms: 'Terms',
      privacy: 'Privacy',
      marqueeText: 'STYLESTORE® — CURATED FASHION —',
    },
  },
  uz: {
    nav: {
      home: 'ASOSIY',
      women: 'AYOLLAR',
      men: 'ERKAKLAR',
      about: 'BIZ HAQIMIZDA',
      contact: 'ALOQA',
      searchPlaceholder: 'MAHSULOT, BREND YOKI KOLLEKSIYANI QIDIRING...',
      searchLabel: 'Qidirish',
      saved: 'Saqlanganlar',
      bag: 'Savat',
      account: 'Profil',
      signIn: 'Kirish',
      signOut: 'Chiqish',
      adminConsole: 'Admin Boshqaruvi',
      clientProfile: 'Shaxsiy Kabinet',
      ordersTracking: 'Buyurtmalar Tarixi',
      wishlist: 'Tanlanganlar',
      darkMode: 'Tungi Rejim',
      lightMode: 'Yorug Rejim',
      language: 'Til',
    },
    hero: {
      eyebrow: 'Kuz / Qish 2026 Editorial Flagship',
      subtitle:
        'Biella jun matosi, tabiiy Mo‘g‘ul kashmiri va arxitekturaviy italyan charmidan yaratilgan monoxrom premium kiyimlar.',
      shopWomen: 'AYOLLAR BO‘LIMI',
      shopMen: 'ERKAKLAR BO‘LIMI',
      metaHouse: 'KURATORLIK MODA UYI',
      metaLocation: 'TOSHKENT, O‘ZBEKISTON',
      metaRating: '4.9/5 MIJOZLAR BAHOSI',
    },
    manifesto: {
      label: 'Dizayn Falsafasi — 01',
      statement:
        'Biz ortiqcha bezaklarsiz sof arxitekturaviy kiyimlar yaratamiz. Har bir chok, bichim va tabiiy mato shaxsiy salonlardan tortib shahar ko‘chalarigacha mukammal uyg‘unlik beradi.',
      statClients: 'Mamnun Mijozlar',
      statFibers: 'Tabiiy Matolar',
      statEditions: 'Atelye Modellari',
      statRating: 'Mijozlar Reytingi',
    },
    collections: {
      label: 'Editorial Katalog',
      heading: 'Mavsumiy Kolleksiyalar',
      viewCatalog: 'HAMMASINI KO‘RISH',
      explore: 'Ochish',
      newArrivals: 'YANGI KELGANLAR',
      newArrivalsSub: 'Yangi mavsum siluetlari',
      womensCollection: 'AYOLLAR KOLLEKSIYASI',
      womensCollectionSub: 'Nafis bichim va ipak',
      mensCollection: 'ERKAKLAR KOLLEKSIYASI',
      mensCollectionSub: 'Klassik jun va ko‘ylaklar',
      bestSellers: 'ENG KO‘P SOTILGANLAR',
      bestSellersSub: 'Doimiy sevimli modellar',
      specialOffers: 'MAXSUS TAKLIFLAR',
      specialOffersSub: 'Arxiv chegirmalar to‘plami',
    },
    showcase: {
      label: 'Kategoriyalar Indeksi',
      heading: 'Siluet Arxitekturasi',
      explore: 'Ko‘rish',
      rows: [
        {
          number: '01',
          title: 'Ustki Kiyim va Paltolar',
          subtitle: 'Ikki qavatli italyan junidan tikilgan klassik paltolar va kurtkalar',
          countLabel: 'Palto / Kurtka',
          slug: 'jackets',
          image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '02',
          title: 'Ipak va Oqshom Liboslari',
          subtitle: 'Minimalist bichimdagi ko‘ylaklar va nafis kostyumlar',
          countLabel: 'Ko‘ylak / Kostyum',
          slug: 'dresses',
          image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '03',
          title: 'Ko‘ylaklar va Trikotaj',
          subtitle: 'Organik paxta poplin ko‘ylaklar va mayin trikotaj modellari',
          countLabel: 'Ko‘ylak / Futbolka',
          slug: 'shirts',
          image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '04',
          title: 'Poyabzal va Charm Buyumlar',
          subtitle: 'Qo‘lda ishlangan botinkalar, sumkalar va charmdan kamarlar',
          countLabel: 'Poyabzal / Aksessuar',
          slug: 'shoes',
          image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85',
        },
      ],
    },
    sections: {
      seasonArrival: 'Mavsum Yangiliklari',
      newArrivals: 'Yangi Kelganlar',
      permanentIcons: 'Doimiy Klassika',
      bestSellers: 'Best Sellers',
      viewAll: 'BARCHASI',
      archiveSale: 'Yopiq Arxiv Chegirmalari',
      seasonalEditions: 'Mavsumiy Nashrlar',
      archiveDesc:
        'Tanlangan ustki kiyimlar, kostyumlar va charm aksessuarlar Toshkent filiallarida maxsus avtomatik chegirma narxlarida.',
      shopArchiveSale: 'Chegirmalarni Ko‘rish',
      curatedMarkdowns: 'Tanlangan Chegirmalar',
      housePhilosophy: 'Moda Uyi Falsafasi',
      atelierTitle: 'Tabiiy sifat va mukammal bichim uyg‘unligi.',
      atelierDesc:
        'Har bir STYLESTORE kiyimi italyan fabrikalarining sifatli matolari va barcha Toshkent salonlarimizdagi jonli ombor zaxirasi bilan uyg‘unlashadi.',
      flagshipLocations: 'Flagman Filiallar',
      readAtelierStory: 'Atelye Tarixi',
      bookPrivateFitting: 'Shaxsiy Ko‘rikka Yozilish',
    },
    product: {
      newTag: 'YANGI',
      saleTag: 'CHEGIRMA',
      quickAdd: 'SAVATGA QO‘SHISH +',
      outOfStock: 'QOLMAGAN',
    },
    faq: {
      eyebrow: 'Mijozlar Xizmati',
      title: "KO‘P SO‘RALADIGAN SAVOLLAR",
      subtitle:
        'Salonlardan olib ketish, bepul tikuvchi xizmati, tabiiy matolar va tezkor kuryer yetkazib berish shartlari.',
      contactCta: 'Konsyerj Bilan Bog‘lanish',
      items: [
        {
          q: 'Toshkent filiallaridan olib ketish qanday ishlaydi?',
          a: 'Buyurtma berishda "Salondan olib ketish" usulini tanlang. Tanlangan o‘lcham omborimizda darhol band qilinadi va 2 soat ichida tayyor holda topshiriladi.',
        },
        {
          q: 'Kiyimlarni moslab tikish xizmati bepulmi?',
          a: 'Ha. Barcha jun paltolar, pidjaklar va shimlar uchun Toshkent City flagman salonimizda usta tikuvchilar tomonidan bepul moslashtirish xizmati taqdim etiladi.',
        },
        {
          q: 'Filiallardagi zaxira soni qanday yangilanadi?',
          a: 'Har bir rang va o‘lcham bo‘yicha qoldiqlar uchala filial omborimiz bilan real vaqt rejimida sinxronlanadi.',
        },
        {
          q: 'Qaytarish va almashtirish kafolati qanday?',
          a: 'Yorliqlari saqlangan kiyimlarni 30 kun ichida kuryer orqali yoki istalgan salonimizda bepul almashtirish va qaytarish mumkin.',
        },
      ],
    },
    footer: {
      ctaEyebrow: 'Salonlar va Raqamli Konsyerj',
      ctaTitle: 'Minimalist Nafislikni Salonimizda His Qiling.',
      ctaButton: 'KATALOGGA O‘TISH',
      privateClienteling: 'Shaxsiy Xabarnoma',
      newsletterDesc:
        'Mavsumiy kataloglar, yopiq arxiv chegirmalari va Toshkent salonlaridagi yangiliklardan birinchi bo‘lib xabardor bo‘ling.',
      newsletterPlaceholder: 'EMAIL MANZILINGIZNI KIRITING',
      flagshipBoutiques: 'Flagman Butiklar',
      directory: 'Bo‘limlar',
      concierge: 'Aloqa Markazi',
      clientPortal: 'Shaxsiy Kabinet',
      orderTracking: 'Buyurtma Holati',
      wishlistArchive: 'Saqlanganlar',
      terms: 'Shartlar',
      privacy: 'Maxfiylik',
      marqueeText: 'STYLESTORE® — CURATED FASHION —',
    },
  },
  ru: {
    nav: {
      home: 'ГЛАВНАЯ',
      women: 'ЖЕНЩИНАМ',
      men: 'МУЖЧИНАМ',
      about: 'О НАС',
      contact: 'КОНТАКТЫ',
      searchPlaceholder: 'ПОИСК МОДЕЛЕЙ, СИЛУЭТОВ ИЛИ КОЛЛЕКЦИЙ...',
      searchLabel: 'Поиск',
      saved: 'Избранное',
      bag: 'Корзина',
      account: 'Профиль',
      signIn: 'Войти',
      signOut: 'Выйти',
      adminConsole: 'Админ-панель',
      clientProfile: 'Личный кабинет',
      ordersTracking: 'Мои заказы',
      wishlist: 'Избранное',
      darkMode: 'Тёмная тема',
      lightMode: 'Светлая тема',
      language: 'Язык',
    },
    hero: {
      eyebrow: 'Осень / Зима 2026 Editorial Flagship',
      subtitle:
        'Монохромные силуэты из натуральной шерсти Biella, монгольского кашемира и архитектурной итальянской кожи.',
      shopWomen: 'ДЛЯ ЖЕНЩИН',
      shopMen: 'ДЛЯ МУЖЧИН',
      metaHouse: 'КУРАТОРСКИЙ ДОМ МОДЫ',
      metaLocation: 'ТАШКЕНТ, УЗБЕКИСТАН',
      metaRating: '4.9/5 РЕЙТИНГ КЛИЕНТОВ',
    },
    manifesto: {
      label: 'Философия Дизайна — 01',
      statement:
        'Мы создаём архитектурную базу без лишнего шума. Каждый шов, крой и натуральная ткань выверены для безупречного перехода от закрытых салонов к ритму города.',
      statClients: 'Довольных клиентов',
      statFibers: 'Натуральные ткани',
      statEditions: 'Моделей ателье',
      statRating: 'Оценка сервиса',
    },
    collections: {
      label: 'Editorial Лукбук',
      heading: 'Сезонные Коллекции',
      viewCatalog: 'СМОТРЕТЬ ВСЁ',
      explore: 'Открыть',
      newArrivals: 'НОВИНКИ',
      newArrivalsSub: 'Свежие подиумные силуэты',
      womensCollection: 'ЖЕНСКАЯ КОЛЛЕКЦИЯ',
      womensCollectionSub: 'Струящийся крой и шёлк',
      mensCollection: 'МУЖСКАЯ КОЛЛЕКЦИЯ',
      mensCollectionSub: 'Шерсть и структурированный крой',
      bestSellers: 'БЕСТСЕЛЛЕРЫ',
      bestSellersSub: 'Культовые модели дома',
      specialOffers: 'СПЕЦПРЕДЛОЖЕНИЯ',
      specialOffersSub: 'Закрытая архивная распродажа',
    },
    showcase: {
      label: 'Индекс Категорий',
      heading: 'Архитектура Силуэта',
      explore: 'Перейти',
      rows: [
        {
          number: '01',
          title: 'Верхняя одежда и пальто',
          subtitle: 'Двусторонние шерстяные пальто и минималистичные жакеты',
          countLabel: 'Пальто / Куртки',
          slug: 'jackets',
          image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '02',
          title: 'Шёлк и вечерний крой',
          subtitle: 'Струящиеся платья и скульптурные монохромные костюмы',
          countLabel: 'Платья / Костюмы',
          slug: 'dresses',
          image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '03',
          title: 'Сорочки и тонкий трикотаж',
          subtitle: 'Органический хлопок-поплин и плотный базовый трикотаж',
          countLabel: 'Рубашки / Футболки',
          slug: 'shirts',
          image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85',
        },
        {
          number: '04',
          title: 'Обувь и изделия из кожи',
          subtitle: 'Ботинки рантового метода крепления и архитектурные сумки',
          countLabel: 'Обувь / Кожа',
          slug: 'shoes',
          image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=900&q=85',
        },
      ],
    },
    sections: {
      seasonArrival: 'Новинки Сезона',
      newArrivals: 'Новые Поступления',
      permanentIcons: 'Знаковые Модели',
      bestSellers: 'Бестселлеры',
      viewAll: 'СМОТРЕТЬ ВСЁ',
      archiveSale: 'Архивная Распродажа',
      seasonalEditions: 'Сезонные Издания',
      archiveDesc:
        'Избранная верхняя одежда, костюмы и кожаные аксессуары с автоматическими скидками во всех бутиках Ташкента.',
      shopArchiveSale: 'Перейти к скидкам',
      curatedMarkdowns: 'Избранные Скидки',
      housePhilosophy: 'Философия Дома',
      atelierTitle: 'Честность материалов и точность посадки.',
      atelierDesc:
        'Каждое изделие STYLESTORE объединяет наследие итальянских мануфактур и единый омниканальный учёт остатков в бутиках Ташкента.',
      flagshipLocations: 'Флагманские Салоны',
      readAtelierStory: 'История Ателье',
      bookPrivateFitting: 'Записаться на примерку',
    },
    product: {
      newTag: 'NEW',
      saleTag: 'SALE',
      quickAdd: 'В КОРЗИНУ +',
      outOfStock: 'НЕТ В НАЛИЧИИ',
    },
    faq: {
      eyebrow: 'Консьерж-Сервис',
      title: "ВОПРОСЫ И ОТВЕТЫ",
      subtitle:
        'Условия самовывоза из бутиков, бесплатной подгонки по фигуре, натуральных тканей и курьерской доставки.',
      contactCta: 'Связаться с консьержем',
      items: [
        {
          q: 'Как работает самовывоз в день заказа в Ташкенте?',
          a: 'Выберите "Самовывоз из бутика" при оформлении заказа. Выбранный размер резервируется в реальном времени и подготавливается в фирменном чехле в течение 2 часов.',
        },
        {
          q: 'Включена ли бесплатная подгонка изделий по фигуре?',
          a: 'Да. Для всех шерстяных пальто, пиджаков и брюк мастера нашего флагманского салона Tashkent City выполняют подгонку длины бесплатно.',
        },
        {
          q: 'Как обновляется наличие размеров по филиалам?',
          a: 'Остаток каждого цвета и размера синхронизируется с базой данных складов во всех трёх бутиках в режиме реального времени.',
        },
        {
          q: 'Каковы условия обмена и возврата?',
          a: 'Изделия без следов носки с сохранёнными бирками можно обменять или вернуть бесплатно в течение 30 дней через курьера или в любом салоне.',
        },
      ],
    },
    footer: {
      ctaEyebrow: 'Салоны и Цифровой Консьерж',
      ctaTitle: 'Почувствуйте Скульптурный Минимализм Вживую.',
      ctaButton: 'ПЕРЕЙТИ В КАТАЛОГ',
      privateClienteling: 'Закрытая Рассылка',
      newsletterDesc:
        'Получайте ранний доступ к сезонным лукбукам, закрытым архивам и презентациям в салонах Ташкента.',
      newsletterPlaceholder: 'ВВЕДИТЕ ВАШ EMAIL',
      flagshipBoutiques: 'Флагманские Бутики',
      directory: 'Навигация',
      concierge: 'Консьерж',
      clientPortal: 'Личный кабинет',
      orderTracking: 'Статус заказа',
      wishlistArchive: 'Избранное',
      terms: 'Условия',
      privacy: 'Конфиденциальность',
      marqueeText: 'STYLESTORE® — CURATED FASHION —',
    },
  },
};

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'uz' || saved === 'ru' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage error
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore
    }
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
