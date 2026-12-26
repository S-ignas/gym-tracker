# Gym Tracker: kaip sudaryta ir kaip atnaujinti

Skirta Claude, kai savininkas paprašo ką nors pakeisti. Su juo kalbėk lietuviškai, paprastais žodžiais, be programavimo terminų.

## Kaip išleisti pakeitimą
1. Pakeisk failus.
2. Patikrink telefono pločiu (390 px) ir kompiuterio (1440 px): atsidaro, nėra klaidų, niekas nekyšo už krašto.
3. **Paleisk `python3 irankiai/versija.py`.** Be šito telefonas naujos versijos nepamatys.
4. Commit ir push į `main`. GitHub Pages atnaujina adresą per kelias minutes, o programėlė naują versiją parsisiunčia pati ir įsijungia kitą kartą ją atidarius.

## Svarbiausios taisyklės
- **Projektas viešas.** Niekada nedėk čia jo treniruočių, svorio, apimčių, vardo, kodų ar slaptažodžių, net užrakintų.
- Nekeisk esamų duomenų formos ir `localStorage` raktų (`gt2`, `gt2-sync`, `gt2-ui`, `gt2-bg`, `gt2-photo`): visa jo istorija yra tik jo įrenginyje. Naują lauką pridėk taip, kad seni įrašai veiktų be jo.
- Nekeisk projekto pavadinimo ir `manifest.webmanifest` `id`, `start_url`: nuo jų priklauso ikona telefone ir duomenų vieta.
- Jokių išorinių skriptų, šriftų ar statistikos: `index.html` turi griežtą CSP.

## Failai
- `index.html` karkasas, `own.css` šriftai, `app.css` visa išvaizda (spalvos ir matmenys viršuje `:root`).
- `js/store.js` duomenys. `js/model.js` skaičiavimai: tikslai, rekordai, tendencijos, priminimai.
- `js/charts.js` grafikai (vienas matas viename grafike). `js/views.js` ekranai: Šiandien (`HOME` blokai, kortelė per `card()`), Salė, Kardio (`viewCardio`: bėgimas ir dviratis), Progresas (apžvalga, jėga, kūnas). Salės ir kardio nemaišyk: savininkas nori, kad jie būtų atskirai.
- `js/sheets.js` iškylantys langai. `js/look.js` pirmo ekrano dalys ir užduotis Claude. `js/coach.js` pokalbis (veikia tik Claude lange).
- `js/own.js` viskas, ko reikia savu adresu: diegimo ir perkėlimo ekranas, telefonas ir kompiuteris kartu, klausimo siuntimas į Claude, įrašas savais žodžiais, atsinaujinimas.
- `js/main.js` veiksmai (`A`, mygtukas su `data-a="vardas"` kviečia `A.vardas`), fonas, paleidimas.
- `sw.js` laiko programėlę telefone ir atnaujina. `bg/` fonai, `icons/` ikonos ir paleidimo vaizdai.

`OWN` yra `true`, kai `<html data-own>` (šis projektas). Šakos su `OWN === false` liko iš senojo artefakto Claude lange, kuris nebeatnaujinamas ir skirtas tik duomenims perkelti.

## Ko savininkas prašė
- Pratimas paspaudus padidėja, kitas tuo metu susiglaudžia. Jam tai patinka, nekeisk.
- „Istorija“ išsiskleidžia pačiame pratime mažomis eilutėmis (`histRows`, `ui.hist`), niekur neišeinant.
- „+“ prideda tai, kas yra tame ekrane: salėje pratimą, kardio skiltyje bėgimą ar važiavimą, kitur klausia (`plusWhat`).
- Logotipas paprastas: balta štanga oranžiniame fone. Pakeitus logotipą, telefone jis atsinaujina tik iš naujo įdėjus ikoną, o ištrynus ikoną dingsta ir joje laikomi duomenys, todėl apie tai visada įspėk.

## Duomenys
Naršyklės `localStorage` `gt2`: `cfg` (programa, tikslai, mods), `gym`, `cardio`, `weight`, `meas`, `chat`. Kiekvienas įrašas turi `u` (naujesnis laimi) ir `x:1`, jei ištrintas. Jei savininkas įjungė „Telefonas ir kompiuteris“, užšifruota kopija laikoma slaptame gist jo GitHub paskyroje.

## Išvaizda
- Telefonas svarbiausia: 340–430 px, mygtukai bent 44 px, laukų tekstas bent 16 px, palik vietos `safe-area-inset`.
- Tamsus stiklas ant kalnų fono, šriftas Hanken Grotesk. Spalva tik duomenims: salė oranžinė, bėgimas mėlynas, dviratis žalsvas (`#rrggbb`, juos skaito grafikas).
- Neveikia `confirm()`, `prompt()`, `alert()`. Ištrynimas visada su „Atšaukti“.
