// Īsie skaidrojumi (TikTok stila mikro-nodarbības). Edit content here; ids must stay unique.
const shorts = [
 {
  "id": "sh-mat-001",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Kvadrātvienādojumi",
  "title": "Diskriminants — tavs saknes detektors",
  "emoji": "🔍",
  "slides": [
   "Pirms rēķini saknes — paskaties uz D! Tas 3 sekundēs pasaka, cik sakņu vispār būs. 👀",
   "ax² + bx + c = 0 → D = b² − 4ac. D > 0: 2 saknes. D = 0: 1 sakne. D < 0: reālu sakņu nav.",
   "x² − 5x + 6 = 0. D = 25 − 24 = 1. x = (5 ± 1)/2 → x₁ = 3, x₂ = 2. Pārbaude: 9 − 15 + 6 = 0 ✅",
   "Bieža kļūda: aizmirst, ka b ir ar zīmi! Ja b = −5, tad b² = 25, bet formulā −b = +5."
  ],
  "quiz": {
   "question": "Cik reālu sakņu ir vienādojumam x² − 6x + 9 = 0?",
   "options": [
    "Divas",
    "Viena",
    "Nav reālu sakņu"
   ],
   "answer": "Viena"
  }
 },
 {
  "id": "sh-mat-002",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Vjeta teorēma",
  "title": "Atrisini kvadrātvienādojumu galvā",
  "emoji": "⚡",
  "slides": [
   "Diskriminants? Nē, paldies. Ja a = 1, saknes var uzminēt galvā. Lūk, kā. 🧠",
   "Vjeta teorēma (x² + px + q = 0): x₁ + x₂ = −p un x₁ · x₂ = q.",
   "x² − 7x + 10 = 0 → summa 7, reizinājums 10. Kuri divi skaitļi? 2 un 5! Gatavs.",
   "Triks: vispirms meklē reizinājumu (q), tad pārbaudi summu. Un neaizmirsti mīnusu pie p — summa ir −p!"
  ],
  "quiz": {
   "question": "Kuras ir vienādojuma x² + 3x − 10 = 0 saknes?",
   "options": [
    "2 un 5",
    "−2 un 5",
    "2 un −5",
    "−2 un −5"
   ],
   "answer": "2 un −5"
  }
 },
 {
  "id": "sh-mat-003",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Procenti",
  "title": "+20% un −20% NAV nulle!",
  "emoji": "💸",
  "slides": [
   "Cena pacēlās par 20%, tad nokrita par 20%. Atpakaļ sākumā? NĒ! Tu to dari nepareizi. 😬",
   "Procentus pārvērt reizinātājā: +20% → ·1,2; −20% → ·0,8. Secīgas izmaiņas reizina!",
   "100 € · 1,2 = 120 €. 120 € · 0,8 = 96 €. Kopā: 100 · 0,96 → cena kritās par 4%.",
   "Atceries: otrie procenti tiek rēķināti no JAUNĀS cenas, nevis no sākotnējās."
  ],
  "quiz": {
   "question": "Prece maksāja 200 €. Cenu palielināja par 10%, tad samazināja par 10%. Jaunā cena?",
   "options": [
    "200 €",
    "198 €",
    "202 €",
    "180 €"
   ],
   "answer": "198 €"
  }
 },
 {
  "id": "sh-mat-004",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Logaritmi",
  "title": "Logaritms ir tikai jautājums",
  "emoji": "❓",
  "slides": [
   "Logaritmi biedē? Tie ir vienkārši jautājums: “Kurā pakāpē?” 🤔",
   "logₐ b = c ⇔ aᶜ = b. Tātad log₂ 32 jautā: “2 kurā pakāpē ir 32?”",
   "2⁵ = 32 → log₂ 32 = 5. Noderīgi: logₐ(xy) = logₐ x + logₐ y; logₐ(x/y) = logₐ x − logₐ y.",
   "KĻŪDA: log(a + b) ≠ log a + log b! Summa kļūst par summu tikai tad, ja iekšā ir REIZINĀJUMS."
  ],
  "quiz": {
   "question": "Aprēķini log₃ 81.",
   "options": [
    "3",
    "4",
    "27",
    "9"
   ],
   "answer": "4"
  }
 },
 {
  "id": "sh-mat-005",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Vektori",
  "title": "Skalārais reizinājums = 0? Perpendikulāri!",
  "emoji": "➡️",
  "slides": [
   "Kā 5 sekundēs pārbaudīt, vai divi vektori ir perpendikulāri? Viens reizinājums! 📐",
   "a = (x₁; y₁), b = (x₂; y₂). a · b = x₁x₂ + y₁y₂. Garums: |a| = √(x₁² + y₁²).",
   "a = (2; 3), b = (3; −2): a · b = 6 − 6 = 0 → a ⊥ b ✅. Un |(3; 4)| = √(9 + 16) = 5.",
   "Atceries: skalārais reizinājums ir SKAITLIS, nevis vektors. Ja tas ir 0, leņķis ir 90°."
  ],
  "quiz": {
   "question": "Aprēķini a · b, ja a = (1; 2) un b = (4; −1).",
   "options": [
    "2",
    "6",
    "(4; −2)",
    "0"
   ],
   "answer": "2"
  }
 },
 {
  "id": "sh-mat-006",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Pakāpes",
  "title": "Negatīvā pakāpe nav negatīvs skaitlis",
  "emoji": "🔄",
  "slides": [
   "2⁻³ = −8? STOP. Tā ir viena no biežākajām CE kļūdām. 🚫",
   "a⁰ = 1, a⁻ⁿ = 1/aⁿ, a^(m/n) = ⁿ√(aᵐ). Mīnuss pakāpē nozīmē “apgriez daļu”, nevis “maini zīmi”.",
   "2⁻³ = 1/2³ = 1/8. Un 8^(2/3) = (∛8)² = 2² = 4. Vispirms sakne, tad kāpini — skaitļi paliek mazi!",
   "Atmiņas triks: negatīva pakāpe “pārceļ” skaitli uz otru daļsvītras pusi."
  ],
  "quiz": {
   "question": "Aprēķini 8^(2/3).",
   "options": [
    "4",
    "16/3",
    "64",
    "2"
   ],
   "answer": "4"
  }
 },
 {
  "id": "sh-mat-007",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Pakāpes",
  "title": "−3² nav 9! Iekavu slazds",
  "emoji": "🪤",
  "slides": [
   "−3² = 9? Kalkulators teiks −9. Un tam ir taisnība. 😮",
   "Kāpināšana notiek PIRMS mīnusa. −3² = −(3²) = −9. Bet (−3)² = (−3)·(−3) = 9.",
   "−2⁴ = −16, bet (−2)⁴ = 16. Nepāra pakāpe saglabā zīmi: (−2)³ = −8.",
   "Triks: ja mīnuss nav iekavās kopā ar skaitli, tas “gaida rindā” līdz kāpināšana beigusies."
  ],
  "quiz": {
   "question": "Aprēķini −2⁴.",
   "options": [
    "16",
    "−16",
    "−8",
    "8"
   ],
   "answer": "−16"
  }
 },
 {
  "id": "sh-mat-008",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Trigonometrija: vienības riņķis",
  "title": "Vienības riņķis 30 sekundēs",
  "emoji": "⭕",
  "slides": [
   "Neiekalies tabulu! Vienības riņķis visu pasaka pats. 🎯",
   "Punkts uz riņķa ar rādiusu 1: (cos α; sin α). cos — x koordināta, sin — y koordināta.",
   "sin 30° = 1/2. 150° ir II ceturksnī, y > 0 → sin 150° = 1/2. cos 120° = −1/2 (x < 0).",
   "Zīmju triks: I ceturksnī viss +, II — tikai sin +, III — tikai tg +, IV — tikai cos +."
  ],
  "quiz": {
   "question": "Cik ir cos 180°?",
   "options": [
    "0",
    "1",
    "−1",
    "1/2"
   ],
   "answer": "−1"
  }
 },
 {
  "id": "sh-mat-009",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Trigonometrija: sinusu teorēma",
  "title": "Sinusu teorēma: pretī stāvošais pāris",
  "emoji": "🔺",
  "slides": [
   "Zini malu un pretējo leņķi? Tad trijstūris ir praktiski atrisināts! 💪",
   "a/sin A = b/sin B = c/sin C = 2R, kur R — apvilktās riņķa līnijas rādiuss.",
   "a = 10, A = 30°: 2R = 10 / (1/2) = 20 → R = 10.",
   "Kļūda: savienot malu ar BLAKUS leņķi. Mala vienmēr pāros ar leņķi, kas atrodas tai PRETĪ!"
  ],
  "quiz": {
   "question": "Trijstūrī a = 5, A = 30°, B = 90°. Cik garš ir b?",
   "options": [
    "2,5",
    "5",
    "10",
    "5√3"
   ],
   "answer": "10"
  }
 },
 {
  "id": "sh-mat-010",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Trigonometrija: kosinusu teorēma",
  "title": "Pitagors uz steroīdiem 💥",
  "emoji": "🏋️",
  "slides": [
   "Pitagors strādā tikai taisnleņķa trijstūrim. Kosinusu teorēma — VISIEM. 🔥",
   "c² = a² + b² − 2ab · cos C. Ja C = 90°, cos C = 0 → sanāk Pitagors!",
   "a = 3, b = 5, C = 120°: c² = 9 + 25 − 2·3·5·(−1/2) = 34 + 15 = 49 → c = 7.",
   "Uzmanību: platleņķim cos ir negatīvs, tāpēc mīnuss pārvēršas plusā un mala kļūst garāka."
  ],
  "quiz": {
   "question": "Trijstūrī a = 2, b = 3, C = 60°. Atrodi c.",
   "options": [
    "√7",
    "√13",
    "√19",
    "7"
   ],
   "answer": "√7"
  }
 },
 {
  "id": "sh-mat-011",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Aritmētiskā progresija",
  "title": "Gausa triks: 1 + 2 + … + 100",
  "emoji": "👦",
  "slides": [
   "Mazais Gauss saskaitīja 1 + 2 + … + 100 dažās sekundēs. Tu arī vari! ⏱️",
   "aₙ = a₁ + (n − 1)d. Summa: Sₙ = (a₁ + aₙ) · n / 2.",
   "1 + 100 = 101, 2 + 99 = 101… Tādu pāru ir 50 → 101 · 50 = 5050.",
   "Kļūda: aₙ = a₁ + n·d. NĒ! Pirmajam loceklim d vēl nav pieskaitīts, tāpēc (n − 1)."
  ],
  "quiz": {
   "question": "a₁ = 3, d = 4. Atrodi a₁₀.",
   "options": [
    "43",
    "39",
    "40",
    "35"
   ],
   "answer": "39"
  }
 },
 {
  "id": "sh-mat-012",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Ģeometriskā progresija",
  "title": "Bezgalīga summa, kas NAV bezgalīga",
  "emoji": "♾️",
  "slides": [
   "8 + 4 + 2 + 1 + … bezgalīgi daudz skaitļu, bet summa ir tikai 16. Kā tā? 🤯",
   "bₙ = b₁ · qⁿ⁻¹. Ja |q| < 1, bezgalīgi dilstošas progresijas summa S = b₁ / (1 − q).",
   "8 + 4 + 2 + …: b₁ = 8, q = 1/2 → S = 8 / (1/2) = 16. Un 3, 6, 12…: b₆ = 3 · 2⁵ = 96.",
   "Formula der TIKAI, ja |q| < 1. Ja q = 2, summa aug bezgalīgi."
  ],
  "quiz": {
   "question": "Atrodi summu 9 + 3 + 1 + 1/3 + …",
   "options": [
    "13",
    "13,5",
    "12",
    "27"
   ],
   "answer": "13,5"
  }
 },
 {
  "id": "sh-mat-013",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Funkciju grafiki",
  "title": "Kāpēc x − 2 bīda PA LABI?",
  "emoji": "📈",
  "slides": [
   "y = (x − 2)² — grafiks iet pa kreisi? Gandrīz visi kļūdās. 🙈",
   "y = f(x − a) + b: grafiks pārbīdās par a pa labi un par b uz augšu. Iekšā — otrādi, ārā — kā rakstīts.",
   "y = (x − 2)² + 3 → parabolas virsotne (2; 3). y = (x + 1)² → virsotne (−1; 0).",
   "Triks: virsotnes x ir tas skaitlis, kas iekavu padara par 0. x − 2 = 0 → x = 2."
  ],
  "quiz": {
   "question": "Kur atrodas parabolas y = (x + 1)² − 4 virsotne?",
   "options": [
    "(1; −4)",
    "(−1; −4)",
    "(−1; 4)",
    "(1; 4)"
   ],
   "answer": "(−1; −4)"
  }
 },
 {
  "id": "sh-mat-014",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Varbūtība",
  "title": "Divi kauliņi: kura summa visbiežākā?",
  "emoji": "🎲",
  "slides": [
   "Met divus kauliņus. Kura summa uzkrīt visbiežāk? Spoiler: 7. 🎯",
   "P = labvēlīgie iznākumi / visi iznākumi. Diviem kauliņiem visu iznākumu ir 6 · 6 = 36.",
   "Summa 7: (1;6), (2;5), (3;4), (4;3), (5;2), (6;1) → 6 iznākumi. P = 6/36 = 1/6.",
   "“Vismaz viens” triks: P(vismaz viens) = 1 − P(neviena). Daudz ātrāk nekā skaitīt visu!"
  ],
  "quiz": {
   "question": "Monētu met 2 reizes. Kāda ir varbūtība, ka vismaz vienreiz uzkritīs ģerbonis?",
   "options": [
    "1/2",
    "1/4",
    "3/4",
    "2/3"
   ],
   "answer": "3/4"
  }
 },
 {
  "id": "sh-mat-015",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Kombinatorika",
  "title": "Vai secība ir svarīga? Jā vai nē",
  "emoji": "🔢",
  "slides": [
   "Kombinatorikā viss sākas ar VIENU jautājumu: vai secībai ir nozīme? ❗",
   "Visi n rindā: n!. Secība svarīga: Aₙᵏ = n!/(n − k)!. Secība nav svarīga: Cₙᵏ = n!/(k!(n − k)!).",
   "5 cilvēki rindā: 5! = 120. Prezidents + vietnieks no 5: A = 20. Divi dežuranti no 5: C = 10.",
   "Triks: amati, vietas, kods → secība svarīga (A). Komanda, grupa, kopa → nav svarīga (C)."
  ],
  "quiz": {
   "question": "Cik veidos no 6 skolēniem var izvēlēties 3 cilvēku komandu?",
   "options": [
    "120",
    "20",
    "18",
    "216"
   ],
   "answer": "20"
  }
 },
 {
  "id": "sh-mat-016",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Statistika",
  "title": "Mediāna — nekad no nesakārtotiem datiem",
  "emoji": "📊",
  "slides": [
   "Vidējais, mediāna, moda — trīs dažādi skaitļi, un CE tos labprāt sajauc. 🌀",
   "Vidējais = summa / skaits. Mediāna = vidējais skaitlis SAKĀRTOTĀ rindā. Moda = biežākā vērtība.",
   "2, 3, 3, 7, 10: vidējais = 25/5 = 5, mediāna = 3, moda = 3.",
   "Ja skaitļu skaits ir pāra, mediāna = divu vidējo skaitļu vidējais. Un VIENMĒR vispirms sakārto!"
  ],
  "quiz": {
   "question": "Atrodi mediānu datiem: 4, 1, 9, 6.",
   "options": [
    "5",
    "1",
    "6,5",
    "5,5"
   ],
   "answer": "5"
  }
 },
 {
  "id": "sh-mat-017",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Ģeometrija: Pitagora teorēma",
  "title": "Pitagora trijnieki — ietaupi minūti",
  "emoji": "📐",
  "slides": [
   "CE uzdevumos bieži slēpjas “gatavi” trijstūri. Atpazīsti tos — un sakne nav jāvelk! 😎",
   "a² + b² = c², kur c — hipotenūza (pretī taisnajam leņķim).",
   "Trijnieki: 3-4-5, 5-12-13, 8-15-17 un to daudzkārtņi: 6-8-10, 9-12-15.",
   "Kļūda: saskaitīt katetes un hipotenūzu nepareizā vietā. Hipotenūza vienmēr ir garākā mala!"
  ],
  "quiz": {
   "question": "Taisnleņķa trijstūra katetes ir 9 un 12. Cik gara ir hipotenūza?",
   "options": [
    "15",
    "21",
    "√63",
    "13"
   ],
   "answer": "15"
  }
 },
 {
  "id": "sh-mat-018",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Ģeometrija: tilpumi",
  "title": "Konuss = 1/3 cilindra",
  "emoji": "🍦",
  "slides": [
   "Saldējuma konuss ar tādu pašu pamatu un augstumu kā glāze satur tieši 3× mazāk. 🍦",
   "Cilindrs: V = πr²h. Konuss: V = (1/3)πr²h. Lode: V = (4/3)πr³. Riņķa laukums: S = πr².",
   "r = 3, h = 4: cilindrs V = π · 9 · 4 = 36π, konuss V = 12π.",
   "Kļūda: likt diametru r vietā! Ja dots d = 6, tad r = 3. Vienmēr pārbaudi."
  ],
  "quiz": {
   "question": "Aprēķini lodes tilpumu, ja r = 3.",
   "options": [
    "36π",
    "12π",
    "27π",
    "108π"
   ],
   "answer": "36π"
  }
 },
 {
  "id": "sh-mat-019",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Atvasinājumi",
  "title": "Atvasinājums: pakāpe nolec lejā",
  "emoji": "📉",
  "slides": [
   "Atvasināt xⁿ var 2 sekundēs: pakāpe “nolec” priekšā un samazinās par 1. 🪂",
   "(xⁿ)′ = n · xⁿ⁻¹. (c)′ = 0. (k · f)′ = k · f′. Summu atvasina pa saskaitāmajiem.",
   "f(x) = x³ − 3x → f′(x) = 3x² − 3. f′(x) = 0 → x² = 1 → x = ±1 (ekstrēma kandidāti).",
   "Kļūda: aizmirst, ka konstantes atvasinājums ir 0, un (3x)′ = 3, nevis 3x."
  ],
  "quiz": {
   "question": "f(x) = 2x⁴. Aprēķini f′(1).",
   "options": [
    "8",
    "2",
    "6",
    "4"
   ],
   "answer": "8"
  }
 },
 {
  "id": "sh-mat-020",
  "subject": "Matemātika",
  "level": "Optimālais",
  "topic": "Nevienādības",
  "title": "Reizini ar mīnusu? Apgriez zīmi!",
  "emoji": "↕️",
  "slides": [
   "Viena darbība, kas nogāž punktus CE: dalīšana ar negatīvu skaitli. 😱",
   "Ja nevienādības abas puses reizina vai dala ar NEGATĪVU skaitli, zīme apgriežas: < kļūst par >, ≤ par ≥.",
   "−2x > 6 → x < −3 (dalām ar −2, zīme apgriežas). Pārbaude: x = −4 → 8 > 6 ✅",
   "Kvadrātnevienādība x² − 4 < 0: saknes ±2, parabola uz augšu → −2 < x < 2."
  ],
  "quiz": {
   "question": "Atrisini nevienādību −3x ≤ 12.",
   "options": [
    "x ≤ −4",
    "x ≥ −4",
    "x ≥ 4",
    "x ≤ 4"
   ],
   "answer": "x ≥ −4"
  }
 },
 {
  "id": "sh-bio-001",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Šūnas uzbūve un organoīdi",
  "title": "Kāpēc tava šūna ir kā rūpnīca?",
  "emoji": "🏭",
  "slides": [
   "Kāpēc tava šūna ir kā rūpnīca? Jo katram organoīdam ir savs darbs – tieši kā cehiem lielā ražotnē!",
   "Kodols = direktora kabinets (glabā DNS). Ribosomas = darbgaldi, kas ražo olbaltumvielas. Goldži komplekss = pakošanas un nosūtīšanas nodaļa. Mitohondriji = elektrostacija (ATP).",
   "Augu šūnā ir vēl papildu \"aprīkojums\": šūnapvalks no celulozes, hloroplasti fotosintēzei un liela centrālā vakuola.",
   "Eksāmena lamatas: baktērijām NAV kodola un mitohondriju, bet ribosomas IR! Prokarioti = bez kodola, eikarioti = ar kodolu."
  ],
  "quiz": {
   "question": "Kurš organoīds ir šūnas \"elektrostacija\", kurā veidojas ATP?",
   "options": [
    "Ribosoma",
    "Mitohondrijs",
    "Goldži komplekss",
    "Lizosoma"
   ],
   "answer": "Mitohondrijs"
  }
 },
 {
  "id": "sh-bio-002",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Fotosintēze",
  "title": "No kurienes nāk skābeklis, ko tu elpo?",
  "emoji": "🌱",
  "slides": [
   "No kurienes nāk skābeklis, ko tu elpo? Lielākā daļa pat ne no CO₂, kā domā daudzi!",
   "Fotosintēze: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Notiek hloroplastos, vajag gaismu un hlorofilu. Gaismas enerģija pārvēršas glikozes ķīmiskajā enerģijā.",
   "Iedomājies saules bateriju, kas ne tikai uzlādējas, bet arī uzreiz cep cukura konfektes. Tas ir lapas hloroplasts!",
   "Eksāmena lamatas: izdalītais O₂ rodas no ŪDENS (H₂O) šķelšanas gaismas fāzē, nevis no CO₂. CO₂ oglekļa atomi nonāk glikozē."
  ],
  "quiz": {
   "question": "No kuras vielas rodas fotosintēzē izdalītais skābeklis?",
   "options": [
    "No CO₂",
    "No H₂O",
    "No glikozes",
    "No hlorofila"
   ],
   "answer": "No H₂O"
  }
 },
 {
  "id": "sh-bio-003",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Šūnu elpošana un ATP",
  "title": "Kāpēc tu elpo? Lai šūnas uzlādētu baterijas!",
  "emoji": "🔋",
  "slides": [
   "Kāpēc tu vispār elpo? Lai tavas šūnas varētu uzlādēt mazas baterijas – ATP molekulas!",
   "Aerobā elpošana: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + enerģija (ATP). Galvenā daļa notiek mitohondrijos. Tā ir it kā fotosintēzes \"spoguļreakcija\".",
   "Bez skābekļa (anaerobi) muskuļi spēj iegūt tikai 2 ATP no glikozes un uzkrāj pienskābi – tāpēc pēc sprinta \"dedzina\" kājas.",
   "Atmiņas triks: aerobi ≈ 36–38 ATP, anaerobi = 2 ATP. Augi arī elpo – dienu un nakti! Fotosintēze elpošanu neaizstāj."
  ],
  "quiz": {
   "question": "Cik ATP molekulu šūna iegūst no vienas glikozes molekulas anaerobās sadalīšanas (glikolīzes) laikā?",
   "options": [
    "2",
    "6",
    "18",
    "38"
   ],
   "answer": "2"
  }
 },
 {
  "id": "sh-bio-004",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "DNS uzbūve un komplementaritāte",
  "title": "DNS rāvējslēdzējs: A vienmēr ar T!",
  "emoji": "🧬",
  "slides": [
   "Tava DNS ir kā rāvējslēdzējs – zobiņi der kopā tikai noteiktos pāros!",
   "Komplementaritātes princips: A–T (adenīns–timīns) un G–C (guanīns–citozīns). RNS timīna vietā ir uracils (U), tāpēc RNS: A–U.",
   "Ja DNS ir 30 % A, tad arī T = 30 %. Atlikušie 40 % dalās vienādi: G = 20 %, C = 20 %. Pāri vienmēr ir vienādos daudzumos!",
   "Eksāmena triks: \"Auto Tīrs, Gaļa Cepta\" – A–T, G–C. Un neaizmirsti: DNS ir divpavedienu, RNS – parasti viena pavediena."
  ],
  "quiz": {
   "question": "DNS molekulā 15 % nukleotīdu satur citozīnu. Cik procentu nukleotīdu satur adenīnu?",
   "options": [
    "15 %",
    "30 %",
    "35 %",
    "70 %"
   ],
   "answer": "35 %"
  }
 },
 {
  "id": "sh-bio-005",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Mitoze un mejoze",
  "title": "Mitoze kopē, mejoze sajauc!",
  "emoji": "✂️",
  "slides": [
   "Kāpēc tu neesi sava tēta klons? Paldies mejozei!",
   "Mitoze: 1 šūna → 2 identiskas šūnas ar 2n hromosomām (augšana, brūču dzīšana). Mejoze: 1 šūna → 4 dzimumšūnas ar n hromosomām, un tās visas ir atšķirīgas.",
   "Cilvēkam somatiskajās šūnās ir 46 hromosomas (2n), bet olšūnā un spermatozoīdā – 23 (n). Apaugļošanā 23 + 23 = 46. Matemātika strādā!",
   "Atmiņas triks: miTOZE – TOtāli vienādas kopijas; meJOZE – Jaunas kombinācijas (krosingovers!) un uz pusi mazāk hromosomu."
  ],
  "quiz": {
   "question": "Cik hromosomu ir cilvēka spermatozoīdā?",
   "options": [
    "46",
    "23",
    "92",
    "22"
   ],
   "answer": "23"
  }
 },
 {
  "id": "sh-bio-006",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Mendeļa likumi, monohibrīdā krustošana",
  "title": "Aa × Aa: kāpēc tieši 3 : 1?",
  "emoji": "🫛",
  "slides": [
   "Divi brūnacaini vecāki, bet bērns zilacains? Ģenētika to izskaidro ar vienu tabulu!",
   "Krustojot heterozigotus Aa × Aa, Punneta režģis dod AA, Aa, Aa, aa. Genotipi 1 : 2 : 1, fenotipi 3 : 1 (dominantā pazīme : recesīvā).",
   "Ja \"a\" = zilas acis (recesīvā), bērnam jāsaņem \"a\" no ABIEM vecākiem. Varbūtība: ½ · ½ = ¼, tātad 25 %.",
   "Eksāmena lamatas: 3 : 1 ir FENOTIPU attiecība, nevis genotipu! Un recesīvā pazīme parādās tikai homozigotā aa."
  ],
  "quiz": {
   "question": "Kāda ir varbūtība iegūt pēcnācēju ar genotipu aa, krustojot Aa × Aa?",
   "options": [
    "0 %",
    "25 %",
    "50 %",
    "75 %"
   ],
   "answer": "25 %"
  }
 },
 {
  "id": "sh-bio-007",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Enzīmi",
  "title": "Enzīms = atslēga, kas der tikai vienai slēdzenei",
  "emoji": "🔑",
  "slides": [
   "Kāpēc augsta temperatūra var būt bīstama tavām šūnām? Tā sabojā enzīmus!",
   "Enzīmi ir bioloģiskie katalizatori – olbaltumvielas, kas paātrina reakcijas, pazeminot aktivācijas enerģiju. Pašas reakcijā netiek patērētas.",
   "Modelis \"atslēga–slēdzene\": substrāts der tikai konkrētā enzīma aktīvajā centrā. Amilāze šķeļ cieti, bet olbaltumvielas neaiztiek.",
   "Lamatas: virs optimālās temperatūras (cilvēkam ~37 °C) enzīms denaturējas un vairs nedarbojas. Arī pH ir svarīgs – pepsīns kuņģī strādā pie pH ~2!"
  ],
  "quiz": {
   "question": "Kas notiek ar cilvēka enzīmu, ja temperatūra krietni pārsniedz optimālo?",
   "options": [
    "Tas strādā vēl ātrāk",
    "Tas denaturējas un zaudē aktivitāti",
    "Tas pārvēršas substrātā",
    "Nekas nemainās"
   ],
   "answer": "Tas denaturējas un zaudē aktivitāti"
  }
 },
 {
  "id": "sh-bio-008",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Imunitāte",
  "title": "Vakcīna = treniņš tavai imūnsistēmai",
  "emoji": "💉",
  "slides": [
   "Kā tavs ķermenis atceras slimību, ko slimoji pirms 10 gadiem? Atmiņas šūnas!",
   "B limfocīti ražo antivielas, kas saistās ar konkrētu antigēnu. T limfocīti iznīcina inficētas šūnas un koordinē imūnatbildi. Pēc slimības paliek atmiņas šūnas.",
   "Vakcīna ir kā mācību trauksme: imūnsistēma iepazīst novājinātu vai daļēju antigēnu un izveido atmiņu, neriskējot ar īstu slimību.",
   "Lamatas: vakcīna = mākslīgā AKTĪVĀ imunitāte, serums (gatavas antivielas) = PASĪVĀ. Un antibiotikas pret vīrusiem nedarbojas!"
  ],
  "quiz": {
   "question": "Kāda veida imunitāti veido vakcinācija?",
   "options": [
    "Iedzimto imunitāti",
    "Mākslīgo aktīvo imunitāti",
    "Mākslīgo pasīvo imunitāti",
    "Dabisko pasīvo imunitāti"
   ],
   "answer": "Mākslīgo aktīvo imunitāti"
  }
 },
 {
  "id": "sh-bio-009",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Ekoloģija, barības ķēdes un enerģijas plūsma",
  "title": "Kāpēc nav vilku lielāku par mežu? 10 % likums!",
  "emoji": "🐺",
  "slides": [
   "Kāpēc pasaulē ir tik maz lielo plēsēju? Jo enerģija pa barības ķēdi \"izkūp\"!",
   "10 % likums: uz nākamo trofisko līmeni pāriet tikai ~10 % enerģijas. Pārējais aiziet elpošanai, siltumam un nesagremotās atliekās.",
   "Ja augi uzkrāj 10 000 kJ: zaķi saņem 1 000 kJ, lapsa 100 kJ, ērglis tikai 10 kJ. Tāpēc ķēdēs reti ir vairāk par 4–5 posmiem.",
   "Lamatas: enerģija plūst VIENĀ virzienā un netiek atkārtoti izmantota, bet vielas (C, N) aprit cikliski. Ķēde vienmēr sākas ar producentu!"
  ],
  "quiz": {
   "question": "Producenti uzkrāj 50 000 kJ. Cik enerģijas saņems 2. kārtas konsumenti pēc 10 % likuma?",
   "options": [
    "5 000 kJ",
    "500 kJ",
    "50 kJ",
    "5 kJ"
   ],
   "answer": "500 kJ"
  }
 },
 {
  "id": "sh-bio-010",
  "subject": "Bioloģija",
  "level": "Optimālais",
  "topic": "Evolūcija un dabiskā izlase",
  "title": "Žirafe nestiepa kaklu – izlase to izvēlējās!",
  "emoji": "🦒",
  "slides": [
   "Vai žirafe izstiepa kaklu, sniedzoties pēc lapām? NĒ! Tā ir slavenākā eksāmena kļūda.",
   "Darvina dabiskā izlase: populācijā ir iedzimta mainība → organismu ir vairāk, nekā vide spēj uzturēt → izdzīvo un vairojas piemērotākie → to gēni izplatās.",
   "Piemērs: bērzu sprīžmetis. Rūpniecības laikā kvēpos tumšie tauriņi bija mazāk pamanāmi putniem, tāpēc tumšo formu populācijā kļuva vairāk.",
   "Lamatas: evolucionē POPULĀCIJAS, nevis atsevišķi indivīdi. Dzīves laikā iegūtās pazīmes (Lamarka ideja) netiek mantotas."
  ],
  "quiz": {
   "question": "Kas evolūcijas gaitā mainās dabiskās izlases rezultātā?",
   "options": [
    "Atsevišķa indivīda gēni dzīves laikā",
    "Alēļu biežums populācijā",
    "Tikai ārējais izskats bez gēnu izmaiņām",
    "Organisma iegūtās traumas"
   ],
   "answer": "Alēļu biežums populācijā"
  }
 },
 {
  "id": "sh-kim-001",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Atoma uzbūve un periodiskā tabula",
  "title": "Periodiskā tabula ir karte, nevis saraksts!",
  "emoji": "🗺️",
  "slides": [
   "Periodiskā tabula ir kā GPS – zinot elementa adresi, tu zini tā uzbūvi!",
   "Kārtas skaitlis Z = protonu skaits = elektronu skaits atomā. Neitronu skaits = A − Z. Perioda numurs = elektronu slāņu skaits. A grupas numurs = ārējo elektronu skaits.",
   "Piemērs: ³⁵Cl – 17 protoni, 35 − 17 = 18 neitroni, 3 elektronu slāņi, 7 ārējie elektroni. Tāpēc hlors kāro 1 elektronu!",
   "Lamatas: relatīvā atommasa nav protonu skaits! Metāliskās īpašības pastiprinās uz leju grupā un pa kreisi periodā."
  ],
  "quiz": {
   "question": "Cik neitronu ir atomā ²³Na (Z = 11)?",
   "options": [
    "11",
    "12",
    "23",
    "34"
   ],
   "answer": "12"
  }
 },
 {
  "id": "sh-kim-002",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Ķīmiskā saite",
  "title": "Jonu vai kovalentā saite? Izšķir 3 sekundēs!",
  "emoji": "🤝",
  "slides": [
   "Kāpēc sāls kūst pie 801 °C, bet ledus jau pie 0 °C? Atbilde – ķīmiskās saites veids!",
   "Jonu saite: metāls + nemetāls (NaCl) – elektroni pāriet. Kovalentā polārā: dažādi nemetāli (H₂O, HCl). Kovalentā nepolārā: vienādi nemetāli (Cl₂, O₂). Metāliskā: metālos (Cu, Fe).",
   "Jonu saite ir kā dāvana – Na atdod elektronu Cl. Kovalentā ir kā kopīga pica – atomi dala elektronu pāri. Polārā – viens apēd lielāku daļu.",
   "Ātrais triks: Metāls + Nemetāls = jonu. Divi vienādi nemetāli = nepolārā. Divi dažādi nemetāli = polārā kovalentā."
  ],
  "quiz": {
   "question": "Kāda ķīmiskā saite ir HCl molekulā?",
   "options": [
    "Jonu saite",
    "Kovalentā polārā saite",
    "Kovalentā nepolārā saite",
    "Metāliskā saite"
   ],
   "answer": "Kovalentā polārā saite"
  }
 },
 {
  "id": "sh-kim-003",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Vielas daudzums, mols un molārā masa",
  "title": "Mols – ķīmiķa \"ducis\", tikai ĻOTI liels",
  "emoji": "🥚",
  "slides": [
   "Ja ducis ir 12 olas, tad mols ir 6,02 · 10²³ daļiņu. Ķīmiķi vienkārši skaita lielos iepakojumos!",
   "Formula: n = m / M. Molāro masu M saskaiti no tabulas: M(H₂O) = 2 · 1 + 16 = 18 g/mol. M(CO₂) = 12 + 2 · 16 = 44 g/mol.",
   "36 g ūdens: n = 36 / 18 = 2 mol. Molekulu skaits N = n · Nₐ = 2 · 6,02 · 10²³ ≈ 1,2 · 10²⁴. Glāzē ir vairāk molekulu nekā zvaigžņu redzamajā Visumā!",
   "Lamatas: neaizmirsti indeksus! O₂ molārā masa ir 32 g/mol, nevis 16. Un mērvienības: g, g/mol, mol."
  ],
  "quiz": {
   "question": "Cik molu ir 88 g CO₂?",
   "options": [
    "1 mol",
    "2 mol",
    "4 mol",
    "0,5 mol"
   ],
   "answer": "2 mol"
  }
 },
 {
  "id": "sh-kim-004",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Ķīmisko reakciju vienādojumi",
  "title": "Atomi nepazūd – izlīdzini kā profs!",
  "emoji": "⚖️",
  "slides": [
   "Ķīmiskā reakcija ir kā LEGO: kluči tiek pārbūvēti, bet neviens nepazūd!",
   "Masas nezūdamības likums: katra elementa atomu skaitam abās pusēs jābūt vienādam. Maini tikai koeficientus priekšā, NEKAD indeksus formulā!",
   "Metāna degšana: CH₄ + 2O₂ → CO₂ + 2H₂O. Pārbaude: C 1=1, H 4=4, O 4=2+2. Viss sakrīt!",
   "Triks: vispirms izlīdzini metālus, tad nemetālus, H un O atstāj beigām. Ja H₂O pārvērt par H₂O₂, tā jau ir cita viela – peroksīds!"
  ],
  "quiz": {
   "question": "Kādi koeficienti izlīdzina vienādojumu: Al + O₂ → Al₂O₃?",
   "options": [
    "2, 3, 1",
    "4, 3, 2",
    "2, 1, 1",
    "4, 2, 2"
   ],
   "answer": "4, 3, 2"
  }
 },
 {
  "id": "sh-kim-005",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Skābes, bāzes un pH",
  "title": "pH 3 nav \"mazliet\" skābāks par pH 5!",
  "emoji": "🍋",
  "slides": [
   "Citronu sula pH 2, ūdens pH 7, ziepes pH ~10. Bet vai zini, cik reizes katrs solis ir svarīgs?",
   "pH skala: < 7 skāba vide, = 7 neitrāla, > 7 bāziska. pH = −lg[H⁺]. Ja [H⁺] = 10⁻³ mol/L, tad pH = 3.",
   "Skala ir logaritmiska: katra vienība = 10 reizes. pH 3 šķīdumā H⁺ jonu ir 100 reizes vairāk nekā pH 5 šķīdumā!",
   "Lamatas: mazāks pH = SKĀBĀKS. Indikatori: fenolftaleīns bāzē kļūst aveņsarkans, skābē bezkrāsains. Neitralizācija: skābe + bāze → sāls + H₂O."
  ],
  "quiz": {
   "question": "Cik reizes H⁺ jonu koncentrācija šķīdumā ar pH 2 ir lielāka nekā šķīdumā ar pH 4?",
   "options": [
    "2 reizes",
    "20 reizes",
    "100 reizes",
    "1000 reizes"
   ],
   "answer": "100 reizes"
  }
 },
 {
  "id": "sh-kim-006",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Oksidēšanās-reducēšanās reakcijas",
  "title": "Kurš atdod, kurš ņem? Redoksa drāma!",
  "emoji": "⚡",
  "slides": [
   "Ķīmijā arī ir zagļi un upuri – tos sauc par oksidētājiem un reducētājiem!",
   "Oksidēšanās = elektronu atdošana (oksidēšanas pakāpe pieaug). Reducēšanās = elektronu pievienošana (pakāpe samazinās). Abi procesi notiek vienlaikus.",
   "Zn + CuSO₄ → ZnSO₄ + Cu: Zn⁰ → Zn²⁺ atdod 2e⁻ (oksidējas, ir reducētājs), Cu²⁺ → Cu⁰ pievieno 2e⁻ (reducējas, ir oksidētājs). Cinks \"nozog\" vara vietu!",
   "Lamatas: reducētājs PATS oksidējas! Triks: \"Oksidētājs Ņem\" (ON) – oksidētājs elektronus pieņem, reducētājs atdod."
  ],
  "quiz": {
   "question": "Reakcijā Zn + CuSO₄ → ZnSO₄ + Cu cinks ir…",
   "options": [
    "oksidētājs, jo pievieno elektronus",
    "reducētājs, jo atdod elektronus",
    "oksidētājs, jo atdod elektronus",
    "nemaina oksidēšanas pakāpi"
   ],
   "answer": "reducētājs, jo atdod elektronus"
  }
 },
 {
  "id": "sh-kim-007",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Ķīmiskās reakcijas ātrums",
  "title": "Kāpēc ledusskapis glābj pienu? Reakcijas ātrums!",
  "emoji": "🧊",
  "slides": [
   "Kāpēc piens ledusskapī saglabājas ilgāk? Jo aukstumā reakcijas notiek lēnāk!",
   "Ātrumu palielina: augstāka temperatūra, lielāka koncentrācija, lielāka saskares virsma (smalcināta viela), katalizators. Gāzēm – arī lielāks spiediens.",
   "Van 't Hofa likums: paaugstinot temperatūru par 10 °C, ātrums pieaug 2–4 reizes. Cukura pūderis izšķīst ātrāk nekā cukura gabaliņš – lielāka virsma!",
   "Lamatas: katalizators pazemina aktivācijas enerģiju, bet pats reakcijā NETIEK patērēts un nemaina līdzsvara stāvokli – tikai ātrāk to sasniedz."
  ],
  "quiz": {
   "question": "Kā katalizators paātrina reakciju?",
   "options": [
    "Palielina reaģentu masu",
    "Pazemina aktivācijas enerģiju",
    "Paaugstina temperatūru",
    "Pats pilnībā sadalās reakcijā"
   ],
   "answer": "Pazemina aktivācijas enerģiju"
  }
 },
 {
  "id": "sh-kim-008",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Ķīmiskais līdzsvars (Le Šateljē princips)",
  "title": "Līdzsvars ir spītīgs – tas pretojas pārmaiņām!",
  "emoji": "🎢",
  "slides": [
   "Iedomājies spītīgu draugu: lai ko tu darītu, viņš dara pretējo. Tāds ir ķīmiskais līdzsvars!",
   "Le Šateljē princips: ja līdzsvara sistēmu ietekmē, līdzsvars nobīdās virzienā, kas šo ietekmi mazina. Pievieno vielu – sistēma to patērē.",
   "N₂ + 3H₂ ⇌ 2NH₃ (eksotermiska). Pa kreisi 4 mol gāzu, pa labi 2. Palielinot spiedienu → pa labi (mazāk gāzu). Paaugstinot temperatūru → pa kreisi.",
   "Lamatas: katalizators līdzsvaru NEnobīda! Spiediens ietekmē tikai tad, ja gāzu molu skaits abās pusēs atšķiras."
  ],
  "quiz": {
   "question": "Kurā virzienā nobīdīsies līdzsvars N₂ + 3H₂ ⇌ 2NH₃, palielinot spiedienu?",
   "options": [
    "Pa labi, uz NH₃ veidošanos",
    "Pa kreisi, uz N₂ un H₂ veidošanos",
    "Nenobīdīsies",
    "Atkarīgs no katalizatora"
   ],
   "answer": "Pa labi, uz NH₃ veidošanos"
  }
 },
 {
  "id": "sh-kim-009",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Šķīdumi un masas daļa",
  "title": "20 g sāls + 180 g ūdens ≠ 20 % šķīdums!",
  "emoji": "🧂",
  "slides": [
   "Iebēri 20 g sāls 180 g ūdens. Cik procentīgs ir šķīdums? Ja teici 20 % – tu iekriti lamatās!",
   "Masas daļa: w = m(vielas) / m(šķīduma) · 100 %. Šķīduma masa = izšķīdinātā viela + šķīdinātājs.",
   "Šeit m(šķīduma) = 20 + 180 = 200 g. w = 20 / 200 · 100 % = 10 %. Tā ir kā picas daļa: rēķini no VISAS picas, ne tikai no mīklas.",
   "Lamatas: dalīt ar ūdens masu ir kļūda nr. 1! Atšķaidot ar ūdeni, vielas masa paliek tā pati, mainās tikai šķīduma masa."
  ],
  "quiz": {
   "question": "Cik liela ir NaCl masas daļa šķīdumā, ja 15 g NaCl izšķīdināti 135 g ūdens?",
   "options": [
    "10 %",
    "11,1 %",
    "15 %",
    "90 %"
   ],
   "answer": "10 %"
  }
 },
 {
  "id": "sh-kim-010",
  "subject": "Ķīmija",
  "level": "Optimālais",
  "topic": "Organiskā ķīmija: ogļūdeņraži un funkcionālās grupas",
  "title": "Met, Et, Prop, But – organikas alfabēts!",
  "emoji": "🛢️",
  "slides": [
   "Kā nosaukt organisko vielu, neko neatceroties no galvas? Iemācies 4 zilbes!",
   "Alkāni: CₙH₂ₙ₊₂, tikai vienkāršās saites. Metāns CH₄, etāns C₂H₆, propāns C₃H₈, butāns C₄H₁₀. Alkēni CₙH₂ₙ (dubultsaite), alkīni CₙH₂ₙ₋₂ (trīskāršā saite).",
   "Funkcionālā grupa ir kā molekulas \"profesija\": −OH → spirti (etanols C₂H₅OH), −COOH → karbonskābes (etiķskābe CH₃COOH), −CHO → aldehīdi.",
   "Triks: \"Mana Ezīte Pērk Bulciņas\" – met, et, prop, but (1–4 C). Galotne -āns = alkāns, -ēns = alkēns, -īns = alkīns."
  ],
  "quiz": {
   "question": "Kurai ogļūdeņražu klasei pieder viela C₃H₆?",
   "options": [
    "Alkāniem",
    "Alkēniem",
    "Alkīniem",
    "Spirtiem"
   ],
   "answer": "Alkēniem"
  }
 },
 {
  "id": "sh-fiz-001",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Ņūtona likumi",
  "title": "Kāpēc smagu skapi grūti iekustināt?",
  "emoji": "🏋️",
  "slides": [
   "Kāpēc tukšu ratiņu veikalā iestumt ir viegli, bet pilnu – grūti? Ņūtona 2. likums!",
   "F = m · a. Paātrinājums ir tieši proporcionāls kopspēkam un apgriezti proporcionāls masai. Spēka mērvienība: 1 N = 1 kg · m/s².",
   "Lai 1000 kg auto paātrinātos ar 2 m/s², vajag 1000 · 2 = 2000 N kopspēku. Divreiz smagākam auto – divreiz lielāku spēku.",
   "Lamatas: F ir KOPSPĒKS (visu spēku vektoru summa)! 3. likums: darbība = pretdarbība, bet tie spēki pielikti DAŽĀDIEM ķermeņiem, tāpēc nekompensējas."
  ],
  "quiz": {
   "question": "Kāds kopspēks jāpieliek 5 kg ķermenim, lai tas iegūtu paātrinājumu 4 m/s²?",
   "options": [
    "1,25 N",
    "9 N",
    "20 N",
    "40 N"
   ],
   "answer": "20 N"
  }
 },
 {
  "id": "sh-fiz-002",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Vienmērīgi paātrināta kustība, brīvā krišana",
  "title": "Nomet telefonu: cik ātri tas krīt pēc 3 s?",
  "emoji": "📱",
  "slides": [
   "Telefons izslīd no rokas tiltā. Cik ātri tas lido pēc 3 sekundēm? Ātrāk, nekā domā!",
   "Bez sākuma ātruma: v = g · t, s = g · t² / 2. Brīvās krišanas paātrinājums g ≈ 10 m/s² (precīzāk 9,8 m/s²).",
   "Pēc 3 s: v = 10 · 3 = 30 m/s (108 km/h!). Nokritis s = 10 · 3² / 2 = 45 m. Ceļš aug ar laika KVADRĀTU.",
   "Lamatas: bez gaisa pretestības smaga un viegla bumba krīt vienlīdz ātri – masa formulā neparādās! Un 1 m/s = 3,6 km/h."
  ],
  "quiz": {
   "question": "Ķermenis brīvi krīt no miera stāvokļa 2 s (g = 10 m/s²). Kādu ceļu tas veic?",
   "options": [
    "10 m",
    "20 m",
    "40 m",
    "5 m"
   ],
   "answer": "20 m"
  }
 },
 {
  "id": "sh-fiz-003",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Mehāniskās enerģijas nezūdamība",
  "title": "Amerikāņu kalniņi = enerģijas maiņas punkts",
  "emoji": "🎢",
  "slides": [
   "Kāpēc amerikāņu kalniņu vagons zemākajā punktā lido visātrāk? Enerģija nekur nepazūd!",
   "Potenciālā enerģija Eₚ = m · g · h, kinētiskā Eₖ = m · v² / 2. Bez berzes kopējā mehāniskā enerģija paliek nemainīga: Eₚ pārvēršas Eₖ un otrādi.",
   "Krītot no 5 m: m·g·h = m·v²/2 → v = √(2 · g · h) = √(2 · 10 · 5) = 10 m/s. Masa saīsinās – vienalga, vai krīt zirnis vai ķieģelis!",
   "Lamatas: ja ir berze, daļa enerģijas pārvēršas siltumā, nevis \"pazūd\". Neaizmirsti kvadrātu: divreiz lielāks ātrums = 4× lielāka Eₖ."
  ],
  "quiz": {
   "question": "Kā mainās ķermeņa kinētiskā enerģija, ja tā ātrums palielinās 3 reizes?",
   "options": [
    "Palielinās 3 reizes",
    "Palielinās 6 reizes",
    "Palielinās 9 reizes",
    "Nemainās"
   ],
   "answer": "Palielinās 9 reizes"
  }
 },
 {
  "id": "sh-fiz-004",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Impulss un impulsa nezūdamības likums",
  "title": "Kāpēc šautene atsitas pret plecu?",
  "emoji": "🎱",
  "slides": [
   "Kāpēc šautene \"iesper\" plecā, un kā raķete lido tukšā kosmosā? Impulsa nezūdamība!",
   "Impulss p = m · v (kg·m/s), tas ir vektors. Noslēgtā sistēmā kopējais impulss pirms un pēc mijiedarbības ir vienāds.",
   "2 kg ratiņi ar 3 m/s ietriecas stāvošos 1 kg ratiņos un salīp: 2 · 3 = (2 + 1) · v → v = 2 m/s. Impulss saglabājās – 6 kg·m/s abos gadījumos.",
   "Lamatas: impulsam ir virziens! Pretējās kustības ātrumu ņem ar mīnusa zīmi. Neelastīgā sadursmē impulss saglabājas, bet kinētiskā enerģija – ne."
  ],
  "quiz": {
   "question": "Kāds ir 0,5 kg bumbas impulss, ja tās ātrums ir 8 m/s?",
   "options": [
    "4 kg·m/s",
    "16 kg·m/s",
    "8,5 kg·m/s",
    "0,0625 kg·m/s"
   ],
   "answer": "4 kg·m/s"
  }
 },
 {
  "id": "sh-fiz-005",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Oma likums",
  "title": "Strāva = ūdens caurulē. Oma likums 30 sekundēs",
  "emoji": "💡",
  "slides": [
   "Elektrība ir kā ūdens caurulē – un Oma likums ir tās vienīgais noteikums, kas jāzina no galvas!",
   "I = U / R. Spriegums U (V) = ūdens spiediens, strāvas stiprums I (A) = plūsma, pretestība R (Ω) = caurules šaurums.",
   "Lampiņai pievadīti 12 V, tās pretestība 4 Ω: I = 12 / 4 = 3 A. Divreiz lielāka pretestība → divreiz mazāka strāva.",
   "Triks – trijstūris U virsū, I un R apakšā: aizsedz meklējamo! Jauda P = U · I. Lamatas: mA → A (dalīt ar 1000) un kΩ → Ω (reizināt ar 1000)."
  ],
  "quiz": {
   "question": "Caur rezistoru ar pretestību 20 Ω plūst 0,5 A strāva. Kāds ir spriegums tā galos?",
   "options": [
    "10 V",
    "40 V",
    "20,5 V",
    "0,025 V"
   ],
   "answer": "10 V"
  }
 },
 {
  "id": "sh-fiz-006",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Virknes un paralēlais slēgums",
  "title": "Virkne vai paralēle? Ziemassvētku lampiņu noslēpums",
  "emoji": "🎄",
  "slides": [
   "Kāpēc vecām eglītes virtenēm, izdegot vienai spuldzītei, nodzisa VISAS? Virknes slēgums!",
   "Virknes slēgums: R = R₁ + R₂, strāva visur vienāda, spriegumi summējas. Paralēlais: 1/R = 1/R₁ + 1/R₂, spriegums vienāds, strāvas summējas.",
   "2 Ω + 3 Ω virknē = 5 Ω. Bet 6 Ω un 3 Ω paralēli: R = 6 · 3 / (6 + 3) = 2 Ω. Mājas kontaktligzdas ir slēgtas paralēli – katra strādā neatkarīgi.",
   "Lamatas: paralēlā slēguma kopējā pretestība VIENMĒR mazāka par mazāko atsevišķo! Divi vienādi R paralēli = R / 2."
  ],
  "quiz": {
   "question": "Divi 10 Ω rezistori saslēgti paralēli. Kāda ir kopējā pretestība?",
   "options": [
    "20 Ω",
    "10 Ω",
    "5 Ω",
    "0,2 Ω"
   ],
   "answer": "5 Ω"
  }
 },
 {
  "id": "sh-fiz-007",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Viļņi un skaņa",
  "title": "Kāpēc pērkons atnāk vēlāk par zibeni?",
  "emoji": "🔊",
  "slides": [
   "Zibens uzplaiksnī, un tikai pēc dažām sekundēm dārd pērkons. Kāpēc? Skaņa ir lēna!",
   "Viļņa formula: v = λ · f. λ – viļņa garums (m), f – frekvence (Hz), v – izplatīšanās ātrums. Skaņa gaisā ≈ 340 m/s, gaisma ≈ 300 000 km/s.",
   "Ja skaņas frekvence ir 680 Hz, tās viļņa garums gaisā: λ = 340 / 680 = 0,5 m. Augstāks tonis = lielāka frekvence = īsāks vilnis.",
   "Lamatas: skaņa ir garenvilnis un vakuumā NEizplatās (kosmosā klusums!). Pārejot citā vidē, frekvence nemainās, mainās ātrums un viļņa garums."
  ],
  "quiz": {
   "question": "Kāda ir skaņas frekvence, ja tās viļņa garums gaisā ir 0,34 m (v = 340 m/s)?",
   "options": [
    "100 Hz",
    "340 Hz",
    "1000 Hz",
    "115,6 Hz"
   ],
   "answer": "1000 Hz"
  }
 },
 {
  "id": "sh-fiz-008",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Gaismas laušana",
  "title": "Kāpēc karote glāzē izskatās salauzta?",
  "emoji": "🥄",
  "slides": [
   "Ieliec karoti ūdens glāzē – tā izskatās salūzusi! Vainīga gaismas laušana.",
   "Gaisma dažādās vidēs izplatās ar dažādu ātrumu. Laušanas koeficients n = c / v. Pārejot optiski blīvākā vidē, stars lūst uz perpendikula (normāles) pusi.",
   "Stiklam n ≈ 1,5, tātad gaisma tajā kustas ar v = 3 · 10⁸ / 1,5 = 2 · 10⁸ m/s. Kā mašīna, kas iebrauc smiltīs ar vienu riteni un pagriežas.",
   "Lamatas: leņķus mēra no NORMĀLES, nevis no virsmas! Pilnā iekšējā atstarošana iespējama tikai, gaismai ejot no blīvākas vides uz mazāk blīvu (optiskās šķiedras)."
  ],
  "quiz": {
   "question": "Kāds ir gaismas ātrums vidē, kuras laušanas koeficients ir 2 (c = 3 · 10⁸ m/s)?",
   "options": [
    "6 · 10⁸ m/s",
    "1,5 · 10⁸ m/s",
    "3 · 10⁸ m/s",
    "2 · 10⁸ m/s"
   ],
   "answer": "1,5 · 10⁸ m/s"
  }
 },
 {
  "id": "sh-fiz-009",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Siltuma daudzums un īpatnējā siltumietilpība",
  "title": "Kāpēc jūra vakarā ir siltāka par smiltīm?",
  "emoji": "🌊",
  "slides": [
   "Dienā smiltis dedzina pēdas, bet vakarā ūdens ir siltāks. Kāpēc? Ūdens ir siltuma \"krājkase\"!",
   "Q = c · m · Δt. c – īpatnējā siltumietilpība: ūdenim 4200 J/(kg·°C) – viena no lielākajām. Tas lēni uzsilst un lēni atdziest.",
   "Lai 2 kg ūdens sasildītu par 10 °C: Q = 4200 · 2 · 10 = 84 000 J = 84 kJ. Tikpat siltuma smiltis sasildītu daudzkārt vairāk!",
   "Lamatas: Δt ir temperatūru STARPĪBA, nevis beigu temperatūra! Kušanai Q = λ · m, iztvaikošanai Q = L · m – tad temperatūra nemainās."
  ],
  "quiz": {
   "question": "Cik siltuma vajag, lai 1 kg ūdens sasildītu no 20 °C līdz 70 °C? (c = 4200 J/(kg·°C))",
   "options": [
    "210 kJ",
    "84 kJ",
    "294 kJ",
    "4,2 kJ"
   ],
   "answer": "210 kJ"
  }
 },
 {
  "id": "sh-fiz-010",
  "subject": "Fizika",
  "level": "Optimālais",
  "topic": "Radioaktivitāte un pussabrukšanas periods",
  "title": "Pussabrukšana: katru reizi – uz pusi!",
  "emoji": "☢️",
  "slides": [
   "Kā zinātnieki nosaka, cik veca ir mūmija? Ar radioaktīvo \"pulksteni\"!",
   "Pussabrukšanas periods T – laiks, kurā sabrūk puse no radioaktīvajiem kodoliem. Atlikušais daudzums: N = N₀ / 2ⁿ, kur n = t / T.",
   "Ir 80 g izotopa, T = 5 dienas. Pēc 15 dienām (3 periodi): 80 → 40 → 20 → 10 g. Kā pica, ko katru reizi dalīsi uz pusi ar draugu.",
   "Lamatas: pēc 2 periodiem NEsabrūk viss – paliek ¼! α starojums = He kodols (apstādina papīrs), β = elektrons, γ = elektromagnētiskais vilnis (caurlaidīgākais)."
  ],
  "quiz": {
   "question": "Izotopa pussabrukšanas periods ir 3 stundas. Cik daļa no sākotnējā daudzuma paliks pēc 9 stundām?",
   "options": [
    "1/3",
    "1/8",
    "1/9",
    "1/6"
   ],
   "answer": "1/8"
  }
 },
 {
  "id": "sh-lv-001",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Komati: divdabja teiciens",
  "title": "-dams un -ot: kur slēpjas komati?",
  "emoji": "✂️",
  "slides": [
   "Stop! Viena no biežākajām komatu kļūdām CE: divdabja teiciens. Ja redzi divdabi ar -dams, -dama vai -ot un tam pievienotus vārdus – gatavo komatus!",
   "Likums: divdabja teicienu ar -dams/-dama/-ot atdala ar komatiem. Ja tas ir teikuma vidū – ar DIVIEM komatiem: pirms un pēc.",
   "Piemēri: Jānis, skatīdamies pa logu, dzēra tēju. / Smaidot skolēniem, skolotāja atvēra grāmatu.",
   "Biežākā kļūda: ieliek pirmo komatu, aizmirst otro. Triks: izmet teicienu. Ja paliek pilns teikums (Jānis dzēra tēju), abas ‘griezuma vietas’ = abi komati!"
  ],
  "quiz": {
   "question": "Kurā teikumā komati ir pareizi?",
   "options": [
    "Meitene, dziedādama dziesmu, gāja uz skolu.",
    "Meitene dziedādama dziesmu, gāja uz skolu.",
    "Meitene, dziedādama dziesmu gāja uz skolu."
   ],
   "answer": "Meitene, dziedādama dziesmu, gāja uz skolu."
  }
 },
 {
  "id": "sh-lv-002",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Līdzskaņu mija",
  "title": "Lāču vai lācu? Līdzskaņu mija ātri",
  "emoji": "🐻",
  "slides": [
   "Lācis → lāču, brālis → brāļu, upe → upju. Kāpēc burti pēkšņi mainās? Tā ir līdzskaņu mija – un CE to noteikti pārbauda!",
   "Kur meklēt: 2., 5. un 6. deklinācijas daudzskaitļa ģenitīvā (2. deklinācijā arī vienskaitļa ģenitīvā: brālis → brāļa).",
   "Pāri: s→š, z→ž, c→č, t→š, d→ž, l→ļ, n→ņ, p→pj, b→bj, m→mj, v→vj. Puse → pušu, roze → rožu, sirds → siržu, egle → egļu, zivs → zivju.",
   "Izņēmumi bez mijas – iekalt! acs → acu, auss → ausu, balss → balsu, valsts → valstu, zoss → zosu, viesis → viesa, tētis → tēta.",
   "Triks: saki skaļi ‘daudz…’: daudz lāču, daudz zivju, daudz siržu. Ja vārds ir izņēmumu sarakstā – miju neliec!"
  ],
  "quiz": {
   "question": "Kura forma ir pareiza?",
   "options": [
    "daudz valstju",
    "daudz valstu",
    "daudz valšu"
   ],
   "answer": "daudz valstu"
  }
 },
 {
  "id": "sh-lv-003",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Garumzīmes",
  "title": "Kāzas vai kazas? Viena svītriņa maina visu",
  "emoji": "🐐",
  "slides": [
   "Uz kāzām vai uz kazām? 🐐 Garumzīme nav rotājums – tā maina vārda nozīmi un formu!",
   "Nozīmes pāri: lapa (kokam) – lāpa (uguns), pile (lāse) – pīle (putns), kazas (dzīvnieki) – kāzas (svinības).",
   "Formas: ‘Es esmu mājās’ (kur? – lokatīvs) ≠ ‘Tās ir manas mājas’ (nominatīvs). Viens burts – cits locījums!",
   "Triks: jautā ‘kur?’. Sieviešu dzimtes vārdiem lokatīvā galotne ir gara: skolā, upē, zivī, mājās, Rīgā. Kļūda ‘esmu mājas’ ir CE klasika!"
  ],
  "quiz": {
   "question": "Kurā teikumā viss uzrakstīts pareizi?",
   "options": [
    "Brīvdienās paliksim mājas.",
    "Brīvdienās paliksim mājās.",
    "Brīvdienas paliksim mājās."
   ],
   "answer": "Brīvdienās paliksim mājās."
  }
 },
 {
  "id": "sh-lv-004",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Tēlainās izteiksmes līdzekļi",
  "title": "Metafora vai salīdzinājums? Atšķir 5 sekundēs",
  "emoji": "🎨",
  "slides": [
   "CE dzejolis + jautājums ‘Nosaki tēlainās izteiksmes līdzekli’. Panika? Nē – tev ir 5 atslēgas! 🔑",
   "Salīdzinājums – ar ‘kā’, ‘it kā’, ‘līdzīgi’: acis kā ezeri. Metafora – slēpts salīdzinājums BEZ ‘kā’: acu ezeri, laika upe.",
   "Personifikācija – nedzīvais dzīvo: vējš dzied, koki čukst. Epitets – tēlains apzīmētājs: sudrabaina balss. Hiperbola – pārspīlējums: simtreiz teicu!",
   "Slazds: ‘Viņš skrēja kā vējš’ nav metafora – ir ‘kā’, tātad salīdzinājums! Un nosauc ne tikai līdzekli, bet paskaidro, ko tas tekstā izsaka."
  ],
  "quiz": {
   "question": "‘Koki čukst vakara vējā.’ Kāds tēlainās izteiksmes līdzeklis?",
   "options": [
    "Salīdzinājums",
    "Personifikācija",
    "Hiperbola",
    "Epitets"
   ],
   "answer": "Personifikācija"
  }
 },
 {
  "id": "sh-lv-005",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Esejas struktūra",
  "title": "Eseja, kas nesabrūk: trīsstāvu māja",
  "emoji": "🏠",
  "slides": [
   "Laba eseja ir kā māja: pamati, sienas, jumts. Ja kāds stāvs trūkst – viss sabrūk (un punkti arī). 🏚️",
   "Ievads = pamati: ievadi tēmā un formulē savu TĒZI – galveno domu, ko pierādīsi. Bez tēzes eseja ir tikai stāstiņš.",
   "Iztirzājums = sienas: katrā rindkopā viens arguments + piemērs (no literatūras, vēstures, dzīves) + mini secinājums, kas atgriežas pie tēzes.",
   "Nobeigums = jumts: apkopo argumentus un apstiprini tēzi citiem vārdiem. Kļūda: nobeigumā ievest jaunu argumentu. Triks: T-A-P-S – Tēze, Arguments, Piemērs, Secinājums."
  ],
  "quiz": {
   "question": "Kas obligāti jāformulē esejas ievadā?",
   "options": [
    "Visi piemēri",
    "Tēze – galvenā doma",
    "Jauns arguments",
    "Tikai citāts"
   ],
   "answer": "Tēze – galvenā doma"
  }
 },
 {
  "id": "sh-lv-006",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Komats pirms ‘un’",
  "title": "Komats pirms ‘un’? Jā, dažreiz VAJAG!",
  "emoji": "⚠️",
  "slides": [
   "Skolā dzirdēji: ‘Pirms un komatu neliek!’ Tā ir tikai puse patiesības. CE šo slazdu mīl! 😈",
   "NELIEK: ja ‘un’ saista vienlīdzīgus teikuma locekļus. Anna pērk maizi un pienu. Mēs dziedājām un dejojām.",
   "LIEK: ja ‘un’ saista divas patstāvīgas daļas – katrai savs teikuma priekšmets un izteicējs. Lija lietus, un vējš gaudoja.",
   "Triks: sadali pie ‘un’. Ja abas puses var būt atsevišķi teikumi (Lija lietus. Vējš gaudoja.) – liec komatu!",
   "Izņēmums: ja abām daļām ir kopīgs vārds, komatu neliek: Vakarā lija lietus un pūta vējš. (‘Vakarā’ attiecas uz abām daļām.)"
  ],
  "quiz": {
   "question": "Kurā teikumā TRŪKST komata pirms ‘un’?",
   "options": [
    "Saule spīdēja un putni dziedāja.",
    "Es nopirku ābolus un bumbierus.",
    "Viņa smējās un dejoja."
   ],
   "answer": "Saule spīdēja un putni dziedāja."
  }
 },
 {
  "id": "sh-lv-007",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Komati: palīgteikumi",
  "title": "ka, kas, kad, jo, lai – komata sirēnas",
  "emoji": "🚨",
  "slides": [
   "Ieraugi ‘ka’, ‘kas’, ‘kurš’, ‘kad’, ‘jo’, ‘lai’, ‘ja’? Tā ir sirēna 🚨: sākas palīgteikums, un tam vajag komatu!",
   "Likums: palīgteikumu no virsteikuma atdala ar komatu. Es zinu, ka rīt būs tests. Paņem lietussargu, jo līs.",
   "Ja palīgteikums ir teikuma vidū – divi komati! Grāmata, ko vakar nopirku, ir aizraujoša.",
   "Biežākā kļūda: aizmirst otro komatu. Triks: palīgteikumu var ‘izgriezt’ – Grāmata… ir aizraujoša. Abas griezuma vietas = abi komati."
  ],
  "quiz": {
   "question": "Kur komati ir pareizi?",
   "options": [
    "Zēns, kurš sēž pirmajā solā ir mans brālis.",
    "Zēns, kurš sēž pirmajā solā, ir mans brālis.",
    "Zēns kurš sēž pirmajā solā, ir mans brālis."
   ],
   "answer": "Zēns, kurš sēž pirmajā solā, ir mans brālis."
  }
 },
 {
  "id": "sh-lv-008",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Komati: iesprauduma vārdi",
  "title": "Protams, manuprāt, diemžēl: iespraudumu triks",
  "emoji": "💬",
  "slides": [
   "Daži vārdi teikumā ir kā komentāri no malas: protams, manuprāt, diemžēl, pirmkārt, laikam. Tie ir iesprauduma vārdi! 💬",
   "Likums: iespraudumu atdala ar komatiem. Manuprāt, šī grāmata ir lieliska. Tests, diemžēl, tika pārcelts.",
   "Pārbaude: izmet vārdu. Ja teikuma jēga un gramatika paliek vesela – tas bija iespraudums, liec komatus.",
   "Slazds: ‘arī’, ‘tikai’, ‘pat’, ‘vēl’, ‘jau’ NAV iespraudumi – tos neatdala. Arī es nākšu. Pat skolotājs smējās."
  ],
  "quiz": {
   "question": "Kurā teikumā komats ir LIEKS?",
   "options": [
    "Manuprāt, tas ir taisnīgi.",
    "Arī, es braukšu uz Rīgu.",
    "Pirmkārt, jāizlasa uzdevums."
   ],
   "answer": "Arī, es braukšu uz Rīgu."
  }
 },
 {
  "id": "sh-lv-009",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Uzruna un vokatīvs",
  "title": "Sveiks, Jāni! Uzrunas formula vēstulei",
  "emoji": "✉️",
  "slides": [
   "Raksti vēstuli CE un sāc ar ‘Sveiks Jānis!’? Divas kļūdas vienā rindā! 😱 Labojam.",
   "Uzrunā lieto uzrunas formu (vokatīvu): Jānis → Jāni, Pēteris → Pēter, Kārlis → Kārli, Anna → Anna.",
   "Uzrunu VIENMĒR atdala ar komatu: Sveiks, Jāni! Labdien, Pēter! Ja uzruna ir vidū – divi komati: Zini, Anna, man ir jaunums!",
   "Triks: uzruna = vārds, ar kuru tu ‘sauc’ cilvēku. Sauc → atdali ar komatu. Lietišķā vēstulē: Godātā kundze! – pieklājīgi un pareizi."
  ],
  "quiz": {
   "question": "Kura vēstules uzruna ir pareiza?",
   "options": [
    "Sveiks Jānis!",
    "Sveiks, Jānis!",
    "Sveiks, Jāni!"
   ],
   "answer": "Sveiks, Jāni!"
  }
 },
 {
  "id": "sh-lv-010",
  "subject": "Latviešu valoda",
  "level": "Optimālais",
  "topic": "Komati: atkārtotie saikļi",
  "title": "Gan… gan: kur nolikt komatu?",
  "emoji": "🔁",
  "slides": [
   "‘Gan mācos gan strādāju’ – izskatās labi? Nē! Te pietrūkst komata. Atkārtotie saikļi ir CE klasika. 🔁",
   "Likums: ja saiklis atkārtojas (gan… gan, ne… ne, vai… vai, te… te), komatu liek pirms OTRĀ saikļa. Gan mācos, gan strādāju.",
   "Divdaļīgais saiklis ‘ne tikai…, bet arī’: komats pirms ‘bet’. Viņš ir ne tikai gudrs, bet arī izpalīdzīgs.",
   "Triks: saiklis atkārtojas → komats tieši pirms atkārtojuma. Pirms pirmā saikļa komatu nevajag! Ne lietus, ne sniegs mūs neapturēs."
  ],
  "quiz": {
   "question": "Kur komats ir pareizi?",
   "options": [
    "Gan, mamma gan tētis atnāca.",
    "Gan mamma, gan tētis atnāca.",
    "Gan mamma gan, tētis atnāca."
   ],
   "answer": "Gan mamma, gan tētis atnāca."
  }
 },
 {
  "id": "sh-en-001",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Present Perfect vs Past Simple",
  "title": "Yesterday + Present Perfect = instant fail",
  "emoji": "⏰",
  "slides": [
   "‘I have seen him yesterday.’ ❌ This one mistake costs points every year. Let's fix it in 30 seconds!",
   "Past Simple = finished, exact time: yesterday, last week, in 2019, two days ago. ✅ I saw him yesterday. (LV: pagātne ar konkrētu laiku)",
   "Present Perfect = no exact time, link to now: ever, never, already, yet, just, since, for. ✅ I have already seen this film. I have lived here since 2020.",
   "Memory trick: can you answer ‘WHEN exactly?’ → Past Simple. Time open or still running → Present Perfect."
  ],
  "quiz": {
   "question": "Choose the correct sentence.",
   "options": [
    "I have finished my homework two hours ago.",
    "I finished my homework two hours ago.",
    "I have finish my homework two hours ago."
   ],
   "answer": "I finished my homework two hours ago."
  }
 },
 {
  "id": "sh-en-002",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "First and second conditional",
  "title": "If I win vs If I won: real or dream?",
  "emoji": "🎲",
  "slides": [
   "Two conditionals, one huge difference: is it REAL or a DREAM? 🤔",
   "1st conditional = real future possibility: If + Present Simple, will + verb. If it rains, I will stay at home. (LV: reāla iespēja)",
   "2nd conditional = unreal/imaginary situation now or in the future: If + Past Simple, would + verb. If I won the lottery, I would travel the world. (LV: iedomāta situācija)",
   "Trap: no ‘will’ or ‘would’ in the if-part! ❌ If I will see him… ✅ If I see him… Bonus: If I were you, I would apply."
  ],
  "quiz": {
   "question": "If I ___ more time, I would learn Japanese.",
   "options": [
    "have",
    "had",
    "will have",
    "would have"
   ],
   "answer": "had"
  }
 },
 {
  "id": "sh-en-003",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Third conditional",
  "title": "Third conditional: the regret machine",
  "emoji": "😩",
  "slides": [
   "Want to talk about a past you can't change? Welcome to the regret machine – the 3rd conditional! 😩",
   "Formula: If + had + V3, would have + V3. If I had studied, I would have passed the test. (LV: ja būtu mācījies, būtu nokārtojis)",
   "Meaning: it did NOT happen. I didn't study → I didn't pass. Both parts are about the past.",
   "Common mistake: ❌ If I would have known… ✅ If I had known, I would have helped you. Trick: ‘had’ goes in the IF-part, ‘would have’ in the result."
  ],
  "quiz": {
   "question": "If she ___ the bus, she wouldn't have been late.",
   "options": [
    "caught",
    "had caught",
    "would catch",
    "has caught"
   ],
   "answer": "had caught"
  }
 },
 {
  "id": "sh-en-004",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Phrasal verbs with UP",
  "title": "Give up, look up, turn up: the UP squad",
  "emoji": "⬆️",
  "slides": [
   "Phrasal verbs = verb + tiny word = totally new meaning. Today: the UP squad! ⬆️",
   "give up = stop trying (LV: padoties) – Don't give up! / look up = find information (LV: sameklēt) – Look it up in a dictionary.",
   "turn up = arrive, often unexpectedly (LV: ierasties) – He turned up late. / set up = start, establish (LV: izveidot, dibināt) – She set up her own company.",
   "Memory trick: one mini story. ‘I set up a business, almost gave up, looked up some tips, and investors turned up!’ One story = four verbs. 🧠"
  ],
  "quiz": {
   "question": "She ___ her own business last year.",
   "options": [
    "gave up",
    "set up",
    "turned up",
    "looked up"
   ],
   "answer": "set up"
  }
 },
 {
  "id": "sh-en-005",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Linking words: contrast",
  "title": "However vs Although: stop mixing them!",
  "emoji": "⚡",
  "slides": [
   "However, although, despite – they all show contrast, but grammar treats them VERY differently. ⚡",
   "Although + clause: Although it was cold, we went out. / However = new sentence + comma: It was cold. However, we went out.",
   "Despite / In spite of + noun or -ing: Despite the cold, we went out. Despite being tired, she kept working. (LV: neskatoties uz…)",
   "Biggest mistake: ❌ Despite it was cold… ✅ Although it was cold… / ✅ Despite the cold… Trick: never put subject + verb right after ‘despite’!"
  ],
  "quiz": {
   "question": "___ feeling ill, he went to school.",
   "options": [
    "Although",
    "Despite",
    "However"
   ],
   "answer": "Despite"
  }
 },
 {
  "id": "sh-en-006",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Formal and informal email",
  "title": "Yours faithfully or sincerely? Email hack",
  "emoji": "📧",
  "slides": [
   "Formal email in the exam? Your first and last lines can win or lose points before the examiner reads the middle! ✉️",
   "Name unknown: Dear Sir or Madam, → Yours faithfully. Name known: Dear Mr Brown, / Dear Ms Lee, → Yours sincerely.",
   "Formal = no contractions or slang: I am writing to enquire about… / I would be grateful if you could… / I look forward to hearing from you.",
   "Informal (to a friend): Hi Tom, Thanks for your email! … Best wishes / Take care. Trick: Sir and Sincerely never go together! (LV: oficiāls vs neoficiāls stils)"
  ],
  "quiz": {
   "question": "You start with ‘Dear Sir or Madam’. How do you end?",
   "options": [
    "Yours sincerely",
    "Yours faithfully",
    "Love",
    "Cheers"
   ],
   "answer": "Yours faithfully"
  }
 },
 {
  "id": "sh-en-007",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Essay structure",
  "title": "Essay skeleton: 4 paragraphs, zero panic",
  "emoji": "🦴",
  "slides": [
   "Blank page panic? 😱 Use this skeleton and your essay almost writes itself.",
   "Intro: paraphrase the topic + state your opinion (thesis). Nowadays, many people believe that… In my view, …",
   "Body 1 & 2: one main idea per paragraph. Start with a topic sentence (Firstly, … / Moreover, …), then explain and give an example.",
   "Conclusion: sum up and restate your opinion in new words. To sum up, … / All things considered, … ❌ No new arguments here! (LV: nobeigumā jaunus argumentus neievieš)"
  ],
  "quiz": {
   "question": "What should a body paragraph start with?",
   "options": [
    "A topic sentence",
    "A new question",
    "The conclusion",
    "A greeting"
   ],
   "answer": "A topic sentence"
  }
 },
 {
  "id": "sh-en-008",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "used to vs be used to",
  "title": "Used to vs be used to: twins, not clones",
  "emoji": "👯",
  "slides": [
   "‘I used to work’ vs ‘I'm used to working’ – they look alike but mean totally different things! 👯",
   "used to + verb = past habit that's over (LV: agrāk mēdzu): I used to play football. (Now I don't.)",
   "be used to + -ing/noun = be accustomed (LV: būt pieradušam): I'm used to getting up early. She isn't used to the cold. get used to = become accustomed.",
   "Mistake: ❌ I'm used to get up early. ✅ I'm used to getting up early. Trick: ‘be’ or ‘get’ before ‘used to’ → add -ing!"
  ],
  "quiz": {
   "question": "After a year in Norway, I ___ the cold weather.",
   "options": [
    "used to",
    "am used to",
    "use to"
   ],
   "answer": "am used to"
  }
 },
 {
  "id": "sh-en-009",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Passive voice",
  "title": "Passive voice: when WHO doesn't matter",
  "emoji": "🏗️",
  "slides": [
   "‘The bridge was built in 1990.’ Who built it? Who cares! That's the passive voice. 🏗️",
   "Formula: be + V3. Present: English is spoken here. Past: The letter was sent yesterday. Present Perfect: The car has been repaired.",
   "Use it when the action matters more than the doer, or the doer is unknown. Add ‘by’ only if important: Hamlet was written by Shakespeare.",
   "Mistake: wrong V3. ❌ The window was broke. ✅ The window was broken. Trick: the tense lives in ‘be’, the meaning lives in V3. (LV: ciešamā kārta)"
  ],
  "quiz": {
   "question": "‘They clean the room every day.’ Choose the correct passive.",
   "options": [
    "The room is cleaned every day.",
    "The room cleans every day.",
    "The room was clean every day.",
    "The room is clean every day."
   ],
   "answer": "The room is cleaned every day."
  }
 },
 {
  "id": "sh-en-010",
  "subject": "Angļu valoda",
  "level": "Optimālais",
  "topic": "Reported speech",
  "title": "Reported speech: one step back in time",
  "emoji": "⏪",
  "slides": [
   "Your friend said: ‘I am tired.’ How do you report it? Take ONE step back in time! ⏪",
   "Backshift: am/is → was, will → would, can → could, Present Simple → Past Simple. ‘I am tired.’ → She said (that) she was tired.",
   "Change time and place words too: today → that day, tomorrow → the next day, here → there. ‘I'll call you tomorrow.’ → He said he would call me the next day.",
   "Mistake: say vs tell. ✅ She said that… ✅ She told me that… ❌ She said me that… Trick: TELL needs a person! (LV: netiešā runa)"
  ],
  "quiz": {
   "question": "‘I can swim,’ Tom said. → Tom said he ___ swim.",
   "options": [
    "can",
    "could",
    "will",
    "is able"
   ],
   "answer": "could"
  }
 },
 {
  "id": "sh-vest-001",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Latvijas valsts proklamēšana",
  "title": "18.11.1918: dzimst Latvija",
  "emoji": "🇱🇻",
  "slides": [
   "1918. gada 18. novembris, Rīga, tagadējā Nacionālā teātra ēka. Tikai nedēļu pēc pamiera Pirmajā pasaules karā te dzimst jauna valsts! 🇱🇻",
   "Valsti proklamēja Tautas padome. Tās priekšsēdētājs – Jānis Čakste, Pagaidu valdības vadītājs – Kārlis Ulmanis.",
   "Kāpēc tieši tad? Krievijas impērija sabruka pēc 1917. gada revolūcijām, Vācija zaudēja karu. Radās ‘logs’ – iespēja tautām veidot savas valstis.",
   "Atceries: proklamēt ≠ nosargāt. Sekoja Brīvības cīņas (1918–1920), bet de iure Latviju starptautiski atzina 1921. gada 26. janvārī."
  ],
  "quiz": {
   "question": "Kas vadīja Tautas padomi 1918. gadā?",
   "options": [
    "Kārlis Ulmanis",
    "Jānis Čakste",
    "Zigfrīds Anna Meierovics",
    "Pēteris Stučka"
   ],
   "answer": "Jānis Čakste"
  }
 },
 {
  "id": "sh-vest-002",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Brīvības cīņas",
  "title": "11. novembris: kāpēc Lāčplēša diena?",
  "emoji": "⚔️",
  "slides": [
   "1919. gada rudens. Bermonta karaspēks uzbrūk Rīgai, un jaunās valsts liktenis karājas mata galā! ⚔️",
   "Latvijas armija pretuzbrukumā 1919. gada 11. novembrī atbrīvo Pārdaugavu – cīņa pret bermontiešiem ir izšķirta. Tāpēc 11. novembris ir Lāčplēša diena.",
   "Brīvības cīņās Latvija cīnījās gan pret padomju Krievijas Sarkano armiju, gan pret vācu spēkiem (landesvēru, Bermontu). 1920. gada sākumā atbrīvota Latgale.",
   "Fināls: 1920. gada 11. augustā Latvijas–Krievijas miera līgums – Krievija atsakās no visām tiesībām uz Latviju. Triks: 11.11 – uzvara, 11.08 – miers."
  ],
  "quiz": {
   "question": "Kāds notikums tiek atzīmēts 11. novembrī?",
   "options": [
    "Latvijas proklamēšana",
    "Uzvara pār Bermonta karaspēku",
    "Miera līgums ar Krieviju",
    "Satversmes pieņemšana"
   ],
   "answer": "Uzvara pār Bermonta karaspēku"
  }
 },
 {
  "id": "sh-vest-003",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Satversme un agrārā reforma",
  "title": "Satversme 1922: valsts lietošanas instrukcija",
  "emoji": "📜",
  "slides": [
   "Valsts bez konstitūcijas ir kā spēle bez noteikumiem. 📜 Latvijā noteikumus uzrakstīja Satversmes sapulce.",
   "Satversmes sapulci ievēlēja 1920. gadā. Tā 1922. gada 15. februārī pieņēma Satversmi – un tā ir spēkā vēl šodien!",
   "Satversme: Latvija ir neatkarīga demokrātiska republika, suverēnā vara pieder tautai. Likumus pieņem Saeima (100 deputāti), Valsts prezidentu ievēl Saeima.",
   "Satversmes sapulce 1920. gadā pieņēma arī agrāro reformu: muižu zemi sadalīja jaunsaimniekiem. Sekas – vācbaltu muižnieku ietekme sabruka, radās tūkstošiem jaunu saimniecību."
  ],
  "quiz": {
   "question": "Kad pieņemta Latvijas Republikas Satversme?",
   "options": [
    "1918. gada 18. novembrī",
    "1920. gada 11. augustā",
    "1922. gada 15. februārī",
    "1934. gada 15. maijā"
   ],
   "answer": "1922. gada 15. februārī"
  }
 },
 {
  "id": "sh-vest-004",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "15. maija apvērsums",
  "title": "15.05.1934: demokrātija beidzas vienā naktī",
  "emoji": "🌙",
  "slides": [
   "Nakts no 15. uz 16. maiju, 1934. gads. Ministru prezidents Kārlis Ulmanis ar armijas un aizsargu atbalstu veic valsts apvērsumu. 🌙",
   "Sekas: Saeima atlaista, politisko partiju darbība aizliegta, prese cenzēta, Satversme daļēji neievērota. Sākas autoritārs režīms.",
   "Fons: 1930. gadu ekonomiskā krīze un parlamenta nestabilitāte – Saeimā daudz sīku partiju, valdības bieži mainījās. Autoritārisms tolaik izplatījās visā Eiropā.",
   "1936. gadā Ulmanis kļuva arī par Valsts prezidentu. CE triks: vērtē abas puses – ekonomikas izaugsme un ‘vadoņa kults’ pret demokrātijas un brīvību zaudēšanu."
  ],
  "quiz": {
   "question": "Kas notika pēc 1934. gada 15. maija apvērsuma?",
   "options": [
    "Tika ievēlēta jauna Saeima",
    "Tika aizliegta politisko partiju darbība",
    "Latvija iestājās Tautu Savienībā",
    "Tika pieņemta Satversme"
   ],
   "answer": "Tika aizliegta politisko partiju darbība"
  }
 },
 {
  "id": "sh-vest-005",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "M–R pakts un okupācija",
  "title": "23.08.1939: slepenais protokols un Baltija",
  "emoji": "💣",
  "slides": [
   "1939. gada 23. augusts, Maskava. PSRS un nacistiskā Vācija paraksta neuzbrukšanas līgumu – Molotova–Ribentropa paktu. Bet īstā bumba ir slepenajā protokolā! 💣",
   "Slepenais papildprotokols sadalīja Austrumeiropu ietekmes sfērās. Latvija un Igaunija nonāca PSRS ietekmes sfērā.",
   "Sekas: 1939. gada oktobrī Latvijai uzspiests savstarpējās palīdzības līgums – PSRS karabāzes Latvijā. 1940. gada 17. jūnijā Sarkanā armija okupē Latviju.",
   "1940. gada jūlijā – ‘vēlēšanas’ ar vienu kandidātu sarakstu, 5. augustā Latvija iekļauta PSRS. Atceries: tā bija okupācija un aneksija, nevis brīvprātīga iestāšanās."
  ],
  "quiz": {
   "question": "Kas tika noteikts M–R pakta slepenajā protokolā?",
   "options": [
    "Latvijas neatkarības atzīšana",
    "Ietekmes sfēru sadalīšana Austrumeiropā",
    "NATO dibināšana",
    "Vācijas un PSRS kopīgs karš pret ASV"
   ],
   "answer": "Ietekmes sfēru sadalīšana Austrumeiropā"
  }
 },
 {
  "id": "sh-vest-006",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Padomju deportācijas",
  "title": "1941 un 1949: naktis, kas iztukšoja mājas",
  "emoji": "🚂",
  "slides": [
   "Nakts. Klauvējiens pie durvīm. Dažas stundas sakravāties – un lopu vagonā uz Sibīriju. Tā notika divās lielākajās deportācijās Latvijā. 🚂",
   "1941. gada 14. jūnijs: izsūtīti ap 15 000 cilvēku – arī sievietes, bērni, sirmgalvji. Daudzus vīriešus nošķīra no ģimenēm un ieslodzīja nometnēs, kur daudzi gāja bojā.",
   "1949. gada 25. marts: izsūtīti vairāk nekā 42 000 cilvēku, galvenokārt no laukiem. Mērķis – salauzt pretošanos un piespiest zemniekus stāties kolhozos.",
   "Sekas: kolektivizācija strauji paātrinājās, nacionālie partizāni zaudēja atbalstu, sabiedrībā iesakņojās bailes. 14. jūnijs un 25. marts – komunistiskā genocīda upuru piemiņas dienas."
  ],
  "quiz": {
   "question": "Kāds bija viens no galvenajiem 1949. gada deportācijas mērķiem?",
   "options": [
    "Paātrināt kolektivizāciju laukos",
    "Atjaunot Latvijas neatkarību",
    "Izveidot Latvijas armiju",
    "Stiprināt privātās saimniecības"
   ],
   "answer": "Paātrināt kolektivizāciju laukos"
  }
 },
 {
  "id": "sh-vest-007",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Trešā atmoda un neatkarības atjaunošana",
  "title": "Baltijas ceļš: 2 miljoni sadotās rokas",
  "emoji": "🤝",
  "slides": [
   "1989. gada 23. augusts. Ap 2 miljoni cilvēku sadodas rokās no Tallinas caur Rīgu līdz Viļņai – vairāk nekā 600 km! 🤝",
   "Kāpēc 23. augusts? Tieši 50 gadi kopš Molotova–Ribentropa pakta. Pasaulei atgādināja: Baltijas valstis tika okupētas nelikumīgi.",
   "1990. gada 4. maijā Augstākā padome pieņēma deklarāciju ‘Par Latvijas Republikas neatkarības atjaunošanu’. 1991. gada janvārī – barikādes Rīgā.",
   "1991. gada 21. augustā, puča laikā Maskavā, pieņemts konstitucionālais likums par valstisko statusu – pilnīga neatkarība. Triks: 4.05 – deklarācija, 21.08 – pilna neatkarība."
  ],
  "quiz": {
   "question": "Kad Latvija ar konstitucionālo likumu pilnībā atjaunoja neatkarību?",
   "options": [
    "1989. gada 23. augustā",
    "1990. gada 4. maijā",
    "1991. gada 21. augustā",
    "2004. gada 1. maijā"
   ],
   "answer": "1991. gada 21. augustā"
  }
 },
 {
  "id": "sh-vest-008",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Pirmā pasaules kara cēloņi",
  "title": "Viens šāviens Sarajevā – un pasaule deg",
  "emoji": "🔥",
  "slides": [
   "1914. gada 28. jūnijs, Sarajeva. Serbu nacionālists Gavrilo Princips nošauj Austroungārijas troņmantinieku Francu Ferdinandu. Viens šāviens → pasaules karš? Ne gluži! 🔥",
   "Atentāts bija iegansts, cēloņi bija dziļāki. Triks MAIN: Militārisms, Alianses, Imperiālisms, Nacionālisms.",
   "Alianses aizdedzināja ķēdes reakciju: Antante (Francija, Krievija, Lielbritānija) pret Centrālajām valstīm (Vācija, Austroungārija). Viena valsts karā – sabiedrotie seko.",
   "Beigas: pamiers 1918. gada 11. novembrī, Versaļas miera līgums 1919. gadā. Vācija atzīta par vainīgu un maksā reparācijas – sēkla nākamajam karam."
  ],
  "quiz": {
   "question": "Kas bija Pirmā pasaules kara tiešais iegansts?",
   "options": [
    "Versaļas miera līgums",
    "Franča Ferdinanda nogalināšana Sarajevā",
    "Volstrītas biržas krahs",
    "Molotova–Ribentropa pakts"
   ],
   "answer": "Franča Ferdinanda nogalināšana Sarajevā"
  }
 },
 {
  "id": "sh-vest-009",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Aukstais karš",
  "title": "Aukstais karš: kāpēc tas bija ‘auksts’?",
  "emoji": "❄️",
  "slides": [
   "Divas lielvaras, kodolieroči, bet tieša kara starp ASV un PSRS nav. Tāpēc – Aukstais karš (ap 1947–1991)! ❄️",
   "Divi bloki: 1949. gadā izveidota NATO (ASV un Rietumeiropas valstis), 1955. gadā – Varšavas līgums (PSRS un tās satelītvalstis).",
   "Simbols: Berlīnes mūris – uzcelts 1961. gadā, krita 1989. gada 9. novembrī. Bīstamākais brīdis – Kubas raķešu krīze 1962. gadā, pasaule kodolkara priekšā.",
   "Beigas: revolūcijas Austrumeiropā 1989. gadā un PSRS sabrukums 1991. gada decembrī. Triks: 49 – NATO, 55 – Varšava, 61 – mūris, 62 – Kuba, 89 – mūris krīt."
  ],
  "quiz": {
   "question": "Kurā gadā krita Berlīnes mūris?",
   "options": [
    "1961",
    "1962",
    "1989",
    "1991"
   ],
   "answer": "1989"
  }
 },
 {
  "id": "sh-vest-010",
  "subject": "Vēsture",
  "level": "Augstākais",
  "topic": "Lielā depresija un nacisma uzplaukums",
  "title": "1929: biržas krahs, kas pavēra ceļu Hitleram",
  "emoji": "📉",
  "slides": [
   "1929. gada oktobris, Ņujorka. Volstrītas birža sabrūk, akcijas zaudē vērtību. Sākas Lielā depresija – pasaules ekonomiskā krīze. 📉",
   "Ķēde: bankas bankrotē → rūpnīcas slēdzas → masveida bezdarbs. Vācijā 1932. gadā bez darba bija ap 6 miljoniem cilvēku.",
   "Izmisums baro radikāļus. Nacisti sola darbu un Versaļas līguma noteikumu graušanu. 1933. gada 30. janvārī Hitlers kļūst par Vācijas reihskancleru.",
   "Krīze skāra arī Latviju: krita eksporta cenas, auga bezdarbs. CE triks: ekonomiskā krīze → politiska nestabilitāte → autoritāri režīmi (Vācijā 1933., Latvijā 1934.)."
  ],
  "quiz": {
   "question": "Kad Hitlers kļuva par Vācijas reihskancleru?",
   "options": [
    "1929. gada oktobrī",
    "1933. gada 30. janvārī",
    "1934. gada 15. maijā",
    "1939. gada 1. septembrī"
   ],
   "answer": "1933. gada 30. janvārī"
  }
 }
];
export default shorts;
