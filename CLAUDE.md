# Gym Tracker: kaip sudaryta ir kaip atnaujinti

Skirta Claude, kai savininkas paprašo ką nors pakeisti. Su juo kalbėk lietuviškai, paprastais žodžiais, be programavimo terminų.

## Kaip išleisti pakeitimą
1. Pakeisk failus.
2. Patikrink telefono pločiu (390 px) ir kompiuterio (1440 px): atsidaro, nėra klaidų, niekas nekyšo už krašto.
3. **Paleisk `python3 irankiai/versija.py`.** Be šito telefonas naujos versijos nepamatys.
4. Commit ir push į `main`. GitHub Pages atnaujina adresą per kelias minutes, o programėlė naują versiją parsisiunčia pati ir įsijungia kitą kartą ją atidarius.

## Svarbiausios taisyklės
- **Projektas viešas.** Niekada nedėk čia jo treniruočių, svorio, apimčių, vardo, kodų ar slaptažodžių, net užrakintų.
- Nekeisk esamų duomenų formos ir `localStorage` raktų (`gt2`, `gt2-sync`, `gt2-ui`, `gt2-bg`, `gt2-photo`, `gt2-rec`): visa jo istorija yra tik jo įrenginyje. Naują lauką pridėk taip, kad seni įrašai veiktų be jo.
- Nekeisk projekto pavadinimo ir `manifest.webmanifest` `id`, `start_url`: nuo jų priklauso ikona telefone ir duomenų vieta.
- Jokių išorinių skriptų, šriftų ar statistikos: `index.html` turi griežtą CSP. Išimtys: žemėlapio paveikslėliai iš `tile.openstreetmap.org` (`img-src`), maršruto paieška takais `routing.openstreetmap.de` ir oras `api.open-meteo.com`, `archive-api.open-meteo.com` (`connect-src`). Žemėlapio taisyklės: nuoroda „© OpenStreetMap“ visada matoma, siunčiamas Referer, nieko iš anksto nesiųsti ir nekaupti (`sw.js` jų neliečia), todėl žemėlapio be interneto padaryti negalima. Maršrutų: ne dažniau kaip viena užklausa per sekundę. Orui siunčiama tik apytikrė vieta (0,1°) ir diena.

## Failai
- `index.html` karkasas, `own.css` šriftai, `app.css` visa išvaizda (spalvos ir matmenys viršuje `:root`).
- `js/store.js` duomenys. `js/model.js` skaičiavimai: tikslai, rekordai, tendencijos, priminimai.
- `js/charts.js` grafikai (vienas matas viename grafike). `js/views.js` ekranai pagal apatinį meniu: Plaukimas, Bėgimas, **Progresas (per vidurį)**, Dviratis, Salė. **Šoninės skiltys skirtos tik įvesti ir pradėti** (`viewSport(k)`: startas, įrašymas, paskutiniai įrašai; `viewGym`: pratimai ir setai), jokių grafikų. **Visas progresas yra tik viduryje** (`viewProg`), viršuje pasirinkimai `SECS`: Apžvalga (`secAll`, `HOME` blokai), Pratimai (`secGym`, pratimas išsiskleidžia vietoje), Greičiai (`secSpeed`, vienas sportas vienu metu, viduje `SVS`: Greitis, Žemėlapis, Forma, Įrašai), Svoris (`secWeight`), Apimtys (`secMeas`). Antraštes rašo `PTIT`.
- `js/rec.js` treniruotės įrašymas telefonu: Start, GPS, pauzė, kilometrai, maršrutas, juodas „kišenės“ ekranas. Nebaigta treniruotė laikoma `gt2-rec`. iPhone GPS veikia tik kol programėlė atidaryta ir ekranas šviečia, to pakeisti neįmanoma.
- `js/track.js` maršrutai iš Strava archyvo (zip, gpx, tcx, fit). `js/map.js` žemėlapis: mažas puslapyje (`mapBox`, `mapsOn`), didelis atskirame lange `#mapd` (`openMap`). `js/food.js` skiltis Mityba (kalorijos, baltymai, papildai) ir bėgimo batai (`shoeCard`, rodomi Greičiuose prie bėgimo).
- `js/perf.js` analizė kaip mokamoje Strava: greičiausios atkarpos, prognozės, zonos, krūvis ir forma, tempas be kalnų, dažni maršrutai, savos atkarpos, grafikas pagal atstumą (`distChart`). `js/act.js` Greičių skiltys, vienos treniruotės langas (`sheetAct`, atsidaro paspaudus bet kurį įrašą, „Taisyti“ veda į `sheetCardio`), tikslai, bėgimo planas (`trainPlan`: savaitė ilgėja iki 7 %, kas ketvirta lengvesnė), oras. `js/plan.js` maršruto planavimas, ratai, GPX, sekimas bėgant (`ui.follow`).
- `js/sheets.js` iškylantys langai. `js/look.js` pirmo ekrano dalys ir užduotis Claude. `js/coach.js` pokalbis (veikia tik Claude lange).
- `js/own.js` viskas, ko reikia savu adresu: diegimo ir perkėlimo ekranas, telefonas ir kompiuteris kartu, klausimo siuntimas į Claude, įrašas savais žodžiais, atsinaujinimas.
- `js/main.js` veiksmai (`A`, mygtukas su `data-a="vardas"` kviečia `A.vardas`), fonas, paleidimas.
- `sw.js` laiko programėlę telefone ir atnaujina. `bg/` fonai, `icons/` ikonos ir paleidimo vaizdai.

`OWN` yra `true`, kai `<html data-own>` (šis projektas). Šakos su `OWN === false` liko iš senojo artefakto Claude lange, kuris nebeatnaujinamas ir skirtas tik duomenims perkelti.

## Ko savininkas prašė
- Pratimas paspaudus padidėja, kitas tuo metu susiglaudžia. Jam tai patinka, nekeisk.
- „Istorija“ išsiskleidžia pačiame pratime mažomis eilutėmis (`histRows`, `ui.hist`), niekur neišeinant.
- Meniu viduryje yra Progresas, ne „+“. Kiekvienas sportas turi savo įrašymo mygtuką, svoris ir apimtys įvedami savo skiltyje Progrese. Įrašas savais žodžiais veikia Claude lange.
- Mygtukai turi būti akivaizdūs: su fonu, ne vien tekstas.
- Fonas ramus, be kalno (`SCENES`, `data-flat`), savą nuotrauką pasirenka Nustatymuose. Kalnų savininkas nenori, jie liko tik kaip pasirinkimas.
- Svoris kyla tik tada, kai visi setai su didžiausiu svoriu pasiekia viršutinę kartų ribą (`plan`), iki tol kiekvienam setui +1 kartas. Po 3 treniruočių be pagerėjimo (`stuck`) pasiūloma apie 10 % lengviau, bet sprendžia pats. Svorio ir kartų laukai pradžioje rodo tai, kas daryta praeitą kartą, tikslas yra šalia.
- „Šiandien“ eilutė visada to paties aukščio (padaryti setai ir likę tikslai), kad „Išsaugoti setą“ nešokinėtų.
- Poilsis skaičiuoja atgal (`restBar`), ±15 s įsimenama pratimui (`e.rest`, sekundės, be jo 2 min.), pabaigoje ženklas. Poilsio metu ekranas neužgęsta (`gymWake`), nes iPhone signalą duoda tik atidaryta programėlė. Išjungiama Nustatymuose (`mods` įrašas `rest`).
- Salėje tarp dienų braukiama pirštu (`SW`, `swipeTo` faile `main.js`). Bėgimas ir dviratis telefone prasideda dideliu mygtuku „Pradėti“.
- Programėle dalinasi su draugais tuo pačiu adresu. Pirmas langas (`viewStart`) turi tikti naujam žmogui: didelis „Pradėti“, perkėlimas suskleistas po „Jau turiu įrašų“. Atidarius Messenger ar Instagram viduje (`inApp`), siunčiama į Safari arba Chrome. iPhone diegiant jungiklis „Open as Web App“ turi likti įjungtas, kitaip atsidaro kaip puslapis.
- Žemėlapyje nori matyti, kur bėgo: visi maršrutai kartu (kur šviesiau, ten dažniau), o vienas bėgimas nuspalvintas pagal kilometrų tempą. Mityba turi likti paprasta: dažni valgiai ir papildai vienu paspaudimu, tonas be barimo, kalorijų tikslas ne mažesnis nei `KMIN`.
- Nori visko, ką duoda mokama Strava. Padaryta viskas, kam nereikia kitų žmonių ar serverio. Nepadaryta ir kodėl: lentelės su kitais, iššūkiai ir „kudos“ (reikia bendro serverio), gyva vieta artimiesiems (telefono programėlė fone neveikia), žemėlapis be interneto (draudžia OpenStreetMap), galios analizė (reikia galios matuoklio).
- Logotipas paprastas: balta štanga oranžiniame fone. Pakeitus logotipą, telefone jis atsinaujina tik iš naujo įdėjus ikoną, o ištrynus ikoną dingsta ir joje laikomi duomenys, todėl apie tai visada įspėk.

## Duomenys
Naršyklės `localStorage` `gt2`: `cfg` (programa, tikslai, mods), `gym`, `cardio` (`sport`: `run`, `ride`, `swim`; `dist` visada km, plaukimas rodomas metrais; GPS įrašai papildomai turi `gps`, `route`, `splits`; iš telefono ar Strava failo dar `st` – eiga lygiais atstumais (`t` sekundės, `e` aukštis po 0,5 m, `h` pulsas), `be` – greičiausios atkarpos, `wx` – oras, `nr:1` – faile laiko nebuvo), `weight`, `meas`, `food` (`t`, `n`, `kcal`, `p`), `supp` (raktas `data_papildas`, `t`, `s`), `chat`. `cfg` papildomai turi `food` (dienos tikslas), `supp` (papildų sąrašas), `shoes` (batai), `segs` (savos atkarpos), `routes` (suplanuoti maršrutai), `goalsL` (mėnesio ir metų km), `hr.max` (didžiausias pulsas), `tplan` (bėgimo planas). Maršrutai trumpinami, nes `localStorage` telefone telpa tik apie 5 MB; `importRoutes` sustoja, jei vietos nebelieka. Kiekvienas įrašas turi `u` (naujesnis laimi) ir `x:1`, jei ištrintas. Jei savininkas įjungė „Telefonas ir kompiuteris“, užšifruota kopija laikoma slaptame gist jo GitHub paskyroje.

## Išvaizda
- Telefonas svarbiausia: 340–430 px, mygtukai bent 44 px, laukų tekstas bent 16 px, palik vietos `safe-area-inset`.
- Tamsus ramus fonas, šviesesnės kortelės, šriftas Hanken Grotesk. Stiklas tik su nuotrauka ar kalnais. Spalva tik duomenims: salė oranžinė, bėgimas mėlynas, dviratis žalsvas, plaukimas geltonas (`#rrggbb`, juos skaito grafikas).
- Neveikia `confirm()`, `prompt()`, `alert()`. Ištrynimas visada su „Atšaukti“.
