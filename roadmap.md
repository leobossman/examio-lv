- [x] Pārnest uzdevumus un ieviest drošu mēģinājumu/XP saglabāšanu.
- [x] Savienot Mācības, sākumlapu un Vecākiem ar īstiem datiem.
- [x] Pārbaudīt aprēķinus, datu piekļuves konfigurāciju un nepierakstītu apmeklētāju lapas.
- [ ] Pārbaudīt saglabāšanu pierakstīta lietotāja lapās — ārējā Supabase savienojumā automatizēta sesija nav pieejama.
- [x] Pievienot uzdevumu līmeni, CE daļu un profila diagnostikas grūtību.
- [x] Ieviest vienotu klases/līmeņa atlasi visās mācību darbībās.
- [x] Pievienot diagnostiku onboardingā un profila iestatījumus; noņemt klases pārslēgus.
- [x] Paplašināt dueļus ar īsajām atbildēm; 31 tests iziet, nepierakstītās lapas pārbaudītas datorā un telefonā.

- [ ] Pārbaudīt diagnostiku, profila saglabāšanu un īso atbilžu dueli pierakstītā kontā — ārējais Supabase neļauj izveidot pārbaudes sesiju.

- [x] Pilns audits: salabota profila/diagnostikas saglabāšana, onboardings bez pieejamas diagnostikas, atkārtošanas sesijas, simulatora un dueļu kļūdu stāvokļi, latviskie kļūdu ekrāni.
- [ ] Pierakstīta lietotāja plūsmas pārlūkā nav pārbaudāmas šajā vidē (ārējais Supabase) — īpašniekam jāizmēģina onboardings, profila saglabāšana, sesija, simulators un duelis.
- [ ] Saturs: nav uzdevumu 10. klasei / līmenim „Vispārīgais” un priekšmetiem ārpus matemātikas, latviešu un angļu valodas; 53 vecie uzdevumi bez līmeņa gaida marķēšanu /admin/uzdevumi.

- [x] 8 jauni uzdevumu tipi (multi, tf, match, order, cloze, numeric, categorize, error): kopīgs checkAnswer, TaskInput visos ekrānos, admin rīki, testi.
- [ ] Jaunie tipi pierakstītā kontā (saglabāšana, simulators, duelis, diagnostika, AI ģenerēšana) nav izmēģināti — ārējais Supabase neļauj izveidot pārbaudes sesiju; īpašniekam jāpublicē un jāizmēģina.

- [x] AI pasniedzēja tērzēšana: panelis, uzdevuma konteksts, „Jautāt AI” pogas, 30 ziņu dienas limits; modeļa atbildes, limita skaitītājs un paneļa izskats (dators, 375px) pārbaudīti.
- [ ] AI pasniedzēja saruna pierakstītā kontā (atbilde panelī, uzdevuma pievienošana no „Jautāt AI”) nav izmēģināta — ārējais Supabase neļauj izveidot pārbaudes sesiju; īpašniekam jāizmēģina.

- [x] Īstas kartītes (SM-2, 20 jaunas dienā, +2 XP līdz 40 dienā, admin cilne) un īsti rakstu darbi (AI vērtēšana pēc rubrikas, 5 dienā, vēsture, melnraksts ierīcē); noteikumi, datubāzes limiti, AI vērtējums un izskats ar parauga datiem (dators, 375px) pārbaudīti.
- [ ] Kartītes un rakstu darbi pierakstītā kontā (īsti dati lapā Mācības, admin cilne „Kartītes”) nav izmēģināti — ārējais Supabase neļauj izveidot pārbaudes sesiju; īpašniekam jāizmēģina.
- [ ] Saturs: kartīšu tabula ir tukša; rakstu darbu tēmas ir tikai divi piemēri līmenim „Optimālais” — īpašnieks pievieno pārējo.
- [x] Nakts gaisma: kopīgs pārklājums visām lapām, saglabāti iestatījumi pirms pirmās attēlošanas, 20:00–7:00 režīms; 7 testi un datorā/375px abās tēmās pārbaudītas vadīklas.

- [ ] „Mana mācību personība” + nozītes — iesākts, apturēts kredītu dēļ. Gatavs: tabulas user_achievements un persona_summaries (RLS), noteikumi src/lib/persona.ts un src/lib/achievements.ts (nav pārbaudīti, nav testu), pakotne canvas-confetti. Atlicis: servera piešķiršana pēc mēģinājumiem/kartītēm/dueļiem/simulatora/esejām, AI nedēļas kopsavilkums, lapa /mana-personiba + izvēlnes punkts + kartīte Sākumā, nozīšu režģis profilā, paziņojums ar konfeti, dalīšanās attēli (1080×1920 un nozīmes), testi, pārbaude datorā/375px gaišajā/tumšajā.
