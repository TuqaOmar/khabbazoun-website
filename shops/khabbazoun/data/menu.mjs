// ─────────────────────────────────────────────────────────────
// KHABBAZOUN — menu data
// Source of every entry:
//   • "board"  = transcribed from the bakery's published menu boards
//                (Facebook posts, prices as printed, JOD).
//   • "post"   = product name/photo from the bakery's own social posts.
// Nothing here is invented. Update prices here, then run `node build.mjs`.
// unit: 'kg' = (الكيلو) printed on board · 'pc' = (الحبة) · null = no unit printed
// ─────────────────────────────────────────────────────────────

export const categories = [
  {
    id: 'breakfast',
    ar: 'الفطور', en: 'Breakfast',
    subAr: 'جمعة الأحباب بدها فطور الخبّازون',
    subEn: 'Friday mornings with the people you love call for a Khabbazoun breakfast.',
    image: 'bf-spread', imageAltAr: 'سفرة فطور: حمص وفلافل وفول وخبز', imageAltEn: 'Breakfast spread with hummus, falafel, foul and bread',
    products: [
      { img: 'bf-hummus', ar: 'حمّص', en: 'Hummus', descAr: 'بالحمّص الحب وصوص الفلفل الأخضر', descEn: 'Topped with whole chickpeas and green chili sauce' },
      { img: 'bf-falafel', ar: 'فلافل', en: 'Falafel', descAr: 'مقرمشة وسخنة', descEn: 'Crisp and served hot' },
      { img: 'bf-fatteh', ar: 'فتّة', en: 'Fatteh', descAr: 'فتّة الخبّازون… أصل اللمّة', descEn: 'The heart of every family gathering' },
      { img: 'bf-trio', ar: 'فول وحمّص وفلافل', en: 'Foul, Hummus & Falafel', descAr: 'سفرة الفطور الكاملة', descEn: 'The full breakfast table' },
    ],
    priceNoteAr: 'أسعار الفطور غير منشورة بعد — اتصلوا فينا وبنخبركم بالمتوفر.',
    priceNoteEn: 'Breakfast prices are not published yet — call us for today’s selection.',
    priceGroups: [],
  },
  {
    id: 'pastries',
    ar: 'المعجنات والمخبوزات', en: 'Pastries & Bakery',
    subAr: 'مخبوزاتنا طازجة ويومية',
    subEn: 'Our baked goods are fresh, every single day.',
    image: 'pa-mix', imageAltAr: 'تشكيلة معجنات مخبوزة على طاولة خشبية', imageAltEn: 'Assorted baked pastries on a wooden table',
    products: [
      { img: 'pa-zaatar', ar: 'معجنات زعتر', en: 'Za’atar Pastry', price: '0.25' },
      { img: 'pa-croissant', ar: 'كروسان', en: 'Croissant', price: '0.75' },
      { img: 'pa-cinnamon', ar: 'سينابون', en: 'Cinnamon Roll', price: '0.75' },
      { img: 'pa-cinnamon-choc', ar: 'سينابون بالشوكولاتة', en: 'Chocolate Cinnamon Roll', descAr: 'دفعة سعادة بكل قضمة', descEn: 'A burst of joy in every bite' },
      { img: 'pa-manakish', ar: 'تشكيلة معجنات', en: 'Assorted Pastries' },
      { img: 'pa-kaak', ar: 'كعك', en: 'Ka’ak', descAr: 'طعم الدفا وريحة الأصالة', descEn: 'The taste of warmth, the scent of tradition' },
    ],
    priceGroups: [
      { ar: 'أصناف المعجنات', en: 'Savory Pastries', items: [
        ['معجنات', 'Pastry (assorted)', '0.35'], ['لحمة', 'Meat', '0.35'], ['بيتزا', 'Pizza', '0.35'],
        ['بطاطا وجبنة', 'Potato & Cheese', '0.35'], ['سلامي', 'Salami', '0.35'], ['مسخّن', 'Musakhan', '0.35'],
        ['زعتر', 'Za’atar', '0.25'], ['جبنة بيضاء', 'White Cheese', '0.25'], ['سبانخ', 'Spinach', '0.25'],
        ['جبنة صفرا', 'Yellow Cheese', '0.25'], ['جبنة وزعتر', 'Cheese & Za’atar', '0.25'], ['نقانق', 'Sausage', '0.25'],
        ['بطاطا', 'Potato', '0.25'],
      ]},
      { ar: 'مخبوزات', en: 'Breads & Bakery', items: [
        ['برجر بطاطا صغير', 'Small Potato Burger Bun', '0.20'], ['زنجر بطاطا', 'Potato Zinger Bun', '0.25'],
        ['كروسان إفرنجي', 'French Croissant', '0.25'], ['كروسان', 'Croissant', '0.75'], ['لولو', 'Lulu', '3.75'],
        ['مقصقص', 'Maqasqas', '1.50'], ['كيلو كعك شاي', 'Tea Ka’ak (1 kg)', '1.50'], ['توست بالحبوب', 'Multigrain Toast', '1.25'],
        ['صمون عراقي', 'Iraqi Samoon', '0.10'], ['مطبّق', 'Mutabbaq', '1.00'], ['مدوّرة نخالة', 'Bran Round Bread', '0.15'],
      ]},
    ],
  },
  {
    id: 'sweets',
    ar: 'الحلويات الشرقية', en: 'Oriental Sweets',
    subAr: 'حلويات الخبّازون… طيبة، شهية، ما إلها مثيل',
    subEn: 'Khabbazoun sweets — rich, irresistible, one of a kind.',
    image: 'sw-baklava-pour', imageAltAr: 'صواني بقلاوة بالفستق الحلبي', imageAltEn: 'Trays of pistachio baklava',
    products: [
      { img: 'sw-baklava-pist', ar: 'بقلاوة بالفستق الحلبي', en: 'Pistachio Baklava' },
      { img: 'sw-kunafa-fingers', ar: 'أصابع كنافة', en: 'Kunafa Fingers', price: '4.00', unit: 'kg' },
      { img: 'sw-ish', ar: 'عش البلبل', en: 'Bird’s Nest (Ish al-Bulbul)' },
      { img: 'sw-ish-lotus', ar: 'عش البلبل باللوتس والبستاشيو', en: 'Bird’s Nest — Lotus & Pistachio' },
      { img: 'sw-tamriyeh', ar: 'تمرية مكسرات', en: 'Tamriyeh with Nuts', price: '6.00', unit: 'kg' },
      { img: 'sw-fteer', ar: 'الفطيرة', en: 'Fteer', descAr: 'مقرمشة من برّا وطريّة من جوّا', descEn: 'Crisp outside, soft inside' },
    ],
    priceGroups: [
      { ar: 'الحلو', en: 'Sweets by Weight', items: [
        ['صدفة جوز', 'Walnut Shells (Sadaf)', '8.00', 'kg'], ['بقلاوة 8', 'Baklava (8)', '8.00', 'kg'], ['بقلاوة 12', 'Baklava (12)', '12.00', 'kg'],
        ['لينزا', 'Linza', '4.00', 'kg'], ['نمّورة', 'Nammoura', '4.00', 'kg'], ['سينابون', 'Cinnamon Roll', '0.75'],
        ['عوّامة', 'Awameh', '2.50', 'kg'], ['مطبّق سادة', 'Plain Mutabbaq', '0.75', 'kg'], ['مطبّق محشي', 'Stuffed Mutabbaq', '1.00', 'kg'],
        ['حلاوة الجبن', 'Halawet el-Jibn', '4.00', 'kg'], ['معمول مدّ جوز', 'Walnut Ma’amoul (tray)', '6.00', 'kg'], ['حلبة', 'Helbeh', '4.00', 'kg'],
        ['بين نارين', 'Bein Narein', '4.00', 'kg'], ['بلّورية بيضا', 'White Balloriyeh', '6.00', 'kg'], ['أصابع كاجو رفيعة', 'Thin Cashew Fingers', '6.00', 'kg'],
        ['وربات جوز', 'Walnut Warbat', '6.00', 'kg'], ['هريسة بلدية', 'Traditional Harisseh', '3.50', 'kg'], ['هريسة شامية', 'Shami Harisseh', '6.00', 'kg'],
        ['دحدح', 'Dahdah', '4.00', 'kg'], ['هريسة جوز هند', 'Coconut Harisseh', '3.50'], ['بسبوسة جوز هند', 'Coconut Basbousa', '3.50', 'kg'],
        ['هريسة لوتس', 'Lotus Harisseh', '5.00', 'kg'], ['هريسة نوتيلا', 'Nutella Harisseh', '5.00', 'kg'], ['جمبري كاجو', 'Cashew Jambari', '6.00', 'kg'],
        ['عقال الشايب', 'Iqal al-Shayeb', '6.00', 'kg'], ['كنافة يونانية', 'Greek Kunafa', '6.00', 'kg'], ['معمول يوناني', 'Greek Ma’amoul', '6.00', 'kg'],
        ['شوكولاتة دبي', 'Dubai Chocolate', '1.00', 'pc'],
      ]},
      { ar: 'أصناف', en: 'More Sweets', items: [
        ['عش لوتس', 'Lotus Nest', '6.00', 'kg'], ['عش نوتيلا', 'Nutella Nest', '6.00', 'kg'], ['عش السرايا', 'Ish al-Saraya', '4.00', 'kg'],
        ['وربات قشطة', 'Qashta Warbat', '4.00', 'kg'], ['زنود قشطة', 'Znoud Qashta', '4.00', 'kg'], ['عصملية', 'Osmalieh', '4.00', 'kg'],
        ['أصابع كنافة', 'Kunafa Fingers', '4.00', 'kg'], ['بسبوسة قشطة', 'Qashta Basbousa', '4.00', 'kg'], ['بسبوسة نوتيلا', 'Nutella Basbousa', '5.00', 'kg'],
        ['سمسمية سادة', 'Plain Simsimiyeh', '5.00', 'kg'], ['تمرية مكسرات', 'Tamriyeh with Nuts', '6.00', 'kg'], ['أصابع كاجو', 'Cashew Fingers', '6.00', 'kg'],
        ['أصابع جوز', 'Walnut Fingers', '6.00', 'kg'], ['مبرومة جوز هند', 'Coconut Mabrouma', '7.00', 'kg'], ['ثم السمكة', 'Thom al-Samakeh', '6.00', 'kg'],
      ]},
    ],
  },
  {
    id: 'cakes',
    ar: 'الكيك والجاتو', en: 'Cakes & Gâteaux',
    subAr: 'قوالب وقطع جاتو لكل مناسبة',
    subEn: 'Whole cakes and gâteau slices for every occasion.',
    image: 'ck-ferrero', imageAltAr: 'كيكة فيريرو بالشوكولاتة', imageAltEn: 'Ferrero chocolate cake',
    products: [
      { img: 'ck-ferrero', ar: 'كيكة فيريرو بالشوكولاتة', en: 'Ferrero Chocolate Cake' },
      { img: 'ck-sponge-choc', ar: 'كيكة إسفنجية بالشوكولاتة', en: 'Chocolate Sponge Cake' },
      { img: 'ck-sponge-lotus', ar: 'كيكة إسفنجية باللوتس', en: 'Lotus Sponge Cake' },
      { img: 'ck-cheesecake', ar: 'تشيز كيك', en: 'Cheesecake', price: '1.25' },
    ],
    priceGroups: [
      { ar: 'جاتو', en: 'Gâteau', items: [
        ['رونت', 'Ront', '0.65'], ['رنش', 'Ransh', '0.65'], ['قالب صغير', 'Small Cake', '8.00'], ['قالب وسط', 'Medium Cake', '12.00'],
        ['قالب كبير', 'Large Cake', '15.00'], ['قالب تشيز كيك', 'Cheesecake (whole)', '7.00'], ['قالب تشيز كيك وسط', 'Medium Cheesecake (whole)', '10.00'],
        ['كيكة تركية', 'Turkish Cake', '5.00'], ['قطع سبيشل', 'Special Slice', '1.00'], ['قطع سبيشل 1.25', 'Special Slice 1.25', '1.25'],
        ['قطع سبيشل 1.5', 'Special Slice 1.5', '1.50'], ['مهلبية', 'Muhallabia', '0.75'], ['لوتس', 'Lotus Cup', '0.75'],
        ['جلي', 'Jelly', '0.75'], ['كريم كراميل', 'Crème Caramel', '0.75'], ['إكلير', 'Éclair', '0.50'],
      ]},
      { ar: 'كيك وكوكيز', en: 'Cakes & Cookies', items: [
        ['تارت', 'Tart', '1.00'], ['كب كيك', 'Cupcake', '0.35'], ['مفن كيك', 'Muffin', '0.35'], ['إنجليش كيك إكسترا', 'English Cake Extra', '2.50'],
        ['سبليهات', 'Sablés', '6.00', 'kg'], ['كوكيز فرنسي', 'French Cookies', '3.50', 'kg'], ['موس كيك', 'Mousse Cake', '1.00'],
        ['تشيز كيك', 'Cheesecake Slice', '1.25'], ['براونيز', 'Brownies', '1.25'], ['بولز', 'Cake Balls', '0.35'],
      ]},
    ],
  },
  {
    id: 'donuts',
    ar: 'الدونات', en: 'Donuts',
    subAr: 'دونات من الخبّازون… تجربة بتعيشها بكل لقمة',
    subEn: 'Khabbazoun donuts — an experience in every bite.',
    image: 'dn-assort', imageAltAr: 'تشكيلة دونات ملوّنة', imageAltEn: 'Assorted colorful donuts',
    products: [
      { img: 'dn-choc', ar: 'دونات بالشوكولاتة', en: 'Chocolate Donut' },
      { img: 'dn-color', ar: 'دونات مزيّنة', en: 'Decorated Donut' },
      { img: 'dn-green', ar: 'تشكيلة الدونات', en: 'Donut Selection' },
    ],
    priceNoteAr: 'أسعار الدونات غير منشورة بعد — اسألونا عن الأصناف المتوفرة اليوم.',
    priceNoteEn: 'Donut prices are not published yet — ask us what’s available today.',
    priceGroups: [],
  },
  {
    id: 'maamoul',
    ar: 'المعمول والبيتيفور', en: 'Ma’amoul & Petit Fours',
    subAr: 'مزيج من التميّز والطعم الفاخر',
    subEn: 'A blend of distinction and indulgent flavor.',
    image: 'pf-colored', imageAltAr: 'بيتيفور ملوّن مع كاسة شاي', imageAltEn: 'Colorful petit fours with a glass of tea',
    products: [
      { img: 'sw-maamoul', ar: 'مشكّل معمول', en: 'Assorted Ma’amoul' },
      { img: 'pf-petitfour', ar: 'بيتيفور', en: 'Petit Fours' },
    ],
    priceGroups: [
      { ar: 'مشكّل نواشف', en: 'Dry Sweets', items: [
        ['كعك فلسطيني', 'Palestinian Ka’ak', '6.00', 'kg'], ['معمول طحين عجوة', 'Date Ma’amoul (flour)', '6.00', 'kg'],
        ['معمول سميد عجوة', 'Date Ma’amoul (semolina)', '6.00', 'kg'], ['معمول حلبي', 'Aleppo Ma’amoul', '16.00', 'kg'],
        ['معمول جوز', 'Walnut Ma’amoul', '10.00', 'kg'], ['برازق', 'Barazek', '6.00', 'kg'], ['غريبة', 'Ghraybeh', '6.00', 'kg'], ['ستروز', 'Stroz', '6.00', 'kg'],
      ]},
      { ar: 'بيتيفور', en: 'Petit Fours', items: [
        ['أصابع كاكاو', 'Cocoa Fingers', '6.00', 'kg'], ['أصابع فانيلا', 'Vanilla Fingers', '6.00', 'kg'], ['فانيلا بستاشيو', 'Vanilla Pistachio', '6.00', 'kg'],
        ['فانيلا لوتس', 'Vanilla Lotus', '6.00', 'kg'], ['فانيلا نوتيلا', 'Vanilla Nutella', '6.00', 'kg'], ['كاكاو بستاشيو', 'Cocoa Pistachio', '6.00', 'kg'],
        ['كاكاو لوتس', 'Cocoa Lotus', '6.00', 'kg'], ['كاكاو نوتيلا', 'Cocoa Nutella', '6.00', 'kg'],
      ]},
    ],
  },
  {
    id: 'drinks',
    ar: 'العصائر والمشروبات', en: 'Juices & Drinks',
    subAr: 'قائمة العصائر والمشروبات قيد التحديث',
    subEn: 'Our juice and drinks menu is being updated',
    placeholder: true,
    priceNoteAr: 'لا توجد بعد صور أو أسعار منشورة للعصائر — اتصلوا فينا وبنخبركم بالمتوفر.',
    priceNoteEn: 'No juice photos or prices have been published yet — call us for what’s available.',
    products: [], priceGroups: [],
  },
];

export const featured = {
  hero: { img: 'ft-cinnamon', ar: 'سينابون بالشوكولاتة', en: 'Chocolate Cinnamon Roll', descAr: 'دفعة سعادة بكل قضمة', descEn: 'A burst of joy in every bite' },
  side: [
    { img: 'ck-ferrero', ar: 'كيكة فيريرو', en: 'Ferrero Cake' },
    { img: 'sw-baklava-pist', ar: 'بقلاوة بالفستق الحلبي', en: 'Pistachio Baklava', descAr: 'فخامة المذاق من حلويات الخبّازون', descEn: 'Pure indulgence from Khabbazoun sweets' },
    { img: 'sw-ish-lotus', ar: 'عش البلبل باللوتس والبستاشيو', en: 'Lotus & Pistachio Nest' },
    { img: 'dn-assort', ar: 'الدونات', en: 'Donuts', descAr: 'تجربة بتعيشها بكل لقمة', descEn: 'An experience in every bite' },
    { img: 'sw-fteer', ar: 'الفطيرة', en: 'Fteer', descAr: 'مقرمشة من برّا وطريّة من جوّا', descEn: 'Crisp outside, soft inside' },
    { img: 'pf-colored', ar: 'بيتيفور', en: 'Petit Fours', descAr: 'مزيج من التميّز والطعم الفاخر', descEn: 'A blend of distinction and indulgence' },
    { img: 'sw-kunafa-fingers', ar: 'أصابع كنافة', en: 'Kunafa Fingers' },
  ],
};

export const gallery = ['g-almond','sw-baklava-pist','g-bread','g-walnut','pa-cinnamon','g-nammoura','g-cake','sw-ish-lotus','g-sticks','sw-maamoul','g-harisseh','bf-hummus'];

export const galleryAlt = {
  'g-almond': ['هريسة باللوز', 'Harisseh with almonds'], 'g-walnut': ['بقلاوة بالجوز', 'Walnut baklava'], 'pa-cinnamon': ['سينابون', 'Cinnamon rolls'], 'g-nammoura': ['نمورة بالقشطة', 'Nammoura with cream'], 'g-cake': ['كيكة شوكولاتة بالفراولة', 'Chocolate cake with strawberries'], 'sw-ish-lotus': ['عش البلبل', 'Bird’s nest sweets'], 'g-sticks': ['أصابع مقرمشة', 'Crunchy sticks'], 'sw-maamoul': ['معمول', 'Ma’amoul'],
  'g-danish': ['معجنات بالشوكولاتة', 'Chocolate pastries'], 'sw-baklava-pist': ['بقلاوة بالفستق الحلبي', 'Pistachio baklava'],
  'g-bread': ['خبز طازج', 'Fresh bread'], 'g-shells': ['حلويات بالفستق', 'Pistachio sweets'], 'pa-zaatar': ['معجنات زعتر', 'Za’atar pastries'],
  'g-harisseh': ['هريسة', 'Harisseh'], 'g-roses': ['حلويات ملفوفة على لوح خشب', 'Rolled sweets on a wooden board'],
  'pf-colored': ['بيتيفور ملوّن', 'Colorful petit fours'], 'g-choc': ['حلويات مغطّاة بالشوكولاتة', 'Chocolate-dipped sweets'],
  'g-rolls': ['خبز طري وكروسان', 'Soft rolls and croissant'], 'g-nuts': ['حلويات بالمكسرات', 'Nut sweets'], 'bf-hummus': ['صحن حمّص', 'A plate of hummus'],
};
