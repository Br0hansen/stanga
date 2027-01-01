# Stanga – treningsapp på hjemskjermen

Styrkeprogrammer (StrongLifts 5×5, Starting Strength, GZCLP, 5/3/1 FSL og BBB, Juggernaut, Cube Method og Strength & Power), Burgener 12 uker og Burgener Strength HQ for olympisk vektløfting, Muscle MetCon 12 uker (styrke, metcon og finisher i hver økt, sekundærløft styrt av RPE), EMOM Capacity 12 uker (styrke som E2MOM og 4-stasjons EMOM-er), Circuit EMOM 12 uker (kretser med åtte stasjoner), Cube EMOM 12 uker (tre baseløft i E4MOM hver økt), RP Hypertrofi på 3 og 5 dager (13 uker i tre mesosykluser), Knebøy, benk og RP (en tung dag med knebøy og benk og to RP-dager), Brosesh (12 uker med tre helkroppsøkter, bygd på RP Strengths hypertrofiguide), Benk & Badeshorts (tung og lett benk, rygg og skuldre i supersett, metcon i hver økt), Hybridprogram (3–5 dager, 8–16 uker og valgfritt muskelfokus), Hybrid Hypertrophy 12 uker (tre styrkeøvelser og en metcon i hver økt), et konkurranseprogram for ATHX 2027, øktbank med metcons, egne metcons, metcon-klokke og treningslogg. Alle data lagres lokalt på telefonen.

## Utseende: Treningsboka

Appen ser ut som en treningsbok. Programmet står trykt på et ark over bildet av treningsrommet. Fargene betyr én ting hver:

- **Blyant (grått og svart):** planen og det som venter. Neste sett og neste økt i planen har en tykk strek i tekstfargen.
- **Blå penn:** det du har gjort. Det gjelder avkryssede sett, løftet vekt, økning i vekt og egne meldinger. En ny rekord ringes rundt, med ordet «Rekord» og anslått 1RM.
- **Rød penn:** avvik. Det gjelder bom, de siste sekundene av pausen og varsler om noe nytt. Hoppede økter er et valg, ikke et avvik, og strykes over i grå blyant i loggen, planen og kalenderen.
- **Kondisjon** har en egen farge i kalenderen under Fremgang.
- **Skivefargene** brukes i skivetegningen.

Skriften er Archivo, en familie i flere bredder.

**Tema** velges under **Innstillinger → Utseende**. Standard er **Redesign**: flate mørke kort uten bildet bak, blå hovedknapp, fylte grønne ruter for ferdige sett og gul pauseklokke. Angre, videolenker og metcon-klokka er blå, så grønt bare betyr noe du har gjort. Har du valgt et annet tema før, beholdes det.

| Tema | Gjort | Rekord | Kondisjon |
|---|---|---|---|
| **Redesign** (standard) | Fylt grønn rute | Gul ring | Lys blå |
| **Kveldsark** | Blå penn | Blå ring | Grønnblå |
| **Dommerlys** | Fylt hvit rute, som et godkjent løft | Hvit ring | Rav |
| **Skivefarger** | Blå (20 kg-skiva) | Gul (15 kg) | Grønn (10 kg) |
| **Monokrom blå** | Lys blå, hovedknappene i gull | Gull ring | Isblå |
| **Grønn ro** | Grønn, arkene går svakt fra grønt til blått | Blågrønn ring | Blå |
| **Lyst ark** | Blå penn på lyst papir | Blå ring | Mørk grønnblå |

All tekst har minst 4,5:1 i kontrast mot arket, og kanten på settrutene minst 3:1. Fargene står som `:root[data-theme="…"]` øverst i CSS-en, og listen over temaer er `LOOKS` i skriptet. Valget lagres i `S.settings.theme` og følger med i skybackup. En kopi i `stanga.theme` leses i `<head>`, så riktig tema vises før resten av appen er lastet.

**Tastatur og skjermleser:** Når en ny side åpnes, får overskriften fokus. Ellers blir fokus stående på knappen eller feltet du brukte, også når skjermen tegnes på nytt. Meldinger nederst på skjermen leses opp. Feil i et felt står rett under feltet og forsvinner når du skriver. Innlogging og nytt passord sendes med Enter eller «Gå» på tastaturet.

Appen har fire faner: **I dag** (dagens økt), **Program**, **Fremgang** og **Sammen**. **Innstillinger** åpnes med tannhjulet øverst til høyre på I dag.

**Program** er delt i **Plan**, **Oppsett** og **Bibliotek**. Plan viser det aktive opplegget, pågående økt med direktevei til I dag, og kommende uker. Oppsett samler arbeidsvekter, faste øvelsesbytter, Pete Plan, lagrede maksløft og avslutning. Bibliotek beholder alle ferdige og egne programmer, programguiden, startvekter, kopiering og deling.

## Kort start

Uten aktivt program starter **I dag** med fire spørsmål, ett om gangen: **Hva vil du mest?** (bli sterkere, bygge muskler, styrke og kondisjon, konkurrere i ATHX eller bare logge), **hvor lenge du har trent styrke**, **hvor mange dager i uka** og **hvilken stang**. Så foreslår appen ett program med én setning om hvorfor, to andre som passer og lenke til Programguiden. «Se programmet og startvekter» åpner programsiden, der du velger startvekter og aktiverer. **Tilbake** går til forslaget igjen.

- «Bare logge» åpner fri økt med en gang.
- **Styrke i fri økt:** Øverst i Fri økt står **Styrke** med **+ Legg til øvelse**. Da åpnes en tom økt der du legger til øvelser med sett, reps og vekt, og logger dem som i en vanlig økt, med oppvarming, pauseklokke og «Endre øvelse». En metcon, Pete Plan-økt eller et notat du har valgt i Fri økt, blir med. Økta er en engangsøkt: den flytter ingen vekter og ingen plass i programmet, og en påbegynt programøkt venter til etterpå. I loggen står den som «Fri økt» og teller som styrke, med rekorder og kurver under Fremgang. Uten program vises oppsummeringen også.
- Stanga lagres i innstillingene med en gang (samme som **Innstillinger → Stang**).
- To dager i uka gir en merknad: øktene går i rekkefølge, så det går bare litt tregere. Et program med tre økter for den som har fem dager, sier hva de andre dagene kan brukes til.
- Svarene ligger bare i minnet (`ui.ks`). Reglene står i `ksPick(mål, erfaring, dager)`, som er en ren funksjon og testes for alle kombinasjoner.

## I økta

- **Dokken** er feltet som står fast nederst på skjermen, rett over fanene. Der ligger alltid det neste du skal gjøre: **Start økt** før økta, **Registrer 5 reps** og pausen i økta, **Fullfør økt** når alle sett er logget, og **Klar for neste økt** på oppsummeringen. Den samme plassen brukes til **Aktiver program** på programsiden, **Lagre programmet** i Lag eget program og **Lagre fri økt**. Knappen flytter seg aldri, så den kan trykkes med tommelen uten å lete. I koden er det `<div class="dock" id="dock">`, som visningen legger sist (`position:sticky`).
- **Registrer-knappen** har to linjer: hva som lagres («Registrer 5 reps») og hvor («Knebøy · 60 kg»). Slik stemmer den også når kortet er rullet bort eller i et supersett. **−** og **+** på hver side retter repsene før du trykker.
- **Pausen står i dokken**, over knappen: «Pause» og tiden til venstre, **−30**, **+30** og **Avslutt** til høyre, og en strek som viser tiden som gjenstår. Uten pause tar den ingen plass. Når pausen er over, står streken hel.
- **Sist** står i det aktive kortet: settene du tok forrige gang i løftet (`lastDone`). Over det store tallet står «Sett 2 av 5» eller «Oppvarming 1 av 3», og tallet viser både vekt og reps («60 kg × 5»).
- **Øverst i økta** står «Øvelse 2 av 3 · 7 sett igjen» ved siden av tida.
- **RPE og vurdering:** Når en øvelse spør om RPE eller hvordan det gikk, blir kortet stående på skjermen til du har svart. Deretter går appen videre til neste øvelse (`exAsks`, `answered`).
- **Vekt i dag:** Raden «Vekt i dag» med «− 2,5 kg» og «+ 2,5 kg» står i det aktive kortet. Den finnes i programmene som selv åpner for det, og i de lineære programmene, GZCLP og 5/3/1 (`adjToday`). Sett du alt har tatt, beholder vekta si. I de lineære programmene og GZCLP regnes neste økt fra vekta du endte på: senker du til 57,5 kg og klarer alle settene, blir neste økt 60 kg. I 5/3/1 gjelder endringen bare denne økta. Raden sier hvilken av de to som gjelder.
- **Rette et ferdig sett:** Trykk på ruta. Da velges settet, uten at noe endres, og raden «Rett sett 2» kommer under rutene med **−**, **+** og **Ikke tatt**. Rettingen starter ikke pausen på nytt og kan angres.
- **Kondisjon i en styrkeøkt:** Pete Plan-økta står som én rad under «Etter styrken» til du åpner den (`condBox`).
- **Oversikt før økta:** Før økta er startet, viser I dag første løft med vekt, skiver og endringen siden sist («2,5 kg opp siden sist», «Samme vekt som sist»). Under står resten av økta og det som er planlagt etter styrken. Hviledag, varsel om metcon nylig og valget om lett uke står også her, sammen med «Hopp over økta». Ingen sett kan trykkes før du trykker **Start økt**. En økt med loggede sett eller oppvarming åpnes rett i økta.
- **Øktoversikten** har «Tid» (hvor lenge økta har gått) og en fremdriftslinje med én bit per øvelse. Øvelsen du holder på med, ligger på et eget ark. Øverst i kortet står vekta og repsene, med skivene rett under. Knappen **Registrer 5 reps** står i dokken og sier alltid hvor mange reps som lagres. Trykk på den for å føre inn neste sett, også mens pausen går. Pausen starter med en gang. Settraden følger under, med nummer på hvert sett. Rutene brukes til å rette opp. Nederst i kortet står **Video** (når øvelsen har video) og **Endre øvelse**. Ferdige øvelser blir én linje med en gang. Neste øvelse åpnes automatisk, og visningen følger med slik at pauseklokka, neste vekt og reps er synlige uten rulling. EMOM-løft følger rundene i programmet. Kort med RPE eller ekstra AMRAP-reps er fortsatt tilgjengelige. Øvelser du ikke har begynt på, står som én linje med navn og vekt. Trykk på en linje for å åpne den.
- **Angre** tar tilbake siste registrering med ett trykk, også etter overgangen til neste øvelse. Knappen har fast plass øverst i det aktive kortet. Forrige pause gjenopprettes. Nye endringer i øvelsene gjør at en gammel angring ikke kan overskrive dem.
- **Oppvarming** står alltid åpen, rett over arbeidssettene. Hver gruppe har en liten overskrift.
- **Fullfør økt** står i dokken når alle sett er logget. Mangler det sett, står **Avslutt økta tidlig** etter øktinnholdet så snart noe er logget. Den spør først, og sier hvilke løft som regnes som bom og hvilke som står på samme vekt.
- **Oppsummeringen** er en egen skjerm etter «Fullfør økt»: tid, antall sett og kilo løftet, rekorder (med **Se løftet**), resultatet på metconen, og så **Neste gang**: vekt og reps hvert løft står på neste gang det kommer i planen, og om det er opp, ned eller samme. Hvert løft står én gang. Begrunnelsen fra programmet står på linja under løftet («Samme vekt, mål: 25 reps i siste sett», «25 kg × 12 er mer enn planen …»). Meldinger som bare gjentar vekta («60 → 65 kg») vises ikke, og meldinger som ikke hører til et løft, står under **Ellers**. **Uka så langt** viser økter mot programmet («2 av 3») og minutter kondisjon. Nederst står neste økt og **Klar for neste økt**. Ingen sett kan trykkes før du går videre. «Neste gang» regnes med samme simulering som «Hele planen», så den går ut fra at du følger planen fram til da (`sumNext` og `vSummary`).
- **Løftnavnet** i øvelseskortet og i oversikten før økta kan trykkes når løftet er logget før. Da åpnes siden for løftet (se Side per løft), og **Tilbake til økta** tar deg til samme øvelse. Pausen fortsetter imens.
- **Reps før du registrerer:** Tallet i Reps er målet. Med **−** og **+** retter du det før du trykker, så du fører inn det du faktisk tok, også over målet. Under feltet står målet som tekst når det ikke er tallet i feltet: «Målet er 5 reps.», «Så mange du klarer, minst 5.» eller reserven i RP. Et sett under målet blir bom i programmer som har bom. Under oppvarming er det ingen − og +, og knappen heter «Registrer oppvarming». Under settene forklares retting de tre første øktene. I RP-programmene er repstallet bare et forslag, som tar utgangspunkt i forrige sett. Det siste settet kan rettes med − og + til neste sett er ført inn. RP-sett blir aldri bom (se RP Hypertrofi under).
- **Etter styrken** har egen overskrift og linjen «Alt her er valgfritt». Det som er planlagt, står åpent: Kondisjon når Pete Plan er på, programmets metcon og deler programmet har satt opp. En del med innhold, for eksempel et notat, står også åpen. Resten legges til nederst under «Legg til» med «+ Kondisjon», «+ Metcon» og «+ Notat». Hver del har tittelen og **Fjern** (for notatet **Skjul**) på samme sted. Under notatet legger **+ Bilde** til bilder fra kameraet eller bildebiblioteket, for eksempel av en metcon som står på veggen. Bildene krympes til høyst 1600 px og lagres bare på telefonen (IndexedDB), ikke i skybackup eller kopien av dataene. Trykk på et bilde for å se det stort eller slette det. Bildene står med økta i loggen og kan legges til eller slettes under **Endre**. Fjern tar metconen eller Pete Plan-økta ut av økta. Den lagres ikke og teller ikke i budsjettet. Et nytt trykk på «+» henter den tilbake slik den var. Notatet skjules bare. Metcon-budsjettet ligger under Metcon.
- **Pause økta** står ved siden av tida øverst i økta. Da står tida, pauseklokka mellom sett stopper, og knappen nederst blir **Fortsett økta**. Alt som er ført, er lagret, så appen kan lukkes, for eksempel mellom øvelser hjemme og på senteret. Registrerer du et sett, fortsetter økta av seg selv. Minuttene i oppsummeringen er uten pausene (`sessMs`, `sessPause`).
- **Avslutt uten å lagre** står nederst i økta når den er startet. Etter en bekreftelse slettes alt du har ført i dag. Økta kommer ikke i loggen, vektene og plassen i programmet er urørt, og den samme økta står klar til neste gang. Engangsøkter har **Avbryt økta**.
- **Nederst i økta** står ellers bare «Hopp over økta». Planen ligger under Program, og fri økt logges fra Fremgang.
- **Legg til øvelse** står under øvelsene i dagens økt. Først kommer øvelsene du har logget sist (**Nylig brukt**), så et søk i øvelsesbiblioteket. Finnes ikke øvelsen, lager du den med navnet du skrev. Du velger sett, reps og vekt, og om du vil, settype og **Supersett med** en øvelse i økta. Forslaget er det du gjorde sist, ellers 3 × 10 og tom stang. Øvelsen står med «Lagt til i dag» og gjelder bare dagens økt. Den logges, teller i rekorder og «sist brukt», men programmet ser den ikke, så ingen vekter i programmet flyttes. Fjernes den, forsvinner den helt.
- **Flytt øvelser:** Er et apparat opptatt, trykker du **↑** på linjen til en øvelse for å ta den før. Under **Endre øvelse** står **Rekkefølge i dag** med **↑** og **↓**, også før økta er startet. Et supersett flyttes samlet. Rekkefølgen gjelder bare dagens økt, sett du har tatt følger med, og vektene i programmet påvirkes ikke (`exMove`, `pos`).
- **Fjern med ett trykk:** Øvelser du ikke har begynt på, har **Fjern** på linjen sin. De havner under «Fjernet fra dagens økt» og kan tas tilbake. Øvelser med loggede sett fjernes under **Endre øvelse**, med en bekreftelse.
- **Endre øvelse** nederst på hvert øvelseskort åpner et modalt panel nederst på skjermen med **Bytt i resten av planen**, **Bytt bare i dag** og **Fjern fra dagens økt**. Dette gjelder alle styrkeprogrammer, også egne programmer. Programmer med faste øvelsesvalg bruker sine godkjente alternativer og regler (i RP ut mesosyklusen). I andre programmer kan du velge fra hele biblioteket; innbytteren kommer tilbake i samme programplass med samme sett og reps og husker sin egen sist brukte vekt. Originaløvelsens progresjon står stille mens den er byttet ut. I dag byttes øvelsen inn på samme måte som med «Bytt bare i dag». Har programmet ingen vekt i den nye øvelsen, regnes den ut fra vekta du bekrefter. Øvelsesvalg, vekt og bekreftelser blir i panelet. Lukk, Escape eller trykk utenfor lukker det uten å endre økta, og gir fokus tilbake til Endre øvelse på samme sted i økta. Først kommer alternativene appen har for løftet (frontbøy for knebøy, med vekt regnet om), så inntil seks øvelser fra biblioteket med samme hovedmuskel, med samme utstyr først, og et søkefelt. Du velger øvelsen og bekrefter vekta: forslaget er omregnet vekt, ellers det du løftet sist. Innbytteren får samme sett og reps og står med «I stedet for …». **Tilbake til …** angrer. Originalen logges som urørt og «Byttet ut», så programmet ikke flytter vekta i den. Innbytteren logges med egen vekt og teller i rekorder. **Bytt bare i dag** påvirker ikke neste økt.
- **Hopp over økta** utsetter økta: den står først neste gang du trener. Loggen, vektene og plassen i programmet er urørt, og er økta ikke startet, beholdes det du har planlagt i den. I dag viser «Økt A er utsatt» resten av dagen, og **Start økt** virker fortsatt. På faste ukedager står den utsatte økta til du tar den, også når dagen er over (`S.active.wkHold`), og så følger programmet ukedagene igjen. Det samme gjelder **Avslutt uten å lagre**. I ATHX bytter kalenderen økta når uka er over. Teknisk: `postponeSession` og `S.active.putOff`.
- **Gå videre uten å ta den** står i samme boks, og på I dag når økta er utsatt. Du får en bekreftelse som sier hvilke løft som ikke får økning den gangen. Økta står som «Hoppet over» i loggen og i hele planen, men teller ikke som treningsdag.
- **Oppvarming** står alltid åpen, rett over arbeidssettene, så du ser hele øvelsen uten å trykke. Oppvarmingssettene er mindre og grå, med vekten under hvert sett. Det aktive oppvarmingssettet vises med vekt, skiver per side og reps i kortet. Rutene blir stående når oppvarmingen er gjort, så arbeidssettene ikke flytter seg. Pausen har en egen rad med fast høyde, så vekt, reps og arbeidssett ikke flytter seg når pausen starter og slutter. Hovedløft får full oppvarming der siste sett er en single på ca. 90 % av arbeidsvekten (80 % under 60 kg), så hoppet til første arbeidssett er lite. Repsene synker mot toppen, så oppvarmingen ikke sliter deg ut. Oppvarmingsvektene rundes til nærmeste 5 kg per side (10 kg på stanga, for eksempel 50, 70, 80 og 90 kg), så du slipper småskiver. Arbeidsvektene rundes ikke. Sekundærøvelser får to korte sett, det siste på ca. 85 %. Settene kan trykkes som gjort og gir 60 sekunders pause, men teller ikke som arbeidssett og lagres ikke i loggen.
- **Pauser etter type sett**, slik forskningen anbefaler: tunge sett 3 min, volumsett 2 min og lette hjelpeøvelser 90 s. Strength & Power, Cube, Juggernaut og Burgener har egne pauser. Oppvarming gir 60 s, og 2 min etter siste oppvarmingssett. Under **Innstillinger → Pause mellom sett** kan alle pauser skaleres til Kortere (75 %) eller Lengre (125 %), ved siden av pauselyden. Pauselengden rundes deretter til nærmeste 10 sekunder: 150 s × 75 % blir 110 s (1:50). Etter siste sett i økta går det ingen pause. Å rette reps på et sett som er gjort, starter ikke pausen på nytt.
- **Pausen står i dokken** (se over). Vekt og reps blir stående mens klokka teller ned. De siste 10 sekundene blir tiden og streken røde. Ved null blinker skjermen lyst én gang; overtid vises som +0:12. Pausen lagres (`stanga.v1.rest`), så den fortsetter der den var hvis appen laster seg på nytt midt i økta, for eksempel etter en oppdatering. På andre faner står pausen i linjen nederst, med **Til økta**, **+30** og **Avslutt**. Lyd ved slutten kan slås på under **Innstillinger**.
- **Skiver per side** regnes ut med 20 kg stang og skivene 20, 15, 10, 5, 2,5 og 1,25 kg. 25 kg er bevisst utelatt. Under **Innstillinger → Stang** kan du velge 15 kg stang. Da regnes skivene, oppvarmingen og laveste vekt på stangøvelser ut fra 15 kg. Arbeidsvektene i programmet endres ikke.
- **Startvektene** velges på programsiden under «Hvor starter du?»: **Tom stang** (nybegynnerprogrammene, markløft med 10 kg per side), **Et sett jeg klarte nylig** (vekt × reps gir et anslag på 1RM, Epley, regnet opp til 12 reps) eller **Jeg vet maksløftene mine**. Feltene er tomme til du har valgt eller skrevet noe, eller fylt med maksløftene du har lagret fra før. «Startvekter» står åpent, og **Aktiver program** står i dokken. Bytter du program, sier dokken hvilket som erstattes, og at loggen blir liggende. Bakgrunnsstoffet om programmet ligger bak raden «Om programmet, forskningen og øktene».
- **Hele planen** vises på programsiden før du aktiverer. I **Program**-fanen står uka du er i og neste, og **Vis alle uker** viser resten. Hver økt viser alle løftene med vekt. Fullførte økter står i blått. Planen viser vektene hvis alt går som planlagt, fullførte økter viser det du faktisk løftet, og resten oppdateres etter hver økt. Programmer uten fast slutt vises 12 uker fram.

## Supersett, trisett og kjempesett

To eller flere øvelser kan tas sammen, runde for runde: ett sett i hver, så neste runde. Med to øvelser heter det supersett, med tre trisett og med fire eller flere kjempesett.

- **I økta:** Etter et sett hopper appen til neste øvelse i gruppen. Pausen er da **15 sekunder** til å bytte («Til stangroing» over klokka), uten skalering fra Kortere eller Lengre pause. Etter runden kommer full pause, den lengste av pausene i gruppen. Har en øvelse flere sett enn de andre, tar du de siste alene med vanlig pause. Øvelsene i runden står åpne, merket «Supersett A1», «A2» osv.
- **I dagens økt:** Under **Endre øvelse** står **Supersett** med øvelsene du kan koble til («Ta settene vekselvis med …»), og **Ta ut av supersettet**. Der kan du også **søke i øvelsesbiblioteket** (eller lage en ny øvelse). Et treff åpner **Legg til øvelse** med øvelsen og supersettet valgt, så du bare fyller inn sett, reps og vekt. Under **Legg til øvelse** kan du velge **Supersett med** en øvelse i økta. Den nye øvelsen havner rett etter gruppen. Vil du ha et supersett av to nye øvelser, velger du **+ En ny øvelse**: den første legges til, og skjemaet åpnes igjen med søk etter den andre og supersettet allerede valgt. Dette gjelder bare i dag.
- **I egne programmer:** Åpne en øvelse i **Lag eget program** og huk av **Supersett med … (øvelsen over)**. Kobler du flere på rad, blir det trisett eller kjempesett. Koblede øvelser står innrykket i lista. Pausen du velger, er pausen etter runden.
- Progresjonen går per øvelse som før. Gruppen flytter ingen vekter.
- Teknisk: øvelser med samme `e.grp` står etter hverandre i økta (`grpJoin`, `grpLeave`). `todayCurrent` velger øvelsen i gruppen med færrest hovedsett, og `restAfterSet` gir 15 s (`GRP_SWITCH`) eller full pause. I egne programmer er det `link: true` på øvelsen.

## Settyper og tempo

Hver øvelse i et eget program, og hver øvelse du legger til i dag, kan ha en settype. Settene bygges av progresjonsregelen som før, og settypen former dem:

| Settype | Slik blir settene | Progresjonen ser |
|---|---|---|
| **Vanlige sett** | Alle like | Alle settene |
| **AMRAP i siste sett** | Siste sett: så mange du klarer, minst målet | Alle settene |
| **Toppsett + backoff** | Første sett tungt, resten 10 % lettere med samme reps | Toppsettet |
| **Dropsett** | Etter siste sett: rett ned 20 %, så 20 % til, uten pause, så mange du klarer | Settene uten droppene |
| **Myo-reps** | Et aktiveringssett nær failure, så minisett på 3–5 reps med 20 s pause | Aktiveringssettet |
| **Pyramide** | Vekta opp 5 % og repsene ned 2 for hvert sett. Siste sett er arbeidsvekta | Siste sett |

Dropp og minisett er merket D og M over rutene og har stiplet kant. Mens du er midt i dropp eller minisett, venter et supersett til du er ferdig. I en lett uke er settypen av. **Tempo eller pause-reps** er en fritekst per øvelse i programmet (for eksempel «3-1-1-0» eller «2 s pause nede») og står under øvelsen i økta. Teknisk: `ST`, `applySt` og `stCore`. Feltene heter `st` og `tempo` i programmet, og deles og vaskes i `cleanProg` sammen med `link`.

## Ta en annen økt i dag

Før økta er startet, står **Ta en annen økt i dag** ved siden av «Hopp over økta» på I dag. Du velger en av de to neste øktene i planen, med vektene planen gir. Dagens økt blir **utsatt**: den kommer rett etter, og så fortsetter programmet der det var. Ingen økter hoppes over, og ingen vekter går tapt.

- **Eksempel:** I dag står Økt A, og du tar Økt B. I morgen (neste gang du trener) står Økt A, og etter den fortsetter planen som før. Velger du økta to plasser fram, blir rekkefølgen den, så de to du hoppet forbi, og så videre.
- Hver økt beholder sin egen plass i programmet, så uke, prosent og progresjon stemmer, også i programmer med uker som Hybrid Hypertrophy.
- **Angre:** Før du har startet, står «Ta Økt A i dag likevel». Etter at økta er fullført, angres den ved å slette den i loggen, som før. Byttet kommer da tilbake slik det var.
- Én utsatt økt om gangen. En økt som er den samme som dagens (Økt A to plasser fram i StrongLifts), tilbys ikke. Går du videre uten å ta den flyttede økta, er den utsatte neste.
- **Hele planen** viser den utsatte økta med «Utsatt», og den flyttede som gjort på sin egen plass.
- Ikke i ATHX og egne programmer med faste ukedager, der kalenderen bestemmer. Der kan du allerede ta en økt på en hviledag.
- Teknisk: `S.active.post = {i, j, back}` (økt i utsatt, økt j først). `idxNext` flytter `a.idx` etter hver fullførte eller hoppede økt, og brukes også av `simulate`, Sammen og omregningen når du endrer en økt i loggen.

## Endre og slette økter i loggen

Trykk på en økt under **Fremgang** for å åpne den. Nederst står **Endre** og **Slett**.

- **Endre** gir et skjema med dato, kg og reps for hvert sett, RPE for hvert løft (vurdering for clean), resultatet på en metcon, minutter og RPE på metcon eller kondisjon og notatet. Trykk på valgt RPE en gang til for å fjerne den. Minuttene teller i metcon-budsjettet. Tomt felt for minutter betyr ukjent lengde. Tomt felt for reps betyr at settet ikke ble tatt. Endringene gjelder loggen, kurvene og rekordene. **Programmet regnes ut på nytt** når du endrer RPE, vurdering, kg eller reps på en av de siste 8 øktene i programmet. Appen spoler tilbake til før økta og spiller av øktene etter den med tallene du logget, én gang med de gamle og én gang med de nye tallene. Per løft: ville en senere økt fått andre vekter i løftet, er tallet brukt, og løftet står som før. Løft du ikke har tatt igjen siden, oppdateres. Loggen endres aldri, bortsett fra økta du retter. Hoppede økter flytter ingen vekter, og frie økter og venners økter teller ikke. Fremgang viser hva som endret seg, hvilken økt de nye vektene gjelder fra, og hvilke løft som står. De nye tallene gjelder alle økter du ikke har tatt, også neste økt på økt-siden (for eksempel en hjelpeøvelse som regnes fra 1RM). Er et løft ikke med i neste økt, ser du de nye tallene den dagen løftet kommer igjen. Er neste økt påbegynt, eller er programmet startet på nytt siden, flyttes ikke vektene. Bare den nyeste økta kan angres helt ved å slette den.
- **Slett** spør først. Den nyeste programøkta kan angres helt: programmet går tilbake til der det var før økta, med samme vekter og samme neste økt. Det gjelder også en økt som er hoppet over. Eldre økter slettes bare fra loggen, og vektene i programmet står som de er.
- Teknisk: Den nyeste økta i `S.history` har en kopi av programmet fra før økta (`undo`). Kopien fjernes fra den forrige økta når en ny lagres, så bare én kopi finnes om gangen.

## Side per løft

Trykk på et løft under **Toppvekt per økt** i **Fremgang**, på løftnavnet i økta, eller på **Se løftet** ved en rekord i oppsummeringen. Løft som bare er logget én gang, eller som ikke står i kurvene, ligger under **Alle løft**.

- **Øverst:** anslått 1RM nå, det beste noensinne med dato, og antall økter. Under står én setning om utviklingen, for eksempel «Anslått 1RM har gått opp 7,5 kg på 8 uker» eller at løftet ikke har slått det beste de siste fire øktene.
- **Kurven** viser anslått 1RM for hver økt (Epley fra det beste settet, opp til 12 reps, samme som rekordene i økta). Avstanden mellom punktene følger datoene, så et opphold vises som et opphold. Rekorder har en ring. Velg **3 mnd**, **1 år** eller **Alt**.
- **Tyngste vekt per antall reps:** 1, 3, 5, 8 og 10 reps. Er samme sett rekorden for flere repstall, står det bare én gang.
- **Øktene:** alle øktene med løftet, nyeste først, med like sett slått sammen («3 × 5 · 100 kg»), økta og programmet. 20 vises, **Vis flere** henter resten.
- Løft uten vekt (kroppsvekt) bruker flest reps, og komplekser bruker tyngste vekt.
- Alt regnes fra loggen (`liftStats` i `index.html`). Ingenting nytt lagres.

## Skybackup

Valgfritt og gratis for alle med konto. Slå på under **Innstillinger → Konto og kopi**.

- Hele appen (det samme som **Lag eksport**) lagres i én rad i tabellen `backups` i Supabase, noen sekunder etter hver endring, og før appen legges i bakgrunnen. Bare eieren kan lese og skrive raden.
- **Ny telefon:** Logg inn under Sammen. Er telefonen tom, hentes loggen med en gang. Har telefonen en logg fra før, sier appen fra, og du slår på skybackup under Innstillinger.
- **Flere telefoner:** Når appen åpnes eller vekkes, ser den etter endringer fra andre telefoner. Har denne telefonen ingen nye endringer, hentes skyen. Er begge endret, viser appen et kort med antall økter begge steder, og du velger **Bruk skyen** eller **Bruk denne telefonen**. Ingenting skrives over før du har valgt.
- **Slik hindres overskriving:** Raden har et versjonsnummer (`rev`) som databasen øker ved hver lagring. Appen lagrer bare hvis `rev` i skyen er det samme som sist den så.
- **Slå av** beholder kopien i skyen. **Slett kopien i skyen** fjerner den. **Slett alle data** sletter bare telefonen og slår av skybackup, så kopien i skyen ikke blir overskrevet av en tom logg. Sletter du kontoen, slettes backupen også.
- Hvor appen sist lagret (`rev`, tidspunkt, om noe venter), ligger i `stanga.sync` i telefonen, ikke i selve dataene.

## Sammen (trene med venner)

En egen fane der du legger ut når du skal trene, og vennene dine kan bli med. Konto er valgfritt. Uten konto virker appen akkurat som før, og Sammen-fanen viser bare en side for å lage konto.

**Oppsettet i Sammen:**

- **Oversikt** viser hvor mange venner som har en time i dag, inkludert venner som er påmeldt andres timer. Hver venn telles én gang, avlyste timer utelates, og en time over midnatt hører til begge dagene. Også tidligere timer samme dag inngår i tellingen. Det er planlagte timer som telles; «Aktiv nå» og «Trener nå» er separate statuser.
- **I dag**, **Kommende** og **Mine** filtrerer timene. Dine egne og timene du er påmeldt vises først. Tidligere timer kan åpnes fra dagsoversikten, men påmelding og endring er stengt når timen er over.
- **Ny time**, timedetaljer og **Nytt siden sist** åpnes i et ark nederst. Lukk eller Escape tar deg tilbake til oversikten. Valg av samme økt eller egen økt, tidsforslag, endring, avlysning og timechat bruker de samme funksjonene som før. Øktbanken åpnes fra skjemaet, og Tilbake henter fram skjemaet igjen.
- **Chat** og **Venner** ligger ved siden av Oversikt. Venner samler søk, venneforespørsler og programmer du har mottatt eller delt. Originalens temaer og Archivo brukes også i det nye oppsettet.

- **Innlogging** skjer med e-post og passord rett i appen. Det er ingen e-postbekreftelse, så du er innlogget med en gang. **Glemt passord?** sender en sekssifret kode på e-post. Koden og det nye passordet skrives inn rett i appen.
- **Brukernavn** velges første gang. Venner legges til med **Inviter med lenke** under Venner, eller ved å søke på brukernavn. Lenken deles fra delingsmenyen (eller kopieres), og den som åpner den, kommer til Venner med navnet ditt ferdig søkt opp, også etter å ha laget konto først. Den andre må godta. Er mottakeren ikke logget inn der lenken åpnes (på iPhone åpnes den i Safari, ikke i appen på Hjem-skjermen), står det hvem som inviterte, med en knapp som kopierer navnet, så det kan søkes opp i appen.
- **Inviter en venn til en time:** På en time du har lagt ut, viser **Inviter venner** gruppene dine og vennene som ikke er med ennå. Et trykk sender en vanlig chatmelding til vennen («Blir du med og trener? I morgen 18:00, Sats»), så den er lesbar i pushvarselet. I chatten vises den som et kort med **Se timen og bli med**. Det trengs ingen endring i databasen. Hvem du har invitert, huskes bare til appen lukkes.
- **Metcon og kondisjon følger timen:** Det du legger til på økta di (metcon, kondisjonsdelen eller Pete Plan), følger med i økta vennene ser på timen, også når du legger det til mens du trener. Notatet er bare ditt. De som kjører **samme økt**, får det inn i økta fra start. De som kjører **egen økt**, får et kort øverst på I dag med **Legg inn i økta** og **Ikke nå**. Det legges inn som en metcon med navn og tekst. Det ligger i samme felt som økta på timen, så databasen er uendret. Gjelder timer der du kjører en økt fra programmet.
- **Bli med med ett trykk:** **Bli med** på kortet melder deg på med en gang, med din egen økt. Har eieren lagt ut økta si, åpnes timen etterpå, der du kan bytte til **Samme som …**. Et tidsvindu åpner fortsatt timen, der du foreslår tid.
- **Inviter rett etter at timen er lagt ut:** en ny time åpnes med **Hvem vil du invitere?**. Der står gruppene dine øverst og vennene under, og en gruppe får invitasjonen med ett trykk. I en gruppe ser bare de som er venner med deg, selve timen.
- **Én liste:** alle timer som kommer, står under hverandre, dag for dag (I dag, I morgen, så dato). Kortet sier om timen er din, om du er med, eller hvem du kan bli med. Filtrene I dag, Kommende og Mine er borte.
- **Oversikten** viser dagens venner på én linje og timene rett under. Spørsmålet om varsler kommer under timene, og først når du har en time selv. Uten venner vises bare **Finn venner**.
- **Ny time:** **Legg ut time** står fast nederst i arket. «Din økt» er én linje («neste økt i programmet»), og **Endre** åpner valget.
- **To typer timer:** fast tid (andre melder seg på) og tidsvindu (andre foreslår et tidspunkt). Når du velger et forslag, blir timen fast, og de som foreslo det, står som påmeldt.
- **Økt på timen** er valgfritt: bare trene samtidig, en metcon fra øktbanken eller fritekst.
- **Din økt:** Timene du skal på, dine egne og de du er med på, får hver sin økt fra programmet i rekkefølge. Den første timen viser neste økt med løft og vekt, og det du har lagt til på økta: metcon, Pete Plan, kondisjonsdelen i ATHX og notat. Timene etter viser øktene etter det, med vektene planen viser hvis du klarer øktene før. På timen står hele økta med sett og reps. Bare du ser dette. Vennene ser ikke vektene dine. Når du legger ut en time, velger du under **Din økt** om du skal kjøre **neste økt i programmet** eller **noe annet**. Valget kan endres på timen («Kjør noe annet på denne timen» og tilbake), også på timer du er med på. En time med noe annet bruker ikke av øktene i programmet, så neste programøkt går til timen etter. Eieren deler ingen økt på en slik time, så vennene kan ikke velge «Samme økt». Velger du noe annet, får du et fritekstfelt, **Hva skal du trene?**, i skjemaet og på timen. Teksten står i lista som «Din økt: …», og bare du ser den. Vil du at vennene skal se det, bruker du **Økt → Skriv selv** over. Valget og teksten ligger i `S.sxOther` (id → `{t}`) på telefonen og følger med i skybackup.
- **Nytt:** Fanen viser et tall for nye forslag, påmeldinger, timer og venneforespørsler. Mens Sammen står åpen på oversikten eller Venner, hentes det nytt hvert halve minutt, og Venner henter nytt hver gang den åpnes.
- **Aktiv nå og Trener nå:** Mens en venn har Sammen åpen på skjermen, har vennen en grønn prikk på bildet sitt, og under Venner står «Aktiv nå». Har vennen en økt i gang, fra første avkryssede sett (også oppvarming) til økta er ferdig, hoppet over eller slettet, står det en manual som løftes i hjørnet av bildet, og «Trener nå». Manualen vinner over prikken, og står stille hvis telefonen har redusert bevegelse. Appen sier fra omtrent hvert minutt mens Sammen er åpen, og sier fra når du går ut av Sammen eller legger bort appen. Du regnes som aktiv i to minutter etter siste gang. Trener nå fornyes hvert 20. minutt mens du krysser av, og serveren glemmer det to timer etter siste gang, i tilfelle en økt blir liggende. Vennene ser bare status nå, aldri når du var der sist eller hva du trener. Ikke-venner ser ingenting. Bryteren **Vis vennene når jeg er i Sammen eller trener** under Innstillinger er på fra start, gjelder alle telefonene dine, og når den er av, lagres ingenting.
- **Chat:** Øverst i Sammen velger du **Oversikt**, **Chat** eller **Venner**. Under Chat kan du skrive til én venn eller lage en gruppe med venner. Alle i en gruppe kan legge til vennene sine, og de nye ser hele samtalen. Hver time har sin egen chat for eieren og alle som er påmeldt, og den finnes også som knapp på timen. «‹ Chat» og navnet på samtalen står fast øverst, og skrivefeltet står fast nederst, så du kommer tilbake uten å rulle helt opp. Det gjelder også med tastaturet oppe: da krymper appen til den synlige delen over tastaturet (`visualViewport`), og fanene skjules så lenge du skriver. Nye meldinger hentes hvert fjerde sekund mens samtalen er åpen. Bare de som er med i en samtale, kan lese den.
- **Varsler:** Slå på under **Innstillinger** eller fra kortet under timene i Sammen. Da får du pushvarsel når noen blir med på eller foreslår tid på timene dine, når noen skriver i en samtale du er med i, når noen vil legge deg til som venn, og når noen godtar forespørselen din. Et trykk på varselet åpner timen, samtalen eller Venner. Fra en samtale får du ett varsel til du har lest den, uansett hvor mange meldinger som kommer. Har du samtalen åpen på skjermen, kommer det ikke varsel fra den. Ikonet på Hjem-skjermen viser samme tall som Sammen-fanen. Mens appen er lukket, følger tallet med varselet: samtaler med uleste meldinger, nye påmeldinger og forslag, venneforespørsler du ikke har svart på og nye venner. Merker kan slås av i Innstillinger → Varslinger → Stanga. Hver telefon slår det på selv. På iPhone virker det bare når appen er åpnet fra Hjem-skjermen (iOS 16.4 eller nyere). Samme varsel fra samme person sendes høyst én gang per ti minutter. Når du logger ut, slås varslene av på telefonen.
- **Bare dette lagres i skyen** (Supabase, EU): e-post, brukernavn, navn, venner, timer, påmeldinger, forslag, chatmeldinger, programmer du deler med venner, metcons laget med «Lag en ny» og adressen for varsler hvis du har slått dem på. Treningsloggen blir på telefonen, med mindre du slår på skybackup (se under). Under **Innstillinger** kan du logge ut eller slette kontoen.
- **Tilgang:** Reglene i databasen sørger for at bare venner ser timene dine. SQL-en ligger i `supabase/migrations/`.

**Oppsett i Supabase (gjort):** *Confirm email* er slått av under *Authentication → Sign In / Providers*. E-post sendes gjennom Brevo (*Authentication → Emails → SMTP Settings*, `smtp-relay.brevo.com`, port 587), og malen *Reset password* er på norsk med `{{ .Token }}`. Avsender er foreløpig en gmail-adresse, som Brevo ikke anbefaler. Med eget domene kommer e-postene sikrere fram. *Site URL* er `https://br0hansen.github.io/stanga/`. Gratisprosjekter settes på pause etter en uke uten bruk og må da startes igjen i dashbordet.

## Egne programmer

Under **Program → Bibliotek** står **Dine programmer** øverst, med **+ Lag eget program**. De ferdige programmene står under.

- **Øktene:** Gi økta et navn, og legg til øvelser fra øvelsesbiblioteket med søk. Finnes ikke øvelsen, lager du den selv med navnet du skrev. Et nytt program starter med én økt, og **+ Legg til økt** gir flere, opptil sju.
- **En åpen øvelse** viser bare det som endres oftest: **Sett**, **Reps** og **Pause**, alle med − og +. Pilene **↑** og **↓** ved navnet flytter øvelsen. Progresjonen står som én linje med en setning («Vekta øker hver gang du klarer alle settene») og **Endre**. Da åpnes lista med de fem reglene, hver med en setning, og økningen. **Flere valg** åpner settype, tempo og, for egne øvelser, vanlig stang. De står åpne når øvelsen allerede bruker en av dem. **Ferdig** lukker øvelsen, og **Fjern øvelsen** tar den ut.
- **Progresjon per øvelse:**
  - **Lineær:** Tar du alle reps i alle settene, går vekta opp med økningen du har valgt (1,25, 2,5 eller 5 kg). Bommer du tre økter på rad, går den ned 10 %. Samme regel som StrongLifts.
  - **Dobbel progresjon:** Du jobber i et spenn, for eksempel 8–12 reps. Tar du alle settene, går målet opp én rep neste gang. Når alle settene når toppen, går vekta opp, og du starter nederst igjen.
  - **Trinn:** Som i GZCLP. Tar du alle reps, går vekta opp. Bommer du, beholder du vekta og deler opp repsene. Med 5 reps eller færre får du flere sett med færre reps (5×3 → 6×2 → 10×1). Med flere reps går repsene ned to om gangen (3×10 → 3×8 → 3×6). Bommer du på siste trinn, starter du på nytt på 85 % av vekta.
  - **Bølge:** Som i 5/3/1. Vekta du legger inn, er treningsmaksen (omtrent 90 % av 1RM). Ukene går 5-ere, 3-ere, 5/3/1 og en lett uke, med så mange reps du klarer i siste sett. Etter hver fjerde uke går treningsmaksen opp med økningen. Er et siste sett under målet, står den en syklus til. Bølgen bestemmer sett og reps, så de valgene er skjult.
  - **Fast:** Vekta står til du endrer den med − og + i økta. Neste gang starter du på vekta du endte på.
- **Lett uke hver 4. uke:** Valgfritt for hele programmet. Uke 4, 8, 12 … får halvparten av settene og 10 % lettere vekt, og vektene står den uka. Øvelser med Bølge har sin egen lette uke i samme uke. Uka regnes som i planen: økter per uke i rotasjon, eller antall treningsdager på faste ukedager.
- **Når du trener:** **Økter i rotasjon** (A, B, A …, når det passer deg) eller **Faste ukedager** (en økt eller hviledag for hver dag). På faste ukedager er neste økt den første treningsdagen fra i dag. På en hviledag står neste økt med datoen og «Hviledag i dag», og du kan ta den likevel. Da blir neste økt den som kommer etter i uka. En treningsdag du ikke trente, går ut, med mindre du utsatte økta.
- **Supersett, settype og tempo:** Per øvelse kan du koble den til øvelsen over (supersett), velge settype (AMRAP, toppsett + backoff, dropsett, myo-reps eller pyramide) og skrive tempo. Se egne avsnitt under.
- **Startvekter:** Forslaget er den tyngste vekta du brukte sist i øvelsen, ellers tom stang. Øvelser med kroppsvekt (pull-ups, dips) starter på 0 kg ekstra.
- **Mål og vekt:** Hver øvelse går på **Reps** eller **Tid**, og er **Med vekt** eller **0 kg**. På tid er målet i sekunder, og − og + går i steg på 5 sekunder i økta. En øvelse med 0 kg har ingen startvekt og viser ikke kilo. Den øker i reps eller tid innenfor spennet, eller står fast. Trinn og Bølge finnes bare for reps med vekt. Planker starter på tid og 0 kg. Teknisk: `sec` og `nw` på øvelsen, `rulesFor`, `stFor` og `ruleTxt`. Vil du bare starte på 0 kg og øke senere, skriver du 0 i startvekta (ikke stangøvelser). **Legg til øvelse** i dagens økt har også reps eller tid, og godtar 0 kg. Sekunder teller ikke i anslått 1RM eller kilo løftet.
- **Vekta i økta:** Alle øvelser i egne programmer har **Vekt i dag** med − og +, uansett progresjonsregel. Neste økt regnes fra vekta du brukte. I Bølge og i lette uker gjelder endringen bare i dag. Skal du skrive inn et tall, bruker du **Program → Oppsett → Arbeidsvekter og treningsmaks**.
- **Kopiere:** **Kopier og lag ditt eget** står på StrongLifts, Starting Strength og GZCLP, og **Kopier** på dine egne programmer. StrongLifts og Starting Strength blir like som originalen. GZCLP blir T1 5×3 og T2 3×10 med Trinn og T3 3×15–25 med dobbel progresjon. Er programmet du kopierer aktivt, følger byttene dine med. Programmer med prosenter og uker (5/3/1, Juggernaut, Cube og de andre) kan ikke kopieres ennå, men Bølge gir hovedsettene til 5/3/1 i et eget program.
- **Endre:** Er programmet aktivt, står **Endre programmet** øverst under **Program → Oppsett**. Ellers står **Endre** på programsiden. Endringer gjelder fra neste økt du ikke har begynt på. Vekta ligger per øvelse og opplegg, så du mister ikke det du har bygd opp. Samme løft med samme regel og reps i flere økter deler vekt (knebøy i økt A og B). Bytter du reps eller regel, får opplegget sin egen vekt, med forslag fra det andre.
- **Utkast:** Alt du gjør i **Lag eget program** lagres som utkast underveis, så du kan jobbe med et program over flere dager. **Lagre utkast** i dokken lagrer og lukker. Utkastene ligger øverst i **Bibliotek** under **Utkast**, og et trykk åpner dem igjen. Du kan ha flere. Når du trykker **Lagre programmet**, blir utkastet til et program. Endrer du et program du har fra før, er programmet urørt til du trykker **Lagre endringene**, også om det er aktivt. **Slett utkastet** (eller **Forkast endringene**) står nederst på siden. Teknisk: `S.progDrafts`, `peKeep` og `peResume`. Utkastene følger med i skybackup og i kopien av dataene.
- **Slette:** Et aktivt program kan ikke slettes. Bytt til et annet først. Loggen beholder øktene.
- **Dele med en venn:** **Del med en venn** på programsiden. Begge må si ja: du velger vennen og bekrefter, og vennen får programmet under **Sammen → Venner → Programmer til deg**, der det kan ses og godtas eller avslås. Først når vennen godtar, havner en kopi under vennens Dine programmer. Vennen får øktene, øvelsene og reglene, ikke vektene eller loggen din. Du ser svaret under **Programmer du har delt**, og kan trekke tilbake det som venter. Begge får pushvarsel hvis det er slått på. Alt som kommer fra andre, sjekkes og vaskes før appen bruker det.
- **Teknisk:** `S.userProgs[id]` holder programmene. `userDef` gjør dem om til samme form som `PROGRAMS`, og `buildUser` og `progressUser` er motoren. Reglene ligger i `RULES`: en ny regel, for eksempel RPE-styrt, er ett nytt felt der, med navn, forklaring, hvilke felt den bruker og hva som skjer etter økta. Delingen ligger i tabellen `program_shares` (se `supabase/migrations/20261103180000_programdeling.sql`).

## Øvelsesbiblioteket

453 øvelser med norske navn, utstyr, kategori og hovedmuskler. 365 er valgt ut fra [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (Unlicense, fri bruk), og 88 som manglet er lagt til: wall balls, burpees, kettlebell swing, thruster, bokshopp, toes-to-bar, romaskin, SkiErg og flere, pluss 38 alternativer fra RP-arkene (for eksempel nedtrekk med bredt grep, lav skrå DB-benk, tricepspress over hodet med EZ-stang og foroverbøyd skuldertrekk) og 18 fra RP Strength sine muskelguider til Brosesh (for eksempel belt squat, seal row, sidehev i maskin og triceps pushdown i maskin). Øvelser appen har fra før, peker til sin egen versjon, så det blir ett navn og én vekt. Søket virker på norsk og engelsk, og på utstyr og muskler. Biblioteket brukes i **Lag eget program** og under **Program → Oppsett → Øvelser og bytter → + Egen øvelse**. Ligger i `EXLIB` i `index.html`.

## RP Hypertrofi 3 og 5 dager

**Program under Program → Bibliotek.** Lagt inn fra de to RP-arkene (Renaissance Periodization): *Male Physique Template 3x Week Full Body* og 5-dagersmalen (`N_F_5_1`). Prosentene og reglene er tatt fra formlene i arkene.

- **Tre mesosykluser, 13 uker:** Basis (4 uker + deload), Metabolitt (4 uker + deload, med supersett) og Resensitivisering (2 uker + deload). 3-dagersprogrammet har press, bein og trekk. 5-dagersprogrammet har bryst og rygg, forside lår, rygg og bryst, sete og baksida lår, og skuldre og armer.
- **Plasser med alternativer:** Hver plass i økta er en kategori fra arket, for eksempel flat press eller nedtrekk og pull-ups, med en standardøvelse. Standardøvelsene er valgene fra Meso 1 i Jonas sitt ark. Plasser uten valg har fått en vanlig basisøvelse. Alle alternativene i arket ligger i øvelsesbiblioteket og kan velges under **Program → Oppsett → Øvelser og bytter** for hele mesosyklusen, eller med **Endre øvelse → Bytt i resten av planen** eller **Bytt bare i dag** i økta.
- **Vekt:** prosent av 10RM i øvelsen. Uke 1 er 85 % (Basis), 75 % (Metabolitt) eller 100 % (Resensitivisering), og uke 2, 3 og 4 er 5 %, 7,5 % og 10 % over uke 1. Andre øvelse i et supersett starter på 60 %. 10RM skrives inn på programsiden. Står et felt tomt, finner du vekta i første økt med − og +, og appen anslår 10RM fra settene (Epley med reps + reps i reserve). Ved hver ny mesosyklus regnes 10RM ut fra settene dine. Tar du **mer vekt enn planen** med − og + (ikke bare avrunding) og repsene sitter, går 10RM opp med en gang, så neste uke ikke blir lettere enn det du løftet (fra versjon 134). I andre øvelse i et supersett blir 10RM minst det som gir den vekta igjen. Flere reps på samme vekt er vanlig RP-progresjon og hever ikke 10RM. 10RM kan rettes under **Vekter i programmet**.
- **Reps i reserve er målet, ikke et repstall.** Slik står det i RP sin how-to og FAQ: *«If the rep goal says "3/fail," then you are to stop the set when you think you've got about 3 reps left in the tank.»* Hvert sett tas til du har 3, 3, 2 og 1 rep igjen (uke 1–4), og repsene blir det de blir. Arket har ikke noe repstall, bare `3/fail` osv. Kortet viser «3 reps i reserve» og hvordan det kjennes (FAQ 5), for eksempel «stanga går merkbart tregere mot slutten, men det er ikke veldig tungt». Ingen sett går til failure.
- **Føre inn reps:** Tallet i registreringsflaten er et forslag, og du retter det med − og + før du trykker. Forslaget er det du tok i samme sett forrige uke på plassen, ellers settet før i dag, ellers midt i området under (13, 20 eller 8). Fallende reps fra sett til sett er forventet, så RP-sett vises alltid som gjort og aldri som bom.
- **Første sett sjekkes** (FAQ 19 og how-to steg 3). Kortet har feltet **«Første sett: 7–19 reps»** (Basis), 11–29 (Metabolitt) eller 4–11 (Resensitivisering). *«For all sets after the first of each exercise, any and all reps are fine.»* Havner første sett utenfor, er 10RM feil, og RP sier å endre den 10–20 %. Appen spør om 10RM skal opp (eller ned) 10 %, med **OK** og **La være**. Sier du OK, endres 10RM når økta fullføres, og vektene gjelder fra neste gang. Andre øvelse i et supersett sjekkes ikke, fordi den er forhåndsslitt.
- **Vurdering:** Etter hver øvelse svarer du hvor støl du var fra sist og hvor tunge repsene var. Lett gir ett sett mer neste uke, passe like mange og tungt ett mindre, som 1, 0 og −1 i arket. Vurderingen spørres ikke i uka før deload.
- **Manualer** rundes til hakkene som finnes: 1 kg opp til 12 kg, så 12,5 kg, og deretter 2,5 kg (15, 17,5, 20 …). «Juster vekt» går til neste manual opp eller ned. Stang og maskin rundes til 2,5 kg. Hvilke øvelser som bruker manualer, står i øvelsesbiblioteket (`LIFTS[…].db`), og avrundingen er `rW` og `dbStep`.
- **Deload:** 2 sett, hvert med halvparten av repsene i samme sett i uke 1, rundet ned (FAQ 3 og how-to steg 6): 9, 8, 7 i uke 1 gir 4 og 4. Aldri under 1. Har du ikke tatt uke 1, er det halvparten av forslaget. De siste dagene i uka er vekta også halvert, som i arket. Andre øvelse i et supersett står over.
- **Video:** Alle øvelsene fra arkene har en **Video**-knapp i øvelseskortet. Den åpner instruksjonsvideoen fra RP i et ark over økta, fra youtube-nocookie.com, så YouTube ikke setter sporingskaker før du spiller av. Lukk, Escape eller trykk utenfor stopper videoen. Under videoen står en lenke til YouTube, hvis den ikke kan spilles i appen. Lenkene ligger i `EXVID`, og knappen vises i alle programmer som bruker øvelsene, for eksempel benkpress i StrongLifts. Unntaket er Brosesh, som viser videoene fra RP-guidene (se under).
- **Teknisk:** `RP_CAT` (kategoriene med alternativer), `RP_DAYS` (øktene), `buildRp` og `progressRp` i `index.html`. Instansen har `rm` (10RM), `est` (siste anslag), `sets` (sett neste uke per plass), `r1` (repsene i alle settene i uke 1, en liste; eldre programmer har bare første sett som tall), `last` (repsene sist, som blir forslaget) og `swaps` (valgt øvelse per plass). Frie sett har `rpFree` og `rpRange` (området for første sett, `RP_RANGE`), og forslaget første gang står i `RP_MID`. Svaret på sjekken av første sett ligger i øvelsen som `cal` og følger med i loggen. En plass heter «meso.dag.rad».

## Brosesh

**Program under Program → Bibliotek.** Eget 12-ukersprogram med tre helkroppsøkter i uka (A, B og C), bygd på [RP Strengths hypertrofiguide](https://rpstrength.com/blogs/articles/complete-hypertrophy-training-guide). Samme økter hele veien, så det er lett å se fremgang.

- **Øktene:** A: beinpress, brystpress i maskin, bryststøttet roing, sittende lårcurl, sidehev, bicepscurl i kabel og stående tåhev. B: rumensk markløft med manualer, skrå DB-benk, nedtrekk, beinspark, lenende sidehev i kabel, vekslende bicepscurl og kabelcrunch. C: hack squat, sittende kabelroing, butterfly, sittende lårcurl, sidehev, triceps pushdown og stående tåhev. De store øvelsene har 3 × 8–12 og 2,5 min pause, de små 2 × 10–15 eller 12–20 og 90 s pause.
- **Uke for uke:** To blokker på fem uker pluss deload. Reps i reserve er 3, 3, 2, 2 og 1–2. I uke 5 og 11 holdes rumensk markløft og hack squat på 2, og isolasjonsøvelsene kan gå til 0–1.
- **Progresjon:** Målet er én rep mer enn sist i hvert sett, opp til toppen av repområdet. Når alle settene når toppen, går vekta opp 2,5 kg, og du starter to reps over bunnen. Første gang står det et forslag (vekta du brukte sist, ellers et forsiktig anslag), og du justerer med − og +.
- **Sett:** Etter hver øvelse svarer du lett, passe eller tungt. Tungt gir ett sett mindre neste gang, lett to uker på rad gir ett sett mer, mellom 1 og 4 sett. Vurderingen spørres ikke i uke 5 og 11. I uke 7 starter du med like mange sett som i uke 1.
- **Deload (uke 6 og 12):** 80 % av vekta rundet ned til nærmeste 2,5 kg, bunnen av repområdet, 2 sett der det står 3 og 1 der det står 2.
- **Bytter og video:** Hver plass har alternativene fra RP Strength sine muskelguider (bryst, rygg, forside lår, baksida lår, sideskulder, biceps, triceps, legger og mage), 122 øvelser i alt. De kan velges under **Program → Oppsett → Øvelser og bytter** eller med **Endre øvelse** i økta. Hver øvelse har videoen fra guiden. Videoene vises bare i Brosesh, og de andre programmene beholder videoene fra arket.
- **Teknisk:** `BRO_CAT` (alternativene), `BRO_VID` (videoene), `BRO_DAYS` (øktene), `buildBro` og `progressBro` i `index.html`. Instansen har `bro` (vekt og reps per plass og øvelse), `sets` (sett neste gang), `lett` (lett på rad), `blk` (blokka) og `swaps`. En plass heter «dag.rad».

## Hybridprogram

**Eget program under Program → Bibliotek.** Programmet kombinerer muskelvekst, styrke og kondisjon. Før aktivering bygger du din variant i en kort onboarding. Sammendraget viser antall økter, blokkene, lette uker og evalueringsuka før du starter.

- **Treningsdager:** 3 dager gir tre helkroppsøkter med rolig kondisjon, intervaller og kontrollert metcon. 4 dager gir to overkropps- og to underkroppsøkter. 5 dager bruker samme fire styrkeøkter og legger til 35–45 minutter rolig kondisjon som egen dag.
- **Varighet:** Velg 8–16 uker. Syklusen deles i blokker på 3–5 uker. Siste uke i hver blokk er lett, bortsett fra siste blokk, der siste uke er en kontrollert evaluering. Dette er ikke en makstest.
- **Muskelfokus:** Velg balansert, bryst, rygg, bein, forside lår, bakside lår, sete, skuldre, armer eller legger. Grunnprogrammet beholdes, mens seks ukentlige arbeidssett legges til det valgte området. Totalt blir det 39 styrkesett i en vanlig uke.
- **Progresjon:** Vanlige øvelser bruker dobbel progresjon. Først øker repmålet innen området, deretter vekta når alle settene når toppen med riktig RIR. Tunge sett i knebøy og benk går fra 5–7 reps i blokk 1 til 4–6 i blokk 2 og 3–5 i senere blokker. RPE-en du logger brukes til å avgjøre neste mål.
- **Lette uker og evaluering:** I en lett uke blir 3 sett til 2, 2 sett til 1 og vekta omtrent 10–15 % lettere, med 4–5 reps i reserve. I evalueringsuka er tunge knebøy- og benksett 2 × 5 med omtrent 2 reps i reserve, mens hjelpeøvelsene får ett lett sett. Lette uker flytter ikke arbeidsvektene.
- **Kondisjon:** Programmet fordeler rolig arbeid, intervaller og metcon etter styrkeøktene. Intervallene bygges fra 3 × 3 til 4 × 3 og 4 × 4 minutter. Valgt muskelfokus påvirker rådet om apparat og øvelser, slik at kondisjonen ikke unødvendig dobler belastningen.
- **Arbeidsvekter i uke 1:** For knebøy og benk skriver du et nylig tungt sett som vekt × reps. Appen anslår 1RM med Epley og regner ut den tunge 3 × 5-økta med omtrent 3 reps i reserve. Den moderate 3 × 6-økta starter 15 % lettere. Begge vektene og repoppsettet vises før aktivering. For hjelpeøvelsene vises sett, repområde og RIR ved siden av et valgfritt forslag basert på det du brukte sist, ellers en forsiktig start. Alle forslag kan justeres i økta.
- **Teknisk:** `HY_BLOCKS`, `HY_FOCUS` og `HY_DAYS` beskriver sykluser, fokusmoduler og økter. `buildHybrid` lager økta og `progressHybrid` styrer dobbel progresjon. Instansen har `cfg` (dager, uker og fokus), `hy` (vekt og repmål per øvelsesvariant), `total` og `_hyBlock`.

## Hybrid Hypertrophy 12 uker

**Program under Program → Bibliotek.** Muskelvekst, styrke og CrossFit-kapasitet i samme program. Tre økter i uka med tre styrkeøvelser à 4 sett (36 styrkesett i uka) og en metcon på 20–30 minutter etter styrken.

- **Øktene:** Dag 1: benkpress, sittende kabelroing og hang power clean, metcon på RPE 8. Dag 2: skrå DB-benk, nedtrekk og beinspark, metcon på RPE 6–7. Dag 3: Arnold press, nedoverskrå manualbenk og beinpress, metcon på RPE 8. Metconen står som dagens metcon med eksempler, klokke og resultatfelt.
- **Vekter:** Prosent av 10RM i øvelsen. Uke 1–2: 4 × 12 på 80 og 82,5 %. Uke 3–4: 4 × 10 på 85 og 87,5 %. Uke 5–8: 4 × 8 på 87,5, 90, 90 og 92,5 %. Uke 9–12: 4 × 6 på 92,5, 95, 95 og 97,5 %. Rundet til nærmeste 2,5 kg. Vekta står i alle fire settene, og siste sett ender med 1–2 reps i reserve. Med Epley er 80 % av 10RM omtrent en 20RM, så første sett i 4 × 12 har god margin, og den dekker trettheten over fire sett. Vekta kan justeres med − og + i økta. (Til og med versjon 116 var prosentene 10 poeng høyere. Det ga 90 % i 4 × 12, som holdt i ett sett og så ble for tungt.)
- **10RM:** Skrives inn på programsiden. Tomme felt finner du i første økt, og appen regner ut 10RM fra siste sett. Anslaget bruker reservene planen legger opp til, så 10RM står når du følger planen. **Slår du planen**, altså mer vekt eller flere reps enn målet og alle repsene i alle settene, går 10RM opp med en gang, og økta sier fra («25 kg × 12 er mer enn planen (22,5 kg × 12), så 10RM går opp …»). Bare mer vekt eller flere reps teller, så avrundingen av planvekta ikke får 10RM til å krype opp av seg selv. Tar du av vekt i økta, går 10RM ned med en gang. Vektene fra neste gang regnes ut fra det nye tallet. Etter uke 4 og 8 blir anslaget fra settene dine ny 10RM, uten makstester. (Til og med versjon 131 gikk 10RM bare opp etter uke 4 og 8, så 25 kg × 12 kunne bli 22,5 kg × 10 uka etter. Versjon 132 retter det én gang: den siste økta med hver øvelse i blokka sjekkes, og en økt du ikke har begynt på, bygges på nytt.)
- **Hang power clean:** 4 × 5, 4 × 4 og 4 × 3 i uke 1–4, 5–8 og 9–12. Etter øvelsen svarer du hvordan løftene gikk: raske og rene gir 2,5 kg mer neste gang, tregere samme vekt, og teknikk som svikter eller reps som mangler gir 2,5 kg mindre.
- **Pauser og evaluering:** 2,5 min pause, 90 s på beinspark. Etter uke 4, 8 og 12 minner appen deg om å evaluere arbeidsvekter, kroppsvekt, muskelvekst, metconer og restitusjon. Deload er ikke lagt inn, men tas ved behov.
- **Teknisk:** `HH_WEEKS`, `HH_HPC`, `HH_DAYS`, `buildHh` og `progressHh` i `index.html`. Instansen har `rm` (10RM), `est` (siste anslag), `hpc` (arbeidsvekt i HPC) og `blk` (blokka, 0–2).

## Benk & Badeshorts

**Program under Program → Bibliotek.** Tre økter i rotasjon, tre styrkeøvelser i hver og ca. 30 minutter metcon etterpå. Uten fast slutt.

| Økt | Øvelser |
|---|---|
| **Tung benk** | Benkpress 5 × 5, supersett: pull-ups 4 × 6–10 og stangroing 4 × 8–10 |
| **Skråbenk og skuldre** | Skråbenk 4 × 6–10, supersett: sittende kabelroing 4 × 8–12 og sidehev 4 × 12–20 |
| **Lett benk og bein** | Benkpress 3 × 8–10, hack squat 5 × 6–10, Booty Builder 4 × 6–10 |

- **Vekter:** Tung benk øker 2,5 kg når 5 × 5 sitter, og går ned 5 % etter tre bom på rad. Resten har dobbel progresjon, og neste repmål regnes fra repsene du faktisk tok. Tung og lett benk har hver sin vekt. Startvektene foreslås som 83 og 74 % av anslått 1RM fra sist du tok benk (90 kg × 8 gir 95 og 85 kg).
- **Finne startvekta:** Felt kan stå tomme. Programsiden forklarer hvordan du finner vekta (2–3 reps igjen etter første sett). Første gang du tar en øvelse etter aktivering, står den samme hjelpen i økta, også når vekta er et forslag, og + 10 kg gjør det raskt å komme opp. Styres av `find` på programmet og `firstTry`.
- **Felt du har fylt ut:** Startvekter du har skrevet inn på en programside, står der når du kommer tilbake, for eksempel fra «Se hele planen» eller biblioteket. Det gjelder alle programmene (`startKeep` og `startFill`), til du aktiverer programmet, tar en økt eller lukker appen.
- **Progresjonen vises:** Under vekta i økta står reptrappa med dagens mål og hva du får neste gang hvis alle settene når målet. Ferdige øvelser viser neste mål, og programsiden og Program → Plan har oversikten for alle øvelsene. Teksten regnes med samme regel som progresjonen (`prgNext`), på en kopi. Styres av `prg` på programmet (`vPrg`, `prgMiss`, `prgDone`, `vPrgAll`).
- **Booty Builder:** Tok over for rumensk markløft i versjon 166. En økt du ikke har begynt på, bygges på nytt, og en økt du er i gang med, står. Loggen og vekta i rumensk markløft er urørt.
- **Supersett:** 90 sekunder mellom pull-ups og stangroing, fordi de trener de samme musklene, og 45 sekunder mellom kabelroing og sidehev.
- **Teknisk:** Programmet går på motoren for egne programmer (`userDef`) og legges til i `PROGRAMS`. Fem felt på øvelsen finnes bare her: `drop`, `best`, `sw`, `hint` og `start`. De følger ikke med når programmet kopieres. Testene står i `tests/benk-badeshorts.test.cjs`.

## Idrettsstyrke ungdom

**Program under Program → Bibliotek.** 16 uker styrke for unge idrettsutøvere utenom sesongen, særlig i håndball og andre idretter med hopp, kast og retningsendringer. Tre helkroppsøkter i uka (A, B og C), hopp eller kast først og skuldre til slutt. Vil du bare trene 12 uker, stopper du etter uke 12.

- **Blokker:** Teknikk (uke 1–4), grunnstyrke (5–8), styrke (9–12), styrke og kraft (13–16). Uke 4, 8, 12 og 16 er lette: to sett og omtrent 80 % av vekta du løftet sist.
- **Sett og reps:** Hovedløftene (knebøy, benk, markløft, skulderpress) går fra 2 × 10 til 4 × 5. Støtteøvelsene går 8, 10 og 12 reps i hver blokk. Pull-ups, Nordic hamstring, planker, hopp og kast har egne løp.
- **Vekter:** Knebøy og markløft kan øke 2,5 kg hver vanlige uke, benk og skulderpress i uke 5, 7, 9, 11, 13 og 15, og støtteøvelsene i uke 5, 9 og 13. Vekta går bare opp når alle reps satt i økta før. Én bom: samme vekt. To på rad: omtrent 10 % ned. Startvektene er valgfrie. Programsiden forklarer hvordan du finner dem (10 reps med omtrent 4 igjen), og det grå tallet i feltet er forslaget appen bruker når det står tomt. Tomme felt starter lett, og forslaget bruker aldri det noen andre har løftet på samme telefon.
- **Uten kilo og på tid:** Øvelser med kroppsvekt, strikk, medisinball og hopp viser bare reps (`nw`). Planke og Copenhagen-planke føres i sekunder (`sec`), og − og + går i steg på 5 sekunder.
- **Teknisk:** `HB_SCH` (sett og reps per uke), `HB_INC` (uker med økning), `HB_CAT` (bytter), `HB_DAYS`, `buildHb` og `progressHb` i `index.html`. Testene står i `tests/idrettsstyrke-ungdom.test.cjs`.

## Pete Plan

Et fast kondisjonsvalg ved siden av øktbanken, på romaskin, ski eller sykkel. Kan slås av og på under **Program → Oppsett → Kondisjon: Pete Plan**. Bytte av løft, avslutte programmet og lagrede maksløft ligger under **Program → Oppsett**.

**Vekter i programmet** (under Løft og vekter): tallene programmet du kjører regner vektene ut fra, som treningsmaks, 1RM, toppsett, backoff og arbeidsvekter, kan rettes for hånd. Appen prøver hvert tall og viser hvilke som styrer de neste øktene og fra hvilken økt ("Brukes i neste økt", "Brukes fra Dag 1 (uke 5 av 12)"). Tall som ikke brukes de neste 9 øktene, ligger under «Andre tall i programmet». Neste økt bygges på nytt med en gang, med mindre den er påbegynt. Programmet fortsetter med vanlig progresjon fra de nye tallene, og loggen endres ikke.

- [Pete Marstons nybegynnerprogram](https://thepeteplan.wordpress.com/beginner-training/): 24 uker, 72 hovedøkter og 48 valgfrie ekstraøkter. Tabell og fartsmål ligger i `pete-beginner.js`. Uke 14 valgfri økt 5 følger oversiktstabellen (7 × 500 m); kildens forklaring sier 8 × 500 m.
- Ro, ski og sykkel har hver sin øktteller og sine egne resultater. Valgfrie økter flytter ikke hovedprogrammet. Programmet avsluttes etter 24 uker og kan startes på nytt per apparat.
- Målfarten viser hvilken tidligere økt på samme apparat den bygger på. Henvisningene følger programmets forklaringer; når et relevant resultat mangler, merkes et alternativt startforslag som Stangas forslag. Valg om å øke på slutten står som veiledning, ikke en automatisk økning etter hver økt.
- Første startfart kan settes manuelt og lagres separat for rolig arbeid, korte intervaller og lange intervaller. Dermed kan for eksempel 6 × 500 m starte på 1:47 uten at 5000 m får samme mål. Ellers regnes første mål ut fra testet tid (2K, sykkel 4K) med Pauls lov: snittfarten blir ca. 5 s tregere per 500 m hver gang distansen dobles, som tilsvarer ca. 4 % i Riegels formel. Intervaller får 7,5 s ekstra og rolig arbeid 8 s, så 6 × 500 m går på 2K-fart − 2,5 s, 2 × 2000 m på 2K-fart + 7,5 s og 5000 m rolig på 2K-fart + 14,6 s. Drag på tid regnes om til meter med testfarten. Sikkerhetsnett: et intervallmål blir aldri mer enn 5 s roligere enn det den siste rolige økta tilsier med samme modell, så en gammel testtid ikke gir intervaller som er roligere enn det du allerede har rodd. Uten testtid brukes den samme regelen fra den rolige økta. Dette er Stangas regel, ikke Marstons. Nybegynnerøktene brukes ikke til å anslå nye makstider.
- Resultatet registreres som snittfart uten pauser, tid per drag / total tid for distanseøkter, eller fart for hvert enkelt drag. Alle drag må være gyldige i dragmodus. Snittfart, tid og fart per drag stilles på et hjul med minutter, sekunder og tideler (som på monitoren, for eksempel 1:52.4), så du slipper å skrive kolon (tallastaturet på iPhone har bare komma). Hjulet starter på det du har lagt inn, ellers på målet. **Ferdig** lagrer det hjulet viser, også når du traff målet akkurat. Et trykk utenfor lagrer bare hvis du har endret noe. Like lange distansedrag bruker vanlig snitt; like lange tidsdrag bruker total arbeidstid delt på total distanse. Innsats kan registreres som Kontrollert, Hard eller Maksimal, og vises sammen med dragene i loggen. Valgt innsats kan fjernes ved å trykke igjen.
- Stangas forsiktige tillegg til fartsmålene: Hard innsats hindrer raskere mål fra den aktuelle referansen. Maksimal innsats eller minst 3 % økning i splittid fra første til siste halvdel av dragene gir minst 2 viste sekunder roligere mål enn resultatet; et allerede roligere mål beholdes. Også en nyere vanskelig økt av samme type på samme apparat kan bremse et gammelt mål. Tersklene er produktvalg, ikke forskningsvaliderte fysiologiske grenser. Uten innsatsdata eller drag beholdes programreglene. Mengden i originalplanen endres ikke.
- Ski bruker rooppsettet, og sykkel dobler meter med fart per 1000 m. Tidsøkter og pauser beholdes. Ski og sykkel er uttrykkelig Stanga-tilpasninger.
- Overgangen starter nybegynnerprogrammet på uke 1 per apparat. Eldre logg og påbegynte utkast fra treukersrotasjonen beholdes. Sletting av den sist gjeldende Pete-økta gjenoppretter bare det aktuelle apparatets tilstand.
- Økta teller som kondisjon i metcon-budsjettet, med beregnede minutter som forslag.

## Programguide

Under **Program → Bibliotek → Programguide** står det hva hvert program fokuserer på, hvem det passer for, hva forskningen sier og hva man realistisk kan forvente. Hver påstand har et evidensnivå (A, B, C eller H) og lenke til kilden. Teksten ligger i `GUIDE`, `GUIDE_GENERAL` og `REFS` i `index.html`. Kildene ble slått opp i PubMed i oktober 2026.

## Strength & Power

- Ett hovedløft per økt: benk på dag 1, knebøy på dag 2 og power clean på dag 3.
- Sekundærøvelser: pausebenk eller smal benk på knebøydagen, clean pull og frontbøy på clean-dagen. Vekten styres av RPE med mål 6–7,5.
- Uke 4 og 8 er lette uker. Appen viser RPE og 1RM-trend, og du kan hoppe over uka hvis tallene er gode.
- Estimert 1RM regnes fra toppsettet. Bommer du i toppsettet, regnes repsene du fikk som RPE 10, og anslaget går ned, høyst 5 % per økt. Før versjon 134 sto det gamle anslaget da, så en bom kunne gi tyngre hjelpeøvelser enn å følge planen.
- Uke 11 er taper med halvert volum. Uke 12 er test.

## Burgener 12 uker

**Program under Program → Bibliotek.** Mike Burgeners 12-ukers program for olympisk vektløfting, hentet fra LiftVault-arket. Prosentene er tatt fra formlene i arket, ikke fra de ferdige kiloene.

- **Oppsett:** 1RM i snatch, clean & jerk, knebøy og frontbøy. Hver øvelse regnes ut fra maksen arket bruker (snatch-familien fra snatch, clean, jerk, trekk, shrugs og RDL fra clean & jerk). Trekk og shrugs ligger over 100 % med vilje.
- **Fire økter i uka i rekkefølge**, 48 i alt. Hvert sett er en egen rute med vekt og reps. Et kompleks som power snatch + overhead squat står som «1+3» i ruta.
- **Push press i uke 9–10** har bare reps i arket (5-4-3-2-1). Appen foreslår 50–70 % av clean & jerk, og vekta kan justeres med − og +. Den tyngste vekta der alle repsene satt, huskes, så neste push press-økt ikke starter lettere (fra versjon 134).
- **Kroppsvektøvelsene** (rygghev, sit-ups, chin-ups, hengende beinløft, bokshopp) står som en linje nederst i økta og logges ikke.
- **Uke 12, dag 4 er max out:** 85, 90 og 95 %. Beste rene snatch og clean & jerk blir ny 1RM hvis det er høyere enn før. Komplekser gir ikke rekorder.

## ATHX 2027

**Program under Program → Bibliotek.** Planen fra `docs/superpowers/specs/2026-10-26-athx-2027-treningsplan.md` er et eget program:

- **Oppsett:** Brukeren velger stevne fra lista over 2027-stevner, eller en egen dato. Videre velges klasse (LITE, ATHX, PRO), form (individuell eller par), divisjon og 4 (anbefalt) eller 3 økter i uka. I mixed velger hver utøver vektene for sitt kjønn. LITE og mixed finnes bare for par.
- **Startverdier:** Feltene fylles med det brukeren vet fra før: et tungt sett som vekt × reps i S2OH, knebøy og markløft, en løpstid på en annen distanse og 2K-tid på ski. Alt er valgfritt. Står et løft tomt, gjetter appen og sier fra i økta. Det er ingen testuke.
- **Faser:** Lengden regnes baklengs fra stevnet. Grunn går i blokker på fire uker, Bygg er åtte uker, Spesifikk seks uker med generalprøve, og Taper to uker. Er tiden kortere, kuttes fasene som beskrevet i planen.
- **Kalenderen:** Uka følger kalenderen. Henger brukeren etter, hopper planen til første økt i denne uka, så taperen treffer stevnet.
- **Øktene:** Økt 1 er S2OH og knebøy med ski. Økt 2 er løp rett over på ski. Økt 3 er markløft, DB-benk og Metcon X-trening. Økt 4 er rolig løp og S2OH-teknikk. Med tre økter faller økt 4 bort, og teknikken flyttes til markløftdagen. Kondisjonsdelen står i et eget kort med fart, vekter for klassen og felt for resultatet. Den teller i metcon-budsjettet.
- **Arbeidsmaks:** RPE på siste sett mot målet justerer arbeidsmaksen: +2,5 %, +1 %, −1 % eller −2,5 %. Bom gir −2,5 %. Tunge sett (RPE 8 eller mer, 5 reps eller færre) kan heve den til medianen av de tre siste anslagene fra seks uker. De senker den aldri, fordi siste sett etter flere sett er preget av tretthet. Én økt flytter arbeidsmaksen høyst +2,5 % eller −5 %. Taket gjelder anslag: tar du mer vekt enn planen og får alle repsene, blir arbeidsmaksen minst det som gir den vekta igjen på samme prosent (fra versjon 134). To tunge økter på rad flytter den lette uka fram.
- **Løp og ski:** Snittfarten fra intervallene, minus et fast tillegg per økttype, gir et anslag på 3 km-farten og skifarten. Appen bruker medianen av de tre siste fra seks uker, i ATHX-tilpasningen. Tre rolige turer på rad gjør de rolige turene 5 minutter lengre, opp til 45.
- **Metcon X:** Den tregeste stasjonen brukeren markerer, får dobbelt så mange reps i mini-Metcon X.
- **Hele planen:** Visningen viser en anslått stevnescore: kilo i Strength, meter ski etter løpet og siste tid på hele Metcon X.

Prioritering etter plasseringer på leaderboardet er ikke bygd ennå, fordi det ikke finnes resultater for 2027-øktene.

**I øktbanken.** 17 økter ligger først i øktbanken med typen **ATHX**: Strength, Endurance og Metcon X slik de er på stevnet (individuelt og for par, med vektene for PRO og LITE), og treningsøktene fra planen. Under «Tilfeldig temaøkt» finnes en egen ATHX-knapp. Øktene er laget av oss, ikke hentet fra Sarpsborg, og har derfor ingen dato eller antall kjøringer.

## Øktbanken

Øverst står søkefeltet og én rad med filterbrikker som rulles sidelengs: Favoritter, Ikke gjort før, Egne, Alene, Lag og tre lengder. **Type og format** åpner de to nedtrekkslistene og «Tilfeldig temaøkt». **Nullstill filtrene** vises når noe er valgt. **+ Egen** står ved overskriften.

**Gi meg en metcon** står fast i dokken. Uten filtre gir den en tilfeldig solo-metcon. Med søk eller filtre trekker den blant treffene.

Lista viser de seks første linjene av hver metcon. Trykk på en økt for å lese hele, velge den, se tidligere resultater eller merke den som favoritt.

## Lag en metcon

Knappen **Lag en metcon** i økta, i Fri økt og på startskjermen åpner tre valg: format, tid opptil (10, 15, 20, 30, 40, 50 eller 60 min) og øvelser (tilfeldig, eller de du velger). Øvelsene er de vanligste i Max Metcon, lag-WOD og Basic.

- **Finn i øktbanken** trekker blant øktene for én som passer valgene. Gratis, uten konto og uten nett.
- **Lag en ny** lager en metcon med Claude Opus 5.6. Krever konto. **Bruk denne** legger den i øktbanken for alle som bruker appen, med typen «Laget i Stanga» og uten navnet på den som laget den. Den som laget den kan slette den, og det kan også brukerne i `private.admins`.
- **Forslagene dine:** de fem siste metconene som ikke er tatt i bruk, ligger på telefonen (`stanga.forslag`) til de brukes eller fjernes.
- **Grenser:** 20 nye per person per dag og 300 til sammen per måned. Brukerne i `private.admins` har ingen grense og teller ikke med. De står i `metcon_reserve` i databasen.
- **Dette sendes til Anthropic:** valgene, navnene på øvelsene i de tre siste metconene og teksten i de fem siste forslagene modellen har laget til deg, så et nytt forsøk blir annerledes. Ikke navn, e-post, logg eller helseopplysninger.
- **Oppsett:** Edge-funksjonen `metcon` trenger hemmeligheten `ANTHROPIC_API_KEY` (Supabase → Edge Functions → Secrets). Nøkkelen skal aldri ligge i appen eller i dette repoet. Uten den virker øktbanken som før.

## Metcon-klokke

Én klokke for **For Time**, **AMRAP**, **EMOM** og **Intervaller**.

- **Hvor:** Klokkeikonet ved tannhjulet på I dag åpner klokka, med eller uten økt. I «Dagens metcon» står **Start klokke**, fylt ut fra økta, og **Endre**. I Fri økt står **Klokke** ved siden av Øktbank. Under «+ Metcon» og på startskjermen brukes klokkeikonet øverst, så klokka ikke har to knapper.
- **Fylt ut fra øktbanken:** Appen leser teksten i økta: «20 min AMRAP», «EMOM 15 min» med stasjonene «1:», «2:», «E3MOM x 6», «For tid, 25 min tak», «3–4 runder, 3 min pause» og «2 min hvile mellom». Formatet og minuttene i banken brukes når teksten ikke sier nok. Det appen har forstått, står under knappen før du starter.
- **Oppsettet** har Sist brukt (de tre siste), hurtigvalg (Tabata, 40/20, 30/30, EMOM 10, AMRAP 12, For Time) og én eller flere blokker. **+ Legg til blokk** setter sammen for eksempel AMRAP 8 → pause 2 → AMRAP 8, og **Gjenta alt** kjører hele rekka flere ganger.
- **Tid og runder stilles med hjul**, som på iPhone: trykk på verdien, så kommer et ark med minutter og sekunder (eller runder) nederst. Hjulene følger fingeren fra første berøring, ruller videre etter et raskt sveip og snapper til nærmeste rad. Et trykk på en rad velger den. Klokka oppdateres mens du drar. «Ferdig» eller et trykk utenfor lukker arket. For kort tid rettes opp: arbeid minst 5 s, ny EMOM-runde minst 10 s, AMRAP minst 30 s. Tak 0:00 betyr uten tak.
- **Intervaller** kan ha fast arbeidstid (40/20) eller **åpent arbeid**: du trykker når draget er ferdig, for eksempel 1 km løp, og så starter pausen.
- **Trykk på den store flaten betyr «neste»:** +1 runde i AMRAP og For Time, og «draget er ferdig» ved åpent arbeid. −1 retter et feiltrykk.
- **Skjermen:** Store tall, pausen i kondisjonsfargen, rødt de siste 3 sekundene og runder du har gjort i blått. Tre korte pip før hver ny del og ett langt når den starter. Nedtelling før start (av, 5, 10 eller 15 s) og pip kan endres i oppsettet. Skjermen holdes på mens klokka går.
- **Skjul** legger klokka i linja nederst, der pauseklokka står. Mens metcon-klokka går, starter ikke pauseklokka. **Avslutt** må trykkes to ganger.
- **Ferdig:** Resultatet fylles ut (tid, runder pluss reps eller snitt per drag) sammen med minuttene. Med et program velger du **Legg inn i dagens økt**: resultatet går til dagens metcon, eller til notatet, og minuttene går til metcon-budsjettet. Uten program, eller fra Fri økt, blir det **Lagre som fri økt**.
- Klokka lagres i `stanga.v1.clock` og står riktig etter en omstart. Den følger ikke med i skybackup. En ny versjon av appen venter til klokka er lukket.
- **Begrensning på iPhone:** Med låst skjerm kjører ikke appen, så den piper ikke da.

## Egne metcons

Du kan lage så mange metcons du vil i tillegg til dem i øktbanken.

- **+ Egen** ved overskriften i Øktbank. Skriv navn og økta, og velg format, minutter (valgfritt) og alene eller lag.
- **Klokka** fylles ut fra teksten mens du skriver, for eksempel «For Time · tak 20 min». Med **Still inn klokka selv** lagrer du et eget oppsett, for eksempel blokker eller intervaller, sammen med metconen.
- **Fra Fri økt:** «+ Lagre som egen metcon i øktbanken» tar med det du skrev under «Hva gjorde du?» og gjetter formatet.
- Egne metcons står først i øktbanken med typen **Egen**. Filteret **Egne** viser bare dem. De kan velges, merkes som favoritt og vise tidligere resultater, som de andre øktene.
- **Endre** og **Slett** står på økta. Slett må trykkes to ganger. Loggen har sin egen kopi, så tidligere resultater står der fortsatt.
- Velger du en egen metcon til en time i Sammen, sendes den som tekst, fordi vennene dine ikke har den i øktbanken.
- De lagres i `S.mine` og følger med i skybackup og eksport.

## Del en metcon med de du trener med

Har du lagt en metcon fra øktbanken (eller en egen) på dagens økt, står **Del med de du trener med** under klokka. Den viser hvem du kan dele med: timene du er med på i dag først (eieren og alle påmeldte), så gruppene dine og vennene dine. Et trykk sender metconen, og raden står som «Delt».

- **Hos mottakeren** står metconen øverst på **I dag** («@kari delte en metcon») med **Legg inn i økta** og **Ikke nå**, og som et kort i chatten med **Legg inn i dagens økt**. Den legges inn som om du hadde valgt den selv: klokka, resultat og metcon-budsjettet virker som vanlig. Finnes den i øktbanken, brukes økta derfra, med tidligere resultater.
- Har du allerede en metcon med resultat i økta, spør appen før den byttes ut. Uten program blir den en fri økt.
- Metconen sendes som en vanlig chatmelding som begynner med «Metcon til dagens økt: «Navn»», så den er lesbar i pushvarselet. Det trengs ingen endring i databasen. Til en venn du ikke har skrevet til før, lages samtalen først.
- Delte metcons hentes sammen med resten av Sammen, bare fra samtaler med meldinger i dag. Hva du har svart (lagt inn eller «Ikke nå»), ligger i `S.wodSeen` og ryddes etter to dager.

## Metcon-budsjett

Når du slår på «Logg en metcon jeg tok», velger en økt fra øktbanken eller logger en fri økt, kan du legge inn type, minutter og RPE. Fra øktbanken foreslår appen type og minutter ut fra økta. Appen viser minutter og belastning (minutter × RPE) for de siste sju dagene. I Strength & Power vises også budsjettet for fasen, og appen varsler når en metcon ligger for nær knebøy, clean eller benk. I Burgener 12 uker er budsjettet per uke (40, 30, 20 og 10 minutter), og appen varsler når en beintung eller olympisk metcon ligger dagen før snatch eller clean & jerk.

## Filene

| Fil | Hva den gjør |
|---|---|
| `index.html` | Hele appen: utseende, programmer og logikk |
| `burgener-hq.js` | 35 publiserte Burgener Strength HQ-uker i Stangas programformat |
| `scripts/import-burgener-program.mjs` | Henter Burgener-arkivet på nytt og bygger `burgener-hq.js` |
| `manifest.json` | Navn, ikon og at appen skal åpne i fullskjerm |
| `sw.js` | Service worker: lagrer filene så appen virker uten nett. Svar fra Supabase lagres aldri. |
| `supabase/migrations/` | Databasen for Sammen og skybackup: tabeller, tilgangsregler og funksjoner |
| `supabase/functions/push/` | Edge-funksjonen som sender pushvarsler fra utboksen i databasen |
| `supabase/functions/metcon/` | Edge-funksjonen som lager metcons med Claude. Instruksjonen til modellen står i `prompt.ts` |
| `okter.json` | Øktbanken: metcons fra Functional Fitness Sarpsborg og ATHX-øktene |
| `docs/superpowers/specs/` | Designdokumentet for Sammen, treningsplanen for ATHX, og trendanalysen og UX-analysen som grunnlag for redesign |
| `icon-*.png` | Ikoner til hjemskjermen |

## Slik får du den på iPhone (GitHub Pages, gratis)

1. Lag en konto på github.com og trykk **New repository**. Kall det for eksempel `stanga` og velg **Public**.
2. Trykk **uploading an existing file** og last opp alle filene i denne mappen (ikke selve mappen).
3. Gå til **Settings → Pages**. Under *Branch* velger du `main` og `/ (root)`, og trykker **Save**.
4. Etter et minutt får du en adresse, som `https://dittnavn.github.io/stanga/`.
5. Åpne adressen i **Safari** på iPhone, trykk **Del-knappen** og velg **Legg til på Hjem-skjerm**.
6. Åpne appen fra ikonet. Fra nå av virker den uten nett.

## Viktig om dataene

- Dataene ligger i appen på hjemskjermen, ikke i Safari. Sletter du ikonet, forsvinner dataene, med mindre skybackup er på.
- Med konto kan du slå på skybackup under **Innstillinger → Konto og kopi**. Da hentes alt tilbake når du logger inn på nytt.
- Uten konto: Bruk **Lag eksport** under **Innstillinger → Kopi uten konto** av og til, og lagre teksten i Notater. Med **Importer** henter du alt tilbake.

## Tester

Kjør regresjonstestene for Sammen med `node --test tests/sammen.test.cjs` (Node.js, ingen ekstra pakker). De dekker telling av venner, datogrenser og sommertid, filtrering, tekstescaping, privat øktinformasjon og navigasjon. Påmelding, tidsforslag, ny time, øktbanken, chat og mobilvisning er også kontrollert i nettleser med lokale testdata.

Oppdater Burgener Strength HQ-dataene med `node scripts/import-burgener-program.mjs`. Importen leser det offentlige WordPress-endepunktet, krever fire dager per uke og skriver en deterministisk programfil.

## Når du endrer koden

1. Endre `index.html` og øk `APP_VERSION` øverst i skriptet med 1.
   - **Dette er nytt:** Merker brukeren endringen, legg en linje øverst i `NEWS` rett under `APP_VERSION`. Den vises i et ark over I dag etter oppdateringen til brukeren lukker det, men ikke mens en økt er i gang.
   - **Ingen zoom:** Alle felt (input, select, textarea) skal ha minst 16 px skrift, ellers zoomer iPhone inn når du trykker i dem. Grunnregelen `input,select,textarea{font-size:16px}` og stilen `.txt` står øverst i CSS-en, og viewport har `maximum-scale=1, user-scalable=no`. `tests/zoom.test.cjs` feiler hvis et felt får mindre skrift.
2. Last opp `index.html`. Du trenger ikke endre `sw.js`.
3. Appen henter nyeste versjon hver gang den åpnes med nett, og sjekker også når den vekkes fra bakgrunnen. Ingen trenger å skrive versjon i adressen. Versjonsnummeret står nederst under Innstillinger.

`sw.js` endres bare hvis selve offline-logikken eller listen over filer skal endres. Øk da `SHELL` i `sw.js`.

## Slik legger andre appen til på hjemskjermen

- **iPhone:** Åpne https://br0hansen.github.io/stanga/ i Safari, trykk Del-knappen og velg **Legg til på Hjem-skjerm**.
- **Android:** Åpne adressen i Chrome, trykk menyen med tre prikker og velg **Installer app** eller **Legg til på startskjermen**.

## Knebøy, benk og RP

**Program under Program → Bibliotek.** Tre dager i uka i 13 uker, med samme mesosykluser, deload og vurderinger som RP Hypertrofi 3 dager.

- **Dag 1 · Knebøy og benk:** 3 tunge sett i hver, 5 reps i Basis og Metabolitt og 3 reps i Resensitivisering. Vekta regnes fra 10RM med Epley, så den passer med repsene og reps i reserve: 5 reps med 3 i reserve er 79 % av 1RM, og vekta går opp når reserven går ned (3, 3, 2, 1). Pausen er 3 minutter, og begge løftene får full oppvarming. Deloaduka har 2 sett med halve reps fra uke 1. De tunge settene beholder fast mål, 3×5 (3×3 i Resensitivisering), og kan bli bom. De følger ikke RP sine regler for reps, fordi dag 1 er et styrkeopplegg og ikke en del av RP.
- **Dag 2 · Press og Dag 3 · Trekk** er Dag 1 og Dag 3 fra RP 3 dager. Benk er byttet til manualbenk og knebøy til beinpress, så de tunge løftene får hvile mellom dag 1-ene. Plassene kan byttes tilbake under **Program → Oppsett → Øvelser og bytter**. Repsene følger RP: reserve som mål, − og + for å føre inn, sjekk av første sett og ingen bom (se RP Hypertrofi over).
- **Teknisk:** `RP_DAYS.rpkb` bygges fra `RP_DAYS.rp3`. Tunge plasser har flagget `T`, og repsene per mesosyklus står i `RP_STR`.

Hver person får sine egne data på sin egen telefon. Sletter man ikonet, forsvinner dataene, så slå på skybackup eller bruk **Lag eksport** under **Innstillinger → Kopi uten konto** av og til.

## Hvordan koden henger sammen

Koden har tre lag, samme idé som vi snakket om:

1. **Maler** (`PROGRAMS`) – programmene slik de er skrevet. Endres aldri.
2. **Instans** (`S.active`) – din kopi: vekter, trinn og hvor langt du har kommet.
3. **Logg** (`S.history`) – det du faktisk løftet.

To funksjoner gjør jobben:

- `buildSession(mal, instans)` lager dagens økt.
- `progress(mal, instans, økt)` oppdaterer instansen etter økta. Hvert program har sin egen regel (`linear`, `gzclp`, `531`). Egne programmer (`user`) har en regel per øvelse, fra `RULES`.

Vil du legge til et nytt program som bruker en eksisterende regel, holder det å legge til et objekt i `PROGRAMS`.

## Kontroll av endringer

Kjør `node --test tests/*.test.cjs`. De samme testene kjøres av GitHub Actions (`.github/workflows/tester.yml`) ved hver push og hver pull request mot `main`. Vil du at en feilet test skal stoppe sammenslåing til `main`, slår du på **Require status checks to pass** for `main` under **Settings → Branches** i GitHub. Uten det stopper ikke testene en direkte push, men du ser et rødt kryss ved commiten.

### Progresjonssjekk av alle programmer

`tests/progresjon.test.cjs` henter alle programmene fra `PROGRAMS` (pluss to egne programmer: ett med hver regel og ett med hver settype og supersett) og kjører dem gjennom opptil 48 økter med tre utøvere: en som **følger planen**, en som **slår planen** (mer vekt der appen har − og +, ellers flere reps) og en som **bommer** (to reps for lite i hvert sett). Et nytt program blir sjekket automatisk. Reglene:

1. Ingen krasj, og ingen vekter som er NaN eller negative, gjennom hele programmet.
2. Samme økt: slå ≥ følg ≥ bom. Å gjøre det bedre gir aldri lettere vekt enn å følge planen, og bom gir aldri tyngre.
3. Slår du planen, er neste gang med samme øvelse ikke lettere enn det du løftet, med mindre planen selv går ned (bølge eller lett uke), og da bare like mye i prosent. Lette uker, deload, taper, test, teknikk og eksplosive sett er unntatt.

Et program som bryter regel 3 med vilje, står i `UNNTAK` øverst i testen med en grunn. I dag er det bare Burgener Strength HQ, der prosentene kommer fra de publiserte ukene. Sjekken fant og rettet i versjon 134: RP Hypertrofi 3 og 5 dager og Knebøy, benk og RP (10RM gikk bare opp ved ny mesosyklus), ATHX (taket på +2,5 % kunne gi lettere vekt enn du løftet), EMOM Capacity, Circuit EMOM og Cube EMOM (økningen i treningsmaks dekket ikke vekta du tok; Muscle MetCon bruker samme kode og fikk samme regel), Strength & Power (bom i toppsettet senket ikke anslaget) og push press i Burgener 12 uker (vekta ble ikke husket). Med rettingen i Hybrid Hypertrophy slått av, feiler testen, så den fanger den typen feil.

Testene dekker pauseklokka etter en omlasting (`pause-omlasting`), Benk & Badeshorts (`benk-badeshorts`), bytte av økt (`bytt-okt`), progresjonen i Hybrid Hypertrophy (`hybrid-hypertrophy`), kort start (`kort-start`), deling av metcon (`metcon-deling`), siden per løft (`loft-side`), oppsummeringen (`oppsummering`), progresjonssjekken (`progresjon`), supersett og settyper (`supersett`), Sammen, settlogging, automatisk overgang mellom øvelser og EMOM-runder, pause, angring, AMRAP/RPE, programnavigasjon og lagring/progresjon ved fullført økt. Versjon 95, 96 og 99 ble i tillegg kontrollert i nettleser ved 320 × 740 og 390 × 844 med lokale eksempeldata. Popupen for øvelsesvalg er kontrollert med bytte, retur til originalen, bekreftelse/avbryt, Escape og tilbakeført fokus.

### Simulering av Pete Plan

Kjør `node scripts/simulate-pete.cjs`. Rapporten skrives til `output/pete-simulation/report.html`, med alle input og mål i `results.json`. Den kjører 24 forløp / 2304 økter: fire scenarioer, tre apparater, med og uten alle ekstraøkter. Ro starter med 6 × 500 m på 1:47. Rolig fart 2:05 og lange intervaller 2:03 er separate antakelser, ikke utledet kapasitet. Ski og sykkel har egne syntetiske testverdier. Resultatene genereres uavhengig av målfarten. Rapporten markerer mål over antatt kapasitet og økning i arbeid eller draglengde. Dette tester beregninger og respons på input, ikke om en utøver fysisk tåler programmet. `node --test tests/*.test.cjs` inkluderer hele simuleringen og tester registrering, fartsfall, apparatbytte, lagring og angring.
