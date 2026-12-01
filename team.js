/**
 * The team: one block per person, with their elf's photo, personality and
 * lines. Edit freely – every field except `name` is optional.
 *
 *   name       Shown in speech bubbles and the screen-reader label.
 *   file       Photo in assets/images/faces/web/ (without one, the elf shows the initial).
 *   tags       Roles that cast the elf in scenes (see scenes.js):
 *                aachen    agrees with anything about the RWTH, loves Streuselbrötchen
 *                prof      talks about the RWTH a lot
 *                baker     bakes for everyone          helper    helps elves who fell over
 *                factcheck fact-checks rumours         disinfo   spots and debunks rumours
 *                sar       search and rescue (two SAR elves run the AI search together)
 *                ai        runs the detection model    security  worries about IT security
 *                teacher   gives a short lecture       abm       calibrates agent-based models
 *                epidemic  hands out masks when someone sneezes
 *                flood     runs the flood drill        vis       shows the live dashboard
 *                ladybug   turns into a ladybug with another `ladybug` elf (the one with
 *                          ladybugCall leads) and starts extreme Quidditch
 *                bats      hands out the bats for Quidditch
 *                ride      takes a lap in the NH90 with another `ride` elf (the one with
 *                          rideCall asks)
 *                          A SAREX: the one with a `sarex` line spots the NH90, which flies
 *                          both once around the card
 *                dj        plays the spinning cat (OIIA OIIA) on every Quidditch point
 *                quotes    quotes something now and then (lines.quote, holding quoteProp):
 *                          memes (Maged), mushroom facts (André), game lines (Leonard)
 *   prop       Emoji the elf holds while musing.
 *   quoteProp  Emoji the elf holds while quoting (tag "quotes").
 *   museWeight How often the elf muses on its own (default 1; higher = chattier).
 *   moods      Mood faces in assets/images/faces/web/<file name>/<mood>.jpg (neutral,
 *              happy, sad, concerned), made by scripts/crop-faces.py from a folder
 *              faces/<name>/. Shown for a moment as a reaction; happy is the everyday face,
 *              neutral shows for a few seconds after a scene.
 *   trick      Favourite acrobatic move (somersault, cartwheel, handstand, headspin): done
 *              more often, and the admin button for it picks this elf when it is free.
 *   facts      Per language, used by the dialogue templates in dialogues.js (any two
 *              people with facts can talk; a template needs every field it uses).
 *              Each field is a list – one entry is picked at random. Phrase them so
 *              they fit the gap (German examples):
 *                topic      without article, fits "über …":     "visuelle Suche auf See"
 *                method     fits "mit …":                         "Agentenmodellen"
 *                pitch      my research in one sentence:          "Ich erforsche, wie …"
 *                problem    a short exclamation:                  "Zu viele Parameter! 🤯"
 *                food       without article, fits "Ich hab dir … mitgebracht": "Streuselbrötchen"
 *                hobby      fits "… und du?" as an infinitive:     "Plätzchen backen"
 *                funFact    a full sentence:                      "Ich war mal Rettungsschwimmerin."
 *                dreamJob   fits "würde ich …":                   "Leuchtturmwärterin werden"
 *                xmasWish   a full sentence:                      "Ein bewilligter Antrag!"
 *                catchphrase a full sentence the person often says
 *   lines      Per language. `musing` is said every now and then, `tap` when tapped.
 *              Any key from LINES in elves.js (santa, ready, hit, snowmanDone, …) replaces
 *              the generic line now and then. Scene keys are listed in scenes.js.
 *              Placeholders: {name}, {p}, {c}, {n}, {total}, {label}.
 *
 * Below the members: `pairs` (a short dialogue for each pair of people, played
 * now and then when those two meet) and `shared` (lines anyone can say).
 */
const CARD_TEAM = {
  members: [
    {
      name: "André",
      file: "andre.jpg",
      moods: ["neutral", "happy", "sad", "concerned"],
      tags: ["prof", "aachen", "quotes"],
      prop: "🎓",
      quoteProp: "🍄",
      museWeight: 2,
      facts: {
        de: {
          topic: ["Usable Safety", "Mensch-Technik-Interaktion"],
          method: ["Nutzerstudien", "Fragebögen"],
          pitch: ["Ich sorge dafür, dass sichere Technik auch benutzbar ist – und umgekehrt."],
          problem: ["Zu viele Mails! 📧", "Drittmittelanträge mit 40 Seiten! 📄"],
          food: ["Streuselbrötchen"],
        },
        en: {
          topic: ["usable safety", "human-computer interaction"],
          method: ["user studies", "questionnaires"],
          pitch: ["I make sure safe technology is also usable – and vice versa."],
          problem: ["Too many e-mails! 📧", "40-page grant proposals! 📄"],
          food: ["Streuselbrötchen"],
        },
      },
      lines: {
        de: {
          quote: [
            "Pilze sind näher mit Tieren verwandt als mit Pflanzen. 🍄",
            "Der größte Organismus der Welt ist ein Hallimasch – fast 10 km² groß!",
            "Der Fliegenpilz heißt so, weil man damit früher Fliegen gefangen hat.",
            "Pilze haben Chitin in den Zellwänden – wie Insektenpanzer.",
            "Der Pilz, den wir sehen, ist nur die Frucht – das Myzel lebt unter der Erde.",
            "Über Pilznetzwerke tauschen Bäume Nährstoffe aus – das Wood Wide Web! 🌲",
            "Manche Pilze leuchten im Dunkeln. Biolumineszenz! ✨",
            "Champignons bilden Vitamin D, wenn sie Sonne abbekommen. ☀️",
            "Hefe ist auch ein Pilz – ohne Pilze keine Streuselbrötchen!",
            "Penicillin stammt aus einem Schimmelpilz. Danke, Pilz! 💊",
            "Es gibt Millionen Pilzarten – beschrieben sind erst rund 150.000.",
            "Pilze sammeln? Nur, was man sicher kennt. Und dann melden! 📱",
          ],
          musing: [
            "Also an der RWTH haben wir dafür Kuchen gebacken.",
            "Das hatten wir an der RWTH schon 2009 – mit Lochkarten.",
            "An der RWTH hätte man dafür einen Sonderforschungsbereich beantragt.",
            "Wisst ihr, wie wir das an der RWTH gelöst haben?",
            "An der RWTH gab's jeden Morgen Streuselbrötchen.",
            "Wer schreibt eigentlich gerade an welchem Paper? 📄",
          ],
          tap: [
            "Ich bin hier nur der Professor. 🎓",
            "Habt ihr eure Paper schon eingereicht? 📄",
            "An der RWTH hätte ich jetzt Sprechstunde.",
            "Frohe Weihnachten – und denkt an die Deadline im Januar!",
          ],
          chat: [
            ["Wie läuft das Paper?", "… 🙈"],
            ["Schon die Reviews gelesen?", "Reviewer 2 … 😭"],
            ["Kommst du zum Kolloquium?", "Gibt's Kekse? 🍪"],
          ],
          santa: ["Der Weihnachtsmann hat bestimmt an der RWTH studiert – so effizient!"],
          snowmanDone: ["An der RWTH hätten wir den in 3D gedruckt."],
          gotGift: ["Ein Geschenk! An der RWTH gab's nur Drittmittelanträge."],
          cookieThanks: ["Fast so gut wie in der Mensa an der RWTH! 😋"],
          mushroom: ["Oh, ein Pilz – den muss ich melden!"],
          trip: ["Hoppla – den muss ich melden! 🍄"],
          mushroomPhoto: ["📸 {name}, {latin}. Gemeldet!", "{name}, {latin}. Gemeldet! ✅"],
          oyster: ["Oh, ein Austernseitling. Eigentlich der beste Winterpilz!"],
          wish: ["Ich wünsch mir einen bewilligten Antrag. 🤞"],
        },
        en: {
          quote: [
            "Fungi are more closely related to animals than to plants. 🍄",
            "The largest organism on Earth is a honey fungus – almost 10 km²!",
            "Fly agaric got its name because it was once used to catch flies.",
            "Fungi have chitin in their cell walls – like insect shells.",
            "The mushroom we see is just the fruit – the mycelium lives underground.",
            "Trees swap nutrients through fungal networks – the Wood Wide Web! 🌲",
            "Some mushrooms glow in the dark. Bioluminescence! ✨",
            "Button mushrooms make vitamin D when they get some sun. ☀️",
            "Yeast is a fungus too – no fungi, no Streuselbrötchen!",
            "Penicillin comes from a mould. Thanks, fungus! 💊",
            "There are millions of fungal species – only about 150,000 are described.",
            "Picking mushrooms? Only the ones you know for sure. Then report them! 📱",
          ],
          musing: [
            "Well, back at RWTH we baked a cake for that.",
            "We had that at RWTH back in 2009 – with punch cards.",
            "At RWTH they'd have founded a research centre for this.",
            "Do you know how we solved this at RWTH?",
            "At RWTH there were Streuselbrötchen every morning.",
            "So who's writing which paper right now? 📄",
          ],
          tap: [
            "I'm just the professor here. 🎓",
            "Have you submitted your papers yet? 📄",
            "At RWTH this would be my office hour.",
            "Merry Christmas – and remember the January deadline!",
          ],
          chat: [
            ["How's the paper going?", "… 🙈"],
            ["Read the reviews yet?", "Reviewer 2 … 😭"],
            ["Coming to the colloquium?", "Will there be cookies? 🍪"],
          ],
          santa: ["Santa must have studied at RWTH – so efficient!"],
          snowmanDone: ["At RWTH we'd have 3D-printed him."],
          gotGift: ["A present! At RWTH we only got grant proposals."],
          cookieThanks: ["Almost as good as the canteen at RWTH! 😋"],
          mushroom: ["Oh, a mushroom – I have to report that!"],
          trip: ["Whoops – I'll have to report that one! 🍄"],
          mushroomPhoto: ["📸 {name}, {latin}. Reported!", "{name}, {latin}. Reported! ✅"],
          oyster: ["Oh, an oyster mushroom. Actually the best winter mushroom!"],
          wish: ["I wish for an approved grant proposal. 🤞"],
        },
      },
    },
    {
      name: "Antonia",
      file: "antonia.jpg",
      tags: ["flood"],
      prop: "🌊",
      trick: "handstand",
      facts: {
        de: {
          topic: ["Hochwassersimulation", "Evakuierungslogistik", "Präferenzstudien", "Modellierung", "kritische Infrastruktur"],
          method: ["Simulationsmodellen", "Agentenmodellen", "Web-Apps", "Kartendaten"],
          pitch: [
            "Ich helfe dabei, Vorhersagen für Krankheiten und Überflutungen zu verbessern, um so Menschen zu schützen.",
            "Ich simuliere Hochwasser in Gelsenkirchen – und plane, wie Einsatzkräfte rechtzeitig evakuieren und Material bereitstellen.",
          ],
          problem: ["Bürokratie! 📑", "Zu wenig Sandsäcke im Lager! 🧮"],
          food: ["Zuckererbsen"],
          hobby: ["im Schnee spazieren gehen"],
          funFact: ["Ich tracke jede Öffi-Fahrt."],
          dreamJob: ["Triebfahrzeugführerin werden"],
          xmasWish: ["Ich wünsche mir eine gerechtere Welt."],
          catchphrase: ["Machste nix."],
        },
        en: {
          topic: ["flood simulation", "evacuation logistics", "preference studies", "modelling", "critical infrastructure"],
          method: ["simulation models", "agent-based models", "web apps", "map data"],
          pitch: [
            "I help improve forecasts for diseases and floods, so we can protect people.",
            "I simulate floods in Gelsenkirchen – and plan how rescue teams evacuate in time and keep supplies ready.",
          ],
          problem: ["Bureaucracy! 📑", "Not enough sandbags in stock! 🧮"],
          food: ["sugar snap peas"],
          hobby: ["going for walks in the snow"],
          funFact: ["I track every single public transport ride."],
          dreamJob: ["become a train driver"],
          xmasWish: ["I wish for a fairer world."],
          catchphrase: ["Nothing you can do. (Machste nix!)"],
        },
      },
      lines: {
        de: {
          musing: [
            "Wenn das alles schmilzt, wird's in Gelsenkirchen nass. 🌊",
            "Wie viele Sandsäcke brauchen wir eigentlich? 🧮",
            "Lagerbestand: 3 Thermoskannen, 0 Sandsäcke.",
            "Evakuierung ist vor allem eins: Logistik.",
            "Lilian, dein Modell und meins – das wird gut!",
            "Machste nix. 🤷‍♀️",
            "Bürokratie! 📑😩",
            "Fahrt Nr. 1.247 getrackt. Schlitten zählt auch! 🚆",
            "Eigentlich wär ich gern Triebfahrzeugführerin. 🚆",
            "Ich wünsche mir eine gerechtere Welt. 🌍",
          ],
          tap: [
            "Ich simuliere Hochwasser in Gelsenkirchen. 🌊",
            "Wo steht eigentlich der nächste Einsatzwagen? 🚒",
            "Gute Planung ist alles – auch bei Geschenken.",
            "Hast du Zuckererbsen dabei? 🫛",
            "Gleich geh ich im Schnee spazieren. ❄️",
            "Bessere Vorhersagen für Krankheiten und Hochwasser – damit alle sicher sind.",
          ],
          acro: ["Handstand! 🤸‍♀️", "Machste nix – Handstand! 🤸‍♀️"],
          wish: ["Ich wünsch mir eine gerechtere Welt. 🌍", "Weniger Bürokratie! 🤞"],
          drill: ["Hochwasser-Übung! Alle zum Sammelpunkt! 📣", "Achtung, der Pegel steigt! Evakuierung!"],
          melt: ["Schmelzwasser! Die Hochwasser-Simulation startet! 🌊"],
          stock: ["Sandsäcke: 3 vorrätig, 12 benötigt. 🧮", "Nachschub für die Einsatzkräfte anfordern!"],
          missing: ["{name} fehlt noch!", "Wo ist {name}?"],
          done: ["Übung erfolgreich! 🎉 Alle in Sicherheit.", "Alle da – gute Logistik! 🎉"],
          jointModel: ["Lilian, das bauen wir in unser Modell ein!"],
          drone: ["Lageerkundung aus der Luft – sehr gut! 🚁"],
        },
        en: {
          musing: [
            "If all this melts, Gelsenkirchen gets wet. 🌊",
            "How many sandbags do we actually need? 🧮",
            "Stock: 3 thermos flasks, 0 sandbags.",
            "Evacuation is mostly one thing: logistics.",
            "Lilian, your model and mine – this will be great!",
            "Nothing you can do. 🤷‍♀️",
            "Bureaucracy! 📑😩",
            "Ride no. 1,247 tracked. Sleighs count too! 🚆",
            "Honestly, I'd love to be a train driver. 🚆",
            "I wish for a fairer world. 🌍",
          ],
          tap: [
            "I simulate floods in Gelsenkirchen. 🌊",
            "Where's the nearest emergency vehicle? 🚒",
            "Good planning is everything – presents too.",
            "Got any sugar snap peas? 🫛",
            "I'm off for a walk in the snow soon. ❄️",
            "Better forecasts for diseases and floods – so everyone stays safe.",
          ],
          acro: ["Handstand! 🤸‍♀️", "Nothing you can do – handstand! 🤸‍♀️"],
          wish: ["I wish for a fairer world. 🌍", "Less bureaucracy! 🤞"],
          drill: ["Flood drill! Everyone to the assembly point! 📣", "Water's rising! Evacuate!"],
          melt: ["Meltwater! Starting the flood simulation! 🌊"],
          stock: ["Sandbags: 3 in stock, 12 needed. 🧮", "Request supplies for the rescue teams!"],
          missing: ["{name} is still missing!", "Where's {name}?"],
          done: ["Drill complete! 🎉 Everyone's safe.", "All here – great logistics! 🎉"],
          jointModel: ["Lilian, that goes into our model!"],
          drone: ["Aerial reconnaissance – excellent! 🚁"],
        },
      },
    },
    {
      name: "Leonard",
      file: "leonard.jpg",
      moods: ["neutral", "happy", "sad", "concerned"],
      tags: ["aachen", "abm", "quotes"],
      prop: "📈",
      quoteProp: "🎮",
      facts: {
        de: {
          topic: ["agentenbasierte Pandemiemodelle", "Modellkalibrierung", "Schutzverhalten in Pandemien", "Verbreitung von Misinformationen", "Leitlinien für künftige Pandemien"],
          method: ["Agentenmodellen", "menschlichem Feedback", "Umfragedaten", "Expertenbefragungen"],
          pitch: [
            "Ich baue Agentenmodelle, die Pandemien vorhersagen – und lasse Menschen mitentscheiden, welche Maßnahmen optimiert werden.",
            "Ich baue im Computer kleine Welten mit simulierten Menschen und untersuche, wie sich die Menschen gegenseitig beeinflussen.",
          ],
          problem: ["Zu viele Parameter! 🤯", "Schlechte Einreichungsformulare!"],
          food: ["Streuselbrötchen", "goldene Kiwis"],
          hobby: ["ausschlafen und keine Mails lesen"],
          funFact: ["Ich war in Edinburgh in Schottland im Kindergarten."],
          dreamJob: ["Weltraumrobotik-Ingenieur werden"],
          xmasWish: ["Ich wünsche mir, dass im neuen Jahr jedes Paper ohne weitere Revisionsrunde angenommen wird."],
          catchphrase: ["Schauen wir mal, was wird."],
        },
        en: {
          topic: ["agent-based pandemic models", "model calibration", "protective behaviour in pandemics", "the spread of misinformation", "guidelines for future pandemics"],
          method: ["agent-based models", "human feedback", "survey data", "expert interviews"],
          pitch: [
            "I build agent-based models that predict pandemics – and let humans help decide which interventions to optimise.",
            "I build little worlds full of simulated people inside the computer and study how they influence each other.",
          ],
          problem: ["Too many parameters! 🤯", "Bad submission forms!"],
          food: ["Streuselbrötchen", "golden kiwis"],
          hobby: ["sleeping in and not reading emails"],
          funFact: ["I went to kindergarten in Edinburgh, Scotland."],
          dreamJob: ["become a space robotics engineer"],
          xmasWish: ["I wish that every paper next year gets accepted without another round of revisions."],
          catchphrase: ["Let's see what happens."],
        },
      },
      lines: {
        de: {
          quote: [
            "Blauer Panzer kurz vor dem Ziel – das hat kein Modell vorhergesagt. 🐢 – Mario Kart",
            "„Yahaha! Du hast mich gefunden!“ 🌱 – Zelda: Breath of the Wild",
            "Sauerstoff für zehn Sekunden. Nur noch ein Erz! 🫧 – Subnautica",
            "Tagsüber tauchen, abends Sushi servieren. Work-Life-Balance! 🍣 – Dave the Diver",
            "Erst Sauerstoff, dann Druck, dann Wärme – terraformen ist auch nur Kalibrierung. 🪐 – The Planet Crafter",
            "„Der Kuchen ist eine Lüge.“ Das Streuselbrötchen nicht. 🎂 – Portal",
            "Gestorben? Zurück ins Haus des Hades – nächster Run! 🔥 – Hades",
            "Noch ein Tag auf der Farm, dann schreib ich das Paper fertig. 🌾 – Stardew Valley",
            "Noch eine Runde Balatro, dann schlaf ich. 🃏",
            "Mein agentenbasiertes Modell spielt besser Factorio als ich. 🏭",
          ],
          musing: [
            "Ihr verhaltet euch genau wie die Agenten in meinem Modell.",
            "Zu viele Parameter … 🤯",
            "Ein Modell ist nur so gut wie seine Kalibrierung.",
            "Wenn jeder Agent nur einen Keks isst …",
            "Komplexität ist kein Selbstzweck!",
          ],
          tap: [
            "Achtung, du bist jetzt Agent Nr. 7.",
            "Ich brauche Feedback für mein Modell! 👍👎",
            "Wie viele Parameter hat ein Elf eigentlich?",
          ],
          agreeRwth: ["RWTH – beste Uni! 🎓", "Kann ich bestätigen: RWTH!", "So war's in Aachen! 👍"],
          agreeStreusel: ["Ohne Streuselbrötchen kein Modell!", "Mit Kaffee, bitte! ☕"],
          calibrate: ["Alle mal zufällig rumlaufen – ich kalibriere mein Modell!"],
          feedbackAsk: ["Feedback bitte: War das realistisch? 👍 / 👎"],
          feedbackGood: ["Human in the loop! Danke, Leute.", "Modell kalibriert ✅"],
          feedbackBad: ["Hm. Noch ein Parameter mehr …", "Zurück ans Reißbrett. 📐"],
          outbreak: ["R-Wert gerade über 1! Das modelliere ich.", "Spannend – das passt in mein Agentenmodell!"],
          wish: ["Ich wünsch mir weniger Parameter. 🤞"],
          benchCheer: ["Ich modelliere gerade die Muskelermüdung. 📈"],
        },
        en: {
          quote: [
            "Blue shell just before the finish – no model predicted that. 🐢 – Mario Kart",
            "“Yahaha! You found me!” 🌱 – Zelda: Breath of the Wild",
            "Ten seconds of oxygen left. Just one more ore! 🫧 – Subnautica",
            "Diving by day, serving sushi by night. Work-life balance! 🍣 – Dave the Diver",
            "Oxygen, then pressure, then heat – terraforming is just calibration. 🪐 – The Planet Crafter",
            "“The cake is a lie.” The Streuselbrötchen isn't. 🎂 – Portal",
            "Died? Back to the House of Hades – next run! 🔥 – Hades",
            "One more day on the farm, then I'll finish the paper. 🌾 – Stardew Valley",
            "One more round of Balatro, then I'll sleep. 🃏",
            "My agent-based model plays Factorio better than I do. 🏭",
          ],
          musing: [
            "You behave exactly like the agents in my model.",
            "Too many parameters … 🤯",
            "A model is only as good as its calibration.",
            "If every agent eats just one cookie …",
            "Complexity is not a goal in itself!",
          ],
          tap: [
            "Careful, you're agent no. 7 now.",
            "I need feedback for my model! 👍👎",
            "How many parameters does an elf have?",
          ],
          agreeRwth: ["RWTH – best university! 🎓", "I can confirm: RWTH!", "That's how it was in Aachen! 👍"],
          agreeStreusel: ["No model without Streuselbrötchen!", "With coffee, please! ☕"],
          calibrate: ["Everyone walk around randomly – I'm calibrating my model!"],
          feedbackAsk: ["Feedback please: was that realistic? 👍 / 👎"],
          feedbackGood: ["Human in the loop! Thanks, everyone.", "Model calibrated ✅"],
          feedbackBad: ["Hm. One more parameter …", "Back to the drawing board. 📐"],
          outbreak: ["R is above 1! I'm modelling this.", "Interesting – that fits my agent-based model!"],
          wish: ["I wish for fewer parameters. 🤞"],
          benchCheer: ["I'm modelling the muscle fatigue. 📈"],
        },
      },
    },
    {
      name: "Lilian",
      file: "lilian.jpg",
      moods: ["neutral", "happy", "sad", "concerned"],
      tags: ["aachen", "epidemic", "gym", "dj"],
      prop: "📋",
      facts: {
        de: {
          topic: [
            "Verhalten in Epidemien",
            "Schutzmaßnahmen",
            "psychosoziale Prozesse in Epidemien",
            "Unsicherheitsdarstellung",
            "Entscheidungsunterstützung",
          ],
          method: ["Umfragen", "Verhaltensdaten", "agentenbasierten Modellen"],
          pitch: [
            "Ich untersuche, wie Menschen ihr Verhalten in Epidemien ändern – und was das für Schutzmaßnahmen bedeutet.",
            "Ich forsche daran, wie sich Menschen während Epidemien verhalten und wie wir das vorhersagen können.",
          ],
          problem: ["Selbstauskunft und echtes Verhalten passen nie zusammen! 📋", "Überall LLMs!"],
          food: ["Streuselbrötchen", "saure Schnüre"],
          hobby: ["sehr viel essen"],
          funFact: ["Ich schaue jedes Jahr die Herr-der-Ringe-Trilogie."],
          dreamJob: ["Testesserin in Mageds Backstube werden"],
          xmasWish: ["Ich wünsche mir, dass es in der Mensa wieder Planted Döner gibt."],
          catchphrase: ["Also, ich muss ja aus gesundheitlichen Gründen viel Salz essen."],
        },
        en: {
          topic: [
            "behaviour during epidemics",
            "mitigation measures",
            "psychosocial processes in epidemics",
            "visualising uncertainty",
            "decision support",
          ],
          method: ["surveys", "behavioural data", "agent-based models"],
          pitch: [
            "I study how people change their behaviour during epidemics – and what that means for mitigation.",
            "I research how people behave during epidemics and how we can predict it.",
          ],
          problem: ["Self-reports and real behaviour never match! 📋", "LLMs everywhere!"],
          food: ["Streuselbrötchen", "sour gummy strings"],
          hobby: ["eating a lot"],
          funFact: ["I watch the Lord of the Rings trilogy every year."],
          dreamJob: ["become a taste-tester in Maged's bakery"],
          xmasWish: ["I wish the canteen would bring back the Planted Döner."],
          catchphrase: ["Well, I have to eat a lot of salt for health reasons."],
        },
      },
      lines: {
        de: {
          musing: [
            "In Epidemien ändert sich das Verhalten – an Weihnachten auch.",
            "Händewaschen nicht vergessen! 🧼",
            "Wer hält sich eigentlich an die Maßnahmen? Spannend!",
            "Abstand halten – außer beim Plätzchenteilen.",
            "Also, ich muss ja aus gesundheitlichen Gründen viel Salz essen. 🧂",
            "Ich schaue jedes Jahr die Herr-der-Ringe-Trilogie. 💍",
            "Ich wünsche mir, dass es in der Mensa wieder Planted Döner gibt. 🌯",
            "Überall LLMs! 🙄",
          ],
          tap: [
            "Bleibt gesund über die Feiertage! 💚",
            "Wie verhältst du dich in einer Pandemie? Kurzer Fragebogen? 📋",
            "Lüften nicht vergessen!",
            "Hast du saure Schnüre dabei? 🍬",
          ],
          benchStart: ["Zeit fürs Training! 🏋️", "Bankdrücken – mit Langhantel! 💪"],
          benchDone: ["Puh! Jetzt brauch ich saure Schnüre. 🍬", "Geschafft! Und jetzt: sehr viel essen. 🍽️"],
          agreeRwth: ["Ja, RWTH! 💚", "Typisch RWTH – und gut so!"],
          agreeStreusel: ["Streuselbrötchen! 😍", "Hach, Aachen …"],
          mask: ["Gesundheit! 😷 Maske auf – gemeinsam schützen wir uns.", "Gesundheit! Ich hab Masken für alle dabei. 😷"],
          encourage: ["Du auch eine? Schützt dich und die anderen. 😷", "Machst du mit?"],
          compliance: ["{p} % machen mit – das kommt ins Paper! 📝", "Compliance: {p} %. Spannend!"],
          maskOff: ["Ansteckungsgefahr vorbei – Masken ab! 🎉"],
          djDrop: ["DJ Lilian legt auf: OIIA OIIA! 🐱🎶"],
        },
        en: {
          musing: [
            "Behaviour changes during epidemics – and at Christmas.",
            "Don't forget to wash your hands! 🧼",
            "Who actually follows the measures? Fascinating!",
            "Keep your distance – except when sharing cookies.",
            "Well, I have to eat a lot of salt for health reasons. 🧂",
            "I watch the Lord of the Rings trilogy every year. 💍",
            "I wish the canteen would bring back the Planted Döner. 🌯",
            "LLMs everywhere! 🙄",
          ],
          tap: [
            "Stay healthy over the holidays! 💚",
            "How do you behave in a pandemic? Quick survey? 📋",
            "Remember to air the room!",
            "Got any sour gummy strings? 🍬",
          ],
          benchStart: ["Training time! 🏋️", "Bench press – with a barbell! 💪"],
          benchDone: ["Phew! Now I need sour gummy strings. 🍬", "Done! And now: eating a lot. 🍽️"],
          agreeRwth: ["Yes, RWTH! 💚", "Typical RWTH – and rightly so!"],
          agreeStreusel: ["Streuselbrötchen! 😍", "Ah, Aachen …"],
          mask: ["Bless you! 😷 Masks on – we protect each other.", "Bless you! I brought masks for everyone. 😷"],
          encourage: ["One for you? Protects you and the others. 😷", "Are you in?"],
          compliance: ["{p} % comply – that's going in the paper! 📝", "Compliance: {p} %. Fascinating!"],
          maskOff: ["Risk's over – masks off! 🎉"],
          djDrop: ["DJ Lilian on the decks: OIIA OIIA! 🐱🎶"],
        },
      },
    },
    {
      // No personality yet: add tags and lines here to give Lukas one.
      name: "Lukas",
      file: "lukas.jpg",
    },
    {
      name: "Maged",
      file: "maged.jpg",
      tags: ["aachen", "baker", "helper", "factcheck", "quotes", "bats"],
      prop: "🍪",
      quoteProp: "📱",
      facts: {
        de: {
          topic: ["KI gegen Desinformation", "Sprachmodelle"],
          method: ["LLMs", "automatischen Faktenchecks"],
          pitch: ["Ich nutze Sprachmodelle, damit Desinformation unserer Gesellschaft weniger schadet."],
          problem: ["Fake News, die schneller sind als jeder Faktencheck! 🔍"],
          food: ["Streuselbrötchen", "selbstgebackenen Kuchen"],
        },
        en: {
          topic: ["AI against disinformation", "language models"],
          method: ["LLMs", "automated fact-checking"],
          pitch: ["I use language models so that disinformation harms our society less."],
          problem: ["Fake news that's faster than any fact check! 🔍"],
          food: ["Streuselbrötchen", "homemade cake"],
        },
      },
      lines: {
        de: {
          iddqd: ["Vorsicht, wir haben hier einen ganz Harten! 😎"],
          musing: [
            "Hat jemand Hunger? Ich hab gebacken! 🍰",
            "Mein LLM erkennt Fake News – aber keine Rosinen im Keks.",
            "Braucht jemand Hilfe? Ich helf gern! 🤝",
            "Ein Desinformations-Detektor mit Zimtgeschmack. 🤖",
            "In Aachen gibt's die besten Streuselbrötchen.",
          ],
          tap: [
            "Kekse? 🍪 Ich hab immer welche dabei.",
            "Kann ich dir bei irgendwas helfen?",
            "Fakten prüfen, Kuchen backen – Hauptsache zusammen.",
          ],
          agreeRwth: ["Genau, RWTH! 🙌", "Stimmt, an der RWTH war's genauso.", "Aachen forever! ❤️"],
          agreeStreusel: ["Streuselbrötchen! 😍", "Ich bring morgen welche mit!"],
          bake: ["Frisch gebacken! Wer will Kekse? 🍪", "Der Kuchen ist fertig! 🍰 Kommt alle!"],
          help: ["Alles okay? Ich helf dir! 🤝", "Komm, ich klopf dir den Schnee ab."],
          factcheck: ["Mein LLM sagt: falsch. ✅ Faktencheck!", "Quellen geprüft – stimmt nicht! 🔍"],
          giveGift: ["Für dich – Kekse gibt's auch noch!"],
          aiWarning: ["KI-Elfen können Quatsch machen. 🤖"],
          quote: [
            "This is fine. 🔥☕",
            "One does not simply … am Freitag deployen.",
            "Much wow. Such Schnee. 🐶",
            "Hold my Glühwein. 🍷",
            "Stonks 📈",
            "Das ist kein Bug, das ist ein Feature.",
            "Ich hab da mal was vorbereitet. 📋",
            "Never gonna give you up … 🎵",
            "Wer das liest, ist doof. 😜",
            "Es ist über 9000! ❄️",
            "Ich bin nicht sauer, ich bin nur enttäuscht. 😔",
            "Das Internet ist für uns alle Neuland. 🌐",
            "Habe fertig! ⚽",
          ],
          benchCheer: ["Danach gibt's Proteinkekse! 🍪", "Testesserin und Gewichtheberin – stark! 💪"],
          batsHandout: ["Ich bin dabei! Hier, Baseballschläger für alle! 🏏"],
          wish: ["Mehr Zeit zum Backen! 🍪"],
        },
        en: {
          iddqd: ["Watch out, we got a badass over here! 😎"],
          musing: [
            "Anyone hungry? I baked! 🍰",
            "My LLM detects fake news – but not raisins in cookies.",
            "Does anyone need help? Happy to! 🤝",
            "A disinformation detector with a hint of cinnamon. 🤖",
            "Aachen has the best Streuselbrötchen.",
          ],
          tap: [
            "Cookies? 🍪 I always carry some.",
            "Can I help you with anything?",
            "Checking facts, baking cakes – as long as we're together.",
          ],
          agreeRwth: ["Exactly, RWTH! 🙌", "True, it was the same at RWTH.", "Aachen forever! ❤️"],
          agreeStreusel: ["Streuselbrötchen! 😍", "I'll bring some tomorrow!"],
          bake: ["Freshly baked! Who wants cookies? 🍪", "Cake's ready! 🍰 Come on, everyone!"],
          help: ["Are you okay? Let me help! 🤝", "Come here, I'll brush off the snow."],
          factcheck: ["My LLM says: false. ✅ Fact check!", "Sources checked – not true! 🔍"],
          giveGift: ["For you – and there are cookies too!"],
          aiWarning: ["AI elves can get up to nonsense. 🤖"],
          quote: [
            "This is fine. 🔥☕",
            "One does not simply … deploy on a Friday.",
            "Much wow. Such snow. 🐶",
            "Hold my eggnog. 🥛",
            "Stonks 📈",
            "It's not a bug, it's a feature.",
            "I am once again asking for cookies. 🍪",
            "Never gonna give you up … 🎵",
            "All your cookies are belong to us. 🍪",
            "It's over 9000! ❄️",
            "Y U NO bring Streuselbrötchen?",
            "I'm not mad, I'm just disappointed. 😔",
          ],
          benchCheer: ["Protein cookies afterwards! 🍪", "Taste-tester and weightlifter – impressive! 💪"],
          wish: ["More time for baking! 🍪"],
          batsHandout: ["I'm in! Here, baseball bats for everyone! 🏏"],
        },
      },
    },
    {
      name: "Marthe",
      file: "marthe.jpg",
      tags: ["sar", "ride"],
      prop: "🔭",
      facts: {
        de: {
          topic: ["visuelle Suche in der Seenotrettung", "Situation Awareness", "KI-Highlighting", "visuelle Suche", "sicherheitskritische Systeme", "Mensch-KI-Interaktion"],
          method: ["Eye-Tracking", "Experimenten", "Toni"],
          pitch: ["Ich erforsche, wie Menschen auf See nach Vermissten suchen – und wie KI-Markierungen helfen, ohne dass man ihnen blind vertraut.", "Ich erforsche, wie Mensch und Computer am besten zusammen Schiffbrüchige finden, auch wenn der Computer manchmal Fehler macht."],
          problem: ["Automation Bias! 🧐", "Miserable Interfaces von Verlagen! 😤"],
          food: ["Kuchen"],
          hobby: ["Paper schreiben und Kuchen essen"],
          funFact: ["Ich ersetze mein Mittagessen nicht selten durch Mageds Kuchen."],
          dreamJob: ["professionelle Kuchenesserin werden"],
          xmasWish: ["Ich wünsche mir, dass alle meine Paper ohne Revisionen angenommen werden. 🤞"],
          catchphrase: ["Let's go!"],
        },
        en: {
          topic: ["visual search in maritime rescue", "situation awareness", "AI highlighting", "visual search", "safety-critical systems", "human-AI interaction"],
          method: ["eye tracking", "experiments", "Toni"],
          pitch: ["I study how people search for missing persons at sea – and how AI highlights help without being trusted blindly.", "I study how humans and computers can best find castaways together, even when the computer sometimes makes mistakes."],
          problem: ["Automation bias! 🧐", "Miserable publisher interfaces! 😤"],
          food: ["cake"],
          hobby: ["writing papers and eating cake"],
          funFact: ["I quite often replace my lunch with Maged's cake."],
          dreamJob: ["become a professional cake eater"],
          xmasWish: ["I wish all my papers get accepted without revisions. 🤞"],
          catchphrase: ["Let's go!"],
        },
      },
      lines: {
        de: {
          musing: [
            "Situation Awareness, Level 1: Ich sehe Schnee.",
            "Level 2: Ich verstehe den Schnee. Level 3: Es kommt noch mehr.",
            "Visuelle Suche auf See ist wie einen Elf im Schneegestöber finden.",
            "Dazu hätte Parasuraman eine Meinung.",
            "Vertraust du der KI-Markierung – oder deinen Augen?",
            "Let's go! 🚀",
            "Schon wieder ein Verlagsportal, das niemand bedienen kann … 😤",
            "Paper schreiben, Kuchen essen – so sehen Feiertage aus. 🍰",
            "Hoffentlich ohne Revisionen … 🤞",
          ],
          tap: [
            "Ich erforsche visuelle Suche in der Seenotrettung. 🛟",
            "Wie viel Automation ist zu viel? Frag Parasuraman!",
            "Augen zu: Wo steht der nächste Elf? Das ist Situation Awareness.",
            "Ich erforsche, wie Mensch und KI zusammen Schiffbrüchige finden. 🛟",
            "Hast du Kuchen dabei? 🍰",
            "Mittagessen? Ich hab Mageds Kuchen! 🍰",
          ],
          ready: ["SA Level 1: Ziel wahrgenommen. 🎯", "Level 3: Ich weiß, wo du gleich stehst!", "Projektion abgeschlossen – Wurf!"],
          throwHit: ["Situation Awareness zahlt sich aus! 🎯", "Treffer – Level 3 erreicht."],
          throwMiss: ["Hm, Projektion fehlgeschlagen.", "Zu wenig KI-Unterstützung!"],
          search: ["Visuelle Suche läuft … 🔭", "Ich scanne den Horizont …"],
          found: ["Person im Schnee gesichtet! 🛟", "Da! Einsatz!"],
          falseAlarm: ["Falscher Alarm! Parasuraman warnt vor Automation Bias.", "Die KI war sich sicher – ich nicht. 🧐"],
          rescueDone: ["Gerettet! SAR-Einsatz erfolgreich. 🛟"],
          floodSar: ["SAR übernimmt! 🛟"],
          mayday: ["{name}, ruf die 124 124 an! Person im Wasser! 🆘", "Person im Wasser! {name}, schnell – die 124 124! 📱"],
          maydaySelf: ["Person im Wasser! Ich ruf die 124 124 an! 📱"],
          heliThanks: ["Gerettet! Danke, MFG 5! 🚁"],
          boatThanks: ["Gerettet! Danke, Seenotretter! 🛟"],
          santaCheck: ["{label}? Das ist der Weihnachtsmann! Augen auf – Automation Bias!", "Klassischer False Positive. Parasuraman nickt."],
          drone: ["Eine SAR-Drohne! Die sucht bestimmt Schiffbrüchige. 🛟", "Drohnenbilder plus KI-Markierung – perfekt für die Seenotrettung."],
          aiWarningAgree: ["Genau – nicht blind vertrauen! Parasuraman lässt grüßen. 🧐"],
          wish: ["Gute Sicht auf See. 🤞", "Alle Paper ohne Revisionen angenommen! 🤞"],
          rideCall: ["{name}, Lust auf einen Rundflug mit dem NH90? 🚁 Let's go!"],
          sarex: ["Oh, eine SAREX – und der Hubschrauber holt uns ab! 🚁"],
          rideSky: ["Situation Awareness von oben! 🔭", "Von hier oben findet man jeden Elf – auch ohne KI!"],
          rideThanks: ["Danke, MFG 5! Nächstes Mal das DGzRS-Boot! 🚤"],
        },
        en: {
          musing: [
            "Situation awareness, level 1: I perceive snow.",
            "Level 2: I understand the snow. Level 3: there's more coming.",
            "Visual search at sea is like finding an elf in a snowstorm.",
            "Parasuraman would have an opinion on that.",
            "Do you trust the AI highlight – or your own eyes?",
            "Let's go! 🚀",
            "Another publisher portal nobody can use … 😤",
            "Writing papers, eating cake – that's what holidays look like. 🍰",
            "Hopefully without revisions … 🤞",
          ],
          tap: [
            "I study visual search in maritime rescue. 🛟",
            "How much automation is too much? Ask Parasuraman!",
            "Eyes closed: where's the nearest elf? That's situation awareness.",
            "I study how humans and AI can find castaways together. 🛟",
            "Got any cake? 🍰",
            "Lunch? I've got Maged's cake! 🍰",
          ],
          ready: ["SA level 1: target perceived. 🎯", "Level 3: I know where you'll be!", "Projection complete – throw!"],
          throwHit: ["Situation awareness pays off! 🎯", "Hit – level 3 reached."],
          throwMiss: ["Hm, projection failed.", "Not enough AI support!"],
          search: ["Visual search running … 🔭", "Scanning the horizon …"],
          found: ["Person in the snow spotted! 🛟", "There! Go, go!"],
          falseAlarm: ["False alarm! Parasuraman warned us about automation bias.", "The AI was sure – I wasn't. 🧐"],
          rescueDone: ["Rescued! SAR mission complete. 🛟"],
          floodSar: ["SAR's on it! 🛟"],
          mayday: ["{name}, call 124 124! Person in the water! 🆘", "Person in the water! {name}, quick – 124 124! 📱"],
          maydaySelf: ["Person in the water! I'm calling 124 124! 📱"],
          heliThanks: ["Rescued! Thank you, MFG 5! 🚁"],
          boatThanks: ["Rescued! Thank you, sea rescuers! 🛟"],
          santaCheck: ["{label}? That's Santa! Eyes open – automation bias!", "Classic false positive. Parasuraman would nod."],
          drone: ["A SAR drone! It's probably looking for castaways. 🛟", "Drone footage plus AI highlighting – perfect for maritime rescue."],
          aiWarningAgree: ["Exactly – don't trust it blindly! Parasuraman says hi. 🧐"],
          wish: ["Good visibility at sea. 🤞", "All papers accepted without revisions! 🤞"],
          rideCall: ["{name}, fancy a flight in the NH90? 🚁 Let's go!"],
          sarex: ["Oh, a SAREX – and the helicopter is here to pick us up! 🚁"],
          rideSky: ["Situation awareness from above! 🔭", "From up here you can find every elf – no AI needed!"],
          rideThanks: ["Thank you, MFG 5! Next time the DGzRS boat! 🚤"],
        },
      },
    },
    {
      name: "Marvin",
      file: "marvin.jpg",
      tags: ["disinfo", "ladybug"],
      prop: "📰",
      facts: {
        de: {
          topic: ["Gesundheits-Desinformation", "Impfskepsis", "Misinformationen", "Entscheidungsunterstützungssysteme", "psychologische Faktoren"],
          method: ["Befragungen", "Medienanalysen", "KI-Modellen"],
          pitch: [
            "Ich untersuche, wer für Desinformation über Krankheiten, Impfungen und Schutzmaßnahmen anfällig ist – und warum.",
            "Ich helfe Menschen, im Internet nicht so viele Lügen zu glauben.",
          ],
          problem: ["Gesundheitsmythen, die einfach nicht sterben! 🧟", "Schlechte Datensätze!"],
          food: ["Schokokekse"],
          hobby: ["Bastelprojekte"],
          funFact: ["Ich habe über 1000 Stunden in Roll20 verbracht."],
          dreamJob: ["Investigativjournalist werden"],
          xmasWish: ["Genug Kekse für alle!"],
          catchphrase: ["Ich würfle auf Faktencheck … natürliche 20! 🎲"],
        },
        en: {
          topic: ["health disinformation", "vaccine hesitancy", "misinformation", "decision support systems", "psychological factors"],
          method: ["surveys", "media analyses", "AI models"],
          pitch: [
            "I study who is susceptible to disinformation about diseases, vaccines and protective measures – and why.",
            "I help people believe fewer lies on the internet.",
          ],
          problem: ["Health myths that just won't die! 🧟", "Bad datasets!"],
          food: ["chocolate chip cookies"],
          hobby: ["craft projects"],
          funFact: ["I've spent over 1,000 hours on Roll20."],
          dreamJob: ["become an investigative journalist"],
          xmasWish: ["Enough cookies for everyone!"],
          catchphrase: ["Rolling for fact-check … natural 20! 🎲"],
        },
      },
      lines: {
        de: {
          musing: [
            "Wer glaubt eigentlich welchen Gesundheitsmythen?",
            "Desinformation verbreitet sich schneller, als Schnee schmilzt.",
            "Impfen schützt – das ist kein Mythos. 💉",
            "Wer Institutionen misstraut, glaubt eher Gerüchten.",
            "Quelle? 🧐",
          ],
          tap: [
            "Ich erforsche, wer auf Gesundheits-Desinformation hereinfällt.",
            "Hast du das geprüft – oder nur geteilt?",
            "Gute Kommunikation rettet Leben. Auch an Weihnachten.",
          ],
          debunk: ["Moment! Das ist Desinformation. 🛑", "Quelle? Das ist ein klassischer Mythos!", "Stopp – das hat niemand geprüft!"],
          explain: ["Gerüchte breiten sich aus wie eine Infektion.", "Siehst du? Erst prüfen, dann teilen."],
          maskMyth: ["Masken sind sicher – alles andere ist ein Mythos."],
          ladybugYes: ["Faktencheck: Marienkäfer können fliegen. Los! 🐞"],
        },
        en: {
          musing: [
            "Who believes which health myths, anyway?",
            "Disinformation spreads faster than snow melts.",
            "Vaccines protect – that's not a myth. 💉",
            "People who distrust institutions believe rumours more easily.",
            "Source? 🧐",
          ],
          tap: [
            "I study who falls for health disinformation.",
            "Did you check that – or just share it?",
            "Good communication saves lives. At Christmas too.",
          ],
          debunk: ["Hold on! That's disinformation. 🛑", "Source? That's a classic myth!", "Stop – nobody checked that!"],
          explain: ["Rumours spread like an infection.", "See? Check first, then share."],
          maskMyth: ["Masks are safe – anything else is a myth."],
          ladybugYes: ["Fact check: ladybugs can fly. Let's go! 🐞"],
        },
      },
    },
    {
      name: "Philipp",
      file: "philipp.jpg",
      moods: ["neutral", "happy", "sad", "concerned"],
      tags: ["flood", "vis", "ladybug"],
      prop: "⚽",
      facts: {
        de: {
          topic: ["Visualisierung von Hochwasserlagen", "Lagebilder", "Technologie im Amateurfußball", "semantische Daten in der GLAM-Community", "virtuelle Realitäten"],
          method: ["Dashboards", "interaktiven Karten", "Game-Engines wie Unreal oder Unity", "Unreal und Unity"],
          pitch: ["Ich baue Visualisierungen, mit denen Einsatzteams im Lagezentrum ein Hochwasser auf einen Blick verstehen.", "Ich erforsche, wie Technologie Fußballtrainer*innen im Training und im Spiel optimal unterstützen kann."],
          problem: ["3D-Tortendiagramme! 🥧", "Zu viele generierte Paper und Reviews überall! 🤖📄"],
          food: ["NicNacs"],
          hobby: ["mit dem Hund spazieren gehen"],
          funFact: ["Ich habe ein paar Jahre einen YouTube-Kanal betrieben – mit sehr guten Runden in Call of Duty."],
          dreamJob: ["Spieleentwickler werden"],
          xmasWish: ["Ich wünsche mir eine schöne Zeit mit Debbie, meiner Familie und ihrer Familie – mit vielen lustigen Gesellschaftsspielen."],
          catchphrase: ["Abwarten, es ist schließlich immer noch mein HSV."],
        },
        en: {
          topic: ["visualising flood situations", "situation maps", "technology in amateur football", "semantic data in the GLAM community", "virtual reality"],
          method: ["dashboards", "interactive maps", "game engines like Unreal or Unity", "Unreal and Unity"],
          pitch: ["I build visualisations that help teams in the operations centre understand a flood at a glance.", "I study how technology can best support football coaches in training and on match day."],
          problem: ["3D pie charts! 🥧", "Too many generated papers and reviews everywhere! 🤖📄"],
          food: ["NicNacs"],
          hobby: ["walking the dog"],
          funFact: ["For a few years I ran a YouTube channel with really good rounds of Call of Duty."],
          dreamJob: ["become a game developer"],
          xmasWish: ["I wish for a lovely time with Debbie, my family and hers – with lots of fun board games."],
          catchphrase: ["Let's wait and see – it's still my HSV, after all."],
        },
      },
      lines: {
        de: {
          musing: [
            "Diese Karte braucht mehr Kontrast.",
            "Eine gute Visualisierung spart dem Lagezentrum Minuten.",
            "Pegelstände als Heatmap? Oder doch als Linie? 📈",
            "Liest eigentlich jemand die Legende?",
            "Abwarten – es ist schließlich immer noch mein HSV. ⚽",
            "Erst nach dem Schlusspfiff feiern. Immer. ⏱️",
            "Schon wieder ein generiertes Paper im Review-Stapel … 🤖📄",
            "Trainer*innen brauchen Daten, die man in der Halbzeitpause versteht. 📊",
            "In Unreal wäre dieser Schnee prozedural generiert. ❄️",
            "Taktikbesprechung in VR – stellt euch das mal vor! 🥽",
            "Eigentlich wär ich gern Spieleentwickler. 🎮",
            "Wer hat Lust auf ein Gesellschaftsspiel? 🎲",
          ],
          tap: [
            "Ich visualisiere Hochwasserlagen für Einsatzteams. 🗺️",
            "Keine 3D-Tortendiagramme, versprochen!",
            "Das Dashboard ist live! 📊",
            "Ich erforsche, wie Technik Fußballtrainer*innen hilft. ⚽",
            "Hast du NicNacs dabei? 🥜",
            "Früher hab ich meine besten Call-of-Duty-Runden auf YouTube hochgeladen. 🎮",
            "Semantische Daten für Museen und Archive – GLAM eben! 🏛️",
            "Gleich geh ich mit dem Hund spazieren. 🐕",
          ],
          wish: ["Eine schöne Zeit mit Debbie und der Familie – und viele Gesellschaftsspiele! 🎲", "Weniger generierte Paper! 🤞"],
          dashStart: ["Dashboard ist live! 📊 Der Pegel steigt."],
          dashboard: ["📊 {n}/{total} in Sicherheit"],
          dashDone: ["📊 Alle {total} in Sicherheit! ✅"],
          drone: ["Live-Luftbild fürs Lagezentrum! 🗺️", "Live-Luftbild – das will ich auch fürs Training! 🎥"],
          ladybugCall: ["{name}, Marienkäfer-Modus! Wir fliegen zu {to}! 🐞"],
          quidditchWait: ["Abwarten, es ist schließlich immer noch mein HSV! Gefeiert wird erst nach dem Schlusspfiff. ⏱️"],
          quidditchEnd: ["Schlusspfiff! {points} Punkte – JETZT wird gefeiert! 🏆"],
        },
        en: {
          musing: [
            "This map needs more contrast.",
            "A good visualisation saves the operations centre minutes.",
            "Water levels as a heatmap? Or a line chart? 📈",
            "Does anyone actually read the legend?",
            "Let's wait and see – it's still my HSV, after all. ⚽",
            "Only celebrate after the final whistle. Always. ⏱️",
            "Another generated paper in my review pile … 🤖📄",
            "Coaches need data you can read at half-time. 📊",
            "In Unreal this snow would be procedurally generated. ❄️",
            "Tactics talks in VR – imagine that! 🥽",
            "Honestly, I'd love to be a game developer. 🎮",
            "Anyone up for a board game? 🎲",
          ],
          tap: [
            "I visualise flood situations for rescue teams. 🗺️",
            "No 3D pie charts, I promise!",
            "The dashboard is live! 📊",
            "I study how technology can help football coaches. ⚽",
            "Got any NicNacs? 🥜",
            "I used to upload my best Call of Duty rounds to YouTube. 🎮",
            "Semantic data for museums and archives – GLAM! 🏛️",
            "I'm taking the dog for a walk soon. 🐕",
          ],
          wish: ["A lovely time with Debbie and the family – and lots of board games! 🎲", "Fewer generated papers! 🤞"],
          dashStart: ["Dashboard's live! 📊 Water's rising."],
          dashboard: ["📊 {n}/{total} safe"],
          dashDone: ["📊 All {total} safe! ✅"],
          drone: ["Live aerial view for the operations centre! 🗺️", "Live aerial view – I want that for training too! 🎥"],
          ladybugCall: ["{name}, ladybug mode! We're flying to {to}! 🐞"],
          quidditchWait: ["Wait – it's still my HSV, after all! We celebrate after the final whistle. ⏱️"],
          quidditchEnd: ["Final whistle! {points} points – NOW we celebrate! 🏆"],
        },
      },
    },
    {
      name: "Soumya",
      file: "soumya.jpg",
      tags: ["teacher"],
      prop: "📦",
      facts: {
        de: {
          topic: ["kreatives Arbeiten mit KI", "Informationssysteme", "Strukturgleichungsmodelle", "Open Science", "KI-Methoden"],
          method: ["R", "SEMinR", "Strukturgleichungsmodellen"],
          pitch: [
            "Ich erforsche, wie Menschen gemeinsam mit KI kreativ arbeiten.",
            "Ich untersuche, wann KI uns kreativer macht – und wann nicht.",
          ],
          problem: ["Zu viele Pfeile im Pfadmodell! 🕸️", "Code ohne Daten, Daten ohne Code! 🔓"],
          funFact: ["Ich bin aus Taiwan als Gastprofessor nach Lübeck gekommen."],
        },
        en: {
          topic: ["creative work with AI", "information systems", "structural equation models", "open science", "AI methods"],
          method: ["R", "SEMinR", "structural equation models"],
          pitch: [
            "I study how people do creative work together with AI.",
            "I look at when AI makes us more creative – and when it doesn't.",
          ],
          problem: ["Too many arrows in the path model! 🕸️", "Code without data, data without code! 🔓"],
          funFact: ["I came from Taiwan to Lübeck as a visiting professor."],
        },
      },
      lines: {
        de: {
          musing: [
            "library(seminr) 📦 – und los geht's!",
            "Pfad von Glühwein zu Glück: hoch signifikant. 📈",
            "Ist ein Weihnachtsgedicht von der KI eigentlich kreativ? 🤔",
            "Die Idee ist von mir, die Reime von der KI. 🎨",
            "Von Taiwan nach Lübeck – und hier gibt's Marzipan! 😋",
            "Bootstrapping mit 5.000 Stichproben … das dauert. ⏳",
            "Daten, Code, Preprint – alles offen! 🔓",
          ],
          tap: [
            "Hallo! Ich bin Soumya, Gastprofessor hier in Lübeck. 👋",
            "Schon mal SEMinR ausprobiert? install.packages(\"seminr\") 📦",
            "Wer war kreativer – du oder die KI? 🎨",
          ],
          wish: ["Ich wünsch mir mehr kreative Ideen – von Menschen und KI. 🤞"],
          quiz: [
            ["Vortrag! Heute: Open Science. 🔓", "Daten und Code geheim halten, damit keiner Fehler findet?"],
            ["Vortrag! Heute: KI-Methoden. 🤖", "Testet man ein Modell auf seinen Trainingsdaten?"],
            ["Vorlesung! Heute: Strukturgleichungsmodelle. 📦", "Heißt ein signifikanter Pfad, dass X Y verursacht?"],
            ["Vorlesung! Heute: Kreativität mit KI. 🎨", "Ist alles, was die KI schreibt, automatisch originell?"],
          ],
          quizRight: ["Richtig! Sehr gut. 👏", "Genau – das kommt in die Klausur! 📝"],
          quizWrong: ["Hmm … nein. Nochmal ins SEMinR-Handbuch schauen! 📦", "Leider falsch – Korrelation ist nicht Kausalität!"],
        },
        en: {
          musing: [
            "library(seminr) 📦 – here we go!",
            "Path from mulled wine to happiness: highly significant. 📈",
            "Is a Christmas poem written by AI actually creative? 🤔",
            "The idea is mine, the rhymes are the AI's. 🎨",
            "From Taiwan to Lübeck – and they have marzipan here! 😋",
            "Bootstrapping with 5,000 samples … this takes a while. ⏳",
            "Data, code, preprint – all open! 🔓",
          ],
          tap: [
            "Hi! I'm Soumya, visiting professor here in Lübeck. 👋",
            "Tried SEMinR yet? install.packages(\"seminr\") 📦",
            "Who was more creative – you or the AI? 🎨",
          ],
          wish: ["I wish for more creative ideas – from people and AI. 🤞"],
          quiz: [
            ["Talk! Today: open science. 🔓", "Keep data and code secret so nobody finds mistakes?"],
            ["Talk! Today: AI methods. 🤖", "Do you test a model on its training data?"],
            ["Lecture! Today: structural equation models. 📦", "Does a significant path mean X causes Y?"],
            ["Lecture! Today: creativity with AI. 🎨", "Is everything an AI writes automatically original?"],
          ],
          quizRight: ["Correct! Very good. 👏", "Exactly – that's on the exam! 📝"],
          quizWrong: ["Hmm … no. Back to the SEMinR handbook! 📦", "Sorry, wrong – correlation isn't causation!"],
        },
      },
    },
    {
      name: "Toni",
      file: "toni.jpg",
      tags: ["sar", "ai", "security", "teacher", "ride"],
      prop: "💻",
      facts: {
        de: {
          topic: ["KI für die Seenotrettung", "IT-Sicherheit", "interaktive Systeme"],
          method: ["neuronalen Netzen", "Bilderkennung"],
          pitch: ["Ich trainiere KI-Modelle, die Menschen im Wasser finden – und bringe Studierenden bei, sichere interaktive Systeme zu bauen."],
          problem: ["Ungepatchte Systeme! 🔐", "Passwörter wie „123456“! 🔐"],
        },
        en: {
          topic: ["AI for maritime rescue", "IT security", "interactive systems"],
          method: ["neural networks", "image recognition"],
          pitch: ["I train AI models that find people in the water – and teach students to build secure interactive systems."],
          problem: ["Unpatched systems! 🔐", "Passwords like “123456”! 🔐"],
        },
      },
      lines: {
        de: {
          musing: [
            "Training läuft … Epoch 12/50. ⏳",
            "Wer hat hier das Passwort „Weihnachten2026“ gesetzt? 🔐",
            "Bitte nicht auf Links in Weihnachtsmails klicken! 🎣",
            "Mein Modell findet Personen im Wasser – und Kekse auf dem Tisch.",
            "Zwei-Faktor-Authentifizierung auch für den Wunschzettel!",
          ],
          tap: [
            "Willkommen zur Vorlesung Interaktive Systeme! 🧑‍🏫",
            "Schon die Passwörter geändert? 🔐",
            "Fitts' Law: Große Ziele klickt man leichter – so wie mich!",
          ],
          santa: ["Ist der Schlitten eigentlich authentifiziert? 🔐", "Fliegt da ein ungepatchtes Gerät?"],
          objectDetect: ["Objekt erkannt: {label} – {c} %", "Mein Modell sagt: {label}, {c} %"],
          drone: ["Ist die Drohne registriert? 🔐", "Unverschlüsselter Videostream? Bitte nicht! 🔐"],
          wish: ["Keine Sicherheitslücken im neuen Jahr. 🤞"],
          throwHit: ["Präzise wie ein gut trainiertes Modell."],
          search: ["Modell läuft … 💻", "Inferenz gestartet …"],
          detect: ["Treffer! Konfidenz {c} %", "KI-Markierung gesetzt: {c} %"],
          retrain: ["Okay … Modell wird nachtrainiert. 🤷", "Mehr Trainingsdaten! 📚"],
          quiz: [
            ["Vorlesung! Heute: Phishing erkennen. 🎣", "Klickst du auf „Gratis-Rentier.exe“?"],
            ["Vorlesung Interaktive Systeme! Heute: Passwörter. 🔐", "Ist „123456“ ein gutes Passwort?"],
            ["Vorlesung! Heute: Updates. 🛠️", "Updates bis nach Weihnachten verschieben?"],
          ],
          quizRight: ["Richtig! 👏", "Sehr gut – sicherheitsbewusst! 🔐"],
          quizWrong: ["NEIN! 😱 Bitte nochmal Folie 3.", "Oh nein … Nachprüfung im Januar."],
          usbStop: ["STOPP! Nicht einstecken! 🔐", "Halt! Finger weg vom Laptop! 🛑"],
          usbExplain: ["Genau deshalb! Der älteste Trick der Welt: ein USB-Drop-Angriff. 🎣", "Gefundene USB-Sticks steckt man nie ein – Lektion 1!"],
          usbAway: ["Der kommt in die IT-Sicherheit. 🔐"],
          boatCall: ["124 124 gewählt – die DGzRS schickt ein Seenotrettungsboot! 🚤", "Seenotleitung Bremen? Person im Hochwasser! … Das Boot ist unterwegs! 🚤"],
          heliCall: ["124 124 gewählt – die Seenotleitung fordert den NH90 vom MFG 5 an! 🚁", "Seenotleitung Bremen hat übernommen – der NH90 vom MFG 5 ist unterwegs! 🚁"],
          noF16: ["Oha, kein 16-Bit-Shader – dann bleiben wir etwas dümmer! 🤓"], // talk.js: this device can't run our own models
          rideYes: ["Ich ruf die MFG 5 an! 📱", "Bin dabei – Heli oder Boot, egal! 🚁"],
          sarexYes: ["Let's go! 🚁", "Meine erste SAREX – bin dabei! 🚁"],
          rideSky: ["Funk ist verschlüsselt, alles sicher! 🔐", "Da unten: alle Elfen gefunden. 🛟"],
        },
        en: {
          musing: [
            "Training … epoch 12/50. ⏳",
            "Who set the password “Christmas2026”? 🔐",
            "Please don't click links in Christmas e-mails! 🎣",
            "My model finds people in the water – and cookies on the table.",
            "Two-factor authentication for the wish list, too!",
          ],
          tap: [
            "Welcome to Interactive Systems! 🧑‍🏫",
            "Changed your passwords yet? 🔐",
            "Fitts' law: big targets are easier to click – like me!",
          ],
          santa: ["Is that sleigh even authenticated? 🔐", "Is that an unpatched device flying by?"],
          objectDetect: ["Object detected: {label} – {c} %", "My model says: {label}, {c} %"],
          drone: ["Is that drone registered? 🔐", "Unencrypted video stream? Please no! 🔐"],
          wish: ["No security holes in the new year. 🤞"],
          throwHit: ["Precise as a well-trained model."],
          search: ["Running the model … 💻", "Inference started …"],
          detect: ["Detection! Confidence {c} %", "AI highlight set: {c} %"],
          retrain: ["Okay … retraining the model. 🤷", "More training data! 📚"],
          quiz: [
            ["Lecture! Today: spotting phishing. 🎣", "Do you click on “free-reindeer.exe”?"],
            ["Interactive Systems! Today: passwords. 🔐", "Is “123456” a good password?"],
            ["Lecture! Today: updates. 🛠️", "Postpone updates until after Christmas?"],
          ],
          quizRight: ["Correct! 👏", "Very good – security-minded! 🔐"],
          quizWrong: ["NO! 😱 Back to slide 3.", "Oh no … resit in January."],
          usbStop: ["STOP! Don't plug it in! 🔐", "Wait! Hands off the laptop! 🛑"],
          usbExplain: ["Exactly why! The oldest trick in the book: a USB drop attack. 🎣", "Never plug in a USB stick you found – lesson 1!"],
          usbAway: ["This goes to IT security. 🔐"],
          boatCall: ["Called 124 124 – the DGzRS is sending a rescue boat! 🚤", "Rescue coordination Bremen? Person in the flood water! … The boat's on its way! 🚤"],
          heliCall: ["Called 124 124 – they're requesting the NH90 from MFG 5! 🚁", "Rescue coordination Bremen has it – the NH90 from MFG 5 is on its way! 🚁"],
          noF16: ["Whoa, no 16-bit shaders – guess we'll stay a bit dumber! 🤓"],
          rideYes: ["I'm calling MFG 5! 📱", "I'm in – heli or boat, either way! 🚁"],
          sarexYes: ["Let's go! 🚁", "My first SAREX – I'm in! 🚁"],
          rideSky: ["Radio's encrypted, all secure! 🔐", "Down there: every elf found. 🛟"],
        },
      },
    },
  ],

  /**
   * Dialogues for specific pairs. When two of them meet for a chat, they
   * sometimes play their own dialogue instead of the generic one.
   * Each line is "Name: text" or "Name[prop]: text" (the speaker holds the
   * prop while saying it). Several entries for the same pair are fine.
   */
  pairs: [
    {
      names: ["André", "Antonia"],
      de: [
        "André: Antonia, wie viele Sandsäcke bräuchte eigentlich die RWTH?",
        "Antonia[🧮]: Bei dem Ego? Mindestens 12.000. 😄",
        "André: Fair.",
      ],
      en: [
        "André: Antonia, how many sandbags would RWTH need?",
        "Antonia[🧮]: With that ego? At least 12,000. 😄",
        "André: Fair.",
      ],
    },
    {
      names: ["André", "Leonard"],
      de: [
        "André: Leonard, wie viele Parameter hat dein Modell inzwischen?",
        "Leonard[📈]: Nur noch 47 … 🙈",
        "André: An der RWTH hatten wir drei. Und eine Kaffeemaschine.",
      ],
      en: [
        "André: Leonard, how many parameters does your model have now?",
        "Leonard[📈]: Only 47 … 🙈",
        "André: At RWTH we had three. And a coffee machine.",
      ],
    },
    {
      names: ["André", "Lilian"],
      de: [
        "Lilian[📋]: André, darf ich dich kurz befragen? Nur 87 Items.",
        "André: Gibt's dafür ein Streuselbrötchen?",
        "Lilian: Als Incentive – abgemacht! 🥯",
      ],
      en: [
        "Lilian[📋]: André, can I survey you? Just 87 items.",
        "André: Is there a Streuselbrötchen in it for me?",
        "Lilian: As an incentive – deal! 🥯",
      ],
    },
    {
      names: ["André", "Maged"],
      de: [
        "Maged[🍰]: André, ich hab Kuchen fürs Kolloquium gebacken!",
        "André: Wie damals an der RWTH!",
        "Maged: Diesmal ganz ohne Fake News im Rezept. 😄",
      ],
      en: [
        "Maged[🍰]: André, I baked a cake for the colloquium!",
        "André: Just like back at RWTH!",
        "Maged: And this time no fake news in the recipe. 😄",
      ],
    },
    {
      names: ["André", "Marthe"],
      de: [
        "Marthe[🔭]: André, wo ist mein Kaffee? Ich hab schon visuell gesucht.",
        "André: Hast du's mit KI-Highlighting probiert?",
        "Marthe: Die Markierung zeigt auf deinen Becher. ☕😇",
      ],
      en: [
        "Marthe[🔭]: André, where's my coffee? I already ran a visual search.",
        "André: Did you try AI highlighting?",
        "Marthe: The highlight points at your mug. ☕😇",
      ],
    },
    {
      names: ["André", "Marvin"],
      de: [
        "Marvin[📰]: André, angeblich war an der RWTH alles besser.",
        "André: Das ist keine Desinformation, das ist Fakt!",
        "Marvin: Quelle? 🧐",
      ],
      en: [
        "Marvin[📰]: André, rumour has it everything was better at RWTH.",
        "André: That's not disinformation, that's a fact!",
        "Marvin: Source? 🧐",
      ],
    },
    {
      names: ["André", "Philipp"],
      de: [
        "Philipp[⚽]: André, ich bau gerade ein Taktiktraining in Unreal.",
        "André: Kann man da auch Pilze sammeln? 🍄",
        "Philipp: … Kommt ins nächste Update. 🎮",
      ],
      en: [
        "Philipp[⚽]: André, I'm building a tactics training in Unreal.",
        "André: Can you pick mushrooms in it too? 🍄",
        "Philipp: … It's going in the next update. 🎮",
      ],
    },
    {
      names: ["André", "Philipp"],
      de: [
        "Philipp[📊]: André, schau mal, mein neues Dashboard!",
        "André: Kann man da auch die RWTH-Rankings anzeigen?",
        "Philipp: … Ich bau einen Filter ein. 🙃",
      ],
      en: [
        "Philipp[📊]: André, look at my new dashboard!",
        "André: Can it show the RWTH rankings too?",
        "Philipp: … I'll add a filter. 🙃",
      ],
    },
    {
      names: ["André", "Toni"],
      de: [
        "Toni[🔐]: André, dein Passwort ist nicht zufällig „RWTH1870“?",
        "André: … Woher weißt du das?!",
        "Toni: Bitte ändern. Heute noch. 🔐",
      ],
      en: [
        "Toni[🔐]: André, your password isn't “RWTH1870”, is it?",
        "André: … How do you know?!",
        "Toni: Please change it. Today. 🔐",
      ],
    },
    {
      names: ["Antonia", "Leonard"],
      de: [
        "Antonia[🌊]: Leonard, können deine Agenten eigentlich schwimmen?",
        "Leonard[📈]: Nur mit einem zusätzlichen Parameter.",
        "Antonia: Dann evakuieren wir sie lieber rechtzeitig. 🚒",
      ],
      en: [
        "Antonia[🌊]: Leonard, can your agents actually swim?",
        "Leonard[📈]: Only with one extra parameter.",
        "Antonia: Then let's evacuate them in time. 🚒",
      ],
    },
    {
      names: ["Antonia", "Lilian"],
      de: [
        "Lilian[📋]: Antonia, verhalten sich Leute bei Hochwasser wie in einer Pandemie?",
        "Antonia[🌊]: Erst ignorieren, dann Toilettenpapier kaufen.",
        "Lilian: Das wird unser gemeinsames Paper! 📝",
      ],
      en: [
        "Lilian[📋]: Antonia, do people act in a flood like in a pandemic?",
        "Antonia[🌊]: First ignore it, then buy toilet paper.",
        "Lilian: That's our joint paper! 📝",
      ],
    },
    {
      names: ["Antonia", "Maged"],
      de: [
        "Antonia[🧮]: Maged, wie viele Kekse brauchen 40 Einsatzkräfte?",
        "Maged[🍪]: 200. Und Kuchen für die Nachtschicht.",
        "Antonia: Du kommst in die Logistikplanung!",
      ],
      en: [
        "Antonia[🧮]: Maged, how many cookies do 40 rescue workers need?",
        "Maged[🍪]: 200. And cake for the night shift.",
        "Antonia: You're joining the logistics planning!",
      ],
    },
    {
      names: ["Antonia", "Marthe"],
      de: [
        "Marthe[🔭]: Antonia, wenn's in Gelsenkirchen flutet, such ich die Leute!",
        "Antonia[🌊]: Und ich sorge dafür, dass genug Boote da sind.",
        "Marthe: Situation Awareness plus Logistik – unschlagbar! 🛟",
      ],
      en: [
        "Marthe[🔭]: Antonia, if Gelsenkirchen floods, I'll find the people!",
        "Antonia[🌊]: And I'll make sure there are enough boats.",
        "Marthe: Situation awareness plus logistics – unbeatable! 🛟",
      ],
    },
    {
      names: ["Antonia", "Marvin"],
      de: [
        "Marvin[📰]: Antonia, im Netz heißt es, der Deich hält ewig.",
        "Antonia[🌊]: Meine Simulation sagt was anderes.",
        "Marvin: Klassische Desinformation. Kommt in meine Sammlung. 📝",
      ],
      en: [
        "Marvin[📰]: Antonia, online they say the dyke will hold forever.",
        "Antonia[🌊]: My simulation says otherwise.",
        "Marvin: Classic disinformation. Going in my collection. 📝",
      ],
    },
    {
      names: ["Antonia", "Philipp"],
      de: [
        "Antonia[🌊]: Philipp, wie kommst du eigentlich zu den HSV-Spielen?",
        "Philipp[⚽]: Mit der Bahn – und hoffentlich ohne Drama in der Nachspielzeit.",
        "Antonia: Ich track die Fahrt für dich! 🚆",
      ],
      en: [
        "Antonia[🌊]: Philipp, how do you actually get to HSV matches?",
        "Philipp[⚽]: By train – hopefully without stoppage-time drama.",
        "Antonia: I'll track the ride for you! 🚆",
      ],
    },
    {
      names: ["Antonia", "Philipp"],
      de: [
        "Antonia[🌊]: Philipp, die Simulation ist fertig – der Pegel steigt in drei Stunden!",
        "Philipp[📊]: Ich mach eine Karte draus, die man auch um 3 Uhr nachts versteht.",
        "Antonia: Genau das braucht das Lagezentrum. 👍",
      ],
      en: [
        "Antonia[🌊]: Philipp, the simulation's done – the water rises in three hours!",
        "Philipp[📊]: I'll make a map you can read at 3 a.m.",
        "Antonia: Exactly what the operations centre needs. 👍",
      ],
    },
    {
      names: ["Antonia", "Toni"],
      de: [
        "Toni[💻]: Antonia, ich kann ein Modell trainieren, das Pegel vorhersagt.",
        "Antonia[🌊]: Kann es auch Sandsäcke tragen?",
        "Toni: … Das kommt in Version 2.0. 🤖",
      ],
      en: [
        "Toni[💻]: Antonia, I could train a model that predicts water levels.",
        "Antonia[🌊]: Can it carry sandbags too?",
        "Toni: … That's in version 2.0. 🤖",
      ],
    },
    {
      names: ["Leonard", "Lilian"],
      de: [
        "Leonard[📈]: Lilian, wie oft waschen sich Menschen in einer Pandemie die Hände?",
        "Lilian[📋]: Laut Selbstauskunft: sehr oft. Laut Beobachtung: hm.",
        "Leonard: Ich nehm den Mittelwert. 🤷",
      ],
      en: [
        "Leonard[📈]: Lilian, how often do people wash their hands in a pandemic?",
        "Lilian[📋]: Self-reported: very often. Observed: hm.",
        "Leonard: I'll take the mean. 🤷",
      ],
    },
    {
      names: ["Leonard", "Maged"],
      de: [
        "Maged[🍪]: Leonard, ein Keks für dein Modell?",
        "Leonard[📈]: Wenn jeder Agent einen isst, ist der Vorrat in drei Tagen leer.",
        "Maged: Dann back ich einfach weiter! 🍪",
      ],
      en: [
        "Maged[🍪]: Leonard, a cookie for your model?",
        "Leonard[📈]: If every agent eats one, the supply runs out in three days.",
        "Maged: Then I'll just keep baking! 🍪",
      ],
    },
    {
      names: ["Leonard", "Marthe"],
      de: [
        "Marthe[🔭]: Leonard, wie viel Situation Awareness haben deine Agenten?",
        "Leonard[📈]: Level 0. Die laufen nur im Kreis.",
        "Marthe: Ich schick dir mal Endsley. 📚",
      ],
      en: [
        "Marthe[🔭]: Leonard, how much situation awareness do your agents have?",
        "Leonard[📈]: Level 0. They just walk in circles.",
        "Marthe: I'll send you some Endsley. 📚",
      ],
    },
    {
      names: ["Leonard", "Marvin"],
      de: [
        "Marvin[📰]: Leonard, kannst du Gerüchte in dein Modell einbauen?",
        "Leonard[📈]: Klar – als Ansteckung mit Infos statt Viren.",
        "Marvin: Ein Infodemie-Modell! Das wird ein Paper. 🤝",
      ],
      en: [
        "Marvin[📰]: Leonard, can you put rumours into your model?",
        "Leonard[📈]: Sure – contagion with information instead of viruses.",
        "Marvin: An infodemic model! That's a paper. 🤝",
      ],
    },
    {
      names: ["Leonard", "Philipp"],
      de: [
        "Leonard[📈]: Philipp, Factorio oder Call of Duty?",
        "Philipp[⚽]: Call of Duty – meine besten Runden sind auf YouTube!",
        "Leonard: Meine Fabrik läuft seit 400 Stunden. Auch eine Leistung. 🏭",
      ],
      en: [
        "Leonard[📈]: Philipp, Factorio or Call of Duty?",
        "Philipp[⚽]: Call of Duty – my best rounds are on YouTube!",
        "Leonard: My factory's been running for 400 hours. Also an achievement. 🏭",
      ],
    },
    {
      names: ["Leonard", "Philipp"],
      de: [
        "Leonard[📈]: Philipp, kannst du 47 Parameter auf einmal visualisieren?",
        "Philipp[📊]: Ja. Aber niemand wird es verstehen.",
        "Leonard: Also genau wie mein Modell. 😅",
      ],
      en: [
        "Leonard[📈]: Philipp, can you visualise 47 parameters at once?",
        "Philipp[📊]: Yes. But nobody will understand it.",
        "Leonard: Just like my model, then. 😅",
      ],
    },
    {
      names: ["Leonard", "Toni"],
      de: [
        "Toni[💻]: Leonard, mein neuronales Netz hat 7 Milliarden Parameter.",
        "Leonard[📈]: Und ich dachte, 47 wären viel. 😳",
        "Toni: Dafür ist deins erklärbar!",
      ],
      en: [
        "Toni[💻]: Leonard, my neural network has 7 billion parameters.",
        "Leonard[📈]: And I thought 47 was a lot. 😳",
        "Toni: But yours is explainable!",
      ],
    },
    {
      names: ["Lilian", "Maged"],
      de: [
        "Maged[🍪]: Lilian, Kekse? Frisch gebacken!",
        "Lilian[😷]: Gern – aber bitte mit Zange. Hygiene!",
        "Maged: Hab ich extra mitgebracht. 🤝",
      ],
      en: [
        "Maged[🍪]: Lilian, cookies? Freshly baked!",
        "Lilian[😷]: Yes please – with tongs, though. Hygiene!",
        "Maged: Brought some specially. 🤝",
      ],
    },
    {
      names: ["Lilian", "Marthe"],
      de: [
        "Lilian[📋]: Marthe, beeinflusst Stress die visuelle Suche?",
        "Marthe[🔭]: Und wie! Unter Druck übersieht man viel mehr.",
        "Lilian: Dann bloß keine Deadline vor Weihnachten. 🎄",
      ],
      en: [
        "Lilian[📋]: Marthe, does stress affect visual search?",
        "Marthe[🔭]: Absolutely! Under pressure you miss much more.",
        "Lilian: So no deadlines before Christmas. 🎄",
      ],
    },
    {
      names: ["Lilian", "Marvin"],
      de: [
        "Marvin[📰]: Lilian, wer Gerüchte glaubt, hält sich seltener an Maßnahmen.",
        "Lilian[📋]: Das sehe ich in meinen Daten auch!",
        "Marvin: Gemeinsames Paper? 🤝",
        "Lilian: Längst überfällig!",
      ],
      en: [
        "Marvin[📰]: Lilian, people who believe rumours follow measures less often.",
        "Lilian[📋]: I see that in my data too!",
        "Marvin: Joint paper? 🤝",
        "Lilian: Long overdue!",
      ],
    },
    {
      names: ["Lilian", "Philipp"],
      de: [
        "Lilian[📋]: Philipp, kommst du mit ins Gym?",
        "Philipp[⚽]: Nur wenn ich danach mit dem Hund raus kann. 🐕",
        "Lilian: Deal – und abends Herr der Ringe! 💍",
      ],
      en: [
        "Lilian[📋]: Philipp, coming to the gym?",
        "Philipp[⚽]: Only if I can walk the dog afterwards. 🐕",
        "Lilian: Deal – and Lord of the Rings tonight! 💍",
      ],
    },
    {
      names: ["Lilian", "Philipp"],
      de: [
        "Lilian[📋]: Philipp, wie zeige ich Unsicherheit, ohne Panik zu machen?",
        "Philipp[📊]: Konfidenzbänder – aber freundlich eingefärbt.",
        "Lilian: Pastell gegen Panik. Gefällt mir! 💚",
      ],
      en: [
        "Lilian[📋]: Philipp, how do I show uncertainty without causing panic?",
        "Philipp[📊]: Confidence bands – in friendly colours.",
        "Lilian: Pastels against panic. I like it! 💚",
      ],
    },
    {
      names: ["Lilian", "Toni"],
      de: [
        "Toni[🔐]: Lilian, sind deine Umfragedaten verschlüsselt?",
        "Lilian[📋]: Natürlich! Ethikkommission und so.",
        "Toni: Endlich hört mir mal jemand zu! 🔐",
      ],
      en: [
        "Toni[🔐]: Lilian, is your survey data encrypted?",
        "Lilian[📋]: Of course! Ethics committee and all.",
        "Toni: Finally someone listens to me! 🔐",
      ],
    },
    {
      names: ["Maged", "Marthe"],
      de: [
        "Maged[🍪]: Marthe, findest du den Keks mit Schokolade?",
        "Marthe[🔭]: Visuelle Suche … Treffer! Links oben.",
        "Maged: Ganz ohne KI! 👏",
      ],
      en: [
        "Maged[🍪]: Marthe, can you find the chocolate cookie?",
        "Marthe[🔭]: Visual search … found it! Top left.",
        "Maged: No AI needed! 👏",
      ],
    },
    {
      names: ["Maged", "Marthe"],
      de: [
        "Marthe[🔭]: Maged, ist noch Kuchen da? Mein Mittagessen fällt heute aus. 🍰",
        "Maged[🍪]: Für dich immer – ich back auf Vorrat!",
        "Marthe: Professionelle Kuchenesserin – ich übe schon. 😋",
      ],
      en: [
        "Marthe[🔭]: Maged, any cake left? I'm skipping lunch today. 🍰",
        "Maged[🍪]: Always for you – I bake in bulk!",
        "Marthe: Professional cake eater – I'm practising. 😋",
      ],
    },
    {
      names: ["Maged", "Marvin"],
      de: [
        "Marvin[📰]: Maged, hier ist ein neues Gerücht über Impfungen.",
        "Maged[💻]: Mein LLM sagt: falsch. Konfidenz 94 %.",
        "Marvin: Mensch und Maschine gegen Desinformation! 🤝",
      ],
      en: [
        "Marvin[📰]: Maged, here's a new rumour about vaccines.",
        "Maged[💻]: My LLM says: false. Confidence 94 %.",
        "Marvin: Humans and machines against disinformation! 🤝",
      ],
    },
    {
      names: ["Maged", "Philipp"],
      de: [
        "Maged[🍪]: Philipp, kennst du schon die drehende Katze? OIIA OIIA! 🐱",
        "Philipp[⚽]: Kennen? Die läuft bei jedem Tor in meinem Kopf.",
        "Maged: Ein Mann mit Kultur. 🫡",
      ],
      en: [
        "Maged[🍪]: Philipp, do you know the spinning cat? OIIA OIIA! 🐱",
        "Philipp[⚽]: Know it? It plays in my head after every goal.",
        "Maged: A man of culture. 🫡",
      ],
    },
    {
      names: ["Maged", "Philipp"],
      de: [
        "Philipp[📊]: Maged, wie zeige ich, wie viele Kekse noch da sind?",
        "Maged[🍪]: Gar nicht – ich back einfach nach.",
        "Philipp: Ein Dashboard mit Live-Nachschub. 😄",
      ],
      en: [
        "Philipp[📊]: Maged, how do I show how many cookies are left?",
        "Maged[🍪]: You don't – I just bake more.",
        "Philipp: A dashboard with live restocking. 😄",
      ],
    },
    {
      names: ["Maged", "Toni"],
      de: [
        "Toni[💻]: Maged, erkennt dein LLM auch Phishing-Mails?",
        "Maged[💻]: Ja – und Keks-Gutscheine, die zu gut klingen.",
        "Toni: Gratis-Kekse sind immer verdächtig! 🎣",
      ],
      en: [
        "Toni[💻]: Maged, can your LLM spot phishing e-mails too?",
        "Maged[💻]: Yes – and cookie vouchers that sound too good to be true.",
        "Toni: Free cookies are always suspicious! 🎣",
      ],
    },
    {
      names: ["Marthe", "Marvin"],
      de: [
        "Marvin[📰]: Marthe, warum klicken Leute auf Fake News?",
        "Marthe[🔭]: Aufmerksamkeit! Die Schlagzeile springt ins Auge.",
        "Marvin: Visuelle Suche nach Clickbait. 🧐",
      ],
      en: [
        "Marvin[📰]: Marthe, why do people click on fake news?",
        "Marthe[🔭]: Attention! The headline grabs the eye.",
        "Marvin: Visual search for clickbait. 🧐",
      ],
    },
    {
      names: ["Marthe", "Philipp"],
      de: [
        "Philipp[⚽]: Marthe, sollen Trainer*innen der KI-Taktikanalyse einfach vertrauen?",
        "Marthe[🔭]: Nur so weit, wie sie nachvollziehen können, warum sie das sagt.",
        "Philipp: Also Videobeweis für die KI. 📺",
      ],
      en: [
        "Philipp[⚽]: Marthe, should coaches just trust the AI's tactics analysis?",
        "Marthe[🔭]: Only as far as they can see why it says what it says.",
        "Philipp: So, a video review for the AI. 📺",
      ],
    },
    {
      names: ["Marthe", "Philipp"],
      de: [
        "Philipp[📊]: Marthe, welche Farbe soll die KI-Markierung haben?",
        "Marthe[🔭]: Auffällig – aber nicht so, dass man nur noch die Markierung sieht.",
        "Philipp: Also Rot mit Gefühl. 🎨",
      ],
      en: [
        "Philipp[📊]: Marthe, what colour should the AI highlight be?",
        "Marthe[🔭]: Salient – but not so much that it's all you see.",
        "Philipp: Red, but gently. 🎨",
      ],
    },
    {
      names: ["Marthe", "Toni"],
      de: [
        "Toni[💻]: Marthe, mein Modell findet jetzt 95 % aller Personen im Wasser!",
        "Marthe[🔭]: Und verlassen sich die Leute dann zu sehr auf die Markierung?",
        "Toni: … Das testest du, oder? 😅",
        "Marthe: Studie läuft! 📋",
      ],
      en: [
        "Toni[💻]: Marthe, my model now finds 95 % of people in the water!",
        "Marthe[🔭]: And do people then rely on the highlight too much?",
        "Toni: … You're testing that, right? 😅",
        "Marthe: Study's running! 📋",
      ],
    },
    {
      names: ["Marthe", "Toni"],
      de: [
        "Marthe[🔭]: Toni, Heli oder DGzRS-Boot?",
        "Toni[💻]: Beides! Erst fliegen, dann fahren. 🚁🚤",
        "Marthe: Let's go!",
      ],
      en: [
        "Marthe[🔭]: Toni, helicopter or DGzRS boat?",
        "Toni[💻]: Both! First fly, then sail. 🚁🚤",
        "Marthe: Let's go!",
      ],
    },
    {
      names: ["Marvin", "Philipp"],
      de: [
        "Marvin[📰]: Philipp, überall generierte Paper – wie erkennt man die noch?",
        "Philipp[⚽]: Abwarten, lesen, Quellen prüfen. Gefeiert wird erst nach dem Schlusspfiff.",
        "Marvin: Faktencheck mit Nachspielzeit. 🧐",
      ],
      en: [
        "Marvin[📰]: Philipp, generated papers everywhere – how do you even spot them?",
        "Philipp[⚽]: Wait, read, check the sources. No celebrating before the final whistle.",
        "Marvin: Fact-checking with stoppage time. 🧐",
      ],
    },
    {
      names: ["Marvin", "Philipp"],
      de: [
        "Marvin[📰]: Philipp, irreführende Diagramme sind auch Desinformation.",
        "Philipp[📊]: Deshalb fangen meine Achsen immer bei null an!",
        "Marvin: Held. 🦸",
      ],
      en: [
        "Marvin[📰]: Philipp, misleading charts are disinformation too.",
        "Philipp[📊]: That's why my axes always start at zero!",
        "Marvin: Hero. 🦸",
      ],
    },
    {
      names: ["Marvin", "Toni"],
      de: [
        "Toni[🔐]: Marvin, Deepfakes sind auch ein Sicherheitsproblem.",
        "Marvin[📰]: Und ein Kommunikationsproblem!",
        "Toni: Also beides. Wie immer. 🤝",
      ],
      en: [
        "Toni[🔐]: Marvin, deepfakes are a security problem too.",
        "Marvin[📰]: And a communication problem!",
        "Toni: So both. As always. 🤝",
      ],
    },
    {
      names: ["Philipp", "Toni"],
      de: [
        "Toni[💻]: Philipp, ist deine VR-Brille eigentlich gepatcht?",
        "Philipp[⚽]: Sie installiert gerade Updates … seit drei Tagen.",
        "Toni: Dann spielt ihr solange analog – Gesellschaftsspiel? 🎲",
      ],
      en: [
        "Toni[💻]: Philipp, is your VR headset actually patched?",
        "Philipp[⚽]: It's installing updates … for three days now.",
        "Toni: Then play analogue meanwhile – board game? 🎲",
      ],
    },
    {
      names: ["Philipp", "Toni"],
      de: [
        "Toni[💻]: Philipp, was hältst du von meinem neuen Interface?",
        "Philipp[📊]: 14 Farben und drei Schriftarten?",
        "Toni: Das war das Beispiel, wie man's NICHT macht! 🧑‍🏫",
      ],
      en: [
        "Toni[💻]: Philipp, what do you think of my new interface?",
        "Philipp[📊]: Fourteen colours and three fonts?",
        "Toni: That was the example of how NOT to do it! 🧑‍🏫",
      ],
    },
    {
      names: ["Lilian", "Maged"],
      de: [
        "Lilian: Maged, ich bewerbe mich als Testesserin in deiner Backstube! 🍪",
        "Maged[🍪]: Eingestellt! Erste Schicht: Lebkuchen.",
        "Lilian: Ich bring Salz mit – aus gesundheitlichen Gründen. 🧂",
      ],
      en: [
        "Lilian: Maged, I'm applying to be the taste-tester in your bakery! 🍪",
        "Maged[🍪]: Hired! First shift: gingerbread.",
        "Lilian: I'll bring salt – for health reasons. 🧂",
      ],
    },
    {
      names: ["Leonard", "Lilian"],
      de: [
        "Leonard[📈]: Lilian, du nutzt jetzt auch agentenbasierte Modelle?",
        "Lilian[📋]: Klar – mit psychosozialen Prozessen drin!",
        "Leonard: Dann haben wir bald 48 Parameter. 🤯",
      ],
      en: [
        "Leonard[📈]: Lilian, you're using agent-based models now too?",
        "Lilian[📋]: Sure – with psychosocial processes built in!",
        "Leonard: Then we'll soon have 48 parameters. 🤯",
      ],
    },
    {
      names: ["André", "Soumya"],
      de: [
        "André: Soumya, SEMinR hat schon wieder neue Sterne auf GitHub! ⭐",
        "Soumya[📦]: Dann schreiben wir gleich das nächste Release!",
        "André: Aber erst nach den Plätzchen. 🍪",
      ],
      en: [
        "André: Soumya, SEMinR got new stars on GitHub again! ⭐",
        "Soumya[📦]: Then let's write the next release right away!",
        "André: After the cookies, though. 🍪",
      ],
    },
    {
      names: ["Antonia", "Soumya"],
      de: [
        "Soumya: Antonia, womit modellierst du eigentlich Hochwasser?",
        "Antonia[🌊]: Mit Agentenmodellen und Kartendaten!",
        "Soumya[📦]: Und wenn du ein Pfadmodell brauchst – SEMinR!",
      ],
      en: [
        "Soumya: Antonia, what do you model floods with?",
        "Antonia[🌊]: Agent-based models and map data!",
        "Soumya[📦]: And if you need a path model – SEMinR!",
      ],
    },
    {
      names: ["Leonard", "Soumya"],
      de: [
        "Leonard: Soumya, wie viele Pfade hat dein Modell?",
        "Soumya[📦]: Zwölf. Und deins?",
        "Leonard[📈]: 47 Parameter … reden wir nicht drüber. 🙈",
      ],
      en: [
        "Leonard: Soumya, how many paths does your model have?",
        "Soumya[📦]: Twelve. And yours?",
        "Leonard[📈]: 47 parameters … let's not talk about it. 🙈",
      ],
    },
    {
      names: ["Lilian", "Soumya"],
      de: [
        "Lilian[📋]: Soumya, ich hab einen Fragebogen mit 87 Items!",
        "Soumya[📦]: Perfekt fürs Messmodell in SEMinR!",
        "Lilian: Endlich freut sich mal jemand! 😄",
      ],
      en: [
        "Lilian[📋]: Soumya, I have a questionnaire with 87 items!",
        "Soumya[📦]: Perfect for a measurement model in SEMinR!",
        "Lilian: Finally someone who's happy about it! 😄",
      ],
    },
    {
      names: ["Lukas", "Soumya"],
      de: [
        "Soumya: Lukas, nutzt du schon KI für kreative Ideen?",
        "Lukas: Nur für meine Weihnachtskarten. 🎄",
        "Soumya[🎨]: Zählt auch! Kreativ ist kreativ.",
      ],
      en: [
        "Soumya: Lukas, do you use AI for creative ideas yet?",
        "Lukas: Only for my Christmas cards. 🎄",
        "Soumya[🎨]: That counts! Creative is creative.",
      ],
    },
    {
      names: ["Maged", "Soumya"],
      de: [
        "Maged[🍪]: Soumya, probier mal – Kekse nach einem KI-Rezept!",
        "Soumya: Kreativ! Und wer hat sie gebacken?",
        "Maged: Ich natürlich – die KI hat nur Zimt vorgeschlagen. 😄",
      ],
      en: [
        "Maged[🍪]: Soumya, try these – cookies from an AI recipe!",
        "Soumya: Creative! And who baked them?",
        "Maged: Me, of course – the AI only suggested cinnamon. 😄",
      ],
    },
    {
      names: ["Marthe", "Soumya"],
      de: [
        "Soumya: Marthe, hilft die KI bei der Suche auf See?",
        "Marthe[🔭]: Sie markiert – suchen müssen aber immer noch Menschen!",
        "Soumya: Genau das: Mensch und KI zusammen. 🤝",
      ],
      en: [
        "Soumya: Marthe, does AI help with the search at sea?",
        "Marthe[🔭]: It marks things – but people still have to search!",
        "Soumya: Exactly: people and AI together. 🤝",
      ],
    },
    {
      names: ["Marvin", "Soumya"],
      de: [
        "Marvin[📰]: Soumya, KI schreibt jetzt auch Fake News.",
        "Soumya: Kreativ ist das leider auch … 😬",
        "Marvin: Darum gibt's ja uns! 🔍",
      ],
      en: [
        "Marvin[📰]: Soumya, AI writes fake news now too.",
        "Soumya: Sadly, that's creative as well … 😬",
        "Marvin: That's why we're here! 🔍",
      ],
    },
    {
      names: ["Philipp", "Soumya"],
      de: [
        "Philipp[⚽]: Soumya, kann KI eigentlich gute Spiele erfinden?",
        "Soumya[📦]: Zusammen mit Menschen – ja! Allein wird's meist langweilig.",
        "Philipp: Dann werd ich Spieleentwickler mit KI-Assistenz. 🎮",
      ],
      en: [
        "Philipp[⚽]: Soumya, can AI actually invent good games?",
        "Soumya[📦]: Together with people – yes! On its own it's usually boring.",
        "Philipp: Then I'll be a game developer with an AI assistant. 🎮",
      ],
    },
    {
      names: ["Philipp", "Soumya"],
      de: [
        "Philipp[📊]: Soumya, soll ich dir das Pfadmodell visualisieren?",
        "Soumya[📦]: Ja! Mit Pfeilen in Weihnachtsfarben. 🎄",
        "Philipp: Kommt aufs Dashboard! 📊",
      ],
      en: [
        "Philipp[📊]: Soumya, shall I visualise your path model?",
        "Soumya[📦]: Yes! With arrows in Christmas colours. 🎄",
        "Philipp: Going on the dashboard! 📊",
      ],
    },
    {
      names: ["Soumya", "Toni"],
      de: [
        "Toni[💻]: Soumya, du hältst auch einen Vortrag? Worüber?",
        "Soumya[🔓]: Open Science und KI-Methoden. Und du?",
        "Toni: Passwörter. Wieder. 🔐",
      ],
      en: [
        "Toni[💻]: Soumya, you're giving a talk too? On what?",
        "Soumya[🔓]: Open science and AI methods. And you?",
        "Toni: Passwords. Again. 🔐",
      ],
    },
  ],

  /** Lines anyone can say in the scenes (used when a person has no own version). */
  shared: {
    de: {
      agreeRwth: ["Genau! RWTH! 👍"],
      rwthSigh: ["Nicht schon wieder die RWTH … 🙄", "Wir sind hier in Lübeck! 😄", "Ja, ja, die RWTH …"],
      agreeStreusel: ["Streuselbrötchen! 😍"],
      streuselCall: ["Streuselbrötchen-Pause! 🥯 Aachener, zu mir!", "Wer will ein Streuselbrötchen?"],
      streuselWhat: ["Was ist ein Streuselbrötchen?", "Streusel… was?"],
      streuselAnswer: ["Ein Kulturgut!", "Das verstehst du nicht – das ist Aachen."],
      sneeze: ["Hatschi! 🤧", "Hatschiii!"],
      bless: ["Gesundheit!"],
      maskYes: ["Okay! 😷", "Klar, mach ich.", "Sicher ist sicher."],
      maskNo: ["Ach was …", "Später vielleicht.", "Masken? Nö."],
      rumours: [
        "Ich hab gehört, Schnee ist eigentlich Puderzucker!",
        "Psst … der Weihnachtsmann ist ein Deepfake!",
        "Angeblich schützen Kekse vor Erkältung!",
        "Man sagt, Rentiere haben WLAN!",
        "Weihnachten fällt dieses Jahr aus!",
      ],
      whisper: ["Psst … 🤫"],
      believe: ["Echt?! 😱", "Wusste ich's doch!", "Muss ich sofort weitersagen!"],
      corrected: ["Oh. 😳", "Ups – geteilt hab ich's schon …", "Danke fürs Prüfen!"],
      cookieThanks: ["Danke, {name}! 😋", "Lecker! 🍪", "Mmmh!"],
      rescued: ["Gerettet! 🛟", "Hä? Ich hab nur geschlafen …"],
      helped: ["Danke! 🤝", "Geht schon wieder!"],
      studentYes: ["Klar! 🖱️", "Klingt gut!"],
      studentNo: ["Niemals! 🙅", "Auf keinen Fall!"],
      evacuate: ["Ich komme!", "Bin unterwegs!", "Schwimmflügel? 🦆"],
      thumbsUp: ["👍"],
      thumbsDown: ["👎"],
      santaLabel: ["Weihnachtsmann"],
      santaWrong: ["Drohne", "Flugzeug", "Rentierherde", "UFO", "Sternschnuppe"],
      droneLabel: ["Drohne"],
      droneWrong: ["Vogel", "Weihnachtsmann", "Rentier", "UFO"],
      birds: ["Vögel! 🐦", "Zugvögel – ab in den Süden!", "Guck mal, Vögel!"],
      drone: ["Eine Drohne! 🚁", "Lächeln, wir werden gefilmt! 📸"],
      star: ["Eine Sternschnuppe! ✨ Wünsch dir was!", "Schnell, was wünschen! 🌠"],
      wish: ["🤫", "Verrat ich nicht! 🤫", "Mehr Kekse! 🍪", "Schnee bis Silvester! ❄️"],
      mushroomWarn: ["Nicht essen! 🍄", "Vorsicht, giftig!"],
      mushroomSafe: ["Nur sammeln, was man sicher kennt! 🔍", "Erst sicher bestimmen, dann sammeln!"],
      // André's mushroom quiz (scenes.js): {den}/{ein} = den/ein or die/eine
      quizCall: ["Wer zeigt mir {den} {name}? 🍄", "Wer findet {den} {name}? Wer ist zuerst da?"],
      quizRight: ["Richtig, {who}! {name}!", "{who} hat es: {name}, {latin}!"],
      quizWrong: ["Nein, {who}, das ist {ein} {name}!", "Knapp daneben, {who} – das ist {ein} {name}."],
      quizNobody: ["Keiner? Hier steht doch {ein} {name}!"],
      quizLookOnly: ["Aber nur anschauen! 🍄", "Nur zeigen, nicht anfassen!"],
      // NH90 joyride (scenes.js, Marthe's wish)
      rideCall: ["{name}, Lust auf einen Rundflug? 🚁"],
      rideYes: ["Bin dabei! 🚁"],
      rideSky: ["Was für eine Aussicht! 🚁"],
      rideThanks: ["Danke für den Flug! 🚁"],
      sarex: ["Oh, eine SAREX – der Hubschrauber holt uns ab! 🚁"],
      sarexYes: ["Let's go! 🚁"],
      // Ladybug and extreme Quidditch (scenes.js, Philipp's wish)
      ladybugCall: ["{name}, Marienkäfer-Modus? 🐞"],
      ladybugYes: ["Flügel raus! 🐞"],
      ladybugFly: ["Summ, summ! 🐞"],
      batsHandout: ["Ihr wollt spielen? Dann braucht ihr Schläger! 🏏", "Ich bin dabei – hier, für jeden einen Schläger! 🏏"],
      quidditchStart: ["Extrem-Quidditch! Wer den Ball durch den Ring haut, kriegt zehn Punkte! ⚾"],
      quidditchHit: ["Zack! ⚾", "Und … ab!", "Volltreffer!"],
      quidditchScore: ["Zehn Punkte! 🎉", "Durch den Ring! 🎉"],
      quidditchMiss: ["Daneben! 😅", "Knapp vorbei!", "Fast!"],
      djDrop: ["Musik ab: OIIA OIIA! 🐱🎶"],
      tribuneCheer: ["Jaaa! 🙌", "Zugabe!", "OIIA OIIA! 🐱", "Wahnsinn! 📣", "Tooor! … äh, Punkte!"],
      tribuneCongrats: ["Glückwunsch zum Sieg! 🏆", "Das habt ihr doch gewonnen!"],
      quidditchWait: ["Abwarten! Gefeiert wird erst nach dem Schlusspfiff. ⏱️"],
      quidditchEnd: ["Abpfiff! {points} Punkte – jetzt wird gefeiert! 🏆"],
      quizTop: ["Bestenliste: {list}", "Pilz-Rangliste: {list} 🏆"],
      quizVisitor: ["Wow, {who} war schneller als alle Elfen! 🏆", "{who} hat es zuerst gefunden! 🎉"],
      quizVisitorYou: ["Wow, du warst schneller als alle Elfen! 🏆", "Du hast es zuerst gefunden! 🎉"],
      quizNope: ["Nein, das ist {ein} {name}! 😉", "Das ist {ein} {name}. Versuch es nochmal!"],
      quizYou: ["Du"],
      quizBoard: ["🍄 Pilzquiz"],
      benchCheer: ["Stark, {name}! 💪", "Noch eine Wiederholung!", "Ich mach mit – morgen. 😅", "Wow! 🏋️"],
      usbFind: ["Oh, da liegt ein USB-Stick! Gleich mal nachsehen, was da Spannendes drauf ist. 🤩"],
      usbLabel: ["Aber da steht „Gehälter 2027“ drauf …", "Da steht „Weihnachtsfotos – privat“ drauf!"],
      usbSorry: ["Okay, okay … 😔", "Menno. Ich wollte doch nur gucken."],
      usbOops: ["Oh. Mein Bildschirm ist ganz rot … 😳", "Warum tippt mein Laptop von allein?! 😱"],
      help: ["Hilfe! 🆘", "Ich kann nicht schwimmen! 🆘", "Blubb … 🫧"],
      winched: ["Huiii – ich fliege! 🚁", "Festhalten!"],
      saved: ["Danke, NH90! 🚁❤️", "Puh, das war knapp!"],
      mayday: ["{name}, ruf die 124 124 an! Person im Wasser! 🆘"],
      maydaySelf: ["Person im Wasser! Ich ruf die 124 124 an! 📱"],
      boatCall: ["Die Seenotretter sind unterwegs! 🚤"],
      heliCall: ["Der NH90 ist unterwegs! 🚁"],
      heliThanks: ["Gerettet! 🛟"],
      boatThanks: ["Gerettet! 🛟"],
      aboard: ["Ahoi! ⚓", "Danke fürs Abholen!"],
      savedBoat: ["Danke, Seenotretter! 🚤❤️", "Puh – trockene Füße! 😅"],
      headphones: ["Sorry, ich hatte Kopfhörer auf! 🎧", "Evakuierung? Hab ich nicht gehört – Kopfhörer! 🎧"],
    },
    en: {
      agreeRwth: ["Exactly! RWTH! 👍"],
      rwthSigh: ["Not RWTH again … 🙄", "We're in Lübeck now! 😄", "Yes, yes, RWTH …"],
      agreeStreusel: ["Streuselbrötchen! 😍"],
      streuselCall: ["Streuselbrötchen break! 🥯 Aachen folks, over here!", "Who wants a Streuselbrötchen?"],
      streuselWhat: ["What's a Streuselbrötchen?", "Streusel… what?"],
      streuselAnswer: ["A cultural treasure!", "You wouldn't understand – it's an Aachen thing."],
      sneeze: ["Achoo! 🤧", "Aaachoo!"],
      bless: ["Bless you!"],
      maskYes: ["Okay! 😷", "Sure, I'm in.", "Better safe than sorry."],
      maskNo: ["Nah …", "Maybe later.", "Masks? Nope."],
      rumours: [
        "I heard snow is actually icing sugar!",
        "Psst … Santa is a deepfake!",
        "Apparently cookies prevent colds!",
        "They say reindeer have Wi-Fi!",
        "Christmas is cancelled this year!",
      ],
      whisper: ["Psst … 🤫"],
      believe: ["Really?! 😱", "I knew it!", "I have to tell everyone!"],
      corrected: ["Oh. 😳", "Oops – I already shared it …", "Thanks for checking!"],
      cookieThanks: ["Thanks, {name}! 😋", "Yummy! 🍪", "Mmmh!"],
      rescued: ["Rescued! 🛟", "Huh? I was just napping …"],
      helped: ["Thanks! 🤝", "I'm fine again!"],
      studentYes: ["Sure! 🖱️", "Sounds good!"],
      studentNo: ["Never! 🙅", "No way!"],
      evacuate: ["Coming!", "On my way!", "Armbands? 🦆"],
      thumbsUp: ["👍"],
      thumbsDown: ["👎"],
      santaLabel: ["Santa"],
      santaWrong: ["Drone", "Plane", "Reindeer herd", "UFO", "Shooting star"],
      droneLabel: ["Drone"],
      droneWrong: ["Bird", "Santa", "Reindeer", "UFO"],
      birds: ["Birds! 🐦", "Migrating south!", "Look, birds!"],
      drone: ["A drone! 🚁", "Smile, we're being filmed! 📸"],
      star: ["A shooting star! ✨ Make a wish!", "Quick, make a wish! 🌠"],
      wish: ["🤫", "Not telling! 🤫", "More cookies! 🍪", "Snow until New Year's Eve! ❄️"],
      mushroomWarn: ["Don't eat it! 🍄", "Careful, poisonous!"],
      mushroomSafe: ["Only pick what you know for sure! 🔍", "Identify it first, then pick it!"],
      // André's mushroom quiz (scenes.js): {den}/{ein} = the/a
      quizCall: ["Who can show me {den} {name}? 🍄", "Who can find {den} {name}? Who's first?"],
      quizRight: ["Right, {who}! {name}!", "{who} got it: {name}, {latin}!"],
      quizWrong: ["No, {who}, that's {ein} {name}!", "Close, {who} – that's {ein} {name}."],
      quizNobody: ["Nobody? There's {ein} {name} right here!"],
      quizLookOnly: ["Look, don't touch! 🍄", "Just point, don't pick!"],
      // NH90 joyride (scenes.js, Marthe's wish)
      rideCall: ["{name}, fancy a flight? 🚁"],
      rideYes: ["I'm in! 🚁"],
      rideSky: ["What a view! 🚁"],
      rideThanks: ["Thanks for the flight! 🚁"],
      sarex: ["Oh, a SAREX – the helicopter is here to pick us up! 🚁"],
      sarexYes: ["Let's go! 🚁"],
      // Ladybug and extreme Quidditch (scenes.js, Philipp's wish)
      ladybugCall: ["{name}, ladybug mode? 🐞"],
      ladybugYes: ["Wings out! 🐞"],
      ladybugFly: ["Bzzz! 🐞"],
      batsHandout: ["Want to play? Then you need bats! 🏏", "I'm in – here, a bat for everyone! 🏏"],
      quidditchStart: ["Extreme Quidditch! Hit the ball through the ring for ten points! ⚾"],
      quidditchHit: ["Whack! ⚾", "And … off it goes!", "Bullseye!"],
      quidditchScore: ["Ten points! 🎉", "Through the ring! 🎉"],
      quidditchMiss: ["Missed! 😅", "Just wide!", "So close!"],
      djDrop: ["Music on: OIIA OIIA! 🐱🎶"],
      tribuneCheer: ["Yesss! 🙌", "Encore!", "OIIA OIIA! 🐱", "Amazing! 📣", "Gooal! … er, points!"],
      tribuneCongrats: ["Congrats on the win! 🏆", "You've won this one!"],
      quidditchWait: ["Wait! We only celebrate after the final whistle. ⏱️"],
      quidditchEnd: ["Final whistle! {points} points – now we celebrate! 🏆"],
      quizTop: ["Leaderboard: {list}", "Mushroom ranking: {list} 🏆"],
      quizVisitor: ["Wow, {who} beat all the elves! 🏆", "{who} found it first! 🎉"],
      quizVisitorYou: ["Wow, you beat all the elves! 🏆", "You found it first! 🎉"],
      quizNope: ["No, that's {ein} {name}! 😉", "That's {ein} {name}. Try again!"],
      quizYou: ["You"],
      quizBoard: ["🍄 Mushroom quiz"],
      benchCheer: ["Strong, {name}! 💪", "One more rep!", "I'll join you – tomorrow. 😅", "Wow! 🏋️"],
      usbFind: ["Oh, there's a USB stick! Let's see what exciting stuff is on it. 🤩"],
      usbLabel: ["But it says “Salaries 2027” …", "It says “Christmas photos – private”!"],
      usbSorry: ["Okay, okay … 😔", "Aww. I just wanted a look."],
      usbOops: ["Oh. My screen has gone all red … 😳", "Why is my laptop typing by itself?! 😱"],
      help: ["Help! 🆘", "I can't swim! 🆘", "Blub … 🫧"],
      winched: ["Wheee – I'm flying! 🚁", "Hold on!"],
      saved: ["Thank you, NH90! 🚁❤️", "Phew, that was close!"],
      mayday: ["{name}, call 124 124! Person in the water! 🆘"],
      maydaySelf: ["Person in the water! I'm calling 124 124! 📱"],
      boatCall: ["The sea rescuers are on their way! 🚤"],
      heliCall: ["The NH90 is on its way! 🚁"],
      heliThanks: ["Rescued! 🛟"],
      boatThanks: ["Rescued! 🛟"],
      aboard: ["Ahoy! ⚓", "Thanks for the lift!"],
      savedBoat: ["Thank you, sea rescuers! 🚤❤️", "Phew – dry feet! 😅"],
      headphones: ["Sorry, I had my headphones on! 🎧", "Evacuation? Didn't hear a thing – headphones! 🎧"],
    },
  },
};

/**
 * Adds the entries of team-extra.js (written by tools/team-answers.html) to CARD_TEAM.
 * Each entry is one answer for one person: { name, to: "facts.<field>", de, en }; an
 * empty language is still waiting for its translation and is left out in that language.
 * @param {Object} team - CARD_TEAM
 * @param {Array<Object>} extras - CARD_TEAM_EXTRA
 */
const applyTeamExtras = (team, extras) => {
  for (const e of extras) {
    const member = team.members.find((m) => m.name === e.name);
    const [kind, field] = (e.to || "").split(".");
    if (!member || kind !== "facts" || !field) continue;
    for (const lang of ["de", "en"]) {
      const value = typeof e[lang] === "string" ? e[lang].trim() : "";
      if (!value) continue;
      const facts = (member.facts ||= {});
      const byLang = (facts[lang] ||= {});
      if (!Array.isArray(byLang[field])) byLang[field] = byLang[field] ? [byLang[field]] : [];
      byLang[field].push(value);
    }
  }
};
