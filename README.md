# Netherlands Underground – versie 0.81
Originele lokale singleplayer browsergame. Geen account, serverdatabase, internetverbinding of installatie van npm-pakketten nodig.

## Starten
1. Pak de ZIP uit.
2. Open de map NetherlandsUnderground in VS Code.
3. Dubbelklik op index.html om te spelen, of start een lokale server.
   - Terminal: `python3 -m http.server 8000` (Windows eventueel `py -m http.server 8000`).
   - Open http://localhost:8000 in je browser.
4. Houd dezelfde browser en URL aan voor je opgeslagen voortgang.

## Bediening
- **Lopen**: duimstick op het scherm, WASD of pijltjes. In 3D sleep je over het beeld om rond te kijken.
- **Rijden**: je stuurt zelf: ▲ gas, ▼ rem en achteruit, ◀ ▶ sturen. De blauwe lijn is je route. Met de knop **Stuur** (toets R, controller ▢) wissel je tussen zelf sturen, rijhulp (de auto houdt de weg) en de automatische piloot (het voertuig rijdt zelf naar je bestemming).
- **Actie** (E of de groene knop): in- of uitstappen, wachten op het OV, praten, een bedrijf bekijken, een wijk overnemen of een rivaal verjagen. De knop toont wat er gebeurt.
- **Camera** (C): wissel tussen in het voertuig zitten en erachter. De menu's staan in de balk onderin.
- M of klik op de minikaart: grote kaart met wijken en OV-lijnen. + en −: zoomen.
- **Controller** (zoals PS4, ook via Bluetooth): linkerstick lopen/sturen, rechterstick kijken, R2 gas, L2 rem, ✕ actie, ○ camera, △ kaart, L1/R1 tabbladen, Options menu. Nog niet met een echte controller getest.
- Opties: 3D of 2.5D, stuurkeuze en binnenaanzicht aan of uit.
- OV: ga bij een halte staan en druk op E (€3). Druk nogmaals op E om bij de volgende halte uit te stappen.
- Bedrijven: loop naar een pand, koop het, vul voorraad aan, neem personeel aan en haal de kas op.
- Vervoer: kies een voertuig als je dicht bij het vervoersplein bent.
- Werk: als taxichauffeur haal je passagiers op en breng je ze weg voor een ritprijs plus fooi; de volgende rit komt vanzelf. Bij tram, bus, metro en trein volg je de gele haltes.
- Taxi bestellen (Vervoer, €15): je zit zelf achterin.
- Handel: fictieve spelproducten kopen en verkopen.
- Gebieden: werf een NPC-lid (€150) en verdien 3 reputatie. Ga dan naar de vlag van een wijk en neem die over (€200): blijf in de cirkel en verjaag rivalen. Bezit je alle zes wijken, dan is de stad van jou: eenmalig €2.500 en €60 extra per uur.
- Hulpdiensten: werk als politieagent (volg een verdachte auto), brandweer (blus een brand) of ambulancechauffeur (breng een patiënt naar het ziekenhuis). Snel zijn levert extra op en met een melding mag je harder rijden en door rood. Op het politiebureau koop je boetes af, in het ziekenhuis word je behandeld.
- Scherm: het veld vult het hele scherm. Alle menu's staan in de balk onderin; tik nog een keer op dezelfde knop (of op ✕) om te sluiten.
- Blokstijl: iedereen is een blokpoppetje. Kleed je eigen poppetje aan bij **Ik**: shirt, gezicht en hoeden. Hoeden koop je met munten die elke speldag door de stad liggen.
- Springen (knop Spring, spatiebalk of R2) en het klimparcours: haal de top voor 10 munten en €75, één keer per speldag per stad.
- Rollen (knop Ik): kies een naam en word taxichauffeur, politieagent, ambulancechauffeur, brandweer, ondernemer of lid van de onderwereld. Je krijgt een eigen uniform, uurloon en vier rangen. Word je als hulpverlener opgepakt, dan ben je je baan kwijt.
- Gevangenis: pakt een agent je op (vanaf 40% aandacht), dan kun je eerst onderhandelen en daarna bepaalt de rechter je straf. Moet je de cel in, dan duurt dat meestal 15 tot 65 seconden. Zit het uit, betaal borg, maak de cel schoon voor een kortere straf, of waag één ontsnapping.
- Relatie: maak een praatje met bewoners die in een kantoor, winkel of horeca werken, geef bloemen en vraag iemand mee uit. Na een date kun je verkering vragen. Je partner loopt en rijdt met je mee en komt op bezoek in de cel.
- Gezondheid: harde botsingen en rivalen verwonden je. Op 0% word je wakker in het ziekenhuis (maximaal €150).
- Vastgoed: loop naar een huis, kantoor of bekend gebouw en koop het. Je krijgt elk speluur huur, kunt renoveren en verkopen. In een eigen pand slaap je tot 7:00; de aandacht van de politie is dan weg.
- Winkel: eenmalige aankopen met een blijvend voordeel, zoals snelle sneakers, een luxe taxi of een advocaat.
- Wapenhandel (onder Handel, fictief): vanaf 10 reputatie en €3.000. Koop kisten, neem een bestelling aan en lever op de paarse markering zonder dat een agent je ziet.
- CBR Examencentrum (onder Gebieden, fictief): vanaf 15 reputatie, 3 crewleden en €5.000 over te nemen. Geeft elk uur inkomen en geen verkeersboetes meer in die stad.
- Kaart: kies een andere stad, kies auto, taxi, bus of trein en betaal de reiskosten.
- Schermknoppen: ondersteuning voor touchbediening.
- Opslaan gebeurt lokaal, automatisch om de 5 seconden en bij acties.

## Claude Code
Open de map in VS Code en start Claude Code in de terminal. Geef deze opdracht:

> Lees CLAUDE.md en README.md en inspecteer alle bestaande bestanden. Start eerst de game en controleer de werking. Behoud de werkende singleplayerfuncties en opgeslagen voortgang. Voer fase 2 uit: geef Utrecht een unieke gedetailleerde 2.5D-kaart, implementeer afzonderlijke metro-, trein-, bus- en tramtrajecten met vaste rails waar van toepassing, maak NPC's met eigen doelen en voeg een uitgebreider missiesysteem toe. Werk in kleine stappen en voer na elke wijziging de tests uit. Verwijder geen bestaande functionaliteit zonder mijn toestemming.

## Nieuw in 0.81

- **Filmstudio** (Bedrijven, na je tv-zender): kies verhaal, sterren en decor, neem drie scènes op, monteer en vier de première in de bioscoop.
- **Winkelcentrum** (Bedrijven): één per stad, naast het pretpark. Jij kiest de winkels, met een tweede verdieping en een feestweekend.

## Nieuw in 0.80

- **De grote slag** (Missies): één overval in vijf delen. Doel, team, route en vluchtplan bepalen de weg en de afloop.
- **Rangen** (Gang): een kapitein per wijk. Hij verdient, beschermt de wijk en leegt de volste kassen in zijn stad.
- **Tv-zender** (Bedrijven): maak programma's; kijkers leveren reclamegeld op.
- **Automerk** (Bedrijven): ontwerp een auto, bouw hem in je fabriek en zie hem in het verkeer.
- **Pretpark** (Kermis): achtbaan, spookhuis en hotel, zodra de drie kermisattracties van jou zijn.
- **Hond trainen**: spullen zoeken, een spoor volgen en geld terughalen bij een wegloper.

## Nieuw in 0.79

- **Parachute**: spring uit je helikopter met de knop Spring. De Dakspringer (Missies) geeft een geheime klus op een dak.
- **Kermis** in elke stad, onder de Pedaalwijk: reuzenrad, botsauto's en schiettent. Elke attractie is te koop.
- **Telefoon** alleen nog voor de helikopter en een auto. Praten met je gang staat bij Gang, berichten van klanten bij Handel.
- **3kauwgom** loopt via dezelfde verkopers en kas als Zetpil.
- **Hond**: loopt mee, gromt bij politie of bewaakt een huis.
- **Dagopdrachten en trofeeën**, met een trofeeënkamer in je kelder.

## Nieuw in 0.78

- **Kelder en dak** in al je huizen, met een trap vanuit de woonkamer.
- **Kelder**: muziekstudio met hits, privécasino, vechtring met toernooien, schietbaan en een cameramuur met live beeld van al je huizen.
- **Dak**: zonnepanelen (labs en plantages goedkoper), helikopterplek om op te stijgen en te landen, dakterras met zwembad en feesten.
- **Bouw overal** (Bezit → Vastgoed → Kelders en daken): zet een kamer met één knop in al je huizen.

## Nieuw in 0.77

- Geld dat je ophaalt met het baasscherm gaat naar je eigen geld, niet naar de gangpot. Bijvullen betaalt eerst uit de gangpot.

## Nieuw in 0.76

- **Baasscherm** (Bezit → Baas): al je panden, zaken, personeel en geld op één plek.
- **Doe alles**: haalt elke kas op en vult daarna labs, wapenhuizen, winkels en gangvoorraad bij. Er blijft altijd geld over.
- Ook je verkopers, klusteam en ploegen tellen nu mee bij het ophalen.
- Met één knop personeel vrijkopen, huurders regelen en vrije gangleden aan het werk zetten.

## Nieuw in 0.75

- **Webshop** (Bezit → Bedrijven): JW-, GT- en RR-busjes met bezorgers die bij bewoners langsgaan. Zelf bezorgen kan ook.
- **Helikopter via je telefoon**: hij landt waar jij bent, en je mag op elke vrije plek landen.
- **Missieladder**: twaalf missies achter elkaar, de volgende komt vanzelf. Daarna opnieuw met meer beloning.
- **De Dakvlucht**: inbreken bij de bank en ontsnappen met de helikopter.
- **Pedaalwijk** in elke stad: woningen, vier magazijnen, politiebureau, vier kappers, acht vermommingswinkels, het trainingscentrum en de Driewielers.
- **Team Bliksem**: een nieuw politiekorps met de snelste wagens.

## Nieuw in 0.74

- **Vastlopen bij "Laden…" opgelost**: weigert de browser controllers, dan speel je gewoon verder zonder controller.
- Eén fout zet het spel niet meer stil. Valt 3D weg, dan ga je door in 2D.

## Nieuw in 0.73

- **Geef geld**: groene knop bij iedereen met wie je kunt praten, buiten en aan de balie. Kies een klus en klaar. Zonder pakket komt het geld uit je portemonnee.
- **Zelf landen**: het vliegtuig draait voor de baan, daarna stuur jij. Een zachte landing in het midden geeft drie sterren. De piloot kan het ook overnemen.
- **Autotruck**: pak een vrachtwagen bij een transportbedrijf, laad onderweg tot vier auto's in en verkoop ze samen op de zwarte markt.

## Nieuw in 0.72

- **Geldpakketten maken** aan de geldtafel in je huis (of Gang → Geldpakketten) en geven aan mensen op straat voor een klus.
- **Erachteraan**: gaat iemand ervandoor of mislukt de klus, dan kies je zelf rennen of de gang sturen.
- **Lopers**: wie je pakt, kun je voor je laten werken. Lopers brengen elk uur geld en doen klussen zonder weg te lopen.

## Nieuw in 0.71

- **Schoolwijk** onder de dorpen: vijf scholen, studentenhuizen, een kazerne, zes clubhuizen, het huiskraanbedrijf en twee landingsbanen. In de stad zelf liggen twee banen op de buitenste wegen.
- **Pakketten droppen**: rode knop tijdens vrij vliegen en in de helikopter. **Auto's takelen**: hang boven een geparkeerde auto, haak vast en verkoop hem na de landing.
- **CBR**: acht extra bewijzen, van bromfiets tot kraan. Elk bewijs geeft 4% meer loon bij ritten.
- **Zes autogangs** (Gang → Autogangs) die zelf auto's stelen en met wie je klussen doet.
- **Defensie** (Werk → Defensie): opleiding, dienst, rangen en een eigen klein leger dat je panden beschermt.
- **Huiskraanbedrijf** (Bedrijven): een kraan die zelf rijdt en gebouwen verplaatst, ook die van jou.
- **Geldpakketten** (Gang → Geldpakketten): leg geld in een huis en iemand doet een klus.

## Nieuw in 0.70

- **De Gouden Koffer** (Missies): drie raadsels, warm en koud zoeken en de koffer veilig thuisbrengen. De eerste geeft € 250.000, daarna één per dag met € 10.000.
- **Opleidingen** (Gang → Opleidingen): vliegopleiding, explosievenopleiding en undercoveracademie met drie spionagemissies.
- **Verhoorkamer** in elk politiebureau, voor wie politieagent is. **Politiebureaus** in Tuinwijk en in het eerste dorp.
- **Containerwoningen** en **helikopterplekken** bouwen; opstijgen en landen met de helikopter.
- **Motorclubs**: vier clubs met een eigen naam rijden met vier motoren door de stad.
- **Kinderen lopen naar school** met een begeleider. **Bedrijventrein** met eigen werknemers.

## Nieuw in 0.69

- **Spel meenemen** (Ik → Opties): kopieer je spel als code of bewaar het als bestand, en open het in een andere versie.
- **Zonder internet**: op een eigen GitHub Pages-adres bewaart `sw.js` het hele spel op het apparaat. Verhoog `VERSIE` in `sw.js` bij elke uitgave.

## Nieuw in 0.68

- **Versla Team Valk** (Gang): koop een stoorkanon en lokdrones uit de gangpot en dwing de politiehelikopter tot een veilige noodlanding. Hij blijft dan een dag weg.
- **Val voor Team Valk**: missie met drie stoorpalen. Na drie overwinningen heeft je gang een eigen helikopter die je bij een achtervolging ophaalt.

## Nieuw in 0.67

- **Bevrijd je ganglid** (Missies of Gang): kies hoe je de weg dichtzet, verjaag de bewakers van de gevangenisbus, breek de deur open en breng je ganglid thuis voordat Team Valk komt.

## Nieuw in 0.66

- **Fabrieken bouwen**: zet een fabriek op eigen grond. Vrachtwagens (Bezit → Bedrijven → Fabrieken) halen fabrieken en winkels vanzelf leeg en leveren 15% meer op.
- **Speelgoedwinkels**: bouw ze op een kavel; een speelgoedfabriek vult ze gratis via je vrachtwagens.
- **Bestelscherm**: in elk ganghuis (computer), de gangwijk en Logistiek. Bestel spullen of bevoorraad alle panden in één keer.
- **Truck bij je huis**: laat een truck komen, laad hem vol en alles gaat naar je opslag.
- **Bedrijventerrein**: ruim dertig extra bouwkavels per stad onder het vliegveld.
- **Bouwopleiding**: gangleden en bouwvakkers leren bouwen en maken je bouw sneller.
- **Verkeerstoren**: drie niveaus, 10% meer per vlucht per niveau, en zelf vliegtuigen binnenhalen.
- **Team Valk**: politiehelikopter bij lange achtervolgingen; als agent vlieg je zelf mee.

## Nieuw in 0.65

- **Spannende vluchten** (vliegveldje → Vliegen): luchtrace op tijd, blusvlucht (laag vliegen) en nachtvracht (onder de radar door).
- **Jouw toestel**: snellere motor in twee stappen en zes kleuren.
- **Zelf instappen**: loop naar een geparkeerd vliegtuig van je maatschappij.
- **Routes**: kies waar je vliegmaatschappij heen vliegt. Elke dag is één stad druk en levert 40% meer op; een planner kiest die vanzelf.

## Nieuw in 0.64

- **Ganghuizen achter de poort** (Gang → Gangwijk): geef elk huis een taak (klushuis, trainingshuis, wapenkamer, advocatenhuis, feesthuis of uitkijkhuis) en bouw het uit tot niveau 3.
- **Naar binnen**: loop naar een ganghuis en praat met de gangleden die er wonen.
- **Wijkfeest**: één keer per dag, je hele gang wordt trouwer.
- **Rivalen bij de poort**: houd zelf de poort dicht of laat het aan je wachters over.

## Nieuw in 0.63

- **Eigen haven**: koop een kade en tot vier schepen. Ze halen containers, je gang en verhuizers brengen die naar je opslag.
- **Vliegmaatschappij**: koop tot acht vliegtuigen, neem piloten aan, breid de terminal uit en verdien aan elke vlucht.
- **Groothandel**: vier andere gangs bestellen bij jou. Verhuizers en drones leveren het af, ook vanzelf.
- Alles staat bij Bezit → Bedrijven → Groot zakendoen.

## Nieuw in 0.62

- **Klanten uit de opslag**: heeft je tas of lab te weinig, dan komt het vanzelf uit de opslag.
- **Verhuizers bevoorraden** je wapenhuizen, wapenkisten en gang zodra de voorraad laag is (Logistiek → Bevoorraden).
- **Gangvoorraad**: met een pakket heeft je gang 8% meer kans bij een overval.
- **Werkbank** staat vanzelf in elk pand van jou, met een eigen knop.

## Nieuw in 0.61

- **Logistiek** (Bezit → Bedrijven, of de computer in je kantoorpand): inkoop met ganggeld, verhuizers, één opslag voor al je panden en alle kassen naar de gangpot.
- **Wapenhuizen en labs**: werknemers kopen zelf wapens in en labs vallen niet meer stil door te weinig grondstof.
- **Vacaturebank**: inwoners doen missies voor een deel van de winst. Raken ze spullen kwijt, dan blijven ze voor je werken.
- **Kantoorpand, vacaturebank en dronezaak**: nieuwe soorten om een huis naar om te bouwen.
- **Aannemers en veiligheidssysteem** voor al je panden (Bezit → Vastgoed).
- **Dorpen**: twee dorpen onder elke stad, met huizen, boerderijen, kantoorpanden en een vliegveldje.
- **Vliegen**: haal je vliegbrevet, breng pakketten weg of vlieg zelf naar een andere stad.
- **Meer inwoners** op straat; rustiger zetten kan bij Ik → Opties.

## Nieuw in 0.60

- **Avonturen** (Werk → Missies): museumroof met lasers, treinroof, premiejager met opsporingsfoto en boksen om de kampioensgordel.
- **Plofkraak met je gang**: kies 3 leden op de gangcomputer. Ze doen één automaat per D3, met een maximum van drie.
- **Ontsnappen**: graaf een tunnel, verkleed je als bewaker of laat je gang de muur openblazen met C4.
- **Vluchttunnels** (Bezit): verbind je huizen. Vlucht bij een inval of achtervolging via het luik in de vloer.
- **Eigen restaurant** (Bezit → Bedrijven): menu, koks, sterren en een kelder voor geheime vergaderingen.

## Nieuw in 0.59

- **Pinautomaten** in elke stad: geld opnemen en storten op straat. Ze staan op de grote kaart onder Belangrijk.
- **Plofkraak**: plak een D3, loop weg, laat hem afgaan en raap het geld op. De automaat is de volgende dag gemaakt.

## Nieuw in 0.58

- **Springstof** (Handel of Bezit → Werkbank): koop een werkbank en maak C1, D3 en C4 in je eigen huis met een minigame. Het zijn verzonnen spelspullen, zonder recept.
- **Plakken**: loop naar een geparkeerde auto, politieauto, poort, huis, winkel, hoofdkwartier of bank en tik op de oranje knop (toets X). Loop weg en tik op Laat afgaan.
- Mensen in de buurt rennen altijd eerst weg. Na de knal pak je snel de buit, want de politie komt.

## Nieuw in 0.57

Alles staat bij **Werk → Geld verdienen**.

- **Vanzelf geld**: huurders in je lege huizen (je kiest de huur), een taxibedrijf, een wasstraat en een parkeergarage.
- **Zelf doen**: straatraces tegen drie anderen, een veiling met drie geheime kavels per dag, en zeldzame auto's zoeken, opknappen en afleveren.
- **Groot geld**: containers uit de haven langs de douane rijden, de treinklus (drie voorbereidingen en dan met je team) en winkels bewaken met je gang.
- **Havengebied** onder Utrecht, met je eigen jacht en eiland om voor te sparen.

## Nieuw in 0.56

- **Groter Utrecht**: onder de zuidwijken liggen twee ommuurde wijken. Kroonpark heeft dure villa's achter een poort die je moet kraken. De Gangwijk kun je zelf kopen.
- **Gangwijk** (Gang → Gangwijk): 12 bouwplekken, een kas en een poort met code 030 (zelf te wijzigen). Achter de dichte poort kan de politie je niet pakken.
- **Undercover** (Gang → Undercover): huur mensen in voor de politie, rivalen, douane of bank en kijk mee via hun camera.
- **Klus met je gang** (Gang): kies een doel en bepaal wie chauffeur, kraker, uitkijk en afleider is.
- **De Meldkamer**: neem meldingen aan, of wis als boef de meldingen over jezelf.
- **Val zetten**: laat je gang met de telefoon een nepbericht sturen naar de politie of rivalen.
- **Zelf een huis bouwen** (Bezit → Vastgoed): grond, spullen en bouwvakker met één knop.

## Nieuw in 0.55

- **Transportbedrijven overnemen**: één voor één of allemaal tegelijk, met eigen geld of ganggeld. Met een eigen bedrijf rijd je **smokkelritten** langs de **douane**.
- **Ganggeld** storten en opnemen in grote bedragen, en **leningen** aan bewoners die elke dag met rente terugbetalen.
- **Pc-lab, callcenter en datacenter**: bouw een eigen huis om en neem werknemers aan.
- **Beurs, scholen en een cursusgebouw** in elke stad. Diploma's helpen voor altijd.
- **Festival**: laat gangleden Zetpil verkopen.

## Nieuw in 0.54

- **Alleen gangberichten** op je telefoon: klanten appen je niet meer. Je verkopers verkopen Zetpil, de kas koopt grondstof en de winst komt vanzelf bij je geld. In de telefoon zet je het om.
- **Je gang vraagt het aan jou**: mogen we schieten, of zullen we een auto klaarzetten? Antwoord in de telefoon, of kies "Altijd schieten".

## Nieuw in 0.53

- **Spannende politiegebeurtenissen**: onaangekondigde huiszoekingen, een langdurig onderzoek naar je gang, arrestaties, een informant, beslag op bedrijven, grote acties tegen gangs, wegafsluitingen en een geblokkeerde rekening bij verdachte transacties. Bekijk alles bij Werk → Missies → Recherche.
- **Voorwaardelijk vrij** na een celstraf: meld je elke acht uur, blijf in de stad en val niet op. Na drie waarschuwingen zoekt de politie je weer. Afkopen kan ook.
- **Vijf missies**: De Grote Rechtszaak, De Informant, Bevroren Vermogen, De Terugkeer en Machtsvacuüm.

## Nieuw in 0.52

- **De stad gaat door als je niet speelt**: 10 echte minuten zijn 1 uur in de stad, met een maximum van twee dagen. Bij terugkomst zie je wat er gebeurd is. In die tijd komen er geen invallen.
- **Vermommen kan altijd**: tik op Vermom in beeld. Je krijgt gratis een toeristenpak. Bij een agent in de buurt begin je met minder dekking en moet je eerst uit zicht.
- **Magazijn en twee fabrieken in elke stad**, met werknemers. Koop ze, of neem een fabriek over met je gang. Kies zelf wat je maakt.
- **Eigen bouwbedrijf** (Bezit → Vastgoed → Eigen bouwbedrijf): grond kopen, materialen laten bezorgen, bouwvakkers en machines, en zelf soort, grootte, verdiepingen, inrichting en kleur kiezen. Daarna verhuren, verkopen of zelf gebruiken.
- **Slopen en uitbreiden**: gekochte huizen krijgen een extra verdieping of maken plaats voor je eigen ontwerp.
- **Missies**: De Spoedopdracht en zes bouwmissies.

## Nieuw in 0.51

- **Huizen te koop**: Bezit → Vastgoed → Bekijk. Eén lijst met alle huizen, flats, villa’s en garages in de stad, met prijs, huur en afstand. Eén tik op **Koop** koopt het pand, waar je ook bent, en zet meteen de route. Op de kaart werkt Te koop net zo.
- **Nieuwe wijken in elke stad**: *Tuinwijk* (huizen en villa’s) en *Hoogzicht* (flats en penthouses), ten zuiden van de stad. Je komt er lopend of rijdend via de laan in de laatste huizenrij.

## Nieuw in 0.50
- **Festivalterrein** (Handel): bouw een festival op het lege veld in het park van elke stad, breid het uit en verkoop aan bezoekers.
- **Bestellen met busjes** (Handel): met een eigen transportbedrijf bestel je waar. Een busje brengt die naar de voorraadkast in het huis dat jij kiest.
- **De Projectontwikkelaar** (Werk → Missies): koop bouwgrond bij Utrecht en bouw een woonwijk op twaalf kavels.
- **De Villajacht** (Werk → Missies): bekijk de villa en win hem op de veiling.
- **VIP beschermen** (Werk → Missies): breng een zanger langs drie plekken en weer twee aanvallen af.
- **Politiesystemen stelen** (Werk → Missies): undercover naar binnen, kraken en wegkomen. Daarna zie je een dag lang alle agenten.
- **Clubhuizen** (Bezit → Vastgoed): één per stad, met bar, slaapzaal, sportzaal en wapenkamer.
- **Je gang via de telefoon**: laat ze komen, een auto brengen, de wacht houden of geld verdienen. Ze appen je ook tips.

## Nieuw in 0.49
- **Goudwinkels**: twee per stad. Koop en verkoop goud (de prijs verandert elke dag), ruil gestolen spullen in, of overval de vitrines. Die vullen zich vanzelf weer.
- **Scooterwinkel en Rental King**: drie scooters om te kopen en een verhuurvloot tot vijftig scooters. Steel scooters op straat en zet ze in je verhuur.
- **Hotels**: slapen in een kamer of suite, of het hotel kopen.
- **Beveiligingsbedrijf**: lijfwachten die met je meelopen en bewaking die invallen minder vaak laat gebeuren. Ook te koop.
- **Rijbewijs bij het CBR**: theorie met vijf vragen en een praktijkrit. Zonder rijbewijs mag je rijden, maar bij een controle krijg je een boete.
- **Verkeerscontroles en alcoholcontroles**: staan op de kaart. Een drankje in een bar telt mee. Doorrijden wordt een achtervolging.
- **Snelheid**: 50 in de stad, 80 op de buitenste wegen, 100 op de snelweg.
- **Delivery Rush**: bezorg tien maaltijden voordat de tijd om is.

## Nieuw in 0.48
- **Elk gekocht huis verbouwen**: direct na het kopen of later met de knop Verbouw. Keuken, badkamer, sportkamer, gamekamer, versterkte deur, verborgen kluis, geheime uitgang en muurkleur; binnen te zien. Ook voor hulpverleners en panden met een winkel. Tot 50 labs en 50 wapenhuizen.
- **Team Havik**: verzonnen speciaal politieteam met schilden, snelle bussen en wegversperringen. Als politieagent leid je het team zelf (Werk → Hulpdiensten → Team Havik).
- **Spullenwinkels**: twee per stad, met camera's en inbraakspullen.

## Nieuw in 0.47
- **Eindhoven overnemen** (Bezit → Eindhoven overnemen): zes wijken met eigen bendes, het CBR, De Schotel en De Lichttoren.
- **Nieuw-Eindhoven**: 36 kavels langs de snelweg. Bouw huizen, winkels, flats, fabrieken, kantoren, hotels, wolkenkrabbers, parken en gangkwartieren.

## Nieuw in 0.46
- **Personeel in je wapenhuis**: tot zes mensen als verkoper, inkoper, ronselaar of bewaker.
- **Voetbalclub** (Bezit → Voetbalclub): een reuzenstadion langs de A2 bij Utrecht. Koop de club en spelers, of speel zelf op het veld.
- **Tankstations** (Winkel → Tankstations): tanken, eten, reparatie en stations overnemen.

## Nieuw in 0.45
- **Wapenhuizen** (Handel → Jouw wapenhuizen, of Verbouw bij je eigen huis): inrichten, rekken vullen, klanten helpen en mensen met geldnood een missie laten doen in ruil voor een (verzonnen) wapen.

## Nieuw in 0.44
- **Mensen in de wijk** (Handel → Mensen in de wijk): vier werkzoekers per wijk per dag, tot vijf verkopers per wijk (acht in je eigen wijk) en inbrekers die huizen overvallen.

## Nieuw in 0.43
- **Klusteam** (Werk → Klusteam en scooters): neem mensen aan voor elf soorten klussen, van ramen wassen tot bezorgen op de scooter. Ook spoedbestellingen en zelf bezorgen.

## Nieuw in 0.42
- **Heel laag beeld** (iPhone liggend in een browser met veel balken): eigen compacte indeling zonder overlappende knoppen.

## Nieuw in 0.41
- **Liggend op iPhone**: het menu staat links aan de zijkant, zodat de stad de volle hoogte van het scherm krijgt.

## Nieuw in 0.40
- **iPhone**: eigen indeling voor liggend spelen, ruimte voor de camera-uitsparing en een passend camera- en keuzescherm. Staand werkt ook.
- **Verder spelen op een ander apparaat** (alleen via claude.ai): het apparaat dat je het laatst aanraakt telt, een ander open spel overschrijft niets.

## Nieuw in 0.39
- **Deurbelcamera's** (Werk → Missies, missie Slimme deur): hang ze op bij je panden. Je krijgt een melding vóór een mogelijke inval, kunt live meekijken en stuurt je gang erheen.

## Nieuw in 0.38
- **Casino's** (Handel → Casino's): drie per stad, elk met eigen dagprijzen voor je verzonnen middelen. Je kunt ze overnemen.
- **Transportbedrijven** (Handel → Transport): drie per stad, met vrachtwagens die echt rondrijden. Koop in of steel een wagen met lading.
- **Eigen transport**: een loods met opslag en maximaal acht vrachtwagens die vanzelf verkopen.

## Nieuw in 0.37
- **Vermommingen** (Handel → Winkel): toerist, bezorger, schoonmaker, bewaker en nep-agent. Vermomd herkent de politie je niet, maar vlak bij agenten zakt je dekking.
- **Vier klussen in vermomming** (Werk → Missies), in het ziekenhuis, de bank en het politiebureau.

## Nieuw in 0.36
- **Banken** in elke stad, met een balie en een kluis die je kunt kraken. Hoeveel erin ligt verandert steeds.
- **Geldwagen** die steeds naar een andere bank rijdt. Beroof hem als hij stopt, of klem hem met je auto.
- **Missie De Bankkraak** in vijf stappen (Werk → Missies).

## Nieuw in 0.35
- **Gangwinkel** (Gang → Winkel): koop met geld uit de gangpot spullen (portofoons, gereedschap, vluchtbus, vesten, stoorzender, advocaat, scooters, grotere garage), hulp, gangkleding, auto's en panden.

## Nieuw in 0.34
- **Nieuwe manieren van overvallen** voor je gang: een **pakketbus**, een **auto** (komt in je garage) en verkleed als **nep-agent**. Te sturen via het tabblad Gang, de gangcomputer en de camera's.
- **Geen wachttijd meer** tussen overvallen, inbraken, grote klussen en afleidingen.

## Nieuw in 0.33
- **Gang sturen via de camera's**: laat leden in een wijk een afleiding maken, een winkel overvallen of op wacht staan. De politie loopt echt naar de afleiding en laat de andere wijken ongeveer anderhalf uur speltijd met rust.

## Nieuw in 0.32
- **Gang aan het werk**: stuur tot vier gangleden naar een lab of plantage. Ze verzorgen alles en verkopen vanzelf; het geld gaat in de gangpot.
- **Verbouwen in twee tikken**: ga naar je eigen pand en tik op Verbouw. Kies lab, plantage of weer een gewoon pand.

## Nieuw in 0.31
- **3kauwgom-plantage** (verzonnen) in je eigen pand: zaaien, water geven, oogsten. Klanten appen je op je **telefoon** en komen naar je toe.
- **Drie missies**: Mol op het bureau (daarna radiostilte: geen politie), Nachtrit en Schaduwen.
- **Meer vastgoed**: kassen, villa's, penthouses, studentenhuizen, hotels, een bioscoop en een winkelcentrum in elke stad.

## Nieuw in 0.30
- **Missie Camerasysteem** (Werk → Missies): hang in alle zes wijken een camera op, sluit ze aan in je pand en kijk live mee in de stad. Je ziet daarna agenten op je kaart en hebt meer tijd bij een inval. Per stad één systeem.

## Nieuw in 0.29
- **Gangcomputer** in je eigen huis, lab of garage: kies één, enkele of al je gangleden, zie ze op de kaart en geef ze een opdracht: meekomen, een winkel overvallen zonder jou, een pand of wijk bewaken, geld verdienen, trainen of stoppen. Tik op de kaart om ze ergens heen te sturen.

## Nieuw in 0.28.2
- **Knop "Ga naar inval"** (toets I, of L3): bij een politie-inval sta je met je hele gang meteen bij je pand, ook tijdens een achtervolging, met een opdracht, in het OV of vanuit een andere stad. Je hebt nu ongeveer 90 tellen en de klok staat stil als je even niet kunt.

## Nieuw in 0.28.1
- **Roep gang werkt nu altijd als de politie je staande houdt**: ook als je al klemgezet bent, en ook zonder gang (huur er twee voor €300). Zonder eigen wapen leen je er een van je gang.
- De eerste agenten stappen uit de politieauto's, dus het gevecht begint direct.

## Nieuw in 0.28
- **Roep gang**: bij een stopteken, controle of achtervolging roep je je gang erbij en vecht je het uit (knop, toets T of L3). Twee groepen agenten; daarna rijd je weg. Raak je omsingeld, dan word je aangehouden.

## Nieuw in 0.27
- **Politie-inval tegenhouden**: bij veel aandacht (60% of meer) kan de politie een lab, een pand met gijzelaars, of je club, bar of coffeeshop binnenvallen. Je kunt er direct heen, zelf gaan of je gang sturen.
- **Vuurgevecht in drie golven** voor de deur opengaat. Daarna rijd je met de vluchtauto weg voor de versterking komt.

## Nieuw in 0.26
- **Je gang doet echt mee met een overval**: ze rennen rond, nemen plekken in, richten en schieten. Binnen haalt er één de kassa leeg, één helpt bij de kluis en één bewaakt de deur. Bij een inbraak zoeken ze mee.
- **Schieten**: oranje knop, toets F of L2. Richten gaat vanzelf. Beveiligers en rivalen schieten terug en geven op als hun moed op is.
- **Vesten**: licht en zwaar vest, en vesten voor je gang (Handel → Winkel → Bescherming).

## Nieuw in 0.25
- **0.25.1**: overmeester je de politie, dan gaat de agent meteen met je mee, te voet of in de auto.
- **Clubs, bars en coffeeshops**: negen in Utrecht, vijf in elke andere stad. Koop ze, of neem ze gratis over met je gang (Bezit → Bedrijven, of aan de bar).
- **Van binnen**: een club met dj en dansvloer, een bar en een coffeeshop met zithoek. 's Nachts is het druk, buiten openingstijd leeg.
- **Feestavond**: DJ-avond, quizavond of themadag trekt acht uur lang dubbel zoveel klanten.
- Grote kaart: filter **Uitgaan**. Had je zo'n pand al gekocht, dan blijft het gewoon jouw huis.

## Nieuw in 0.24
- **Agenten gijzelen**: overmeester een agent en neem die mee met de paarse knop. Ruil een agent voor rust of vraag losgeld.
- **Gijzelaars zien**: je houdt nu tot zes mensen vast (drie per gebouw). Ga je gebouw in en je ziet ze zitten; praat met ze om eten te geven, losgeld te vragen of ze vrij te laten. Je mag ze in elk eigen gebouw zetten.

## Nieuw in 0.23
- **De politie overmeesteren**: met de paarse knop bij een agent, of via het keuzescherm bij een controle of aanhouding. Klik drie keer goed; bij drie missers word je aangehouden met een zwaardere straf. Een wapen of gangleden maken het makkelijker.

## Nieuw in 0.22
- **Gijzelen werkt nu met één knop**: ga naast iemand staan en druk op de paarse knop *Gijzel* (toets G, controller R3). Een wapen of ganglid is niet meer verplicht, maar vergroot je kans. De schuilplek ligt dichterbij en je mag er met de auto heen.

## Nieuw in 0.21
- **Panden voor je auto's**: in elke stad staan zes panden te koop: garageboxen, autoloodsen en een autoshowroom. Ze geven meer plek voor eigen auto's; loodsen ook voor gestolen auto's en een showroom trekt extra kopers. Je kunt naar binnen, wegrijden met een auto en een auto binnen zetten.
- Had je zo'n pand al als gewoon huis, dan blijft het een huis.

## Nieuw in 0.20
- **Autoploeg** (Handel → Autobedrijf → Autoploeg): neem autodieven, autohandelaars en een monteur aan. Dieven brengen elke vier speluren een auto naar je garage, handelaars verkopen ze en leggen het geld in de kas. Met *Bewaar* blijft een auto staan, met *Zelf houden* wordt hij van jou.
- Personeel, sollicitanten en gestolen auto's zie je in het autobedrijf.

## Nieuw in 0.19
- **Nieuwe grote kaart**: tik op de minikaart (of toets M). Je huizen, labs, winkels en auto staan er als grote knoppen op, met een lijst op afstand. Eén tik op een plek in de lijst zet de route. Bovenaan kies je Van mij, Belangrijk, Wijken, Te koop of Alles.
- Je eigen plekken staan ook op de minikaart, en bovenaan bij *Reizen → Kaart*.

## Nieuw in 0.18
- **Auto's stelen** (rode knop, toets B): geparkeerde auto's langs de stoep (slot openen) of auto's die stilstaan in het verkeer. Verkoop ze bij de zwarte markt, of laat ze omkatten bij het autobedrijf en houd ze zelf. Deuken verlagen de prijs.
- **Voorbijgangers gijzelen**: vraag losgeld aan de familie, of laat je gijzelaar gaan in ruil voor een vrije aftocht als de politie achter je aan zit.

## Nieuw in 0.17
- **Missies** (*Werk → Missies*): alles op één plek, met stappen en een markering op de kaart.
- **Van plan tot overval**: kies een doel en een aanpak (gewoon, stil, snel of vermomd), verken, koop een kraakset, regel de auto en je team, en voer de klus uit. De aanpak bepaalt het aantal sloten, de politie en de buit.
- **Undercover als agent**: haal een dekmantel op, ontmoet de contactpersoon, doe drie klusjes, maak stiekem foto's als bewijs, beantwoord de vragen van de baas en houd die aan bij de inval. Bij 100% argwaan mislukt de opdracht.
- **Rivalen** bedreigen (geld of invloed) en ontvoeren naar je schuilplek: vraag losgeld, ruil voor invloed of laat ze vrij. Wie te lang vastzit, ontsnapt en belt de politie.

## Nieuw in 0.16
- **Je labdeur werkt weer**: je eigen deur gaat voor. Eerder nam een bewaker voor de deur, een winkel of een halte de actieknop over.
- **Meerdere labs**: bouw er maximaal zes, elk in een eigen pand, ook in andere steden. Elk lab heeft een eigen voorraad en niveau. Personeel en kas zijn gedeeld.
- **Wapens in- en verkopen** bij de zwarte markt, met prijzen die per dag en per stad verschillen. Rivalen op straat betalen het meest.

## Nieuw in 0.15
- **Onderbalk sneller**: zes grote knoppen (Ik, Werk, Reizen, Handel, Bezit, Gang) in plaats van veertien kleine. Ze reageren zodra je ze aanraakt en openen wat je daar het laatst gebruikte. Toetsen 1 tot en met 6 werken ook.
- **Rijden zoals vroeger**: de stuurhulp staat uit. De auto doet alleen wat jij stuurt. Wil je de hulp terug, zet hem dan aan bij *Opties*.
- **Kies je wapen**: op de zwarte markt koop je de Handgun 007, Gunn 676 of Gunnie 876 (verzonnen). Een wapen bij je geeft meer buit en meer kans tegen rivalen, maar bij een arrestatie raak je het kwijt.
- **Personeel wapenhandel** (*Handel → Personeel wapenhandel*): inkoper, verkoper en kistenbewaker. Je kiest ook welk soort je verhandelt.

## Nieuw in 0.14
- **Bijna elk gebouw in**: woningen, kantoren, politiebureau, ziekenhuis, brandweer, rechtbank, station en bekende gebouwen hebben een binnenkant. Loop naar de deur en druk op de actieknop. In je eigen huis slaap je in bed en kies je kleren bij de kast. Kopen doe je bij *Vastgoed* of via de bewoner.
- **Politie op straat**: bij wat aandacht (vanaf 12%) kan een agent je staande houden. Werk mee, praat, betaal of ren weg. Rijd je, dan kun je een stopteken krijgen: zet de auto stil, of geef gas en je wordt achtervolgd. Vanaf 40% word je lopend achternagezeten. Verstop je je in een gebouw terwijl de politie dichtbij is, dan komen ze binnen.
- **Inbreken** (rode knop, toets B): maak de deur van een woning open, doorzoek zes plekken en vind de kluis. Na 45 tellen bellen de buren de politie. Gevonden spullen verkoop je op de zwarte markt.

## Nieuw in 0.13
- **Autobedrijf**: in elke stad staat dicht bij het vervoersplein een autobedrijf waar je naar binnen loopt. Links staan nieuwe auto's, achterin is de werkplaats en rechts staan jouw auto's.
- **Bouwen**: koop een bouwpakket voor de halve prijs en zet de auto in vier stappen in elkaar (klik als de naald in het groen staat). Hoe netter je werkt, hoe meer hij waard is.
- **Repareren en verkopen**: botsingen beschadigen je eigen auto en maken hem trager. Repareer, voer op, spuit hem in een andere kleur of verkoop hem (drie kopers per dag). Elke dag staat er een schadeauto te koop om op te knappen.
- Je hebt plek voor zes auto's. Eigen auto's blijven nu staan waar je uitstapt.

## Nieuw in 0.12
- **Zetpil**: het verzonnen middel uit je lab heet nu Zetpil en bestaat in drie verzonnen soorten: 32MC, 90MM en 4C. Kies in je netwerk wat je lab maakt.
- **Je lab in**: loop naar je lab en ga naar binnen. Je ziet je labhulpen werken, pakt voorraad mee, leegt de kas en praat met de drie sollicitanten van die dag.
- **Personeel** (*Handel → Jouw netwerk*): labhulpen, bewakers, verkopers per wijk en koeriers naar andere steden. Je kunt ook volwassen bewoners op straat werk aanbieden. Verkopers kunnen worden opgepakt; je koopt ze vrij of wacht een dag.
- **Bereik**: hoe meer wijken, hoe hoger je rang, van straathandel tot landelijk rijk (24 wijken). In een wijk die van jou is, verkoop je dubbel.
- **App**: klanten sturen je berichten. Zeg dat je komt en lever bij de roze markering, of laat een verkoper bezorgen. Tevreden klanten betalen meer.

## Nieuw in 0.11
- **Naar binnen**: elke winkel heeft een binnenkant met toonbank, klanten en een kluis achterin. De groene mat is de uitgang.
- **Kluis kraken**: tijdens een overval loop je naar de kluis. Klik drie keer als de naald in het groene vlak staat (een behendigheidsspelletje). Na drie missers gaat het alarm.
- **De grote klus** (*Gang*): kies een dure winkel, verken hem, koop een kraakset op de zwarte markt, regel een snelle vluchtauto en zorg voor twee vrije gangleden. Daarna vlucht je met de buit naar de schuilplaats.
- **Achtervolging**: vanaf 70% aandacht jaagt de politie met zwaailicht op je. Blijf acht tellen uit het zicht en je bent ze kwijt; word je klemgezet, dan ben je aangehouden.
- **Onderhandelen en rechtbank**: praat je eruit, schik, ga mee of ruk je los. Bij de rechter kies je schuldig, onschuldig, een taakstraf of een advocaat. Dat bepaalt je straf.
- **Bank, auto’s en kleding** (*Winkel*): geld op je rekening is veilig voor boetes en geeft 1% rente per dag (hoogstens € 250). Koop drie eigen auto's die je naar je toe laat brengen, en zes outfits.
- **Eigen winkel**: begin bij *Vastgoed* een winkel in een pand dat van jou is, met een zelfgekozen naam. Verkoop je het pand, dan verdwijnt de winkel ook.
- **Bijbaan**: werk een uurtje achter de toonbank van een winkel; geef klanten wat ze vragen. Vier diensten per dag.

## Nieuw in 0.10
- **Stuurhulp**: bij *zelf sturen* hoef je alleen gas te geven. De auto houdt de baan of de blauwe route aan en remt voor bochten, rood licht, spoorbomen en verkeer. Stuur je zelf, dan neem je het meteen over. Uit te zetten bij *Opties*.
- **Geheim lab**: bouw bij *Handel* een lab in een eigen pand. Het maakt elk uur Zetpil, een verzonnen middel. Pak het mee en bied het voorbijgangers aan; let op agenten.
- **Zwarte markt**: een kraam in elke stad waar je maximaal drie wapenkisten per dag direct verkoopt. Ook rivalen op straat kopen kisten.

## Nieuw in 0.9
- **Verdachten**: word politieagent bij *Ik* en kies *Diensten → Verdachten zoeken*. De dief vlucht en raakt moe. Kom dichtbij, houd aan (E) en breng de verdachte lopend of met de auto naar het politiebureau.
- **Gang**: begin er een bij *Gang*, werf bewoners door met ze te praten, neem maximaal vier leden mee en overval winkels (abstract: in de cirkel blijven tot de balk vol is). Een deel van de buit gaat in de gangpot, waarmee je huizen koopt. Leden kunnen worden opgepakt; je kunt ze vrijkopen.
- **Snelweg en vliegveld**: rijd bij *Kaart* zelf van Utrecht naar Schiphol of Eindhoven Airport en terug. Bij de terminal kun je naar elke stad vliegen.

## Wat is er?
- **3D**: stad, verkeer en NPC's in 3D, met dashboard, stuur, taximeter en spiegel, of een plek als passagier in taxi, bus, tram, metro en trein.
- **2.5D**: blijft beschikbaar onder Opties en als 3D niet werkt. Isometrische weergave met eigen getekende gebouwen, dag en nacht, verlichte ramen en straatlantaarns.
- **Utrecht**: eigen kaart met singel, Oudegracht met werven, Domplein, station, spoor, park, molen, stadion en zes wijken. De andere zes steden hebben elk een compactere eigen kaart.
- **NPC's**: ongeveer 80 bewoners met huis, werk en vrije tijd. Ze lopen, fietsen, nemen het OV en bezoeken bedrijven. Agenten, rivalen en je eigen crew patrouilleren.
- **Verkeersregels**: verkeerslichten, rechts heeft voorrang, tram gaat voor, zebrapaden, overwegen, 30- en 50-zones. Ook voor jou: politie en flitskruisingen geven boetes.
- **OV**: tram-, bus-, metro- en treinlijnen met haltes. Tram, metro en trein zitten vast aan hun spoor.
- **Bedrijven**: achttien soorten, met openingstijden, voorraad, personeel en drie niveaus.
- **Bende (abstract)**: leden met vaardigheid en loyaliteit, vier soorten acties, bewaking, invloed per wijk, rivaliserende facties en politieaandacht.
- Alles uit 0.1: ritten, handel, crew, gebieden claimen, reizen, lokale opslag.

## Opgeslagen voortgang
Saves uit 0.1 worden bij het laden omgezet. Geld, reputatie, voorraad, crew, gebieden en ritten blijven gelijk; je begint op het vervoersplein omdat de kaart is veranderd. Het origineel blijft bewaard onder `nu-save-v1` in de lokale opslag. Een gebied kan door rivalen "betwist" raken (tijdelijk geen inkomsten), maar je raakt het nooit kwijt.

## Grenzen
- De kaarten zijn fictief en geïnspireerd op de steden; het zijn geen echte stratenkaarten.
- Reizen tussen steden gaat via het Kaart-menu; treinen rijden niet door naar een andere stad.
- NPC's en verkeer worden niet opgeslagen: na herladen begint de stad opnieuw volgens het tijdstip.
- Er is nog geen geluid.

## Onderdelen van anderen
- `lib/three.min.js`: three.js 0.159.0 (MIT-licentie, zie `lib/three-LICENSE.txt`). Wordt meegeleverd; installeren is niet nodig.

## Tests
- `npm test`: spelregels, savemigratie, alle kaarten en minutenlange verkeers- en NPC-simulaties. Alleen Node.js nodig.
- `node test-browser.js`: optionele speeltest in een echte browser (vereist Playwright).
