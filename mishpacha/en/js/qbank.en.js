/* The Family Newsletter (English) - overlay for js/qbank.js: the weekly journey.
   Load order on the English pages: ../js/config.js, ../js/qbank.js, en/js/config.en.js, then this file (last).
   Every Hebrew value that qbank.js creates or overwrites on window.FAMILY is replaced here, in place.
   Ids, keys, numbers, icons, colors and function signatures stay exactly as in qbank.js: only the language changes.
   The question order inside each category matters (the shared newsletter rotates through them by index).
   Terms and rules: en_build/GLOSSARY.md (Hashem only, "newsletter", natural American English). */
(function () {
  'use strict';
  var C = window.FAMILY;
  if (!C) return;
  C.ui = C.ui || {};
  // copies src onto C.ui[key] (creating it if config.en.js replaced C.ui), so keys from other files are kept
  function put(key, src) {
    var o = C.ui[key] = C.ui[key] || {};
    Object.keys(src).forEach(function (k) { o[k] = src[k]; });
  }
  function byId(list, en) {
    (list || []).forEach(function (x) {
      var e = en[x.id]; if (!e) return;
      Object.keys(e).forEach(function (k) { x[k] = e[k]; });
    });
  }

  /* ---------- The question bank (same categories, same order, same number of questions) ---------- */
  var PERSONAL = 'Confidence-building questions';
  byId(C.qbank, {
    us: { name: 'Our Family', head: 'How well do you know your family?', qs: [
      'Which three words describe your family?',
      'What is your favorite family experience?',
      'What food does your family love most?',
      'If your family took a week-long trip anywhere in the country, where would you go?',
      'If your family entered a talent show, which talent could win you first prize?',
      'If your family had a saying or motto, what would it be?',
      'What do you love doing most together as a family?',
      'One reason it\'s great to be at our house',
      'What is your favorite family outing?',
      'Of all the places you\'ve visited as a family, which one is your favorite?',
      'What makes your house feel like home?',
      'Which animal is most like your family, and why?'
    ] },
    fun: { name: 'Just for Fun', head: 'A question with a smile!', qs: [
      'If your family had a theme song, which song would you choose?',
      'If you could plan the perfect family Shabbat, what would it look like?',
      'If you could invite anyone at all to a family dinner, who would it be?',
      'If you had to choose a new family pet, what would it be, and what would you name it?',
      'If you could switch places with someone in the family for one day, who would you pick?'
    ] },
    memories: { name: 'Memories & Good Times', head: 'Remembering a good moment!', qs: [
      'Share something funny that happened in your family.',
      'Where did you go on a family trip or vacation that you\'d happily recommend?',
      'Share something good that happened to you recently.',
      'Have you learned something new lately?',
      'Do you have a hobby you could share with the family?',
      'What part of your day do you look forward to most?',
      'What are you especially looking forward to in the coming weeks?'
    ] },
    ideas: { name: 'Knowledge, Inspiration & Tips', head: 'Got a recommendation?', qs: [
      'Which book would you recommend that everyone in the family read?',
      'Which song always puts you in a good mood?',
      'What is a piece of good advice you got that has stayed with you?',
      'What is one thing you learned recently that surprised you?'
    ] },
    values: { name: 'Values, Kindness & Gratitude', head: 'Seeing the good!', qs: [
      'What act of kindness did you see recently that touched you?',
      'Which good quality do you especially admire in someone in the family?',
      'What, and who, are you especially grateful for?',
      'Who did something kind for you recently, and what did they do?',
      'What is one simple, everyday thing you\'re glad you have?',
      'What helps you see the good even when things don\'t go your way?'
    ] },
    praise: { name: 'Shout-outs & Appreciation', head: 'Time for a shout-out!', qs: [
      'Which family member would you like to give a shout-out to, and for what?',
      'What good thing did you notice in someone recently that you\'d like to learn from?'
    ] },
    adventure: { name: 'Imagination & Adventure', head: 'Off on an adventure!', qs: [
      'If you were stuck on a desert island, which three things would you take with you?',
      'If you could live anywhere in the country for a month, where would you choose?',
      'If you could travel in time, which period in history would you visit?',
      'If you could be an expert in one field without ever studying it, what would you choose?',
      'If you could build a house anywhere in the country, where would you build it?'
    ] },
    choices: { name: 'Surprising Choices', head: 'Just one pick. Make it count!', qs: [
      'If you had to eat just one food for a whole week, what would it be?',
      'If you could have an unlimited supply of one thing, what would you choose?',
      'If you could meet one person from the past, who would you choose?'
    ] },
    inventions: { name: 'Inventions & Superpowers', head: 'Let\'s invent something!', qs: [
      'If you could invent a gadget that makes life at home easier, what would it do?',
      'If you could add one hour to the day, what would you do with it?',
      'If you could make one household chore disappear forever, which one would you pick?'
    ] },
    prefer: { name: 'Would You Rather?', head: 'Would you rather?', qs: [
      'If you had the choice, would you rather live by the ocean or deep in a forest? Why?',
      'If you had the choice, would you rather hike snowy mountains or the desert? Why?',
      'If you had the choice, would you rather be able to play every instrument or speak every language? Why?'
    ] },
    // the confidence-building questions (Avraham 29.12): in English "you" fits a boy or a girl, so no gendered wording
    strengths: { name: 'My Strengths & Abilities', head: 'My strengths and abilities', group: PERSONAL, qs: [
      'What do you think you\'re especially good at?',
      'What can you do today that you couldn\'t do before?',
      'Which talent of yours are you proud of?',
      'What do your friends like about you?',
      'When did you feel especially successful?'
    ] },
    courage: { name: 'Believing in Myself', head: 'Believing in myself and facing challenges', group: PERSONAL, qs: [
      'When did you do something you were scared to do, and pull it off?',
      'What do you do when something is hard for you?',
      'What did you manage to do even though at first you thought you couldn\'t?',
      'What do you tell yourself when things feel hard?',
      'What is a mistake you made that taught you something important?',
      'When did you keep going even though it was hard?'
    ] },
    around: { name: 'Me and the People Around Me', head: 'Me and the people around me', group: PERSONAL, qs: [
      'When did you feel that someone really appreciated you?',
      'What compliment have you gotten that stayed with you?',
      'When did you manage to make someone happy?',
      'What good thing did you do recently that maybe nobody noticed?',
      'What do you think your friends can learn from you?',
      'Who believes in you the most, and what do they see in you?'
    ] },
    dreams: { name: 'Dreams & Goals', head: 'Dreams and goals', group: PERSONAL, qs: [
      'What is something you would love to succeed at?',
      'Which dream of yours would you love to make come true?'
    ] },
    thanks: { name: 'Gratitude & Self-Appreciation', head: 'Gratitude and self-appreciation', group: PERSONAL, qs: [
      'What is one thing about yourself that you thank Hashem for?'
    ] },
    special: { name: 'Special Questions to End With', head: 'A special question', group: PERSONAL, qs: [
      'If you had to give yourself one compliment, what would it be?',
      'When did you feel truly special?',
      'If you could see yourself through the eyes of someone who loves you, what do you think you would discover?'
    ] }
  });

  /* ---------- Deadline for sending content (shown after "send by ...", and as dropdown options) ---------- */
  byId(C.DEADLINES, {
    tue: { text: 'Tuesday night' },
    wed: { text: 'Wednesday night' },
    thu: { text: 'Thursday morning' },
    fri: { text: 'Thursday night' }
  });
  (C.DEADLINES || []).forEach(function (d) { if (d.id === '') d.text = 'No deadline'; });

  /* ---------- Why leave an email, and the invite on the newsletter home ---------- */
  C.ui.houseMailTitle = 'Want the newsletter to come straight to you, with a little reminder every week?';
  C.ui.houseMailHelp = 'Leave your email and get three things: the shared newsletter ready to print before Shabbat, next week\'s question with your link, and one small reminder if you haven\'t shared yet. It\'s optional, and you can unsubscribe with one click.';
  C.ui.stateNew = 'A fun two-minute moment for a couple or the whole family: a photo, and one question you answer together. It\'s optional, and the full newsletter comes to you either way.';
  C.ui.houseInvite = function (last, par, group) {
    return (group === 'friends' || !last ? 'A shared Shabbat newsletter is in the works' : 'The ' + last + ' family is putting together a shared Shabbat newsletter') + (par ? ' for Parshat ' + par : '')
      + ', and there\'s room in it for your household too. It\'s a fun two-minute moment for a couple or the whole family: pick a photo, and answer one question together.';
  };

  /* ---------- The whole journey ---------- */
  put('jr', {
    // opening
    hiTag: 'This week in your family newsletter...',
    hiTitle: 'Here comes the fun part! It\'s time to add a little of your family\'s special touch to the Shabbat newsletter.',
    hiText: 'Your newsletter is already waiting for you, complete from start to finish. Want to add a little of your family\'s week to it?',
    hiFun: 'A fun two-minute moment for a couple or the whole family',
    hiHow: 'Sit down together, as a couple or with the kids: pick a photo, flip a card, and answer one question. Share a laugh, remember something good, and that\'s it. You can also do it on your own.',
    hiHouse: function (last, group) { return (group === 'friends' || !last ? 'The shared newsletter' : 'The ' + last + ' family\'s newsletter') + ' is already waiting, complete from start to finish. Want to add something small from your home?'; },
    hiDeadline: function (t) { return 'To make it into this Shabbat\'s newsletter, send it in by ' + t + '.'; },
    hiGo: 'Let\'s get started!',
    hiLabel: 'Which household is this from? This is how it will appear in the newsletter',
    hiLabelPh: 'For example: the Cohen family from Jerusalem',
    // photos
    phCount: 'Step 1 of 3',
    phTitle: 'Let\'s add some color to the family newsletter!',
    phText: function (n) { return 'A photo from a trip, something the kids made, a family moment, or just a nice moment you caught on camera. Choose ' + (n === 1 ? 'one photo' : 'up to ' + (n === 2 ? 'two' : n) + ' photos') + ' you\'d be happy to share with the family.'; },
    phAny: 'The photos don\'t have to be from this past week. A nice photo from the last little while works too.',
    phPick: 'Choose photos from your gallery',
    phMore: 'Add another photo',
    phFull: 'That\'s as many photos as fit in the newsletter',
    phCap: 'What\'s in the photo? (optional)',
    phNext: 'On to the question',
    phSkip: 'No photos this week',
    // the question
    qCount: 'Step 2 of 3',
    qBackTitle: 'Which question is waiting for you this week?',
    qBackText: 'A new question every week. Flip the card and find out.',
    qFlip: 'Flip the card',
    qLead: 'Ask the question out loud and let everyone answer. You can write one answer for everyone, or a separate answer for each person by name.',
    qWho: 'Who is answering?',
    qWhoPh: 'Dad, Noa, all of us...',
    qAns: 'The answer',
    qAdd: 'Someone else in the family wants to answer',
    qDel: 'Remove this answer',
    qWords: function (n, max) { return n > max ? n + ' words. Try to keep it to about ' + max + ', so it fits nicely in the newsletter.' : ''; },
    qDone: 'Add it to the newsletter!',
    qSkip: 'Skip the question this week',
    qDraw: 'Draw a different question',
    qPick: 'Choose a question from the list',
    qPickLabel: 'Choose a topic',
    qOwn: 'Write our own question',
    qOwnLabel: 'Our question',
    qOwnSave: 'Use our question',
    qLauncher: 'You choose this week\'s question. You can draw a different one, or pick one from the list.',
    qLauncherShared: 'You choose the question, and every family you invited will see it. You can draw a different one, or pick one from the list.',
    qSaving: 'Saving the question...',
    qErr: 'We couldn\'t save the question. Please try again in a moment.',
    qOff: 'This week you chose to go without a shared question.',
    qOptional: 'Answering is optional. Even one line is great.',
    qPickQs: function (name) { return 'Questions in "' + name + '"'; },
    qPickNow: 'This week\'s question',
    qPickClose: 'Close the list',
    // the end
    endCount: 'Step 3 of 3',
    endTitle: 'Beautiful! Once again, you added something of your own to the family newsletter!',
    endTitleEmpty: 'Just one more moment, and the newsletter will have something of yours',
    endText: 'Your photos and answer can appear in the family newsletter and become part of what you read and share around the Shabbat table.',
    endTextEmpty: 'You haven\'t added a photo or an answer yet. You can go back a step, or write something short here.',
    endMore: 'Is there anything else you\'d like to share with the family?',
    endMoreHelp: 'A mazal tov, an announcement, a thank-you, or a little story. Optional.',
    endMorePh: 'Write here, whatever you like.',
    endEditPhotos: 'Edit photos',
    endEditQ: 'Edit answer',
    endSend: 'Send it to the newsletter!',
    endSendAgain: 'Send the changes to the newsletter',
    endFinish: 'We\'re done, thank you!',
    endSaving: 'Saving what you added to the newsletter...',
    endSaved: 'Saved. What you added is with us, and it will go into the newsletter.',
    endNotSent: 'Some things here haven\'t been sent yet. Tap the button below, and they\'ll go into the newsletter.',
    endLost: 'One of the photos didn\'t come through, probably because the file is too large. Try attaching it again, or choose a different photo.',
    rowWait: 'Waiting to be sent',
    rowPhotos: function (n) { return n ? (n === 1 ? 'One photo' : n + ' photos') : 'No photos'; },
    rowAnswers: function (n) { return n ? (n === 1 ? 'One answer to the question' : n + ' answers to the question') : 'No answer to the question'; },
    // an interview, offered every week to whoever started the newsletter
    ivTitle: 'Would you like an interview in this week\'s newsletter too?',
    ivText: function (name) { return 'Choose an interview from the list, and send Grandpa, an aunt or one of the kids a link. They answer on their own, whenever it suits them. Our suggestion for this week: "' + name + '".'; },
    ivGo: 'Choose an interview',
    ivHas: function (who) { return 'The interview with ' + who + ' is already on its way to the newsletter.'; },
    ivEdit: 'Edit interview',
    // after sending: a little idea for next week
    nextTitle: 'Sent! Your newsletter is being updated.',
    nextTitleHouse: 'Thank you so much! What you shared is on its way to the shared newsletter.',
    nextIdeaTitle: 'A little idea for next week',
    nextIdea: 'During the week, keep an eye out for moments worth saving: something beautiful the kids made, a family trip, a special experience, or a photo everyone loves. It might find its place in next week\'s newsletter!',
    nextTease: 'And next week a new card is waiting for you, with a completely different question.',
    nextEdit: 'Change or add something',
    nextHome: 'Back to your family page',
    tipTitle: 'Did you know?'
  });

  /* ---------- Little tips for whoever started the newsletter (one at a time, after sending) ---------- */
  byId(C.TIPS, {
    note: { text: 'The cut-out card at the end of the newsletter can be whatever you choose: a Shabbat Challenge, a family game, or a blessing.', act: 'Choose the cut-out card' },
    sections: { text: 'You can switch sections every week. Tired of the riddles? Swap them for a comic strip, a word search or another section.', act: 'Switch sections' },
    interview: { text: 'You can send Grandpa or Grandma a link to an interview. They answer on their own, and the interview goes into the newsletter.', act: 'Set up an interview' },
    archive: { text: 'Every newsletter you\'ve received is saved in your family page, and you can download and print it again.', act: 'See past issues' },
    design: { text: 'The newsletter\'s design, background and logo aren\'t set in stone. You can refresh them whenever you like.', act: 'Change the design' },
    houses: { text: 'You can add more households to the newsletter, from the family or from the neighborhood. Each household gets its own link.', act: 'Invite families' }
  });

  /* ---------- A family celebration this week ---------- */
  // the = the event with "the" (used inside the questions); full = with the person's name ("Noam's bar mitzvah").
  byId(C.EVENTS, {
    bar: { name: 'Bar mitzvah', the: 'the bar mitzvah' },
    bat: { name: 'Bat mitzvah', the: 'the bat mitzvah' },
    wedding: { name: 'Wedding', the: 'the wedding' },
    engage: { name: 'Engagement', the: 'the engagement' },
    birth: { name: 'New baby', the: 'the birth', full: function (n) { return 'the birth of ' + n; } },
    brit: { name: 'Brit milah', the: 'the brit milah' },
    birthday: { name: 'Birthday', the: 'the birthday' },
    anniv: { name: 'Anniversary', the: 'the anniversary' },
    chalake: { name: 'Upsherin', the: 'the upsherin' },
    other: { name: 'Another celebration', the: '' }
  });
  // "the Siddur party" / "our Siddur party" -> "Siddur party"
  function bare(s) { return String(s || '').replace(/\s+/g, ' ').trim().replace(/^(the|a|an|our|my|his|her|their)\s+/i, ''); }
  // "Noam" -> "Noam's", "Danny and Noa" -> "Danny and Noa's", "Yehudis" -> "Yehudis'"
  function poss(n) { return /s$/i.test(n) ? n + '\'' : n + '\'s'; }
  // ev = { kind, name, custom } -> { the, name, full, baby } (null if the event is not known)
  C.eventText = function (ev) {
    var k = ev && C.eventKind(ev.kind); if (!k || !(ev.name || '').trim()) return null;
    var n = ev.name.trim(), base = k.id === 'other' ? bare(ev.custom) : bare(k.the); if (!base) return null;
    return { the: 'the ' + base, name: n, full: k.full ? k.full(n) : poss(n) + ' ' + base, baby: !!k.baby };
  };
  // the questions for the event. q = the question, s = a short heading (how a household's answer appears in a shared
  // newsletter). In a shared newsletter: the first two.
  C.eventQs = function (ev, shared) {
    var t = C.eventText(ev); if (!t) return [];
    var n = t.name, L = t.baby ? [
      { q: 'What blessing would you like to send for the birth of ' + n + '?', s: 'A blessing for the birth of ' + n },
      { q: 'How did you feel when you heard about the birth of ' + n + '?', s: 'When we heard the news about ' + n },
      { q: 'What do you wish for ' + n + '?', s: 'Our wishes for ' + n },
      { q: 'What good advice do you have for the new parents?', s: 'Advice for the new parents' },
      { q: 'What is the first thing you\'d like to teach ' + n + '?', s: 'The first thing we\'ll teach ' + n },
      { q: 'What excites you most about a new baby in the family?', s: 'A new baby in the family' },
      { q: 'Which song or story would you like to sing or tell ' + n + '?', s: 'A song or story for ' + n },
      { q: 'What would you most want ' + n + ' to know about our family?', s: 'What we want ' + n + ' to know about our family' }
    ] : [
      { q: 'What blessing would you like to give ' + n + ' in honor of ' + t.the + '?', s: 'A blessing for ' + n },
      { q: 'Share a special or funny memory you have with ' + n + '.', s: 'A memory with ' + n },
      { q: 'Which three words describe ' + n + '?', s: n + ' in three words' },
      { q: 'What do you love most about ' + n + '?', s: 'What we love about ' + n },
      { q: 'What have you learned from ' + n + '?', s: 'What we learned from ' + n },
      { q: 'Which moment around ' + t.the + ' moves you the most?', s: 'The moment that moved us' },
      { q: 'What do you wish for ' + n + ' in the years ahead?', s: 'Our wishes for ' + n },
      { q: 'What good advice or warm words do you have for ' + n + '?', s: 'Warm words for ' + n }
    ];
    L = shared ? L.slice(0, 2) : L;
    return L.map(function (x, i) { return { id: 'ev' + (i + 1), q: x.q, s: x.s }; });
  };
  put('ev', {
    label: 'Family celebration',
    ask: 'A family celebration this week?',
    askText: 'A bar mitzvah, a wedding, a new baby, a birthday... Tell us, and this week\'s questions will be all about it.',
    askGo: 'Add a celebration',
    formTitle: 'What is your family celebrating this week?',
    formLead: 'It can be this week, or something that just happened. This week\'s questions will be about it.',
    formLeadShared: 'It can be this week, or something that just happened. Every family in the newsletter will get two questions about it.',
    kindLabel: 'Choose the kind of celebration',
    customLabel: 'What is the occasion?',
    customPh: 'For example: Siddur party',
    nameLabel: 'Who are we celebrating?',
    namePh: 'For example: Noam, or: Danny and Noa',
    nameBaby: 'The baby\'s name. If there\'s no name yet, you can write "the new baby".',
    save: 'Save the celebration',
    saving: 'Saving...',
    remove: 'Cancel this week\'s celebration',
    back: 'Back without changes',
    errKind: 'Choose the kind of celebration.',
    errCustom: 'Write what the occasion is.',
    errName: 'Write who you\'re celebrating.',
    errFail: 'We couldn\'t save the celebration. Please try again in a moment.',
    tag: function (full) { return 'In honor of ' + full; },
    homeHas: function (full) { return 'This week\'s newsletter is in honor of ' + full + '.'; },
    homeGo: 'Change',
    listTitle: function (full) { return 'Questions in honor of ' + full; },
    listLead: 'Answer whichever ones you like, as many as you like. Even two or three answers make a beautiful page for the occasion.',
    second: 'And one more question in honor of the celebration',
    answer: 'Your answer',
    done: function (n) { return n === 1 ? 'You answered one question' : 'You answered ' + n + ' questions'; },
    row: function (n) { return n ? (n === 1 ? 'One answer in honor of the celebration' : n + ' answers in honor of the celebration') : 'No answers for the celebration yet'; },
    edit: 'Edit answers',
    toolHas: function (full) { return 'This week\'s questions are in honor of ' + full + '.'; },
    toolChange: 'Change or cancel the celebration',
    toolAdd: 'We have a family celebration this week'
  });

  /* ---------- Shared question, photos, interview picker, who already filled in ---------- */
  put('shared', {
    pickOpen: 'Choose a different question from the list',
    offBack: 'Bring back the shared question'
  });
  C.ui.photoFull = 'You can remove a photo and choose a different one instead.';
  put('ivPick', {
    title: 'Which interview are you sending this week?',
    lead: 'Choose an interview from the list, and the questions are ready. In the next step you write who you\'re interviewing, and send them a link.',
    week: 'This week\'s pick',
    taste: 'For example: ',
    legend: 'Three stories, and the readers guess',
    count: function (n) { return n === 1 ? 'One question' : n + ' questions'; }
  });
  put('inv', {
    sentYes: 'Done this week',
    sentNo: 'Not yet',
    sentSum: function (k, n) { return k ? (k === n ? 'Every family has added their part this week!' : k === 1 ? 'One family out of ' + n + ' has added their part this week' : k + ' out of ' + n + ' families have added their part this week') : 'No family has added their part yet this week'; }
  });
})();
