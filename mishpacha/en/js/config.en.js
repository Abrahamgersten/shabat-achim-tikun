/* The Family Newsletter, English overlay for ../js/config.js.
   Load order on the English pages: ../js/config.js, ../js/qbank.js, this file, then qbank.en.js.
   Only the language changes here: every id, key, number, price, flag, image path and function signature stays as in
   config.js. Keys that qbank.js owns (qbank, DEADLINES, ui.stateNew, ui.houseInvite, ui.houseMailTitle/Help,
   ui.photoFull, ui.jr, ui.ev ...) are translated in qbank.en.js, not here.
   Rules: GLOSSARY.md in en_build (Hashem only, "newsletter" never "leaflet", prices stay in shekels). */
(function () {
  'use strict';
  var C = window.FAMILY;
  if (!C) return;

  // ---- helpers ----
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  // "the Cohen family" (or "the family" when there is no last name yet)
  function fam(last) { last = String(last || '').trim(); return last ? 'the ' + last + ' family' : 'the family'; }
  // replace the items of a string array in place; same length unless anyLength
  function put(arr, list, anyLength) {
    if (!anyLength && arr.length !== list.length) console.warn('config.en.js: length differs', arr.length, list.length);
    arr.length = 0;
    for (var i = 0; i < list.length; i++) arr.push(list[i]);
  }
  // set fields on the item with this id in a list of objects
  function byId(list, id, props) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) { for (var k in props) list[i][k] = props[k]; return; }
    console.warn('config.en.js: no item with id ' + id);
  }

  // ---- extra sheet, signup note ----
  C.EXTRA_SHEET.title = 'Want a bigger newsletter?';
  C.EXTRA_SHEET.text = 'You can add a whole extra sheet to the newsletter, two more pages, and choose four more sections for it. The extra sheet also has more room for your stories and photos. Each extra sheet costs ₪{price} per newsletter.';
  put(C.EXTRA_SHEET.options, ['No extra sheet', 'One extra sheet', 'Two extra sheets']);
  C.EXTRA_SHEET.tooMany = 'To drop the extra sheet, first remove sections until only {n} are left.';

  C.SIGNUP_NOTE.label = 'Anything you\'d like to tell us about the newsletter?';
  C.SIGNUP_NOTE.help = 'Write here, in your own words, anything that matters to you that we should know before we put the newsletter together: a special request, something to emphasize, or something you want to make sure is not in it.';

  // ---- section groups (same order as config.js) ----
  var GROUP_NAMES = ['Torah and Parsha', 'Stories', 'Riddles and Games', 'Learning and Discovery'];
  for (var g = 0; g < C.SECTION_GROUPS.length && g < GROUP_NAMES.length; g++) C.SECTION_GROUPS[g].name = GROUP_NAMES[g];

  // ---- plans saving line, default names ----
  // e.g. "You save ₪14 on every newsletter, about ₪180 over three months, compared with the monthly subscription."
  C.planSaving = function (p) {
    if (!p || !p.saveVs) return '';
    var o = this.plans.filter(function (x) { return x.id === p.saveVs; })[0];
    if (!o || o.price <= p.price) return '';
    var d = o.price - p.price, all = d * (p.weeks || 0), round = Math.floor(all / 10) * 10;
    return 'You save ₪' + d + ' on every newsletter' + (round ? ', about ₪' + round + ' over three months' : '') + ', compared with ' + (o.the || 'the ' + String(o.name).toLowerCase()) + '.';
  };
  // title.js splits at "the": small top line "Shabbat with the", big main line "Cohen Family" (like "השבת של / משפחת כהן")
  C.titleDefault = function (last) { return 'Shabbat with the ' + (last ? last + ' ' : '') + 'Family'; };
  C.subtitleDefault = function (last) { return last ? 'The ' + last + ' family\'s weekly Shabbat newsletter' : 'Our family\'s weekly Shabbat newsletter'; };
  C.logoDefault = function (last) { return 'The ' + (last ? last + ' ' : '') + 'Family'; };

  // ---- designs, photo styles, backgrounds (the code adds the final period to each hint) ----
  byId(C.designs, 'g1', { name: 'Clouds', hint: 'Section titles in cloud bubbles' });
  byId(C.designs, 'g2', { name: 'Scroll', hint: 'The newsletter name on a scroll, titles on ribbons' });
  byId(C.designs, 'g3', { name: 'Flowers', hint: 'Circles, leaves and flowers' });
  byId(C.designs, 'g4', { name: 'Painted Landscape', hint: 'The new design: wooden signs and a painted landscape' });

  byId(C.photoStyles, '1', { name: 'Rounded corners', hint: 'Round corners and a thin colored frame' });
  byId(C.photoStyles, '3', { name: 'White border and shadow', hint: 'Like a real photo lying on the page' });
  byId(C.photoStyles, '4', { name: 'Taped on', hint: 'Two colorful strips of tape on the corners' });
  byId(C.photoStyles, '7', { name: 'Cloud', hint: 'A wavy colored frame' });
  byId(C.photoStyles, '11', { name: 'Postage stamp', hint: 'Jagged edges, like a stamp' });
  byId(C.photoStyles, '12', { name: 'Brushstrokes', hint: 'Loose edges, like a painting' });

  C.signupDefaultsNote = 'Each week there is a different cut-out card at the end of the newsletter: the Shabbat Challenge, a family game or Oneg Shabbat. On your family page you can choose one card to keep every week, or a newsletter with no card.';

  byId(C.backgrounds, 'blue', { name: 'Blue' });
  byId(C.backgrounds, 'turquoise', { name: 'Turquoise' });
  byId(C.backgrounds, 'green', { name: 'Green' });
  byId(C.backgrounds, 'purple', { name: 'Purple' });
  byId(C.backgrounds, 'sunset', { name: 'Sunset colors' });
  byId(C.backgrounds, 'sea', { name: 'Sea' });

  // ---- plans (prices stay in shekels; the code shows "<price> ₪ <per>") ----
  byId(C.plans, 'trial', { name: 'First-time trial', per: 'for the first newsletter', tag: 'Start here',
    text: 'A trial with no commitment: your first newsletter for just ₪5, so you can see how it looks on your own Shabbat table.' });
  byId(C.plans, 'single', { name: 'One-time newsletter', per: 'for one newsletter',
    text: 'One newsletter for a special Shabbat: a Shabbat Chatan (aufruf), a bar mitzvah, a family Shabbaton.' });
  byId(C.plans, 'monthly', { name: 'Monthly subscription', the: 'the monthly subscription', per: 'per newsletter',
    text: 'A new newsletter reaches you every week before Shabbat for a month, and you can keep going month by month.' });
  byId(C.plans, 'quarter', { name: 'Three months', per: 'per newsletter', tag: 'Best value',
    text: 'A new newsletter every week for three months, at the lowest price per newsletter.' });

  // ---- the cut-out card at the end of the newsletter ----
  byId(C.cta, 'etgar', { name: 'The Shabbat Challenge', text: 'Every newsletter has a short family challenge for the Shabbat table, with designed cards to print. A different challenge each week.' });
  byId(C.cta, 'game', { name: 'Weekly family game', text: 'Every newsletter has a short, fun game for the whole family around the Shabbat table, with nothing special to prepare. A different game each week.' });
  byId(C.cta, 'oneg', { name: 'Oneg Shabbat', text: 'Every newsletter has small checkboxes for good things we do together on Shabbat, like singing Shabbat songs, helping at the table and saying Birkat Hamazon out loud.' });
  byId(C.cta, 'rotate', { name: 'Changes every week', text: 'A different card each week: the Shabbat Challenge, a family game and Oneg Shabbat, taking turns.' });
  byId(C.cta, 'none', { name: 'No card', text: 'The newsletter will come without a challenge, without a game and without checkboxes.' });

  // ---- consent (never checked in advance; one-click removal) ----
  C.MARKETING_CONSENT = 'I agree to receive emails from The Family Newsletter: our private link, updates about the newsletter, and from time to time some offers too. You can remove your address at any moment, with one click.';
  C.HOUSE_CONSENT = 'I agree to receive emails from The Family Newsletter: the shared newsletter every week, a reminder to send content, and from time to time some offers too. You can remove your address at any moment, with one click.';

  // ---- landing page ----
  var I = C.intro;
  put(I.sections, ['Comic Strip', 'Parsha Riddles', 'This Week\'s Parsha', 'It Really Happened', 'Wonders of Creation', 'Spot the Difference']);
  I.sampleName = 'Cohen';
  I.ctas.hero = 'I want a personal newsletter for my family too';
  I.ctas.heroWithName = 'Design the {name} family newsletter';
  I.ctas.gallery = 'I want to pick sections for my kids';
  I.ctas.designs = 'I want to pick a design for our newsletter';
  I.ctas.table = 'I want a newsletter like this on our Shabbat table';
  I.ctas.yours = 'I want a newsletter with our family\'s stories';
  I.ctas.plans = 'I want a personal newsletter for my family too';
  I.ctas.plansTrial = 'I want to try a first newsletter for ₪{price}';
  I.ctas.faq = 'Got it, I want to start designing';
  I.ctas.closing = 'I want a personal newsletter for my family too';
  I.ctas.closingWithName = 'Design the {name} family newsletter';
  I.note = 'First you design the newsletter, which takes a few minutes. You only pay at the end, and the first newsletter costs just ₪5.';
  I.noteTest = 'Designing takes a few minutes. The site is in a testing period, so there is no charge.';
  I.testNote = 'The site is in a testing period right now, so there is no charge for the newsletter.';
  var FAQ = [
    ['Do we have to send our own photos and content?', 'No. The newsletter comes out full even without them, with the sections you chose. If you like, you can add photos and a few words from your week, and they will go into the newsletter.'],
    ['How do we get the newsletter?', 'The newsletter is emailed to you as a PDF, ready to print at home, every week at the start of the week. A copy of every newsletter is also saved for you on your family page.'],
    ['Can we add something of our own to the newsletter?', 'Yes, and you don\'t have to. Along with the newsletter you get a link to your family page. There you answer a few easy questions, the Question of the Week, or interview Grandpa, and we prepare your newsletter again with what you sent.'],
    ['Can we change the design or the sections later?', 'Yes. From your family page you can swap sections, change the design, the background and the logo, and edit what you sent for the newsletter.'],
    ['What happens after we finish designing?', 'We prepare your first newsletter based on what you chose, and email it to you within a few hours.'],
    ['What if we didn\'t send anything one week?', 'The newsletter still comes, full and ready, with the sections you chose. Your photos and words are an extra, not a requirement.'],
    ['Who sees the children\'s photos?', 'Only the people your newsletter goes to: you, and in a shared newsletter also the families who write it with you. Our team sees them in order to prepare the newsletter. We do not publish them anywhere else.'],
    ['Where are the photos stored?', 'On a secure server, in a private folder for your family. On the site, only your private link opens them. They are kept for one year from the day you uploaded them, and after a year they are deleted automatically. The newsletters we already made stay in your archive. You can also ask us to delete the photos sooner, at any time: just reply to the email your newsletter comes in.'],
    ['Why is it important to keep your private link safe?', 'Your private link is like a password: whoever has it can get into your family page, see the content and change the newsletter. Keep it to yourselves. The families who write with you have their own links.']
  ];
  if (I.faq.length !== FAQ.length) console.warn('config.en.js: faq length differs');
  for (var f = 0; f < I.faq.length && f < FAQ.length; f++) { I.faq[f].q = FAQ[f][0]; I.faq[f].a = FAQ[f][1]; }

  // ---- who the newsletter is for ----
  byId(C.tracks, 'home', { name: 'A newsletter for our family', text: 'One newsletter for your home and your Shabbat table. You choose the sections, and if you like, you add photos and stories from home every week.' });
  byId(C.tracks, 'extended', { name: 'A shared newsletter for several families', text: 'One newsletter that several families write together: the extended family, the neighbors in your building or friends from the community. Each family gets its own link, and adds a few words and a photo from its week.' });
  byId(C.groups, 'family', { name: 'The extended family', text: 'Grandma and Grandpa, the uncles and aunts, the cousins and the grandchildren.' });
  byId(C.groups, 'friends', { name: 'Neighbors or friends', text: 'The neighbors in your building or on your street, or friends from the community.' });
  C.sharedHowTitle = 'How does it work?';
  put(C.sharedHow, [
    'You design the newsletter and choose the sections, just like a newsletter for one family.',
    'At the end of signing up, you send each family its own link on WhatsApp. Nobody needs to sign up or download anything.',
    'Every week each family adds a few words and a photo from its week, and we put it all together in one newsletter for Shabbat.'
  ]);
  C.subtitleExtended = function (last) { return last ? 'The ' + last + ' extended family\'s weekly newsletter' : 'Our extended family\'s weekly newsletter'; };
  C.titleFriends = 'Our Shabbat, Together';
  C.subtitleFriends = 'A shared Shabbat newsletter for neighbors and friends';
  C.logoFriends = 'Together on Shabbat';
  // must match the English value of the "Dear neighbors and friends" option in the #salutation select (index.html)
  C.salutationFriends = 'Dear neighbors and friends';

  // ---- Shabbat times in a shared newsletter ----
  byId(C.zmanimModes, 'one', { name: 'We all live in the same city', text: 'We will put that city\'s Shabbat times in the newsletter.' });
  byId(C.zmanimModes, 'many', { name: 'We live in several cities', text: 'We will put a small table in the newsletter with the Shabbat times for each city. You can choose up to four cities.' });
  byId(C.zmanimModes, 'none', { name: 'No Shabbat times', text: 'Instead of Shabbat times, the newsletter will have a "Shabbat Shalom" greeting with the names of all the families who write in it.' });
  // The chips for "we live in several cities" (wizard.js drawCities; there is also a free "add a city" field).
  // No commas inside a name: the summary joins the chosen cities with ", ". (Roni may override this list in paths.en.js.)
  put(C.CITIES, [
    'Jerusalem', 'Beit Shemesh', 'Ra\'anana', 'Modi\'in', 'Efrat', 'Tel Aviv', 'Netanya', 'Haifa', 'Bnei Brak',
    'Brooklyn', 'Lakewood', 'Monsey', 'Teaneck', 'Five Towns', 'Passaic', 'Baltimore', 'Chicago', 'Cleveland', 'Detroit',
    'Los Angeles', 'Miami', 'Toronto', 'Montreal',
    'London', 'Manchester', 'Gateshead', 'Johannesburg', 'Melbourne', 'Sydney'
  ], true);

  // ---- the invitation video (the files are the Hebrew videos until English ones exist) ----
  var V = C.inviteVideo;
  V.fileNames.family = 'Our Family Newsletter.mp4';
  V.fileNames.friends = 'Our Shared Newsletter.mp4';
  V.tag = 'With a video';
  V.loading = function (pc) { return 'Getting the video ready... ' + pc + '%'; };
  V.ready = 'The video is ready. Tap here to send it';
  V.readyNote = 'The video is ready. Tap the button again, then choose WhatsApp and the person you are inviting.';
  V.sentNote = 'The message was also copied to the clipboard. If it didn\'t show up next to the video, paste it into the chat.';
  V.sentTo = function (name) { return 'Did you send ' + name + ' the video and the message? The button has moved on to the next family. If the message didn\'t show up next to the video, it is already copied: just paste it into the chat.'; };
  V.failNote = 'We couldn\'t prepare the video. The button will now send the message without the video.';
  V.download = 'Download the video, to attach it to the message';

  // ---- WhatsApp invitation to each family (Avraham's wording of 27.12, translated faithfully; *stars* = bold) ----
  C.inviteText = function (group, link, from, deadline) {
    var friends = group === 'friends';
    return (friends ? 'Hello, dear friends! 😊' : 'Hello, dear family! 😊')
      + '\n\n' + (friends ? 'I wanted to share a fun idea with you that I hope you\'ll love!' : 'I wanted to share a fun family idea with you that I hope you\'ll love!')
      + '\n\nMeet ' + (friends ? '*our shared newsletter*' : '*our family newsletter*') + ' - *a personal, beautifully designed Shabbat newsletter* that brings together the weekly parsha and our lives '
      + (friends ? 'as neighbors and friends.' : 'as a family.')
      + '\n\nEvery week we get a newsletter full of content, riddles and games, and it also has *a special place for our photos, experiences and stories*. '
      + 'That way, every week we create another little keepsake ' + (friends ? 'for all of us' : 'for our family') + ' ❤️'
      + '\n\n*How does it work? It\'s really simple!*'
      + '\n\n📸 Add *two nice photos* of the family.'
      + '\n🎲 Answer *a special family question*, which can also turn into a nice conversation at home.'
      + '\n\nThat\'s it! Our answers and photos go right into the designed newsletter.'
      + '\n\n⏱️ The whole thing takes *only about five minutes!*'
      + '\n\nThe newsletter is almost ready - the content, riddles and games are already in. But without your photos, stories and answers, it will be missing the part that makes it '
      + (friends ? '*truly a newsletter for all of us.*' : '*truly our family\'s newsletter.*')
      + (deadline ? '\n\n🗓️ To make it into this Shabbat\'s newsletter, send it in by ' + deadline + '.' : '')
      + '\n\n' + (friends ? '*To open it and add your content to the shared newsletter*' : '*To open it and add your content to the family newsletter*') + ' 👇🏻:\n' + link;
  };
  // the weekly reminder to a family that was invited in earlier weeks (approved 27.12)
  C.remindText = function (group, link, deadline, parasha, question) {
    var friends = group === 'friends';
    return (friends ? 'Hello, dear friends! 😊' : 'Hello, dear family! 😊')
      + '\n\n' + (friends ? '*Our shared newsletter*' : '*Our family newsletter*') + ' for ' + (parasha ? 'Shabbat Parshat ' + parasha : 'this coming Shabbat')
      + ' is almost ready - the content, riddles and games are already in. But without your photos, stories and answers, it will be missing the part that makes it '
      + (friends ? '*truly a newsletter for all of us.*' : '*truly our family\'s newsletter.*') + ' ❤️'
      + '\n\n*Just like every week, it\'s really simple:*'
      + '\n\n📸 Add *two nice photos* from this week.'
      + (question ? '\n🎲 Answer *the Question of the Week:* ' + question : '\n🎲 Answer *a special family question*, which can also turn into a nice conversation at home.')
      + '\n\n⏱️ It takes *only about five minutes!*'
      + (deadline ? '\n\n🗓️ To make it into this Shabbat\'s newsletter, send it in by ' + deadline + '.' : '')
      + '\n\n' + (friends ? '*To open it and add your content to the shared newsletter*' : '*To open it and add your content to the family newsletter*') + ' (same link as always) 👇🏻:\n' + link;
  };

  // ---- how a shared newsletter works, for the organizer ----
  C.inviteHowTitle = 'How it works, step by step';
  put(C.inviteHow, [
    'Write the name of one family you would like to have write in the newsletter, and get a link for them. Each family has its own link.',
    'Tap the WhatsApp button next to their name, and choose that family in WhatsApp. The message is already written, it explains what to do, and their link is inside it.',
    'The family opens the link and writes a few words about their week, and if they like, they add a photo too. No signing up and no password. It is the same link every week.',
    'On your family page you see what each family sent, and you choose what goes in. Everything comes together in one newsletter for Shabbat, and it reaches you by email, ready to print. A family that left an email address gets it too.'
  ]);
  C.inviteWarn = 'Important: send each family only the link that was made for them. Keep the link to your family page to yourselves and don\'t pass it on, because that is where the design and the sections are changed.';

  // ---- right after signing up ----
  C.done.title = 'You\'ve finished filling in your newsletter details!';
  C.done.first = function (email) {
    return 'We are preparing your first newsletter now, based on what you chose, and we look it over before it goes out. It will reach you by email'
      + (email ? ' at ' + email : '') + ', as a PDF ready to print, within a few hours.';
  };
  C.done.weekly = 'From now on, at the start of every week a new newsletter for Shabbat reaches you by email, full and ready, even in a week when you didn\'t send us anything. In the middle of the week we will remind you that you can add your own photos and words to it.';
  C.done.edit = 'And you can always come back: with the link to your family page you can fix things anytime, change the design and the sections, add photos and content, and find all the newsletters you\'ve received.';

  // ---- one small idea for parents each week ----
  put(C.PARENT_IDEAS, [
    'Put the newsletter by the Shabbat candles on Friday, so the kids discover it on their own.',
    'Let one of the kids read the Dvar Torah at the meal, and next week a different child.',
    'Solve the riddles together between courses. Whoever knows the answer raises a hand and waits to be called on.',
    'At the end of the meal, ask everyone: what interested you in the newsletter this week?',
    'This week\'s story is great for reading at bedtime on Friday night.',
    'Keep the newsletters in a binder. By the end of the year you will have a book of your Shabbatot.',
    'Ask the kids to draw something from the newsletter, and take a picture of the drawing for next week\'s newsletter.',
    'Go around the table with the Question of the Week: everyone answers in one sentence.',
    'Send the newsletter to Grandma and Grandpa too, and next Shabbat ask them what they liked in it.',
    'Whoever finds all the differences gets the honor of handing out the challah.'
  ]);

  // ---- guided questions (starters end with a space; the chip shows them with "...") ----
  byId(C.guided, 'week', { q: 'Something from our week', help: 'A trip, guests, a small success, or just a nice moment at home.', starters: ['This week we went to ', 'This week we were so happy when '] });
  byId(C.guided, 'did', { q: 'Something special one of us did', help: 'Helping out, a success, something they made, or a small good deed.', starters: ['This week ', 'We want to tell you that '] });
  byId(C.guided, 'light', { q: 'A bright spot about someone in the family', help: 'Something good we saw in them, and wanted to say out loud.', starters: ['We want to give a shout-out to '] });
  byId(C.guided, 'place', { q: 'An interesting place we visited', help: 'A park, a museum, Grandma and Grandpa, or a new corner of the neighborhood.', starters: ['This week we visited '] });
  byId(C.guided, 'story', { q: 'A special experience we would like to tell about', help: 'Something that happened to us that everyone should hear.', starters: ['One time, ', 'This week something happened to us: '] });
  byId(C.guided, 'sweet', { q: 'A sweet or funny thing we heard from one of the kids', help: 'Write who said it and exactly what they said.', starters: ['This week we heard from '] });
  byId(C.guided, 'thanks', { q: 'Who do we want to thank this week?', help: 'Grandpa, Grandma, a neighbor, a preschool teacher, or a big brother who helped.', starters: ['Thank you to ', 'A special thank-you to '] });
  byId(C.guided, 'new', { q: 'Something new we learned or did for the first time', help: 'A new word, a bracha, a recipe, or riding a bike without training wheels.', starters: ['This week we learned ', 'For the first time, '] });
  byId(C.guided, 'mazal', { q: 'A blessing or a Mazal tov for this week', help: 'A birthday, a new baby brother, or the start of something.', starters: ['Mazal tov to '] });
  byId(C.guided, 'moment', { q: 'A moment from this week we would like to remember', help: 'It can also be just a photo, with a short line.' });

  // a household in a shared newsletter: at most two questions; alts = other wordings of the same question
  byId(C.guidedHouse, 'special', { q: 'Something special that happened in our family that we wanted to share with you', help: 'A line or two, and you can add a photo.', starters: ['This week at our house ', 'We were so happy when '],
    alts: ['An interesting experience we had this week', 'Something happy that happened at our house', 'Something special that happened to one of the kids'] });
  byId(C.guidedHouse, 'know', { q: 'Something you might not know about our family', help: 'Something small and nice that the whole family should know.', starters: ['You might not know that '],
    alts: ['A little story from our home', 'Something we want to tell you about one of our family members', 'Someone in the family we want to give a shout-out to'] });
  // the code adds a period
  put(C.praise, ['Very nice', 'What a joy to read this', 'This will make everyone happy on Shabbat', 'Great, let\'s keep going', 'Thanks for sharing']);

  // ---- Question of the Week, by Shabbat date (all from the Shabbat Challenge cards, same dates as config.js) ----
  var WEEKLY = {
    '2026-12-26': 'What special quality does someone in the family have that you really appreciate?',
    '2027-01-02': 'What do you think makes our family special?',
    '2027-01-09': 'Tell about a happy family moment that you remember especially well.',
    '2027-01-16': 'If you could be any animal for one day, which animal would it be? Why?',
    '2027-01-23': 'What country or Jewish community did our family come from? What foods or customs are part of our heritage?',
    '2027-01-30': 'Is there a tradition in our family that was passed down from generation to generation? (Like customs, recipes or a special family heirloom)',
    '2027-02-06': 'Share something you would like to do with someone in the family and haven\'t had the chance to yet.',
    '2027-02-13': 'If you could choose one talent that you don\'t have, what would you choose? Why?',
    '2027-02-20': 'Is there a story in our family about someone who did something brave or special?',
    '2027-02-27': 'If you could meet one person from history, who would you meet and why? What would you ask him or her?',
    '2027-03-06': 'If you could change one thing about our Shabbat, what would you change and why?',
    '2027-03-13': 'What would you take with you to a desert island (only three things!)? Why?',
    '2027-03-20': 'Share a funny story that happened in our family.',
    '2027-03-27': 'If you got a million dollars right now, what would you do with it? Why?',
    '2027-04-03': 'Which Shabbat food do you love most, and why?',
    '2027-04-10': 'What do I hope to improve or grow in over the coming months? (In Torah and mitzvot, in the family, in school, with friends or in my hobbies)',
    '2027-04-17': 'If you could go back in time, which moment would you go back to? Why?'
  };
  for (var w in WEEKLY) { if (!(w in C.weekly)) console.warn('config.en.js: weekly date not in config.js ' + w); C.weekly[w] = WEEKLY[w]; }
  put(C.weeklyFallback, [
    'If you could eat only one food your whole life, what would it be and why?',
    'If you built an amusement park, what would be the coolest ride in it?',
    'Where were Grandma and Grandpa born? How did they end up where they live today?',
    'Did Grandma and Grandpa ever tell you about special things that happened to them when they were kids? Which one do you remember most?',
    'What is something common today that didn\'t exist when Grandma and Grandpa were little?',
    'Mom and Dad, what was your favorite game when you were kids?',
    'Mom and Dad, what did you dream of being when you were kids?',
    'Three things that happened to us this week that we want to give thanks for.'
  ]);

  // ---- parsha names by Shabbat date (glossary spelling) ----
  var PARASHOT = {
    '2026-12-26': 'Vayechi', '2027-01-02': 'Shemot', '2027-01-09': 'Va\'eira', '2027-01-16': 'Bo', '2027-01-23': 'Beshalach', '2027-01-30': 'Yitro',
    '2027-02-06': 'Mishpatim', '2027-02-13': 'Terumah', '2027-02-20': 'Tetzaveh', '2027-02-27': 'Ki Tisa', '2027-03-06': 'Vayakhel', '2027-03-13': 'Pekudei',
    '2027-03-20': 'Vayikra', '2027-03-27': 'Tzav', '2027-04-03': 'Shemini', '2027-04-10': 'Tazria', '2027-04-17': 'Metzora'
  };
  for (var d in PARASHOT) { if (!(d in C.parashot)) console.warn('config.en.js: parsha date not in config.js ' + d); C.parashot[d] = PARASHOT[d]; }

  // ---- interviews ----
  // fill.js puts the relation before the name ("Grandpa Moshe"). English has one word for cousin, so one chip.
  put(C.relations, ['Grandpa', 'Grandma', 'Dad', 'Mom', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Cousin'], true);
  byId(C.interviews, 'grand', { name: 'Stories from Grandma and Grandpa', who: 'An interview with Grandpa or Grandma',
    q: ['Where did you grow up, and what was your home like?', 'What was Shabbat like at your house when you were a kid?', 'What game did you play when you were our age?', 'What did you learn from your parents?', 'What do you wish for your grandchildren?'] });
  byId(C.interviews, 'meet', { name: 'Nice to Meet You', who: 'An interview with someone in our home',
    q: ['What do you love doing on Shabbat?', 'What hobby do you have?', 'What made you happy this week?', 'What would you like to learn?', 'What is your blessing for the family?'] });
  byId(C.interviews, 'work', { name: 'Behind the Scenes', who: 'An interview with Dad or Mom about work',
    q: ['What do you do at your job?', 'What does a regular day at work look like?', 'What do you enjoy about your work?', 'What would you like us to know about your work?'] });
  byId(C.interviews, 'whatif', { name: 'What Would Happen If', who: 'Imagination questions for every age',
    q: ['If you could fly for one day, where would you want to go?', 'If we could make up a family holiday, what would we do on it?', 'If the neighbors\' cat could talk, what would it tell about us?', 'If you could meet someone from the Torah, who would you want to meet, and what would you want to ask?'] });
  byId(C.interviews, 'hobby', { name: 'My Hobby', who: 'An interview about a hobby',
    q: ['What hobby do you have?', 'How did you get started?', 'What do you need to get started?', 'What tip do you have for someone who wants to try it?'] });
  byId(C.interviews, 'legend', { name: 'Fact or Fiction', who: 'Three short stories, and one of them never happened',
    q: ['First story', 'Second story', 'Third story'] });

  // WhatsApp message with the self-fill interview link. who = "Grandpa Moshe", sketch = interview name, from = signature line
  C.interviewInviteText = function (who, sketch, link, from) {
    return 'Hi ' + who + '! 👋\n'
      + 'We\'re putting together *our family newsletter for Shabbat* 📰🕯️, and we would love to interview you for it 🎤'
      + '\nThe section is called *"' + sketch + '"*.'
      + '\n\n✍️ *What do you do?*\n'
      + 'Open the link below and answer a few short questions, at your own pace, whenever it suits you. You can skip any question, and you can also attach a photo 📸'
      + '\n\n⏱️ It takes a few minutes, with no sign-up and no password. What you write is saved on your phone, so you can stop and continue later.'
      + '\n\n🔗 *The link to the interview:*\n' + link
      + '\n\nAnd on Shabbat we\'ll all read your answers in the newsletter 💙'
      + (from ? '\n' + from : '');
  };

  // ---- ideas for content a family can send ----
  put(C.ideas, [
    'What happened with us this week: a trip, an event, guests, something funny that happened.',
    'A Mazal tov for a birthday, a bar mitzvah or a bat mitzvah.',
    'A short Dvar Torah that one of the kids prepared or said in preschool.',
    'A sweet line from one of the little ones.',
    'Photos from the week, with a short line next to each photo.',
    'A drawing by one of the kids (take a picture and send it).',
    'A special thank-you to someone in the family: Grandpa, Grandma, a big brother who helped.',
    'A recipe we made together for Shabbat.',
    'A riddle or a question the kids made up for Grandma and Grandpa.',
    'A memory or a family story from Grandma and Grandpa.'
  ]);

  // ---- the family page ----
  var U = C.ui;
  U.hello = function (last) { return last ? 'Dear ' + last + ' family, we\'re so glad you\'re here!' : 'Dear family, we\'re so glad you\'re here!'; };
  put(U.greet, ['Shavua Tov!', 'Shavua Tov!', 'Shavua Tov!', 'Shavua Tov!', 'Shabbat is almost here!', 'Shabbat is almost here!', 'Shavua Tov!']);
  U.stateDraft = 'You started filling it in, and it is saved on this device. You can pick up where you left off.';
  U.stateSent = 'You already sent us content for this week\'s newsletter. You can change it or add more, and we will prepare the newsletter again.';
  U.houseEdit = 'Change or add to what we sent';
  U.houseStateSent = 'You already sent us something this week. You can come back and change it whenever you like.';
  U.invite = function (last) { return last ? last + ' family, it\'s time for your new newsletter!' : 'It\'s time for your new newsletter!'; };
  U.cta = function (par) { return par ? 'Let\'s make the Parshat ' + par + ' newsletter!' : 'Let\'s make the newsletter for Shabbat!'; };
  U.ctaEdit = function (par) { return par ? 'Change or add to the Parshat ' + par + ' newsletter' : 'Change or add to this Shabbat\'s newsletter'; };
  U.chooseTitle = function (last, par) { return (last ? 'Dear ' + last + ' family! ' : 'Dear family! ') + 'Ready to make your family newsletter' + (par ? ' for Parshat ' + par : '') + '?'; };
  U.chooseText = 'Let\'s add a few moments from the past week, choose our content and make a special family issue together!';
  U.guideName = 'We\'d love some guidance!';
  U.guideText = 'Help us find what is worth sharing in our family newsletter.';
  U.freeName = 'We know what to send!';
  U.freeText = 'We already have stories, photos and ideas. Let\'s upload them.';
  put(U.cheer, ['Great! Another part of your family newsletter is ready!', 'How nice! Your newsletter is filling up.', 'Well done! This will make everyone happy on Shabbat.']);
  U.offersTitle = 'Want to add one more little thing? It\'s optional';
  U.tableName = 'A question for the Shabbat table';
  U.tableText = 'Want to make the Shabbat table a little more interesting? Choose an interesting question from the Shabbat Challenge and put it in your newsletter!';
  U.interviewName = 'Family interview';
  U.interviewText = 'Would you like to interview someone in the family? It can be really interesting!';
  U.sent = 'Thank you! We got what you sent. We are preparing your newsletter, and we will email it to you.';
  // name = the household name the organizer typed ("Grandma and Grandpa", "the Cohens from the second floor")
  U.houseHello = function (name) { return cap(String(name || '').trim()) + ', we\'re so glad you\'re here!'; };
  U.houseLatest = 'Last Shabbat\'s newsletter';
  U.houseCta = 'Let\'s share!';
  U.photoName = 'Want to add a photo?';
  U.photoMore = 'Want to add another photo?';
  U.photoRoom = function (n) { return n === 1 ? 'There is room in the section for one more photo' : 'There is room in the section for ' + n + ' more photos'; };
  U.photoFullName = 'The section is already full of photos';
  U.photoPrivacy = 'The photos go only into your newsletter. We do not publish them anywhere else.';
  U.lastNext = 'We\'re done with the questions';
  U.endTitle = 'Want to add anything else of your own?';
  U.endText = 'You can write freely here, and attach photos as space in the section allows. It\'s optional.';
  // shared newsletter: all households go into one section together; this tells a household how much room it has
  U.roomShared = function (r) {
    var words = 'about ' + r.units + ' words', ph = Math.round(r.photo / 10) * 10;
    var who = r.houses > 1 ? 'The newsletter is shared by ' + r.houses + ' households, and everything the households send goes into it together. You have room for ' + words
      : 'Right now you are the only ones sending content to the shared newsletter, so all the room is yours: ' + words;
    var np = Math.max(1, r.photos || 0);
    np = Math.max(np, r.houses > 3 ? 4 : 5);
    return who + ' and up to ' + np + ' photos.' + (r.houses > 1 ? ' If all the families attach lots of photos, we will choose the first ones from each family, so that there is room for everyone.' : '') + ' It\'s optional: even without this, the newsletter comes out full.';
  };
  U.roomLeft = function (n, r) {
    var left = n === 1 ? 'one more word' : n + ' more words';
    return (r.houses > 1 ? 'The newsletter is shared by ' + r.houses + ' households. ' : '') + 'You have room for ' + left + '.';
  };
  U.endWords = function (n) { return n === 1 ? 'There is room in the section for one more word.' : 'There is room in the section for ' + n + ' more words.'; };
  U.endOver = function (n) { return 'You wrote ' + (n === 1 ? 'one word' : n + ' words') + ' more than the section has room for. You can shorten it here or in one of the answers.'; };
  U.endDone = 'Done';
  U.houseSent = 'Thank you so much! Your content is on its way to the shared family newsletter!';
  U.houseMailSave = 'Save our email';
  U.houseMailSaved = function (em) { return 'Saved. The shared newsletter will also reach ' + em + ' every week.'; };
  U.houseMailFail = 'We couldn\'t save the email. Please try again in a moment.';
  U.houseMailEmpty = 'Write your email address here, and then tap save again.';

  // inviting the families, at the top of the newsletter home
  var N = U.inv;
  N.title0 = 'Invite the families to the newsletter';
  N.title = function (n) { return n === 1 ? 'One family is already invited to the newsletter. Invite another family?' : n + ' families are already invited to the newsletter. Invite another family?'; };
  N.lead = 'A shared newsletter starts with an invitation. Write the name of a family here, and get a link that is just for them, with a nice WhatsApp message we already wrote for you.';
  put(N.steps, ['Write the name of a family', 'Send them the invitation on WhatsApp', 'They write, and it\'s in the Shabbat newsletter']);
  N.label = 'Who are you inviting?';
  N.placeholder = function (group) { return group === 'friends' ? 'For example: the Cohens from the second floor' : 'For example: Grandma and Grandpa'; };
  N.add = 'Get a link for the family';
  N.adding = 'Creating a link...';
  N.ready = function (name) { return 'The link for ' + name + ' is ready! Now tap "Send the invitation on WhatsApp", and choose ' + name + ' in WhatsApp.'; };
  N.wa = 'Send the invitation on WhatsApp';
  N.copy = 'Copy the message';
  N.copied = function (name) { return 'The message for ' + name + ' was copied, with their link. You can paste it into any chat.'; };
  N.copyFail = 'We couldn\'t copy it. You can send the invitation with the WhatsApp button.';
  N.listTitle = function (n) { return n === 1 ? 'The invitation for the family you already invited' : 'The invitations for the ' + n + ' families you already invited'; };
  N.manage = 'What each family sent this week, and what goes into the newsletter';
  N.warn = 'Each family has its own link. Keep the link to your family page to yourselves.';
  N.errName = 'Please write the name of the family you are inviting.';
  N.errSame = 'There is already a family with this name. You can write a different name.';
  N.errMax = 'You can invite up to 30 families to one newsletter.';
  N.errFail = 'We couldn\'t create the link. Please try again in a moment.';
  N.rmTitle = 'Remind the families to write this week';
  N.rmLead = function (left, n) {
    return left === n ? (n === 1 ? 'The family hasn\'t sent anything yet this week.' : 'None of the ' + n + ' families has sent anything yet this week.')
      : (left === 1 ? 'One family hasn\'t sent anything yet this week.' : left + ' families haven\'t sent anything yet this week.');
  };
  N.rmHow = 'Tap the button, choose the family in WhatsApp, and send. When you come back here, the button is already waiting for the next family.';
  N.rmGo = function (name, first) { return (first ? 'Send the invitation to ' : 'Send a reminder to ') + name; };
  N.rmSkip = 'Skip to the next family';
  N.rmNext = function (name) { return 'Next: ' + name; };
  N.rmSentTo = function (name) { return 'WhatsApp opened with the message for ' + name + '. Did you send it? The button has moved on to the next family.'; };
  N.rmDone = 'You sent a reminder to every family that hasn\'t written yet this week. 👏';
  N.rmAgain = 'Send again from the start';
  N.rmAll = 'Every family has already sent something this week. 👏';
  N.rmChipSent = 'Got a reminder';
  N.rmChipFirst = 'First invitation';
  N.waRemind = 'Send a reminder on WhatsApp';

  // end of signing up for a shared newsletter
  U.inviteDoneTitle = 'Now the most important part: inviting the families';
  U.inviteDoneLead = 'Write the name of a family, get a link that is just for them, and send it to them on WhatsApp with a nice message we already wrote for you. It takes half a minute per family.';

  // the shared question of the week
  var S = U.shared;
  S.name = 'This week\'s shared question';
  S.lead = 'One question that all the families in the newsletter are invited to answer. Each family sees it in its own link, and everyone\'s answers appear together in the newsletter.';
  S.free = 'Nobody has to answer. Even if a family doesn\'t answer, that\'s totally fine: the question appears in the newsletter, and you can talk about it at the Shabbat table.';
  S.auto = 'For this week we picked a question for you at random. You can keep it, choose a different question from the list, or write your own question.';
  S.pick = 'Choose a question from the list, or write your own';
  S.own = 'We\'ll write our own question';
  S.off = 'No shared question this week';
  S.ownLabel = 'Our question';
  S.ownHelp = 'One short, clear question that every family can answer in a sentence.';
  S.ownSave = 'Save our question';
  S.ownErr = 'Write your question here, and then tap save again.';
  S.saving = 'Saving...';
  S.saved = 'Saved. This is the question all the families will see this week.';
  S.savedOff = 'Saved. There will be no shared question in the newsletter this week.';
  S.err = 'We couldn\'t save the question. Please try again in a moment.';
  S.offNote = 'This week you chose not to have a shared question in the newsletter. You can bring it back on the newsletter home page.';
  S.tag = 'This week\'s shared question';
  S.help = 'All the families in the newsletter get the same question, and the answers appear together. One sentence is enough.';
  S.optional = 'You don\'t have to answer. If you\'re not in the mood, just move on, and that\'s totally fine.';
  S.houseGo = 'Answer the question';
  S.houseEdit = 'Change our answer';
  S.rowEmpty = 'Optional, and it\'s totally fine without an answer';
  S.rowHas = 'We answered';
  S.orgHelp = 'This is this week\'s shared question. All the families are invited to answer it, and so are you. You change the question itself on the newsletter home page.';
  S.orgChange = 'Change the question';

  // self-fill interview: what the family sees
  var L = U.ivl;
  L.howTitle = 'How would you like to do the interview?';
  L.otherIv = 'A different interview from the list';
  L.askLead = 'Prefer to sit together and ask the questions yourselves?';
  L.askName = 'We ask and type';
  L.askText = 'Sit together, the kids ask the questions, and someone types the answers here.';
  L.linkName = 'Send a link to fill in on their own';
  L.linkText = 'Get a link to send on WhatsApp. The person being interviewed answers on their own, on their phone, whenever it suits them.';
  L.errName = 'To get a link, write the name of the person you are interviewing above.';
  L.making = 'Creating a link...';
  L.errFail = 'We couldn\'t create the link. Please try again in a moment.';
  L.title = function (who) { return 'The link for the interview with ' + who + ' is ready'; };
  L.lead = function (who) { return 'Send the invitation on WhatsApp, and choose ' + who + ' there. We wrote a nice message for you, with the link inside.'; };
  L.linkLabel = 'The interview link';
  L.wa = 'Send the invitation on WhatsApp';
  L.copy = 'Copy the message';
  L.copied = 'The message was copied, with the link inside. You can paste it into any chat.';
  L.copyFail = 'We couldn\'t copy it. You can send the invitation with the WhatsApp button, or select the link and copy it.';
  L.waiting = function (who) { return 'We haven\'t received answers from ' + who + ' yet. As soon as they are sent, they will show up here.'; };
  L.answered = function (who, n) { return 'We got ' + (n === 1 ? 'one answer' : n + ' answers') + ' from ' + who + '! You can read them, and fix them if needed.'; };
  L.inLeaflet = 'You already sent content this week, so the interview is added to it automatically, and the newsletter is being prepared again.';
  L.toSend = 'The interview will be sent to the newsletter along with the rest of your content when you tap "Send to the newsletter".';
  L.check = 'Check if answers have arrived';
  L.checking = 'Checking...';
  L.checkFail = 'We couldn\'t check right now. Please try again in a moment.';
  L.read = 'Read and edit the answers';
  L.selfInstead = 'We\'ll ask and write it ourselves after all';
  L.cancel = 'Cancel the link';
  L.cancelled = 'The link was canceled. You can create a new link, or do the interview yourselves.';
  L.back = 'Back to the newsletter';
  L.stateWaiting = function (who) { return 'You sent a link to ' + who + ', and you are still waiting for answers'; };
  L.stateAnswered = function (who, n) { return who + ': ' + (n === 1 ? 'one answer' : n + ' answers') + ' from the link'; };
  L.cheer = function (who) { return 'The answers from ' + who + ' are in!'; };
  L.homeWaiting = function (who) { return 'You sent ' + who + ' a link to the interview. When the answers arrive, they will be waiting for you here.'; };
  L.homeAnswered = function (who) { return 'The interview answers from ' + who + ' are in!'; };
  L.homeGo = 'Go to the interview';
  L.photoAlt = function (who) { return 'The photo attached to the interview with ' + who; };

  // self-fill interview: the page the interviewee opens (interview.html)
  var P = U.ivp;
  P.loading = 'Opening the interview...';
  P.missingTitle = 'This link didn\'t open';
  P.missingText = 'Maybe it wasn\'t copied all the way, or the family canceled it. The easiest thing is to ask the family to send the link again.';
  P.hello = function (who) { return 'Hi ' + who + '!'; };
  P.lead = function (last, sketch) { return cap(fam(last)) + ' is making a family newsletter for Shabbat, and would love to interview you for it, in the "' + sketch + '" section.'; };
  put(P.notes, ['Answer whatever you like. You can skip any question.', 'No need to write a lot: two or three lines per answer is great.', 'What you write is saved on this phone, so you can stop and continue later.']);
  P.legendLead = 'In this section you write three short stories: two that really happened, and one that is made up. On Shabbat the whole family will try to guess which story didn\'t happen.';
  P.count = function (i, n) { return 'Question ' + i + ' of ' + n; };
  P.countLegend = function (i, n) { return 'Story ' + i + ' of ' + n; };
  P.legendQ = function (q) { return q + ' (a short story, true or made up)'; };
  P.placeholder = 'Write here. You can also leave it empty.';
  P.left = function (n) { return n === 1 ? 'Room for one more character.' : 'Room for ' + n + ' more characters.'; };
  P.whichTitle = 'Which of the stories didn\'t really happen?';
  P.whichHelp = 'The answer will be printed at the bottom of the section, so the readers can guess first.';
  P.story = function (n) { return 'Story ' + n; };
  P.photoName = 'Want to attach a photo?';
  P.photoText = 'One photo, for example an old photo from the album. It\'s optional.';
  P.photoChange = 'Change the photo';
  P.photoRemove = 'Remove the photo';
  P.photoAlt = 'The photo attached to the interview';
  P.photoPrivacy = 'The photo goes only into the family\'s newsletter. We do not publish it anywhere else.';
  P.draft = 'What you already wrote here is saved on this phone. You can continue from the same spot.';
  P.already = 'The answers were already sent to the family. You can fix or add things, and send again.';
  P.send = function (last) { return 'Send the answers to ' + fam(last); };
  P.resend = function (last) { return 'Send the changes to ' + fam(last); };
  P.sending = 'Sending...';
  P.sendHelp = 'You can send even without answering everything.';
  P.errEmpty = 'To send, you need to answer at least one question.';
  P.errFail = 'Sending didn\'t work. What you wrote here is saved, and you can tap the button again.';
  P.errClosed = 'This week\'s newsletter has already gone out, so the answers can no longer be changed.';
  P.thanksTitle = function (who) { return 'Thank you so much, ' + who + '!'; };
  P.thanksText = function (last) { return 'Your answers reached ' + fam(last) + ', and they will go into the Shabbat newsletter.'; };
  P.thanksEdit = 'Want to fix or add something? You can come back to this link until the newsletter goes out.';
  P.edit = 'Fix or add something';
  P.closedTitle = 'This interview is already closed';
  P.closedText = function (last) { return cap(fam(last)) + '\'s newsletter has already gone out, or the family sent a new link. Thank you so much for taking part!'; };
  P.closedYours = 'These are the answers that were sent:';
  P.photoBig = 'The photo is too big. You can choose a different photo.';
  P.brandNote = 'The Family Newsletter by Shabbat Achim';

  U.houseMailErr = 'Please write a full email address, for example name@gmail.com.';
  U.houseConsentErr = 'You wrote an email address, so you need to agree that we may send to it. Don\'t want emails? Delete the address, and you can send without it.';
})();
