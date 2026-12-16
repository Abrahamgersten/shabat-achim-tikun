/* עלון משפחתי - כל מה שאברהם עשוי לרצות לשנות נמצא כאן: מחירים, מגבלות, נוסחים, עיצובים ורקעים.
   הקוד (wizard.js, home.js, sections.js, logo.js) רק קורא מכאן. */
window.FAMILY = {
  ENDPOINT: 'https://nuadpewhrhpdgznbbqbs.supabase.co/functions/v1/family-leaflet',

  // true = אין תשלום: ההרשמה נשלחת בלי סליקה, כדי שאפשר יהיה לבחון את כל התהליך. false = שלב התשלום חובה.
  TEST_MODE: true,
  PAYMENT_URL: '',            // קישור לדף התשלום המאובטח, כשתהיה סליקה

  MAX_LOGO_WORDS: 4,
  MAX_SECTIONS: 4,
  // מדורים שלא מציעים למשפחות (מדורים קצרים: בדיחה, חידה על דבר התורה, חידות בתמונות). להחזיר מדור = למחוק אותו מכאן
  HIDDEN_SECTIONS: ['milta', 'chida-dvar-torah', 'chidot-tmunot'],            // כמה מדורים משפחה בוחרת. את המיקום בעלון קובעים אנחנו
  MAX_PHOTOS_PER_WEEK: 9,     // כמה תמונות משפחה יכולה לשלוח לעלון אחד כשאין טקסט
  // ככל שיש יותר טקסט, נשאר במדור מקום לפחות תמונות. כל שורה: עד כמה מילים, כמה תמונות. מעל השורה האחרונה: PHOTOS_LONG_TEXT.
  // אותו כלל בדיוק נמצא ב-produce/family_content.py (photo_limit), כי הוא נגזר ממה שנכנס בפועל במדור בעלון.
  PHOTO_STEPS: [[0, 9], [40, 8], [110, 6], [170, 4], [230, 2]],
  PHOTOS_LONG_TEXT: 1,
  photoLimit: function (words) {
    for (var i = 0; i < this.PHOTO_STEPS.length; i++) if (words <= this.PHOTO_STEPS[i][0]) return this.PHOTO_STEPS[i][1];
    return this.PHOTOS_LONG_TEXT;
  },
  MAX_FIXES: 3,

  titleDefault: function (last) { return 'השבת של משפחת ' + last; },
  subtitleDefault: function (last) { return 'עלון שבועי של משפחת ' + last; },
  logoDefault: function (last) { return 'משפחת ' + last; },

  // ארבעת העיצובים. התמונות של g1-g3 הן מעלונים אמיתיים (PDF עם הפונטים שלנו), ושל g4 מהתבנית.
  // ארבעת העיצובים. fixedBg: true = העיצוב החדש, שהרקע שלו קבוע ולא בוחרים לו רקע.
  designs: [
    { id: 'g1', name: 'עננים', hint: 'כותרות המדורים בבועות ענן', img: 'assets/designs/g1-p1.webp?v=2', img2: 'assets/designs/g1-p2.webp?v=2' },
    { id: 'g2', name: 'מגילה', hint: 'שם העלון על מגילה, כותרות בסרטים', img: 'assets/designs/g2-p1.webp', img2: 'assets/designs/g2-p2.webp', plainTitle: true },
    { id: 'g3', name: 'פרחים', hint: 'עיגולים, עלים ופרחים', img: 'assets/designs/g3-p1.webp', img2: 'assets/designs/g3-p2.webp' },
    { id: 'g4', name: 'נוף מצויר', hint: 'העיצוב החדש: שלטי עץ ונוף מצויר', img: 'assets/designs/g4-p1.webp', img2: 'assets/designs/g4-p2.webp', fixedBg: true, isNew: true }
  ],
  backgrounds: [
    { id: 'blue', name: 'כחול', img: 'assets/bg/blue.webp' },
    { id: 'turquoise', name: 'טורקיז', img: 'assets/bg/turquoise.webp' },
    { id: 'green', name: 'ירוק', img: 'assets/bg/green.webp' },
    { id: 'purple', name: 'סגול', img: 'assets/bg/purple.webp' },
    { id: 'sunset', name: 'צבעי שקיעה', img: 'assets/bg/sunset.webp' },
    { id: 'sea', name: 'ים', img: 'assets/bg/sea.webp' }
  ],

  // המסלולים. price = המחיר לעלון אחד, בשקלים.
  plans: [
    { id: 'trial', name: 'התנסות ראשונה', price: 1, per: 'לעלון הראשון', text: 'העלון הראשון שלכם בשקל אחד בלבד, כדי לראות איך זה נראה אצלכם על שולחן השבת.', tag: 'להתחלה' },
    { id: 'single', name: 'עלון חד פעמי', price: 33, per: 'לעלון אחד', text: 'עלון אחד לשבת מיוחדת: שבת חתן, בר מצווה, שבת משפחתית.' },
    { id: 'monthly', name: 'מנוי חודשי', price: 19, per: 'לכל עלון', text: 'עלון חדש בכל שבוע במשך חודש, ואפשר להמשיך מחודש לחודש.' },
    { id: 'quarter', name: 'שלושה חודשים', price: 16, per: 'לכל עלון', text: 'עלון חדש בכל שבוע במשך שלושה חודשים, במחיר הכי נמוך לעלון.', tag: 'הכי משתלם' }
  ],

  // ההנעה לפעולה בפתקית של העלון (אברהם 16.12): המשפחה בוחרת אחת, או בלי. 'alt' מוצע רק במסלול של יותר מעלון אחד.
  // באתגר השבת עוברים עם כל משפחה על האתגרים אחד אחרי השני, וכשהם נגמרים ממשיכים בעונג שבת.
  cta: [
    { id: 'etgar', name: 'אתגר השבת', text: 'בכל עלון אתגר משפחתי קצר לשולחן השבת, ואיתו כרטיסיות מעוצבות להדפסה. בכל שבוע אתגר אחר.' },
    { id: 'oneg', name: 'עונג שבת', text: 'בכל עלון תיבות סימון קטנות: הילדים מסמנים בסוף השבת מה עשינו יחד, כמו שירי שבת, עזרה בשולחן וברכת המזון בקול.' },
    { id: 'alt', name: 'לסירוגין', text: 'שבוע אחד אתגר השבת, ובשבוע שאחריו עונג שבת, וחוזר חלילה.', multiWeekOnly: true },
    { id: 'none', name: 'בלי הנעה לפעולה', text: 'העלון יגיע בלי אתגר ובלי תיבות סימון.' }
  ],
  MULTI_WEEK_PLANS: ['monthly', 'quarter'],
  // ההסכמה לקבל הצעות במייל. לא מסומנת מראש (חוק התקשורת, סעיף 30א), וכל מייל שיווקי כולל קישור הסרה.
  MARKETING_CONSENT: 'אני מאשר/ת לקבל במייל מדי פעם הצעות ועדכונים מהעלון המשפחתי. אפשר להסיר את הכתובת בכל רגע, בלחיצה אחת.',

  // רעיונות לתכנים שמשפחה יכולה לשלוח לעלון
  ideas: [
    'מה היה לנו השבוע: טיול, אירוע, אורחים, משהו מצחיק שקרה.',
    'ברכת מזל טוב ליום הולדת, לבר מצווה או לבת מצווה.',
    'דבר תורה קצר שאחד הילדים הכין או אמר בגן.',
    'משפט מתוק של אחד הקטנים.',
    'תמונות מהשבוע עם שורה קצרה ליד כל תמונה.',
    'ציור של אחד הילדים (מצלמים ושולחים).',
    'תודה מיוחדת למישהו מהמשפחה: סבא, סבתא, אח גדול שעזר.',
    'מתכון שהכנו יחד לשבת.',
    'חידה או שאלה שהילדים מכינים לסבא ולסבתא.',
    'זיכרון או סיפור משפחתי של סבא וסבתא.'
  ]
};
