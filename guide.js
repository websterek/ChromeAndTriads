import {language} from './locale.js'

// Labels and explanations stay in the catalogue. Saves only contain stable IDs.
const pick=(en,pl)=>language==='pl'?pl:en
const sections=[
  ['Essentials','Podstawy'],['Menus','Menu'],['On the street','Na ulicy'],['After hours','Po godzinach'],
  ['Trading and services','Handel i usługi']
]
const entries={
  exchange:[4,'Trade market (Commodity Exchange)','Giełda towarów (Scrap-Net)',
    'As Vex, press P to open Scrap-Net and choose Trade market. Buy adds one unit to your cargo and Sell removes one. The Price column is the current district’s price per unit. To make a profit, buy where the price is low, travel to another district, and sell where it is higher. Prices shift with time, story progress, police heat and blackouts. Buying and selling in the same district at the same price earns nothing.',
    'Jako Vex naciśnij P, aby otworzyć Scrap-Net i wybierz Giełda towarów. Kup dodaje jedną sztukę towaru do ładunku, a Sprzedaj ją odejmuje. Kolumna Cena pokazuje cenę jednostkową w bieżącej dzielnicy. Aby zarobić, kup taniej, przejedź do innej dzielnicy i sprzedaj drożej. Ceny zmieniają się wraz z upływem czasu, postępem fabuły, pościgiem i awariami prądu. Kupno i sprzedaż po tej samej cenie nie przynoszą zysku.'],
  commodities:[4,'What the four commodities do','Co oznaczają cztery towary',
    'Liquid Gold is synthetic oil. Tweak’s tip points to the district currently paying the most for it. Black Ice is illicit firmware and rises in price during a crackdown. Zero-Day Chips are stolen military algorithms whose price rises during blackouts. Virgin Silicon is blank memory hardware. These goods are traded as cargo and do not go into equipment slots.',
    'Płynne Złoto to syntetyczny olej. Wskazówka Tweaka podaje dzielnicę, w której można go obecnie sprzedać najdrożej. Czarny Lód to nielegalne oprogramowanie, które drożeje podczas pościgu. Układy Zero-Day zawierają skradzione algorytmy wojskowe i drożeją podczas awarii prądu. Czysty Krzem to puste moduły pamięci. Wszystkie cztery pozycje są towarami handlowymi i nie zajmują pól ekwipunku.'],
  marketLeak:[4,'Leaking a Zero-Day Chip','Ujawnienie danych z układu Zero-Day',
    'The leak spends one Zero-Day Chip and raises the price of Virgin Silicon. It pays off if you already own silicon you can sell at the higher price.',
    'Ujawnienie danych zużywa jeden układ Zero-Day i podbija cenę Czystego Krzemu. Możesz na tym zarobić, jeśli masz już krzem i sprzedasz go po wyższej cenie.'],
  maintenance:[4,'Maintenance bays and stored cargo','Stanowiska serwisowe i schowki na towary',
    'Choose Locate bay in Scrap-Net and go to the marker. Nearby, press P, open Trade market again, and select Maintenance bay. Buying the bay costs 1,200 Scrap. Store and Take move one unit at a time between your cargo and that bay. Stored goods survive a System Purge. Repair and recharge restores hull and link energy.',
    'W Scrap-Net wybierz Wskaż stanowisko i idź za znacznikiem. Na miejscu naciśnij P, otwórz Giełdę towarów i wybierz Stanowisko serwisowe. Zakup kosztuje 1200 złomu. Odłóż i Zabierz przenoszą po jednej sztuce między ładunkiem a tym schowkiem. Zmagazynowane towary zostają po czyszczeniu systemu. Naprawa i ładowanie przywracają wytrzymałość kadłuba i energię łącza.'],
  coolant:[4,'Coolant • immediate hull repair','Chłodziwo • natychmiastowa naprawa kadłuba',
    'Buy coolant for ₡50 at a ramen or market counter to restore up to 45 hull immediately. It does not go in your pack or restore link energy. When Vex controls a borrowed chassis, coolant repairs that chassis.',
    'Kup Chłodziwo za 50 ₡ przy ladzie w barze ramen lub na targu, aby od razu odzyskać do 45 punktów kadłuba. Chłodziwo nie trafia do plecaka ani nie odnawia energii łącza. Gdy Vex steruje przejętym robotem, chłodziwo naprawia jego kadłub.'],
  supplies:[4,'Spark tea, Hull patch and repair cell','Herbata z iskrą, łata kadłuba i ogniwo naprawcze',
    'Spark tea restores up to 50 link energy. A Hull patch restores up to 30 hull. Buy either for later, open I, select the item, and choose Use item. A reserve cell is kept separately. Press H to spend it and restore up to 55 hull.',
    'Herbata z iskrą odnawia do 50 punktów energii łącza. Łata kadłuba przywraca do 30 punktów kadłuba. Kup je na zapas, naciśnij I, wybierz przedmiot i użyj opcji Użyj przedmiotu. Ogniwo zapasowe jest przechowywane osobno. Naciśnij H, by je zużyć i odzyskać do 55 punktów kadłuba.'],
  implants:[4,'Neural socket and implants','Gniazdo implantów i wszczepy',
    'The clinic lets you equip one implant at a time. Each option shows what it changes and the requirements. You can swap between implants you own for free. Reflex requires standing with a district faction.',
    'W klinice możesz założyć jeden implant naraz. Przy każdym znajdziesz opis działania i wymagania. Posiadane implanty wymieniasz za darmo. Refleks wymaga +3 reputacji w jednej z dzielnicowych frakcji.'],
  banking:[4,'Union banking and shares','Bank Union i akcje',
    'Deposit cash at Union to protect it from recovery fees. The Grid share price changes with time, blackouts, and leaked payrolls. The Signal chips page has a separate quote and holdings. These are separate from physical cargo on Scrap-Net.',
    'Wpłać gotówkę w banku Union, aby opłata za odtworzenie nie uszczupliła depozytu. Kurs akcji sieci zmienia się z czasem oraz pod wpływem awarii i wycieków list płac. Układy sygnałowe mają osobny kurs i osobny stan posiadania. Ten rynek działa niezależnie od towarów przewożonych przez Scrap-Net.'],
  property:[4,'Apartments and business income','Mieszkanie i dochód z firm',
    'Under F3, open Money & property to find your loft or buy a business. At the garage, take the lift beside the gym. Sleeping at home saves and restores your bars when you are free of pursuit and your work is finished. Owned businesses make money during powered shifts while supplies last. Collect from the till or take a supply run from the business menu.',
    'Pod F3 wybierz Finanse i nieruchomości, aby znaleźć mieszkanie lub kupić firmę. W garażu skorzystaj z windy przy siłowni. Sen w mieszkaniu zapisuje grę i odnawia oba paski, jeśli nie trwa pościg ani zlecenie. Firmy zarabiają podczas zmian, o ile mają zasilanie i zapasy. W menu firmy odbierzesz utarg lub przyjmiesz dostawę.'],
  vehicleMarket:[4,'Buying and delivering a vehicle','Zakup i dostawa pojazdu',
    'Press Y to browse the vehicle market. Buying registers a vehicle to you. You can then request delivery from the market while standing at a clear street. You still need a chassis that can operate that vehicle. Borrowed street vehicles cannot be called up.',
    'Naciśnij Y, aby otworzyć giełdę pojazdów. Zakup rejestruje pojazd na ciebie. Na wolnej ulicy możesz wtedy zamówić dostawę z menu giełdy. Do prowadzenia nadal potrzebujesz odpowiedniego korpusu. Pojazdów pożyczonych na ulicy nie da się przywołać.'],
  bus:[2,'Night bus and timetables','Nocny autobus i rozkład',
    'Select a stop on the timetable to mark it on your map. Walk there, wait for the bus, and press E when its doors open. Choose a destination to board. Outbound trips cost ₡65, trips back to Foundry Circle are free, and the Midnight Cup pass covers both.',
    'Wybierz przystanek w rozkładzie, aby zaznaczyć go na mapie. Podejdź tam, poczekaj na autobus i naciśnij E, gdy otworzy drzwi. Wybierz cel, żeby wsiąść. Kurs z Ronda Odlewni kosztuje 65 ₡, powrót jest darmowy, a karnet Midnight Cup obejmuje oba kierunki.'],
  investigations:[1,'Investigations and tracked cases','Śledztwa i śledzenie spraw',
    'Open Investigations in Side missions or the campaign Journal. Read the brief and accept the case to mark the next lead. Evidence and progress remain when you switch back to the main case. Use the Journal to track the case again.',
    'Otwórz Śledztwa w misjach pobocznych lub dzienniku kampanii. Przeczytaj opis i podejmij sprawę, aby zaznaczyć kolejny trop. Dowody i postęp pozostają po powrocie do głównej fabuły. Dziennik pozwala ponownie śledzić sprawę.'],
  faction:[2,'Faction brokers and standing','Pośrednicy frakcji i reputacja',
    'Mark a broker in Faction territories and visit their street beacon to see local contracts. Completing their work improves standing. At +2 the faction offers charging access. At +3 it grants access to the Reflex implant.',
    'W menu Terytoria frakcji zaznacz pośrednika i podejdź do jego punktu kontaktowego, aby poznać miejscowe zlecenia. Wykonując je, poprawiasz relacje z frakcją. Przy +2 frakcja udostępnia ładowanie, a przy +3 odblokowuje dostęp do implantu Refleks.'],
  dispatch:[1,'Dispatch and street jobs','Dyspozytornia i zlecenia uliczne',
    'Dispatch lists work such as carrying parcels and picking up passengers. Select a job to read its requirements and follow the assigned route. Deliveries and fares earn money without buying cargo on the exchange.',
    'Dyspozytornia oferuje między innymi dostawy paczek i przewóz pasażerów. Wybierz zlecenie, zapoznaj się z wymaganiami i rusz w wyznaczoną trasę. Dzięki dostawom i kursom możesz zarabiać bez kupowania towarów na giełdzie.'],
  sniper:[2,'Starfall scope','Celownik Starfall',
    'Hold Z and use WASD to pan. Shift pans faster. Your character stays in place and can still be hit. Click a visible target. Release Z to return. Range increases from 62 to 90 m.',
    'Trzymaj Z i przesuwaj widok klawiszami WASD. Shift przyspiesza przesuwanie widoku. Postać stoi w miejscu i nadal może zostać trafiona. Kliknij widoczny cel. Puść Z, by wrócić. Zasięg rośnie z 62 do 90 m.'],
  katana:[2,'Laser katana','Katana laserowa',
    'Click toward a target or press J to swing forward. Slash into incoming street bolts to parry them. Swing three times, less than a second apart, for a longer gold arc.',
    'Kliknij w stronę celu lub naciśnij J, aby ciąć przed siebie. Przecinaj nadlatujące pociski. Trzy cięcia z przerwami poniżej sekundy kończą się dłuższym złotym łukiem.'],
  rocket:[2,'Meteor rocket launcher','Wyrzutnia Meteor',
    'Click a spot for a burst of energy. The rocket stops at the first obstacle. Its shockwave can clear cargo from a street or shove a vehicle off a switch.',
    'Kliknij miejsce wybuchu. Rakieta zatrzyma się na pierwszej przeszkodzie. Fala uderzeniowa przesuwa ładunki i może zepchnąć pojazd z przełącznika.'],
  coil:[2,'Storm coil','Cewka Burza',
    'A spark stuns up to three nearby robots. Each jump needs a clear path. Use the pause to get past a patrol.',
    'Iskra ogłusza do trzech pobliskich robotów. Każdy przeskok wymaga wolnej drogi. Wykorzystaj ten czas, by minąć patrol.'],
  harness:[2,'Roller rescue harness','Uchwyt ratunkowy',
    'Link a Roller and approach Vale. Tap U to carry your body. Space launches both of you. Steer with WASD, then release to brake in the air. R returns to Vale, even mid-jump. U sets Vale down after landing. Away from Vale, hold U to tow cargo.',
    'Przejmij Rollera i zbliż się do Vale. U podnosi ciało. Spacja wybija was oboje. Steruj WASD, puść klawisze, aby wyhamować w locie. R wraca do Vale, nawet w locie. U odstawia ciało po lądowaniu. Z dala od Vale trzymaj U, by ciągnąć ładunek.'],
  updraft:[2,'Jet fan launch','Wyrzut z wentylatora',
    'Move a jet fan with U, jump on top, then press E. Its gust launches you and scatters nearby cargo.',
    'Przeciągnij wentylator klawiszem U, wskocz na niego i naciśnij E. Podmuch wybije cię w górę i rozrzuci pobliskie przedmioty.'],
  fieldlift:[3,'Signal above the flood','Sygnał nad powodzią',
    'F4 • Leave a crate, drum or vehicle on the gold switch for one second. E links the Roller. U lifts Vale. Drive to the mint square, jump with Space and steer onto the roof. R returns to Vale. Press E at the transmitter.',
    'F4 • Zostaw skrzynię, beczkę lub pojazd na złotym polu na sekundę. E przejmuje Rollera. U podnosi Vale. Jedź na miętowe pole, skocz spacją i skieruj się na dach. R wraca do Vale. Przy nadajniku naciśnij E.'],
  contracts:[1,'F4  /  Field contracts','F4  /  Kontrakty',
    'Read a briefing before accepting. Follow the gold marker and press E near the marked machine. Reopen F4 to restart or leave a job. Completed jobs save automatically.',
    'Przeczytaj opis i przyjmij zlecenie. Idź za złotym znacznikiem i naciśnij E przy maszynie. F4 pozwala powtórzyć lub porzucić zadanie. Ukończone kontrakty zapisują się automatycznie.'],
  fieldgrid:[3,'Hold the line','Obrona sieci',
    'F4 • Link the tower with E. Click incoming drones. E deploys the west sentry and moves it between pads every three seconds. Cover the other side yourself.',
    'F4 • E przejmuje wieżę. Klikaj drony. E ustawia pomocniczą wieżę po zachodniej stronie i przenosi ją co trzy sekundy. Broń drugiej strony.'],
  fieldglass:[3,'Thin walls','Cienkie ściany',
    'F4 • Link the marked Weaver. W/S climb, A/D move sideways. Hold E by a green window. Back away before the occupant turns around. A local blackout hides you.',
    'F4 • Przejmij wskazanego Tkacza. W/S: góra i dół. A/D: na boki. Przytrzymaj E przy zielonym oknie. Odsuń się, gdy lokator się odwraca. Awaria prądu zapewnia osłonę.'],
  fieldspan:[3,'The short way home','Skrót do domu',
    'F4 • Hold U near a crate and walk toward the gold pad. Let it settle. Push the others in, then walk from gold to green as Vale. The footbridge stays open.',
    'F4 • Trzymaj U przy skrzyni i ciągnij ją na złote pole. Poczekaj, aż się zatrzyma. Dopchnij pozostałe i przejdź jako Vale na zielone pole. Kładka zostanie na stałe.'],
  fieldecho:[3,'Black box','Czarna skrzynka',
    'F4 • Follow the beacon in the marked Kite. G boosts you to 8 m. Let the boost expire to drop to 4 m. Match its height and stay within 4 m.',
    'F4 • Podążaj za sygnałem wskazanym Latawcem. G wznosi na 8 m. Poczekaj na koniec przyspieszenia, by opaść na 4 m. Utrzymuj wysokość i dystans do 4 m.'],
  fieldrail:[3,'Last train out','Ostatni pociąg',
    'F4 • Link at Canal Steps. A west, D east. Hold Space to brake within 3 m of Exchange. Press E to open the doors. Repeat at Ruby Pier. R releases the train.',
    'F4 • Przejmij pociąg na Schodach Kanałowych. A: zachód. D: wschód. Spacja: hamulec. Zatrzymaj się w odległości do 3 m od Giełdy i naciśnij E, aby otworzyć drzwi. Powtórz na Rubinowym Pirsie. R oddaje kontrolę.'],
  route:[0,'Follow the gold diamond','Idź za złotym rombem',
    'The left panel shows your case and the next step. Follow the gold arrows. The number under ◆ is the distance in meters.',
    'Panel po lewej pokazuje sprawę i kolejny krok. Idź za złotymi strzałkami. Liczba pod ◆ to odległość w metrach.'],
  move:[0,'Read the street','Czytaj miasto',
    'The triangle on the radar marks your position. Move with WASD, run with Shift and jump with Space. Aim at the cursor with your weapon. Press E to interact. F1 opens this guide.',
    'Trójkąt na radarze pokazuje twoją pozycję. Poruszaj się klawiszami WASD, biegnij z Shiftem i skacz spacją. Celuj bronią w stronę kursora. E służy do interakcji. F1 otwiera przewodnik.'],
  bars:[0,'Hull and link','Kadłub i łącze',
    'Red is your health. H uses a spare repair cell. Blue is energy for special actions. It recovers slowly. Visit a charging point when you need more.',
    'Czerwony pasek to zdrowie. H zużywa ogniwo naprawcze. Niebieski to energia do akcji specjalnych. Odnawia się powoli. Skorzystaj z punktu ładowania, gdy potrzebujesz więcej.'],
  tools:[0,'Your first lead','Pierwszy trop',
    'Look for ? near places you can explore. Walk up and press E when a prompt appears. Tab opens your crew menu. F1 brings back these notes.',
    'Szukaj znaków ? przy ciekawych miejscach. Podejdź i naciśnij E, gdy pojawi się podpowiedź. Tab otwiera menu ekipy. F1 przywraca te notatki.'],
  keys:[0,'Menus and camera','Menu i kamera',
    'Use the arrow keys and Enter, or click a choice. Esc opens the pause menu during play or skips a cutscene. Space advances dialogue. The camera widens at speed. Hold Z for a wider view.',
    'Wybieraj strzałkami i Enterem albo kliknięciem. Esc otwiera menu pauzy podczas gry lub pomija przerywnik. Spacja wyświetla następną kwestię. Przy dużej prędkości kamera się oddala. Przytrzymaj Z, by poszerzyć widok.'],
  crew:[1,'Tab  /  Night Crew','Tab  /  Ekipa',
    'Choose a category to see its actions. The small key labels are shortcuts you can use during play. Open The Block for housing and businesses. Tab returns to play.',
    'Wybierz kategorię, by zobaczyć dostępne akcje. Małe etykiety pokazują skróty klawiszowe dostępne w trakcie gry. W Okolicy znajdziesz mieszkanie i firmy. Tab wraca do gry.'],
  journal:[1,'L  /  Journal','L  /  Dziennik',
    'Choose an active lead to track it. Open past chapters to catch up. Use the main case to restore your route after exploring.',
    'Wybierz aktywny wątek, aby go śledzić. Rozwiń wcześniejsze rozdziały, by przypomnieć sobie historię. Wróć do głównej sprawy po zwiedzaniu.'],
  atlas:[1,'M  /  Map','M  /  Mapa',
    'Click the map to set a waypoint. Open City Detail for a closer view. Clear the waypoint to restore your previous objective.',
    'Kliknij punkt, by wyznaczyć trasę. Szczegóły miasta przybliżają mapę. Usuń znacznik, aby wrócić do poprzedniego celu.'],
  inventory:[1,'I  /  Inventory','I  /  Ekwipunek',
    'Select an item, then a hand or pack slot. Wide items need adjacent slots. The bright hand is active. Press 7 to swap hands or 0 to stow.',
    'Wybierz przedmiot, potem dłoń lub pole plecaka. Duże przedmioty zajmują sąsiednie pola. Jasna dłoń jest aktywna. 7 zmienia dłoń, 0 chowa przedmiot.'],
  skills:[1,'K  /  Skills','K  /  Umiejętności',
    'SP are training points. Follow a branch from left to right. Select the next skill to train or mark a suitable trainer.',
    'PU to punkty umiejętności. Rozwijaj każdą gałąź od lewej do prawej. Wybierz następną umiejętność, aby ją wykupić lub wskazać instruktora.'],
  phone:[1,'P  /  Nightline','P  /  Nightline',
    'Open a conversation to read the offer. Choose a tracking option to change your route. Reading alone never accepts a job.',
    'Otwórz rozmowę, by przeczytać ofertę. Wybierz śledzenie, by zmienić trasę. Samo czytanie nie przyjmuje zlecenia.'],
  block:[0,'F3  /  The Block','F3  /  Okolica',
    'Press F3 or choose The Block from the Tab menu. Open Money & property to find your loft or buy a business. At the garage, take the lift beside the gym to reach the loft.',
    'Naciśnij F3 lub wybierz Okolicę w menu Tab. Wybierz Finanse i nieruchomości, aby znaleźć mieszkanie lub kupić firmę. W garażu do mieszkania prowadzi winda przy siłowni.'],
  garage:[1,'Garage','Garaż',
    'Stand at the counter to tune your ride or open your locker with I. Walk to the lift to visit the upper floor.',
    'Przy ladzie ulepszysz pojazd lub otworzysz schowek klawiszem I. Winda zabierze cię na piętro.'],
  race:[1,'T  /  Race desk','T  /  Wyścigi',
    'Choose a course and wait for GO. Follow the gold gates in order. T reopens race options.',
    'Wybierz trasę i poczekaj na sygnał startu. Przejeżdżaj przez złote bramki po kolei. T otwiera opcje wyścigu.'],
  minigames:[1,'Replay shelf','Kolekcja gier',
    'Explore the city to add activities here. You can replay a discovery from the title screen or the crew menu.',
    'Zwiedzaj miasto, by dodawać tu atrakcje. Odkryte gry uruchomisz ponownie na ekranie tytułowym lub z menu ekipy.'],
  photo:[1,'F2  /  Photos','F2  /  Zdjęcia',
    'WASD pans the view. Use + or − to zoom. F changes the filter, Q/E adjust light, P changes pose. Enter saves a PNG.',
    'WASD przesuwa widok. Klawisze + i − zmieniają zbliżenie. F zmienia filtr, Q/E jasność, P pozę. Enter zapisuje PNG.'],
  cash:[0,'Credits, REP and stars','Kredyty, REP i gwiazdki',
    'Top right shows the time, your wallet in ₡ and reputation (REP). Every two REP earns a skill point. Lit stars mean the police are looking for you.',
    'U góry po prawej znajdziesz czas, portfel (₡) i reputację (REP). Co dwa REP zdobywasz punkt zdolności. Zapalone gwiazdki oznaczają pościg.'],
  armory:[1,'Armory and hands','Zbrojownia i dłonie',
    'Choose a carried item with the backquote key. Keys 1–6 equip your first six tools. Middle click swaps hands. Lockers are available at the garage and armories.',
    'Klawisz pod Esc otwiera koło ekwipunku. 1–6 wybiera pierwsze sześć narzędzi. Środkowy przycisk zmienia dłoń. Schowki są w garażu i zbrojowniach.'],
  trainer:[1,'Clinic counter','Klinika',
    'Buy a spare cell for H or recover at the counter. Check the implant socket to change abilities. Read the cost before buying.',
    'Kup ogniwo na klawisz H lub odzyskaj zdrowie przy ladzie. Zajrzyj do gniazda implantów, by zmienić zdolności. Sprawdź cenę przed zakupem.'],
  shift:[1,'Active contract','Aktywne zlecenie',
    'Watch the objective and time limit. Press L to review the current stop. Tab lets you resume or cancel the contract.',
    'Sprawdzaj cel i pozostały czas. L pokazuje aktualny etap. W menu Tab możesz wznowić lub anulować zlecenie.'],
  gear:[1,'Shops','Sklepy',
    'Press E at the counter to trade. Select an item to see its price and requirements.',
    'Naciśnij E przy ladzie, aby handlować. Wybierz przedmiot, by sprawdzić cenę i wymagania.'],
  drive:[2,'Behind the wheel','Za kierownicą',
    'Check vehicle access in the Q scanner. Vex always needs a compatible host to drive. Engineers can use work rigs. F to board or leave. Steer with A/D, accelerate with W, hold S to brake into reverse. Space brakes. In cars, brake while turning at speed to slide. Rain reduces grip. Watch speed and boost at bottom right. N changes stations, comma goes back, period skips a song and F6 opens the tuner.',
    'Skaner Q pokazuje, jakie pojazdy może prowadzić robot. Vex zawsze musi przejąć odpowiednie ciało, żeby prowadzić. Roboty techniczne obsługują maszyny robocze. F pozwala wsiąść lub wysiąść. Kieruj A/D, przyspieszaj W, przytrzymaj S, by zahamować i zacząć cofać. Spacja hamuje. W samochodzie hamuj na zakręcie przy dużej prędkości, by wpaść w poślizg. Deszcz zmniejsza przyczepność. Prędkość i dopalacz są na dole po prawej. N zmienia stację, przecinek cofa, kropka pomija utwór, a F6 otwiera radio.'],
  flight:[2,'Lift off','Start',
    'Y opens the vehicle market. Buy once, then request delivery on a clear street. C recalls a purchased Talon. Flight parking marks free aircraft. Vex can take over a Courier, Scout or Officer to fly. F boards, V takes off or lands.',
    'Y otwiera giełdę pojazdów. Po zakupie zamów dostawę na wolną ulicę. C przywołuje kupionego Talona. Parking lotniczy wskazuje darmowe maszyny. Żeby latać, Vex może przejąć kuriera, zwiadowcę lub funkcjonariusza. F pozwala wsiąść, V pozwala wystartować lub wylądować.'],
  scan:[2,'Q  /  Scanner','Q  /  Skaner',
    'Select with arrows. Tap Space each time the line crosses cyan. V before the first lock jams a character or makes a device a decoy. Check the risk first.',
    'Wybierz strzałkami. Naciskaj spację, gdy linia przecina turkus. V przed pierwszą blokadą zakłóca postać lub tworzy wabik. Sprawdź ryzyko.'],
  link:[2,'Two bodies','Dwa ciała',
    'G activates your borrowed ability. Police pursue Vale. Watch the VALE marker. Losing a shell sends you back. Losing Vale ends the run. Press R to return to Vale while on foot.',
    'G aktywuje pożyczoną zdolność. Policja ściga Vale’a. Pilnuj jego znacznika. Utrata powłoki odsyła cię z powrotem. Śmierć Vale’a kończy grę. Na piechotę naciśnij R, by wrócić do Vale’a.'],
  fight:[2,'Incoming attacks','Nadchodzące ataki',
    'Red labels mark attackers and hits. Cars and crates block bolts. Dodge with a running Shift + V slide. X strikes up close. Click a target to aim your equipped emitter.',
    'Czerwone etykiety wskazują atakujących i trafienia. Auta i skrzynie blokują pociski. W biegu zrób wślizg Shift + V. X uderza z bliska. Kliknij cel, by wycelować emiter.'],
  heat:[2,'Wanted stars','Gwiazdki pościgu',
    'Stars show the scale of the response. Leave the reported area and break sight. Hiding, a distraction or a local blackout can buy time.',
    'Gwiazdki pokazują skalę reakcji policji. Oddal się i zejdź z oczu patrolom. Kryjówki, wabiki lub lokalna awaria prądu dają czas.'],
  people:[2,'Word of mouth','Poczta pantoflowa',
    'Look for the talk prompt on foot. Ask a resident about something worth seeing to get a mystery route. You can also ask for directions.',
    'Podejdź pieszo do mieszkańca. Zapytaj, co warto zobaczyć, by otrzymać tajemniczy trop. Możesz też zapytać o drogę.'],
  weaver:[2,'Weaver','Tkacz',
    'Face a wall and press G to grip it. W/S climbs and A/D rounds a corner. Press Space to jump off. You can scan other robots from a stable rooftop.',
    'Stań przodem do ściany i naciśnij G. W/S wspina się, A/D omija narożnik. Spacja pozwala się odbić. Ze stabilnego dachu możesz skanować inne roboty.'],
  cargo:[2,'Moving objects','Przenoszenie obiektów',
    'Hold U beside a loose object to drag it. Turn to swing the load. Press Space while holding U to throw it.',
    'Przytrzymaj U obok ruchomego obiektu, żeby go ciągnąć. Skręć, by rozbujać ładunek. Trzymając U, naciśnij spację, by rzucić.'],
  grid:[2,'Power cuts','Przerwy w zasilaniu',
    'A red junction on the radar is offline. Blackouts disrupt patrols and local businesses. Bring an Engineer or a blue drum for a free restart.',
    'Czerwony węzeł na radarze nie działa. Brak prądu zakłóca patrole i lokalne firmy. Inżynier lub niebieska beczka przywróci zasilanie za darmo.'],
  rail:[2,'Metro controls','Sterowanie metrem',
    'At a platform use E to take control. A/D drives the train, Space brakes and E opens doors at a stop. R returns to Vale.',
    'Przy peronie E przejmuje sterowanie. A/D prowadzi pociąg, spacja hamuje, E otwiera drzwi na przystanku. R wraca do Vale’a.'],
  lift:[2,'Upper floors','Piętra',
    'Use E on the lift pad. Check the landing for a roof exit or try the binoculars on the balcony.',
    'Naciśnij E na platformie windy. Na piętrze szukaj wyjścia na dach lub użyj lornetki na balkonie.'],
  indoorSecurity:[2,'Indoor security','Ochrona wewnątrz budynków',
    'Use Q to find robots and security devices. Time the locks with Space to take a body or loop a camera. V disables a selected device briefly. Watch the camera cone and use booths for cover. If an alarm goes off, officers can follow you through the entrance.',
    'Naciśnij Q, aby znaleźć roboty i urządzenia ochrony. Naciskaj spację w odpowiednim momencie, by przejąć korpus albo zapętlić kamerę. V na krótko wyłącza wybrane urządzenie. Obserwuj pole widzenia kamery i korzystaj ze stanowisk jako osłony. Po alarmie funkcjonariusze mogą wejść za tobą.'],
  kitchen:[3,'Ramen Rush','Ramen Rush',
    'At Ramen, try the side kitchen. Press E at the station to chop, cook and serve. Replay it in Mini Games.',
    'W barze ramen zajrzyj do bocznej kuchni. Naciśnij E przy stanowisku, aby kroić, gotować i podawać. Powtórz w minigrach.'],
  arcade:[3,'Arcade cabinets','Automaty',
    'Stand in front of a cabinet and press E. Try another machine for a different game. Look for memory cards, a sequencer and circuit puzzles.',
    'Stań przed automatem i naciśnij E. Każdy oferuje inną grę. Szukaj kart, sekwencera i zagadek z obwodami.'],
  switch:[3,'Metro Switch','Metro Switch',
    'Use the station inside Metro. Move with A/D and press E at a console to route arriving trains.',
    'Znajdź stanowisko w metrze. Poruszaj się A/D i naciśnij E przy konsoli, by przekierować pociągi.'],
  booth:[3,'Karaoke booth','Loża karaoke',
    'Look for the dartboard by the booth. Press E to play darts or blackjack. Stop the darts marker near the center.',
    'Szukaj tarczy przy loży. E pozwala zagrać w rzutki lub blackjacka. Zatrzymaj wskaźnik blisko środka.'],
  puck:[3,'Puck League','Liga krążka',
    'At a powered night market, use E on foot to challenge the home club. Try solo or bring a teammate.',
    'Na nocnym targu z zasilaniem podejdź pieszo i naciśnij E. Zmierz się z miejscowym klubem w pojedynkę lub w drużynie.'],
  flags:[3,'Starting flags','Flagi startowe',
    'Use E near a checkered flag. Bring a car to race in live traffic. Your replay shelf also has closed courses.',
    'Naciśnij E przy fladze w szachownicę. Przyjedź autem, by ścigać się w ruchu ulicznym. W kolekcji są też zamknięte trasy.'],
  wire:[3,'Run the wire','Bieg po kablu',
    'Race through the lights with Shift + D. Try the return relay from Mini Games once you know the route.',
    'Biegnij przez światła z Shift + D. Gdy poznasz trasę, spróbuj sztafety w minigrach.'],
  trials:[3,'Drone trials','Próby dronów',
    'Watch for a drone while driving between jobs. B accepts a trial. Keep the vehicle grounded and avoid damage.',
    'Podczas jazdy między zleceniami szukaj drona. B przyjmuje próbę. Trzymaj się ziemi i unikaj uszkodzeń.'],
}
const tour=['route','move','bars']
const targets=['objective','radar','bars']
const menus=new Set(['contracts','crew','journal','atlas','inventory','skills','phone','garage','race','minigames','armory','gear'])
const menuNotes=new Map([
  ['Trade market',['exchange','commodities']], ['Maintenance bay',['maintenance']],
  ['Clinic  /  Neural socket',['implants']], ['Union  /  Signal chips',['banking']],
  ['Money & property',['property']], ['Last Call  /  Karaoke',['property']],
  ['Arcade  /  Operator',['property']], ['Vehicle market',['vehicleMarket']],
  ['Bus stops',['bus']], ['Investigations',['investigations']],
  ['Faction territories',['faction']], ['DISPATCH',['dispatch']],
])
const searchable=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l')
export const unlocks={
  'Midnight Cup':'flags','Night races':'flags','Car racing':'flags','Air racing':'flight',
  'Puck League':'puck','Drone trials':'trials','Ramen Rush':'kitchen','Metro Switch':'switch',
  'Memory game':'arcade','Run the wire':'wire','The missing beat':'arcade','Power bypass':'arcade','Low Water':'flight'
}

export function fieldGuide(data,{save,menu,panel,$,canTour,explore}) {
  const known=new Set(Array.isArray(data.notes)?data.notes.filter(id=>Object.hasOwn(entries,id)):[])
  // Keep earned activities available when a pre-guide save has a record.
  if(data.cups.length)known.add('puck')
  if(data.trials)known.add('trials')
  if(data.air[1])known.add('wire')
  if(data.fares)known.add('drive')
  if(data.drives&&Object.keys(data.drives).length)known.add('flags')
  if(data.chapter>0)known.add('kitchen')
  if(data.rooftops.length)known.add('lift')
  data.notes=[...known]
  let index=-1,active=null,pending=null,remaining=0
  const ghostNotes={
    link:[2,'Taking over robots','Przejmowanie robotów',
      'Press Q near a robot. Choose it, then press Space when the pointer reaches each highlighted band. R leaves the borrowed body. Police pursue the body you control. A direct hit to your exposed core destroys it and costs you 20% of your Scrap.',
      'Naciśnij Q w pobliżu robota i wybierz go. Naciskaj spację, gdy wskaźnik znajdzie się na podświetlonym polu. R pozwala opuścić przejęte ciało. Policja ściga robota, którym sterujesz. Trafienie w odsłonięty rdzeń niszczy go i kosztuje cię 20% złomu.'],
    cash:[0,'Scrap-Net','Scrap-Net',
      'Press P to open Scrap-Net for trade, district prices and maintenance bays. Installed weapons and supplies live in the separate inventory on I.',
      'Naciśnij P, aby otworzyć Scrap-Net i sprawdzić handel, ceny w dzielnicach oraz stanowiska serwisowe. Broń i zapasy znajdziesz w osobnym ekwipunku pod I.'],
    journal:[1,'Ghost-Drive','Ghost-Drive',
      'L tracks your next handoff. Review the auction, recovered parts and memory log. The gold marker points to the next body or location.',
      'L pokazuje kolejny cel, aukcję, zebrane części i zapis wspomnień. Złoty znacznik prowadzi do następnej powłoki lub miejsca.']
  }
  const note=id=>data.chapter===-1&&ghostNotes[id]||entries[id]
  const title=id=>pick(note(id)[1],note(id)[2])
  const text=id=>pick(note(id)[3],note(id)[4])
  const has=id=>entries[id]?.[0]===0||known.has(id)
  function discover(id,notify=false){
    if(!Object.hasOwn(entries,id)||has(id))return false
    known.add(id)
    data.notes=[...known]
    if(notify&&!data.noHints&&!active&&!pending)pending=id
    save()
    return true
  }
  function visitMenu(layout,name){
    if(index>=0)closeTour()
    if(layout==='talk')discover('people')
    const id=name==='Field contracts'?'contracts':layout
    if(menus.has(id))discover(id)
    for(const entry of menuNotes.get(name)||[])discover(entry)
    if(name.startsWith('Union  /  ₡'))discover('banking')
  }
  function clear(){
    if(index>=0)for(const id of targets)$(id).removeAttribute?.('data-focus')
    index=-1
    active=pending=null
    $('mentor').hidden=true
  }
  function render(id){
    const touring=index>=0
    $('mentor').hidden=false
    $('mentor').className=touring?'tour':''
    $('mentor-step').textContent=touring?(data.jade?'TWEAK':'PIP')+'  /  '+(index+1)+' · '+tour.length:pick('NEW NOTE  /  F1','NOWA NOTATKA  /  F1')
    $('mentor-title').textContent=title(id)
    $('mentor-body').textContent=text(id)
    $('mentor-next').textContent=touring?(index===tour.length-1?pick('Play','Graj'):pick('Next','Dalej'))+'  ↵':pick('Got it  ↵','Rozumiem  ↵')
    $('mentor-skip').hidden=!touring
    $('mentor-skip').textContent=pick('Skip  Esc','Pomiń  Esc')
    if(touring){
      const target=$(targets[index])
      const highlight=target.hidden?$('objective'):target
      highlight.setAttribute('data-focus','')
    }
  }
  function start(replay=false){
    if(!canTour()||(!replay&&(data.toured||data.noHints)))return
    clear()
    index=0
    render(tour[index])
  }
  function closeTour(){
    data.toured=true
    save()
    clear()
  }
  function next(){
    if(index<0)return clear()
    for(const id of targets)$(id).removeAttribute?.('data-focus')
    if(index===tour.length-1)return closeTour()
    render(tour[++index])
  }
  $('mentor-next').onclick=next
  $('mentor-skip').onclick=closeTour
  function key(code){
    if(index>=0){
      if(code==='Enter'||code==='Space'){next();return true}
      if(code.startsWith('Shift'))return false
      closeTour()
      return code==='Escape'
    }
    if(active && code==='Enter'&&!$('mentor').hidden){clear();return true}
    return false
  }
  function tick(dt,quiet){
    if(index>=0)return
    if(!quiet || data.noHints || (active && (remaining-=dt)<=0))return clear()
    if(!active && pending){
      active=pending
      pending=null
      remaining=6
      render(active)
    }
  }
  function open(){
    clear()
    const rows=sections.map(([en,pl],i)=>{
      const ids=Object.keys(entries).filter(id=>entries[id][0]===i&&has(id))
      if(!ids.length)return ''
      return '<section><h3>'+pick(en,pl)+'</h3>'+ids.map(id=>'<details><summary>'+title(id)+'</summary><p>'+text(id)+'</p></details>').join('')+'</section>'
    }).join('')
    const options=[]
    if(canTour()){
      options.push([pick('Replay HUD tour','Powtórz samouczek'),()=>start(true)])
      if(explore(false))options.push([pick('Follow a mystery lead','Śledź tajemniczy trop'),()=>explore(true)])
    }
    options.push([pick('First-use tips','Podpowiedzi')+'  /  '+(data.noHints?pick('Off','Wył.'):pick('On','Wł.')),()=>{
      data.noHints=!data.noHints
      save()
      open()
    }])
    const tools=options.map(()=>'<div data-action-slot></div>').join('')
    const search=pick('Search your notes','Szukaj w notatkach')
    menu(pick('Field guide','Przewodnik'),'<div class="guide-tools">'+tools+'</div><input id="guide-search" type="search" autocomplete="off" placeholder="'+search+'" aria-label="'+search+'">'+
      '<div class="guide-books">'+rows+'</div><div id="no-notes" hidden>'+pick('No matching notes yet.','Brak pasujących notatek.')+'</div>',options,'manual')
    const input=$('guide-search')
    input.oninput=()=>{
      const terms=searchable(input.value.trim()).split(/\s+/).filter(Boolean)
      let matches=0
      for(const section of panel.querySelectorAll('.guide-books section')){
        let count=0
        for(const entry of section.querySelectorAll('details')){
          const words=searchable(entry.textContent)
          entry.hidden=!terms.every(term=>words.includes(term))
          if(!entry.hidden)count++
        }
        section.hidden=!count
        matches+=count
      }
      $('no-notes').hidden=!!matches
    }
  }
  return {has,discover,visitMenu,start,open,key,tick,get touring(){return index>=0}}
}
