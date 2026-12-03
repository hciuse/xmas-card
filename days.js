/**
 * On this day – facts for each day of December (scenes.js, scene "dayFact").
 *
 * The elves tell today's facts first (about 40–50 s after the card opens), then,
 * the longer someone watches, those of the days before (yesterday, the day before …
 * back to December 1). Each fact is told once per visit.
 *
 * `intro` frames the fact: {date} is the day ("3. Dezember" / "December 3").
 * `days[d]` lists the facts for December d: `year` (optional, for {years}: how long
 * ago from the card's year) and per language `text` (what the elf says; it follows
 * the intro, so it needn't repeat the date) and `reply` (optional – otherwise the
 * listener answers with one of intro.react). Keep a text under ~140 characters.
 */
const CARD_DAYS = {
  intro: {
    de: {
      date: "{d}. Dezember",
      today: ["Heute ist der {date} – ich hab da was Schönes gelesen! 📅", "Wisst ihr, was an einem {date} passiert ist? 📅", "Kalenderblatt für heute, den {date}: 📅"],
      yesterday: ["Und gestern, am {date} … 📅", "Noch was zu gestern, dem {date}: 📅"],
      past: ["Kalenderblatt vom {date}: 📅", "Und was war am {date}? Passt auf: 📅", "Ich hab noch eins vom {date}! 📅"],
      react: ["Echt? Das wusste ich nicht! 😮", "Wie schön! ✨", "Das merk ich mir! 📝", "Wow! 🤩", "Erzähl mehr davon!"],
    },
    en: {
      date: "December {d}",
      today: ["Today is {date} – I read something lovely! 📅", "Do you know what happened on a {date}? 📅", "Today's calendar page, {date}: 📅"],
      yesterday: ["And yesterday, {date} … 📅", "One more about yesterday, {date}: 📅"],
      past: ["Calendar page from {date}: 📅", "And what happened on {date}? Listen: 📅", "I've got another one from {date}! 📅"],
      react: ["Really? I didn't know that! 😮", "How lovely! ✨", "I'll remember that! 📝", "Wow! 🤩", "Tell me more!"],
    },
  },

  days: {
    1: [
      {
        year: 1955,
        de: { text: "1955 blieb Rosa Parks in Montgomery im Bus einfach sitzen. Ein kleines Nein, das die Bürgerrechtsbewegung ins Rollen brachte.", reply: "Mut fängt manchmal ganz klein an. 💪" },
        en: { text: "In 1955 Rosa Parks simply stayed in her bus seat in Montgomery. A small no that set the civil rights movement rolling.", reply: "Courage sometimes starts very small. 💪" },
      },
      {
        year: 1990,
        de: { text: "1990 trafen sich britische und französische Tunnelbauer unter dem Ärmelkanal – und gaben sich durchs Loch die Hand. 🤝", reply: "Brücken bauen geht also auch unterirdisch!" },
        en: { text: "In 1990 British and French tunnel workers met under the Channel – and shook hands through the hole. 🤝", reply: "So you can build bridges underground too!" },
      },
      {
        year: 1959,
        de: { text: "1959 wurde der Antarktisvertrag unterschrieben: ein ganzer Kontinent nur für Frieden und Forschung. 🐧", reply: "Pinguine als Forschungspartner – ich bin dabei!" },
        en: { text: "In 1959 the Antarctic Treaty was signed: a whole continent just for peace and science. 🐧", reply: "Penguins as research partners – count me in!" },
      },
    ],
    2: [
      {
        year: 1993,
        de: { text: "1993 startete die Raumfähre Endeavour, um dem Hubble-Teleskop eine Art Brille einzubauen. Seitdem sieht es gestochen scharf. 🔭", reply: "Ein Usability-Fix im Weltall! 🛠️" },
        en: { text: "In 1993 the Space Shuttle Endeavour took off to fit the Hubble telescope with a kind of glasses. It has seen sharply ever since. 🔭", reply: "A usability fix in space! 🛠️" },
      },
      {
        de: { text: "Der 2. Dezember ist der Internationale Tag für die Abschaffung der Sklaverei – ein Tag für Freiheit und Würde.", reply: "Freiheit für alle – das passt zu Weihnachten. 🕊️" },
        en: { text: "December 2 is the International Day for the Abolition of Slavery – a day for freedom and dignity.", reply: "Freedom for everyone – that fits Christmas. 🕊️" },
      },
    ],
    3: [
      {
        year: 1992,
        de: { text: "Vor {years} Jahren, 1992, wurde die allererste SMS verschickt. Der Text: „Merry Christmas“! 📱🎄", reply: "Ein Weihnachtsgruß – wie diese Karte, nur kürzer! 😄" },
        en: { text: "{years} years ago, in 1992, the very first text message was sent. It said: “Merry Christmas”! 📱🎄", reply: "A Christmas greeting – like this card, only shorter! 😄" },
      },
      {
        year: 1967,
        de: { text: "1967 verpflanzte Christiaan Barnard in Kapstadt zum ersten Mal ein menschliches Herz. ❤️", reply: "Ein neues Herz – was für ein Geschenk! ❤️" },
        en: { text: "In 1967 Christiaan Barnard performed the first human heart transplant in Cape Town. ❤️", reply: "A new heart – what a gift! ❤️" },
      },
      {
        de: { text: "Der 3. Dezember ist der Internationale Tag der Menschen mit Behinderungen – ein guter Tag, um an Barrierefreiheit zu denken. ♿", reply: "Gute HCI ist für alle da! 💚" },
        en: { text: "December 3 is the International Day of Persons with Disabilities – a good day to think about accessibility. ♿", reply: "Good HCI is for everyone! 💚" },
      },
    ],
    4: [
      {
        de: { text: "Der 4. Dezember ist Barbaratag: Wer an diesem Tag Kirschzweige schneidet und ins Wasser stellt, hat an Heiligabend Blüten. 🌸", reply: "Blumen im Dezember – ich schneid gleich welche!" },
        en: { text: "December 4 is St Barbara's Day: cut cherry twigs that day, put them in water, and they'll blossom by Christmas Eve. 🌸", reply: "Flowers in December – I'm off to cut some!" },
      },
    ],
    5: [
      {
        de: { text: "Der 5. Dezember ist der Internationale Tag des Ehrenamts – danke an alle, die einfach mit anpacken! 🙌", reply: "Auch an alle Seenotretter! 🛟" },
        en: { text: "December 5 is International Volunteer Day – thank you to everyone who simply lends a hand! 🙌", reply: "And to all the sea rescuers! 🛟" },
      },
      {
        de: { text: "Am Abend des 5. Dezember werden die Stiefel geputzt und vor die Tür gestellt – in der Nacht kommt der Nikolaus! 👢", reply: "Meine sind schon blitzblank! ✨" },
        en: { text: "On the evening of December 5, German children polish their boots and put them outside – St Nicholas comes at night! 👢", reply: "Mine are already sparkling! ✨" },
      },
    ],
    6: [
      {
        de: { text: "Am 6. Dezember ist Nikolaus: Der heilige Nikolaus soll heimlich Gold für arme Familien verschenkt haben. 🎁", reply: "Heimlich schenken – das mag ich am liebsten." },
        en: { text: "December 6 is St Nicholas' Day: legend says Nicholas secretly gave gold to poor families. 🎁", reply: "Giving in secret – that's my favourite kind." },
      },
      {
        year: 1917,
        de: { text: "1917 wurde Finnland unabhängig. Heute stellen viele Finnen am Abend zwei Kerzen ins Fenster. 🕯️🕯️", reply: "Zwei Kerzen – fast wie unser Adventskranz!" },
        en: { text: "In 1917 Finland became independent. Today many Finns put two candles in their windows in the evening. 🕯️🕯️", reply: "Two candles – almost like our Advent wreath!" },
      },
    ],
    7: [
      {
        year: 1972,
        de: { text: "1972 fotografierte die Crew von Apollo 17 die ganze Erde auf einmal: „Blue Marble“, eines der berühmtesten Fotos überhaupt. 🌍", reply: "Von da oben sieht man keine Grenzen." },
        en: { text: "In 1972 the Apollo 17 crew photographed the whole Earth at once: “Blue Marble”, one of the most famous photos ever. 🌍", reply: "From up there you can't see any borders." },
      },
      {
        de: { text: "Der 7. Dezember ist der Internationale Tag der Zivilluftfahrt – Grüße an alle, die uns sicher nach Hause fliegen! ✈️", reply: "Und an den NH90! 🚁" },
        en: { text: "December 7 is International Civil Aviation Day – greetings to everyone who flies us home safely! ✈️", reply: "And to the NH90! 🚁" },
      },
    ],
    8: [
      {
        year: 1987,
        de: { text: "1987 unterschrieben Reagan und Gorbatschow den INF-Vertrag – zum ersten Mal wurde eine ganze Klasse Atomraketen abgeschafft. 🕊️", reply: "Abrüsten statt aufrüsten – ein schönes Geschenk." },
        en: { text: "In 1987 Reagan and Gorbachev signed the INF Treaty – for the first time a whole class of nuclear missiles was scrapped. 🕊️", reply: "Disarming instead of arming – a lovely gift." },
      },
    ],
    9: [
      {
        year: 1968,
        de: { text: "1968 zeigte Douglas Engelbart die „Mutter aller Demos“: Maus, Hypertext und Videokonferenz – alles an einem Nachmittag! 🖱️", reply: "Ohne ihn hätten wir hier nichts zum Klicken! 🖱️" },
        en: { text: "In 1968 Douglas Engelbart gave “the Mother of All Demos”: the mouse, hypertext and video calls – all in one afternoon! 🖱️", reply: "Without him we'd have nothing to click here! 🖱️" },
      },
      {
        year: 1906,
        de: { text: "1906 wurde Grace Hopper geboren. Sie baute einen der ersten Compiler – und ihr Team fand eine echte Motte im Computer: den ersten „Bug“. 🐛", reply: "Debugging im wahrsten Sinne! 🦋" },
        en: { text: "In 1906 Grace Hopper was born. She built one of the first compilers – and her team found a real moth in a computer: the first “bug”. 🐛", reply: "Debugging in the truest sense! 🦋" },
      },
    ],
    10: [
      {
        year: 1948,
        de: { text: "1948 wurde die Allgemeine Erklärung der Menschenrechte verabschiedet – darum ist der 10. Dezember der Tag der Menschenrechte. 🕊️", reply: "Die gelten für alle. Auch für Elfen? 😄" },
        en: { text: "In 1948 the Universal Declaration of Human Rights was adopted – that's why December 10 is Human Rights Day. 🕊️", reply: "They're for everyone. Elves too? 😄" },
      },
      {
        year: 1815,
        de: { text: "1815 wurde Ada Lovelace geboren. Sie schrieb ein Programm für eine Rechenmaschine, die nie gebaut wurde – lange bevor es Computer gab. 💻", reply: "Und das ganz ohne Undo-Taste!" },
        en: { text: "In 1815 Ada Lovelace was born. She wrote a program for a calculating machine that was never built – long before computers existed. 💻", reply: "And all without an undo button!" },
      },
      {
        de: { text: "Am 10. Dezember, Alfred Nobels Todestag, werden in Stockholm und Oslo die Nobelpreise verliehen. 🏅", reply: "Gibt's auch einen für die beste Weihnachtskarte? 😄" },
        en: { text: "On December 10, the day Alfred Nobel died, the Nobel Prizes are awarded in Stockholm and Oslo. 🏅", reply: "Is there one for the best Christmas card? 😄" },
      },
    ],
    11: [
      {
        year: 1946,
        de: { text: "1946 wurde UNICEF gegründet – seitdem hilft das Kinderhilfswerk der Vereinten Nationen Kindern auf der ganzen Welt. 🧸", reply: "Das ist mal eine schöne Bescherung! 🎁" },
        en: { text: "In 1946 UNICEF was founded – ever since, the UN children's fund has helped children all over the world. 🧸", reply: "Now that's a lovely present! 🎁" },
      },
      {
        de: { text: "Der 11. Dezember ist der Internationale Tag der Berge. ⛰️", reply: "Am liebsten mit Schnee obendrauf! ❄️" },
        en: { text: "December 11 is International Mountain Day. ⛰️", reply: "Best with snow on top! ❄️" },
      },
    ],
    12: [
      {
        year: 2015,
        de: { text: "2015 einigten sich fast alle Länder der Welt in Paris auf ein gemeinsames Klimaabkommen. 🌍", reply: "Damit es auch in Zukunft Schnee gibt! ❄️" },
        en: { text: "In 2015 nearly every country in the world agreed on a shared climate agreement in Paris. 🌍", reply: "So there'll still be snow in the future! ❄️" },
      },
      {
        year: 1901,
        de: { text: "1901 empfing Guglielmo Marconi das erste Funksignal über den Atlantik: drei kurze Pieps, ein „S“ im Morsecode. 📻", reply: "Drei Pieps – fast schon eine SMS!" },
        en: { text: "In 1901 Guglielmo Marconi received the first radio signal across the Atlantic: three short beeps, an “S” in Morse code. 📻", reply: "Three beeps – almost a text message!" },
      },
    ],
    13: [
      {
        de: { text: "Am 13. Dezember ist Luciatag: In Schweden zieht Lucia mit Kerzen auf dem Kopf durchs Dunkel, alle singen, und es gibt Safranbrötchen. 🕯️", reply: "Safranbrötchen? Verwandt mit dem Streuselbrötchen? 🤔" },
        en: { text: "December 13 is St Lucy's Day: in Sweden, Lucia walks through the dark with candles on her head, everyone sings, and there are saffron buns. 🕯️", reply: "Saffron buns? Related to the Streuselbrötchen? 🤔" },
      },
    ],
    14: [
      {
        year: 1911,
        de: { text: "1911 erreichte Roald Amundsen mit seinem Team als Erster den Südpol – mit Hundeschlitten. 🐕🛷", reply: "Schlittenfahren können wir auch! 🛷" },
        en: { text: "In 1911 Roald Amundsen and his team were the first to reach the South Pole – by dog sled. 🐕🛷", reply: "We can do sleds too! 🛷" },
      },
    ],
    15: [
      {
        year: 1859,
        de: { text: "1859 wurde L. L. Zamenhof geboren, der Erfinder von Esperanto – einer Sprache für alle. Auf Esperanto: „Feliĉan Kristnaskon!“ 🗣️", reply: "Feliĉan Kristnaskon! Klingt gut! 🎄" },
        en: { text: "In 1859 L. L. Zamenhof was born, the inventor of Esperanto – a language for everyone. In Esperanto: “Feliĉan Kristnaskon!” 🗣️", reply: "Feliĉan Kristnaskon! Sounds good! 🎄" },
      },
      {
        year: 1965,
        de: { text: "1965 trafen sich die Raumkapseln Gemini 6 und Gemini 7 im All – das erste Rendezvous zweier bemannter Raumschiffe. 🚀", reply: "Ein Date im Weltall! 💫" },
        en: { text: "In 1965 the Gemini 6 and Gemini 7 capsules met in space – the first rendezvous of two crewed spacecraft. 🚀", reply: "A date in space! 💫" },
      },
    ],
    16: [
      {
        year: 1965,
        de: { text: "1965 spielten Astronauten in Gemini 6 „Jingle Bells“ auf Mundharmonika und Glöckchen – das erste Lied, das im All gespielt wurde. 🎶", reply: "Jingle Bells in der Schwerelosigkeit! 🔔" },
        en: { text: "In 1965 astronauts aboard Gemini 6 played “Jingle Bells” on a harmonica and little bells – the first song played in space. 🎶", reply: "Jingle Bells in zero gravity! 🔔" },
      },
      {
        year: 1770,
        de: { text: "Um den 16. Dezember 1770 wurde Ludwig van Beethoven in Bonn geboren – getauft wurde er am 17. 🎹", reply: "Freude, schöner Götterfunken! 🎶" },
        en: { text: "Around December 16, 1770, Ludwig van Beethoven was born in Bonn – he was baptised on the 17th. 🎹", reply: "Ode to Joy! 🎶" },
      },
    ],
    17: [
      {
        year: 1903,
        de: { text: "1903 flogen die Brüder Wright zum ersten Mal mit einem Motorflugzeug – ganze zwölf Sekunden lang. ✈️", reply: "Zwölf Sekunden – so lange halte ich mich beim Handstand! 🤸" },
        en: { text: "In 1903 the Wright brothers made the first powered aeroplane flight – a whole twelve seconds long. ✈️", reply: "Twelve seconds – that's how long my handstand lasts! 🤸" },
      },
    ],
    18: [
      {
        de: { text: "Der 18. Dezember ist der Internationale Tag der Migrantinnen und Migranten – schön, wie viele Wege hier zusammenkommen. 🌍", reply: "Wir kommen ja auch aus aller Welt! 💚" },
        en: { text: "December 18 is International Migrants Day – lovely how many paths come together here. 🌍", reply: "We come from all over the world too! 💚" },
      },
    ],
    19: [
      {
        year: 1843,
        de: { text: "1843 erschien Charles Dickens' „Eine Weihnachtsgeschichte“ – und Ebenezer Scrooge lernte, dass Teilen glücklich macht. 📖", reply: "Teilen ist schöner! 🎁" },
        en: { text: "In 1843 Charles Dickens' “A Christmas Carol” came out – and Ebenezer Scrooge learned that sharing makes you happy. 📖", reply: "Sharing is nicer! 🎁" },
      },
      {
        year: 1958,
        de: { text: "1958 sendete der Satellit SCORE eine Weihnachtsbotschaft aus dem All – die erste Stimme, die je aus dem Weltraum kam. 🛰️", reply: "Frohe Weihnachten aus dem Orbit! 🎄" },
        en: { text: "In 1958 the SCORE satellite broadcast a Christmas message from orbit – the first voice ever sent from space. 🛰️", reply: "Merry Christmas from orbit! 🎄" },
      },
    ],
    20: [
      {
        year: 1946,
        de: { text: "1946 kam „Ist das Leben nicht schön?“ in die Kinos – heute ein Weihnachtsklassiker. 🎬", reply: "Jedes Mal, wenn ein Glöckchen klingelt … 🔔" },
        en: { text: "In 1946 “It's a Wonderful Life” premiered – a Christmas classic today. 🎬", reply: "Every time a bell rings … 🔔" },
      },
      {
        de: { text: "Der 20. Dezember ist der Internationale Tag der menschlichen Solidarität. 🤝", reply: "Zusammen ist man weniger allein! 💚" },
        en: { text: "December 20 is International Human Solidarity Day. 🤝", reply: "Together we're less alone! 💚" },
      },
    ],
    21: [
      {
        de: { text: "Um den 21. Dezember ist Wintersonnenwende: die längste Nacht des Jahres. Ab jetzt werden die Tage wieder länger! ☀️", reply: "Endlich mehr Licht! 🌅" },
        en: { text: "Around December 21 is the winter solstice: the longest night of the year. From now on the days get longer! ☀️", reply: "More light at last! 🌅" },
      },
      {
        year: 1968,
        de: { text: "1968 startete Apollo 8 – die ersten Menschen, die die Erde verließen und zum Mond flogen. 🌙", reply: "Und an Heiligabend waren sie da! 🌕" },
        en: { text: "In 1968 Apollo 8 launched – the first people to leave Earth and fly to the Moon. 🌙", reply: "And by Christmas Eve they were there! 🌕" },
      },
    ],
    22: [
      {
        year: 1882,
        de: { text: "1882 leuchtete in New York der erste Weihnachtsbaum mit elektrischen Lichtern – 80 Birnchen in Rot, Weiß und Blau. 🎄💡", reply: "Endlich keine Kerzen mehr im Baum! 🔥😅" },
        en: { text: "In 1882 the first Christmas tree with electric lights glowed in New York – 80 bulbs in red, white and blue. 🎄💡", reply: "No more candles in the tree! 🔥😅" },
      },
    ],
    23: [
      {
        year: 1947,
        de: { text: "1947 wurde bei Bell Labs der erste Transistor vorgeführt. Ohne ihn: kein Handy, kein Laptop – und keine Weihnachtskarte im Browser. 💡", reply: "Danke, kleiner Transistor! 💚" },
        en: { text: "In 1947 the first transistor was demonstrated at Bell Labs. Without it: no phones, no laptops – and no Christmas card in a browser. 💡", reply: "Thank you, little transistor! 💚" },
      },
    ],
    24: [
      {
        year: 1818,
        de: { text: "1818 wurde in Oberndorf bei Salzburg zum ersten Mal „Stille Nacht“ gesungen – begleitet von einer Gitarre. 🎸", reply: "Stille Nacht, heilige Nacht … 🎶" },
        en: { text: "In 1818 “Silent Night” was sung for the first time in Oberndorf near Salzburg – with a guitar. 🎸", reply: "Silent night, holy night … 🎶" },
      },
      {
        year: 1968,
        de: { text: "1968 fotografierte die Crew von Apollo 8 den „Erdaufgang“ über dem Mond. 🌍🌕", reply: "Die Erde als Christbaumkugel! 🎄" },
        en: { text: "In 1968 the Apollo 8 crew photographed “Earthrise” over the Moon. 🌍🌕", reply: "The Earth as a bauble! 🎄" },
      },
      {
        year: 1914,
        de: { text: "1914 legten Soldaten an der Westfront an Heiligabend die Waffen nieder und sangen Weihnachtslieder – der Weihnachtsfrieden. 🕯️", reply: "Frieden ist das schönste Geschenk. 🕊️" },
        en: { text: "In 1914 soldiers on the Western Front laid down their weapons on Christmas Eve and sang carols – the Christmas truce. 🕯️", reply: "Peace is the best present. 🕊️" },
      },
    ],
    25: [
      {
        year: 1990,
        de: { text: "1990 redeten zum ersten Mal ein Webbrowser und ein Webserver über HTTP miteinander – Tim Berners-Lee schenkte uns das Web. 🌐", reply: "Ohne das gäbe es diese Karte nicht! 💌" },
        en: { text: "In 1990 a web browser and a web server talked over HTTP for the first time – Tim Berners-Lee gave us the web. 🌐", reply: "Without that, this card wouldn't exist! 💌" },
      },
    ],
    26: [
      {
        year: 1898,
        de: { text: "1898 gaben Marie und Pierre Curie die Entdeckung des Radiums bekannt. ⚛️", reply: "Marie Curie bekam später zwei Nobelpreise! 🏅" },
        en: { text: "In 1898 Marie and Pierre Curie announced the discovery of radium. ⚛️", reply: "Marie Curie later won two Nobel Prizes! 🏅" },
      },
    ],
    27: [
      {
        year: 1571,
        de: { text: "1571 wurde Johannes Kepler geboren – er fand heraus, wie die Planeten um die Sonne ziehen. 🪐", reply: "Und der Schlitten? Der fliegt nach Elfengesetzen! 🛷" },
        en: { text: "In 1571 Johannes Kepler was born – he worked out how the planets move around the Sun. 🪐", reply: "And the sleigh? It flies by elf laws! 🛷" },
      },
    ],
    28: [
      {
        year: 1895,
        de: { text: "1895 zeigten die Brüder Lumière in Paris zum ersten Mal Filme vor zahlendem Publikum. 🎞️", reply: "Popcorn für alle! 🍿" },
        en: { text: "In 1895 the Lumière brothers showed films to a paying audience in Paris for the first time. 🎞️", reply: "Popcorn for everyone! 🍿" },
      },
    ],
    31: [
      {
        de: { text: "Silvester heißt nach Papst Silvester I., der an einem 31. Dezember starb. 🎆", reply: "Guten Rutsch! 🥂" },
        en: { text: "In German, New Year's Eve is called “Silvester”, after Pope Sylvester I, who died on a December 31. 🎆", reply: "Happy New Year! 🥂" },
      },
    ],
  },
};
