/* נטען אחרי מאגר השאלות. שאלת השבוע של בית ספר: רק מהמאגר של אברהם בניסוח לכיתה (qbank.school.js), שאלה מכל נושא בתורה.
   הרשימות weekly ו-weeklyFallback של המשפחות (סבא וסבתא, אבא ואמא) לא מתאימות לכיתה, ולכן לא בשימוש כאן. */
(function () {
  var C = window.FAMILY, cats = (C.qbank || []).filter(function (c) { return c.qs && c.qs.length; }), list = [], i = 0, more = true;
  while (more) { more = false; cats.forEach(function (c) { if (c.qs[i]) { list.push(c.qs[i]); more = true; } }); i++; }
  if (list.length) { C.weekly = {}; C.weeklyFallback = list; }
})();
/* בית ספר לא מקבל עלון במייל מהאתר: התכנים עוברים אלינו, והעלון מגיע כמו בכל שבוע. */
(function () {
  var U = window.FAMILY.ui = window.FAMILY.ui || {};
  U.sent = 'תודה! קיבלנו את מה ששלחתם. העלון יגיע אליכם כמו בכל שבוע.';
  U.stateSent = 'כבר שלחתם לנו תכנים לעלון של השבוע. אפשר לשנות ולהוסיף עד שהעלון יוצא.';
})();
