# Famse Partners Oy

Vaihe 2 lisää saatavuuden, hinta-arvion, varauspyynnöt ja sähköpostit aiemmin rakennettuun sivustoon. Varauspyyntö pitää päivät varattuina, kunnes pyyntö hylätään tai peruutetaan. Asiakkaan ja omistajan viestit lähtevät asiakkaan valitsemalla kielellä. Omistaja laskuttaa erikseen. Rukan mökki on suunnitteilla ja sen varaukset ovat kiinni.

GitHub-projekti on [tch4rgbntk-design/famse-partners-web](https://github.com/tch4rgbntk-design/famse-partners-web).

## Katso sivustoa Windowsilla

1. Pura projektin ZIP-tiedosto, jos sait projektin pakettina. Avaa kansio, jossa tämä ohje ja tiedosto `package.json` ovat.
2. Asenna tarvittaessa [Node.js:n LTS-versio](https://nodejs.org/en/download).
3. Napsauta projektikansiota Resurssienhallinnassa hiiren oikealla ja valitse **Avaa päätteessä**. Kirjoita `npm.cmd ci` ja paina Enter.
4. Kirjoita `npm.cmd run dev` ja paina Enter. Pidä pääte auki.
5. Avaa [suomenkielinen etusivu](http://127.0.0.1:3000/fi) tai [englanninkielinen etusivu](http://127.0.0.1:3000/en). Jos päätteessä näkyy eri portti, käytä siellä näkyvää osoitetta.
6. Lopeta katselu palaamalla päätteeseen ja painamalla **Ctrl+C**.

Ilman Supabase-avaimia sivusto näyttää esimerkkihinnat ja esimerkkikalenterin. Ota varauslomake käyttöön alla olevilla ohjeilla.

## 1. Luo Supabase-projekti ja lisää tietokanta

1. Avaa [Supabase](https://supabase.com/dashboard/sign-up), luo tili tai kirjaudu sisään.
2. Valitse **New project**. Valitse oma organisaatiosi tai luo sellainen, anna nimeksi esimerkiksi **Famse Partners** ja valitse EU-alue. Luo vahva tietokannan salasana ja tallenna se salasanojen hallintaan. Valitse **Create new project** ja odota, että projekti on valmis.
3. Avaa Supabasen vasemmasta valikosta **SQL Editor** ja valitse **New query**. Avaa projektikansiosta tiedosto `supabase/migrations/202611260001_booking.sql` Muistiossa. Kopioi koko sisältö SQL Editoriin ja paina **Run**.
4. Avaa uusi kysely ja tee samoin tiedostolle `supabase/migrations/202611260002_seed_properties.sql`. Toinen tiedosto lisää matkailuauton ja mökin sekä esimerkkihinnat ja lisäpalvelut. Mökin varaustila on valmiiksi suljettu.
5. Paina projektin yläreunasta **Connect** ja kopioi **Project URL**. Sen muoto on `https://projektitunnus.supabase.co`.
6. Avaa **Project Settings → API Keys**. Kopioi **Publishable key**. Luo tai kopioi **Secret key**. Uudet avaimet alkavat yleensä `sb_publishable_` ja `sb_secret_`.
7. Avaa projektikansio päätteessä ja suorita `Copy-Item -LiteralPath .env.example -Destination .env.local` ensimmäisellä kerralla. Avaa `.env.local` Muistiossa. Kirjoita kopioimasi arvot yhtäsuuruusmerkkien jälkeen alla olevan mukaisesti ja tallenna.

   | Supabasesta kopioitu tieto | Tiedoston rivi |
   | --- | --- |
   | Project URL | `NEXT_PUBLIC_SUPABASE_URL=` |
   | Publishable key | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=` |
   | Secret key | `SUPABASE_SECRET_KEY=` |

8. Käynnistä sivusto uudelleen. Avaa [matkailuauton varauskalenteri](http://127.0.0.1:3000/fi/matkailuauto#availability) ja valitse aloitus- ja palautuspäivä. Kalenterin pitäisi näyttää hinta-arvio valituille päiville. Kokeilupyyntö tallentuu Supabasen **Table Editor** -näkymän tauluihin **reservations** ja **booking_requests**.

Pidä `.env.local` omalla koneellasi. GitHubiin kuuluu asetusmalli `.env.example`, jonka avainkentät ovat tyhjiä. Oikeita avaimia ei tarvitse lähettää chatissa. [Supabasen tietokantaohje](https://supabase.com/docs/guides/database/overview) · [Supabasen avainohje](https://supabase.com/docs/guides/api/api-keys)

## 2. Ota sähköpostit käyttöön Resendissä

1. Luo tili tai kirjaudu [Resendiin](https://resend.com/signup).
2. Valitse **Domains → Add Domain**. Syötä hallitsemasi verkkotunnus tai sen aliverkkotunnus. Lisää Resendin näyttämät DNS-tietueet siellä, missä hallitset verkkotunnusta. Palaa Resendiin, paina **Verify DNS Records** ja odota tilaa **Verified**. Jätä avaus- ja klikkausseuranta pois päältä.
3. Valitse **API Keys → Create API Key**, anna nimeksi esimerkiksi **Famse Partners** ja valitse **Sending access** sekä juuri vahvistamasi verkkotunnus. Kopioi avain luontinäkymästä.
4. Avaa projektin `.env.local` tiedosto. Liitä avain riville `RESEND_API_KEY=`. Kirjoita riville `EMAIL_FROM=` lähettäjäosoite vahvistamastasi verkkotunnuksesta, esimerkiksi `varaukset@oma-verkkotunnus.fi`. Voit muuttaa omistajan vastaanottajaosoitetta rivillä `BOOKING_NOTIFICATION_EMAIL=`. Paikallisessa kokeilussa `APP_URL=` saa olla `http://127.0.0.1:3000`. Vaihda siihen oikea sivuston osoite julkaistaessa.
5. Käynnistä sivusto uudelleen. Lähetä varauspyyntö omalla sähköpostiosoitteellasi ja tarkista vastaanottokuittaus sekä omistajan ilmoitus. Tarkista tarvittaessa myös Resendin **Emails**-näkymä. Kokeile hyväksyntä- ja hylkäysviestejä erillisen ohjeen mukaan alempana.

Ilman Resend-avainta käynnistyspäätteeseen tulee merkintä viestin tyypistä, kielestä ja varaustunnuksesta. Näin voit kokeilla varauspyyntöä ennen sähköpostiasetuksia. [Resendin verkkotunnusohje](https://resend.com/docs/dashboard/domains/introduction) · [Resendin avainohje](https://resend.com/docs/dashboard/api-keys/introduction)

## Varausten käsittely ennen hallintanäkymää

- Varauspyynnön kalenteritila on aluksi `pending`. Supabasen **Table Editor → reservations** -taulussa sen voi vaihtaa tilaan `approved`, `rejected` tai `cancelled`. Uusi pyyntö ja hyväksytty varaus sulkevat päivät. Hylkäys ja peruutus vapauttavat päivät. Samalle kohteelle lisätty käsin tehty esto käyttää samaa päällekkäisyyksien tarkistusta.
- Hyväksyntä ja hylkäys lisäävät asiakkaan viestin sähköpostijonoon. Vaiheessa 2 jonon voi käsitellä paikallisesti alla olevalla komennolla. Vaiheessa 3 varauksen käsittely ja viestin lähetys tuodaan omistajan näkymään. Siihen asti omistajan viestin hallintalinkki osoittaa tulevaan hallintanäkymään.
- Valitse `.env.local`-tiedoston riville `BOOKING_JOB_SECRET=` oma satunnainen arvo, vähintään 32 merkkiä. Käynnistä sivusto uudelleen kerran sen lisäämisen jälkeen. Kun olet muuttanut tilan tai haluat yrittää epäonnistunutta viestiä uudelleen, avaa projektikansiossa toinen PowerShell ja suorita:

  ```powershell
  $bookingQueueKey = ((Get-Content -LiteralPath .env.local | Where-Object { $_ -like 'BOOKING_JOB_SECRET=*' }) -split '=', 2)[1].Trim()
  Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:3000/api/booking/notifications' -Headers @{ Authorization = "Bearer $bookingQueueKey" }
  ```

## Hinnoittelu ja seuraava vaihe

- Hinnat sisältävät arvonlisäveron. Päivän tai yön hinta määräytyy kunkin maksullisen päivän kauden mukaan. Jos vuokra osuu eri kausille, vähimmäiskesto määräytyy jakson tiukimman ehdon mukaan. Päättymispäivä on palautus- tai lähtöpäivä, jolta ei veloiteta uutta päivää tai yötä.
- Esimerkkiperushinta on molemmille 100 €. Supabasessa hinnat ovat sentteinä. ALV-oletukset ovat alkuperäisen ohjeen mukaiset 25,5 % ja 14 %. Tarkista hinnat, ehdot, Y-tunnus ja tietosuojaseloste ennen julkaisua.
- Seuraavassa vaiheessa kannattaa tehdä omistajan kirjautuminen, varausten käsittely sekä hintojen ja estojen muokkaus sivustolta.

## Sisältö ja kuvat

Sivutekstit ovat tiedostoissa `src/messages/fi.json` ja `src/messages/en.json`. Sähköpostitekstit ovat tiedostossa `src/content/booking-email.ts`. Kaikki sivuston kuvapolut ovat tiedostossa `src/content/images.ts`. Alkuperäinen projektiohje on `AGENTS.md`.

- Etusivun talvitie. [Janosch Diggelmann](https://unsplash.com/@janoschphotos)
- Alkovimallinen matkailuauto iltahämärässä. [Artur Opala](https://unsplash.com/photos/camper-van-parked-on-grass-at-night-kRawRkorbO0)
- Matkailuauto Norjan rannikolla. [Hasse Lossius](https://unsplash.com/photos/vintage-van-parked-by-a-calm-lake-near-mountains-jZCfh0sJyvw)
- Sallan talvimaisema. [Felix Rottmann](https://unsplash.com/photos/a-snow-covered-forest-with-a-sunset-in-the-background-C2WVd0w_1No)
- Kuvitusmökki Levillä ja talvimaisema Oulangalla. [Himmel S, Levi](https://unsplash.com/photos/snowy-cabin-in-a-winter-forest-at-sunset-SYRFh2xWFm8) · [Himmel S, Oulanka](https://unsplash.com/photos/snowy-forest-with-a-river-and-wooden-cabin-43QdTlhOwwI)
- Talvimaisema Rukalla. [Henniina Salomäki](https://unsplash.com/photos/a-ski-lodge-is-covered-in-snow-and-surrounded-by-trees-Zm1sSIXzNJs)

[Unsplash-lisenssi](https://unsplash.com/license)
