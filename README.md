# Chrome & Triads: Zero-Day Syndicate

**[Play in your browser](https://websterek.github.io/ChromeAndTriads/)**

Use a desktop browser with WebGL 2. Choose **Polski** on the title screen to switch languages, or open **Extras** to switch campaigns. The browser edition saves progress on this site.

For offline play, run `npm ci` and `npm run build`, then open `dist/Chrome-and-Triads.html`. Keep using the same browser and file path for existing offline saves. The GitHub Pages edition supports single-player. The Docker server supports the optional street multiplayer mode.

## New Kowloon-7

[Title screen](docs/zero-day-title.png) · [Opening scene](docs/zero-day-auction.png)

Vex-9 was the Crimson Circuit’s enforcer in New Kowloon-7, a city of machines built around a wrecked orbital elevator. His lieutenant, Kael-Zero, ambushed him and put his chassis up for auction. Tweak, Vex’s mechanic and longtime friend, saved his Ghost-Drive and brought it to the loft above Wrench-Monkey’s. Rest at the bunk, use the upstairs locker, then take the lift to the garage and follow the gold marker to the Digger-Bot at Foundry Docks. Between missions, Continue opens at the loft when the story allows it.

* **Space** advances dialogue. **Esc** skips the current scene.
* **WASD** moves. On foot, the legs face the direction of travel while the upper body aims toward the cursor. The cyan tick shows your aim.
* **Q** starts Neural-Siphon. Select a body with the arrow keys and tap **Space** as the line crosses each cyan band. **R** ejects. A direct bolt purges the exposed Core. A purge costs 20% of your Scrap and any loose trade goods.
* **E** operates the marked objective. **Space** locks a timed pulse. **X** strikes forward and **J** uses the active hand. After reclaiming the arm, empty that hand for the repeater. **F** boards or exits a vehicle. Vex needs a compatible host to drive even after rebuilding his chassis. The **Q** scanner shows which vehicle controls each robot can use.
* **L** shows the next objective, memory log and recovered parts. **P → Trade market** opens the commodity exchange. Prices change with district, time, story events, outages and police activity. Use the local maintenance bay to store goods. **F1** opens the English or Polish Field Guide, with notes on services such as trading, coolant and transit as you discover them.
* **F3** opens The Block. Under **Money & property**, find the loft or manage the nightclub and arcade. This menu is also available from **Tab**.
* **M → Places & transit** lists bus stops and metro and Skyrail stations. Set a waypoint, then go there to board. The **Find garage** button marks the garage entrance just south of Foundry Circle. The map calls it **Tweak’s workshop** in Zero-Day Syndicate and **Night Crew garage** in Ghost Signal.

## Campaign routes

The campaign reuses six areas of the existing city. Some streets, shops, side activities and guide entries retain their older names. Campaign dialogue and objectives are available in English and Polish.

| Chapter | Playable route |
| --- | --- |
| Cold Start | At the shipping port, link the Digger. Strike the two guards, borrow a guard's credentials or eject and use the service vent at the checkpoint. |
| The Jade Piston’s Garage | Sync the rig at the docks. Travel to Tweak’s garage and install the 5,000 Scrap breaker. Street jobs and trading cover a shortfall. |
| Heavy Metal | In the scrapyard, take a Weld-Brute and stagger Torq or use the magnet crane. |
| The Precinct 4 Heist | Follow the detective, janitor and Vane handoffs. Take the legs, then link the Kite or escape the 80 m cordon. |
| High Stakes | Borrow Sterling, time both dice pulses and defeat or take over a Samurai to reach the torso. |
| Assault on the Crimson Spire | Launch from the garage. Fight the guards or expose Kael to them. Disable the safe and stagger Kael to get the head. |

After the broadcast, **L** offers repeatable district takeovers and a civilian-only Ghost Mode variant. Owned bays offer three boss-themed chassis upgrades. Saves preserve completed objectives and resume at checkpoints. Borrowed bodies are temporary.

The Precinct 4 evidence heist takes place inside the precinct. The Neon Pagoda and Crimson Spire encounters are staged at their city landmarks. Short, skippable scenes show the crane drop, vault lockdown, delivery pod and helmet refit in place, using the gameplay camera. The booster flight and dice wager use timing challenges.

Run `node smoke.js --zero-day` to test the campaign. The test moves between locations directly and exercises the scan locks, timing windows, purge, trading, story flags and postgame contract. Use `npm test` for the whole game and `npm run build` for both offline files.

## Ghost Signal and shared sandbox reference

A desktop Three.js game prototype about a robot gang and the missing seconds left behind by stolen bodies.

Open **dist/Neon-Syndicate.html** in a browser with WebGL 2. That file includes the game, Three.js and Planck and needs no server. For development, install dependencies with `npm ci`, then use `npm run dev`. Use a recent Node 22 release (22.15+) or Node 24+.

## Learning Kairo

[Opening tour](docs/hud-tour.png) · [Field guide](docs/field-guide.png)

After the prologue, Pip pauses play to point out the objective, radar, hull, link, wallet and actions. Use **Enter**, **Space** or **Next** to continue. **Esc** skips the tour. Movement also takes you directly into play.

* **F1** opens the searchable field guide during free play and on the title screen. **F1** also opens the guide from regular menus. **Tab → Field guide** works too. Replay the tour or turn off first-use tips here. Discoveries still save with tips disabled.
* Follow a **?** on foot. Walk up to street activities or press **E** to enter a venue. Helpful residents can point out nearby discoveries. Others may chat, brush you off, or keep walking. **Follow a mystery lead** in the field guide also pins an optional discovery. **L** lets you track the main case again.
* The guide only lists the basics and notes earned in play. The replay menu grows as you explore. Visiting a venue can reveal a group of related activities. You can try different approaches to the same street encounter and learn about hiding from patrols, fighting, jamming signals or talking to residents as you go.

The sections below describe the wider game and contain spoilers.

## Field contracts

Open the [contract board](docs/field-contracts.png) with **F4** or **Tab → Field contracts**. Pick a briefing, accept, then follow the gold marker. Use **E** near the assigned machine for a loan link or **Q** to scan it. **R** returns control to Vale. **L** shows the current objective and **F1** keeps instructions for contracts you’ve tried.

| Job | What to do |
| --- | --- |
| Hold the line | Defend the clinic grid through three waves. Click drones to fire. **E** deploys a sentry on the west pad and switches it between flanks after a three-second cooldown. |
| Thin walls | Climb with **W/S** and move sideways with **A/D**. Hold **E** near each green window. Slip away when the occupant turns around, or use a local blackout for cover. |
| The short way home | Push the three crates or hold **U** to tow them to the gold launch pad. Cross from gold to green as Vale. The footbridge becomes a permanent walking route. |
| Black box | Fly the Kite within four metres of the beacon. Use **G** to climb, coast down when it dives, then climb again. |
| Last train out | Take control at Canal Steps. Drive west with **A** to Exchange, then east with **D** to Ruby Pier. Brake with **Space** and press **E** within three metres of each stop. |
| Signal above the flood | Weight the gold switch with cargo or a parked car for one second. Link the marked Roller with **E**, carry Vale to the mint square and jump to the 15 m relay roof. Return to Vale and press **E** to transmit the warning. |

Reopen **F4** to restart or abandon a contract. Switching to another tracked job interrupts the run. Each success pays credits and the first clear adds two REP. The game saves completions locally. In-progress contracts end on reload.

### Carrying Vale

[Roller and passenger at the launch square](docs/roller-lift.png)

Every lime Roller has a passenger harness. In free roam, link one with **Q**, drive within three metres of Vale on the same level and tap **U**. Your body travels with the Roller and remains vulnerable to pursuit. During the contract, the marked Roller is available even before you unlock its usual link level.

* Press **Space** with Vale aboard for a high jump. Steer with **WASD** and release to brake in the air. Landing pushes nearby loose cargo.
* Press **U** on solid ground to set Vale down while keeping control of the Roller. Press **R** to return to Vale. You can also eject in flight and steer Vale onto a ledge.
* Away from Vale, hold **U** on an empty Roller to tow a nearby crate or drum. You can also move a jet fan, jump on it as Vale and press **E** to launch yourself while scattering loose objects.

## The Block

[Neighborhood phone](docs/nightline-block.png) · [Photo mode](docs/kairo-photo-mode.png)

Press **F3** or **P → The Block** for neighborhood jobs and services. The same streets host story missions, deliveries, witnesses and police. **L** restores the local objective after you track another lead. Finish a local job or cancel it in The Block before taking another. Businesses, money, shares, upgrades, relationships and completed heists save locally. An unfinished run, a borrowed shell and the current position last for the session.

### Missing hours

A payroll lists Lumen on shifts six months after her death. Take **Payroll** and follow the diamond to Circuit. Press **E** outside to scout and pick a crew member. Sol takes 15% of ₡1,500 and gives you three minutes for the getaway. Nix takes 25%, gives you two minutes and can talk you through the gate.

Bring a car to the precinct. Stop near the entrance, press **E** to mark it, then use **F** to get out and approach the scanner. Leave enough room to get back into the car. Four approaches share the same entrance.

* **Stealth** — Lose your stars and use the three-second gap in each ten-second scanner cycle. A Scout or a valid badge can enter during the active phase.
* **Hacking** — Link an Engineer or cut power to the precinct. Blackouts also interrupt nearby commerce and lower the price of Grid shares.
* **Social** — Before accepting Payroll, call Nix through The Block and meet at the marked Karaoke booth. Share a meal, then hire Nix on the job.
* **Combat** — Face the collectors. Winning triggers a police response. Parked cars and crates block shots and give enemies places to hide. Leave in your marked car, shake pursuit and return to Night Crew before the tape erases itself.

### Between jobs

| Location | What to do |
| --- | --- |
| Night Crew | Buy the ₡350 loft at the garage. Use **E** beside the weight bench to train. Ride the lift to the bunk for sleep, saved outfits and news. Coffee on the balcony gives two minutes of faster link recovery. Sleeping advances the business clock by 90 seconds and grants bonus cred for three minutes. The garage counter opens your inventory locker with **I**. |
| Karaoke | Visit the darts board for three throws or play blackjack for ₡50. Nix can join you at the booth. After the first meal, call again after 120 seconds to go on a date. |
| Last Call | Buy the club shift for ₡800 and collect from the till through The Block. Every 90 seconds a powered club turns one supply into ₡95. Collect replacement boards at Arcade and drive them back in the same vehicle. |
| Union | Deposit or withdraw ₡100, buy and sell Grid shares, and check local news. Banked credits are protected from recovery fees. |
| Clinic | Install Spring for higher second jumps. Four street cred unlocks Veil, which speeds up wanted decay. Swap owned implants at the counter. |
| Garage | Fit Hush or Flux to a carried ranged emitter and customize the Talon’s underglow. Buy Night Cab in The Block and use **Y** to summon it. It earns an extra ₡80 per fare. |

**F2** freezes the local scene for photos. Pan with **WASD**, zoom with **+ / −**, adjust brightness with **Q/E**, cycle filters with **F**, change pose on foot with **P**, save a PNG with **Enter**, and return with **Esc**. The camera stays orthographic.

## District routes

[Route menu](docs/Kairo-route.png) · [Third Shift Works](docs/Kairo-works.png) · [Pearl Gardens](docs/Kairo-gardens.png)

Open **M → District routes** or **L → District routes**. Select a neighborhood and choose **Continue** to track its first unfinished stop. You can also pick any stop directly. Follow the gold marker and press **E**. Complete a stop to track the next one automatically. To leave a route, use **M → Clear pin** or track the main case in the journal.

The 48 street encounters are built around roadside props. Each first clear pays at least ₡150. Play the districts in any order. Finish every stop in any one district for a short story scene, 2 REP and a permanent entry in **L → Completed cases**. The game saves completed stops. Reopen the district after loading to resume.

| Route | What to look for |
| --- | --- |
| Foundry • Last train | Match commuter passes at the clock, visit the diner and clinic, then clear your record at Evidence Court. Service Tunnel 6 takes you to Union Square and drops pursuit. Drive past Floodgate Nine at 35 km/h. |
| Halo Ward • The glass ballot | Wait for the garden sentry to move away. Copy the exchange ledger for ₡800 and check the prison rolls. Call a flyer with **Y**, board with **F**, lift with **V** and press **E** over the airfield. Expect a pursuit. |
| Glass Pines • The bell below | Look for a sentry in Postman’s Row, match the crypt inscriptions, and open the bunker. Reconnecting Needle Relay adds 3 m to future scan range. |
| Ember Flats • Strike pay | Divert a junction, fight the loading crew’s captors, tune a vehicle at Last Fuel and cross the checkpoint. Solve its circuit on foot for a quiet passage or drive through at 45 km/h and draw patrols. A work rig earns a quarry bonus. Keep more than 20 hull for Cinder Mouth. |
| Moss Delta • Salt harvest | Bring a vehicle to Pear Orchard, wait for the fen patrol, recharge at the spring and decide who gets the map at Reed Chapel. |
| Ion Coast • The missing light | Bring a car to the docks and fly the offshore route. Match sonar returns on land, restore the lighthouse circuit and survey the fort from above. |
| Night market • Second set | Match backstage passes, restore the theater, visit the pawn stall, open the vault and cross the timing line at 50 km/h. Take on the collectors on foot with **X** and **Space**. |

## Kairo district atlas

Open the [interactive world plan](docs/Kairo-atlas.html) locally to explore all 48 location types across seven connected districts and regions. Each entry lists the playable stop and its task above the broader design proposal. The stop represents one encounter at street level. Additional interiors, activities and travel links described in the proposal are future work. The district buttons filter the entries. The map is a design reference, and its Foundry walkthrough covers the playable mission.

## Language / Język

Select **Polski** on the title screen or **Esc → Settings → Language & hints** during play. The game uses the browser language on first launch and remembers your choice on this device.

Wybierz **Polski** na ekranie tytułowym lub **Esc → Settings → Language & hints** w trakcie gry. Aby wrócić do angielskiego, wybierz **Esc → Ustawienia → Język i podpowiedzi**. Zmiana języka nie wpływa na postępy w grze.

## Losing a shell

Vale stays where you left him during possession. Police track Vale. Street rivals still fight the shell in front of them. A marker points back to Vale and shows his remaining hull. The borrowed shell has 65 points of its own. Losing it breaks the link and returns you to Vale. A lethal hit to Vale ends the run even while linked.

Look for **FIRE** or **STRIKE** above attackers. The edge flash and damage report identify the victim, hit size and source. Hold **Shift** and tap **V** while moving to slide under a shot. The middle of the slide ducks bolts, while melee attacks still connect. During a **Q** scan press **V** before the first lock to jam an eligible character or create a short-lived decoy at a device. Press **Backquote** to open the carried gear wheel.

At a quarter of your hull or shell capacity, the damage warning stays on screen. When your hull reaches zero, the camera follows the disabled body or vehicle. **OFFLINE** shows up to three recent hits from the last eight seconds, your final health drop, location, lost job and recovery fee. Switch Camera sway off to skip the close-up. Recovery costs up to ₡200. Press **Enter** or **Space**, or click **Return to Night Crew**, to resume as Vale with a full hull and no wanted stars. Completed progress stays saved. Returning to Vale with **R** or landing in an unsafe spot costs nothing.

## First night

1. Press **Enter**. In the garage, keep the repair cell or sell it for ₡200. **Esc** skips the opening and keeps the cell.
2. Use **WASD** to follow the gold markers to Ramen. Press **E** at the door, then again at Mika’s counter. Take the plate.
3. Leave by the cyan strip. Press **Q** near Rook, select the marked courier and tap **Space** when the moving line reaches cyan.
4. Keep Rook’s shell and head to Circuit. Move outside the red circle before the inner ring closes. The bounty drone follows you even without wanted stars. Three direct hits bring it down. Another drone pursues the reel on the way to Karaoke.

Press **L** for the current chapter, radio history and **Track** to restore the route after a detour. The green dot near Foundry Circle marks Pip, a tape mechanic with a failing battery. Helping him before Karaoke opens another ending.

After Karaoke, follow the gold route to Pip outside the garage to start **Lost Crown**. Its ten missions include a delivery, a witness escort and a race for control of the crew. You can enter a marked shop or the garage through the mission menu at its door.

| Action                                                    | Controls                                                |
| --------------------------------------------------------- | ------------------------------------------------------- |
| Move or drive                                             | WASD or arrows                                          |
| Run                                                       | Shift                                                   |
| Jump or handbrake                                         | Space                                                   |
| Aim                                                       | Mouse                                                   |
| Street clinics and waypoints                              | O                                                       |
| Tow a street object on foot                               | Hold U                                                  |
| Inventory and gear catalog                               | I                                                       |
| Equip an owned weapon or stow it                          | 1–6 / 0                                                 |
| Journal, active missions and story recap             | L                                                       |
| Nightline inbox, mission tracking and dispatch             | P                                                       |
| Skill tree and mechanic directions                        | K                                                       |
| Use a spare repair cell                                   | H                                                       |
| Accept a passing drone challenge                          | B                                                       |
| Use equipped weapon                                       | Left mouse or J                                         |
| Close strike                                              | Right mouse or X                                        |
| Talk, enter a shop, use a counter, start or finish a fare | E                                                       |
| Take or exit a car                                        | F                                                       |
| Scan people, robots and powered equipment                           | Q outside on foot or in a machine                       |
| Select target                                             | Click, arrows, Tab, or number keys                      |
| Attempt transfer                                          | Tap Space each time the white line enters the cyan zone |
| Return to Vale                                            | R outside a vehicle or interior                         |
| Map, pause, side jobs                                     | M                                                       |
| Crew deck, journal, equipment, and travel             | Tab                                                     |
| Recall a purchased Talon                                  | C                                                       |
| Vehicle market on foot                                    | Y                                                       |
| Switch between street driving and flight                  | V in the Swift, Atlas or Talon                           |
| Activate shell ability or vehicle equipment                                    | G                                                       |
| Night races, race status and withdrawal                   | T                                                       |
| Next / previous station, skip track, tuner                 | N / comma, period, F6                                                       |
| Zoom                                                      | Hold **Z** for a wider view                             |
| Advance a scene                                           | Click, E, Enter, or Space                               |
| Pause menu and settings, or skip a scene                             | Escape                                                  |

Scanning is free. The first attempt costs 30 energy. Service machines and the consenting story courier are safe to borrow. Look for WATCHED on civilian links. An Officer with a clear view within 9 m can report them. A blackout prevents that report. Officers take four timed inputs and give three stars. A stolen badge hides you for 25 seconds. Your record stays active, and another crime breaks cover. Couriers move faster, engineers can take cars quietly, medics repair themselves, and scouts lose pursuit faster.

The red circle marks a search area where police may recognize a flagged car.

## Journal

Press **L** or choose **Tab → Journal**. The gold card shows your current mission and next step. Select another mission to follow it, use **Quests** to find new work or open **Map** to check your route. Timed jobs pause while you read. Finish or cancel the job before switching routes.

**Story so far** follows both acts. Expand earlier chapters and completed cases to review discoveries and decisions. **Recent radio calls** keeps the last 16 lines you heard, starting with this update. **City progress** counts jobs, fares and collectibles. Timed jobs and map pins only last for the current session.

## Clocked Out

Open **Tab → Side missions → Clocked Out** or choose it under **Quests**. Sixty workers have lost their wages and the payroll file bears Vale’s signature. Choose a route and follow the gold marker.

| Approach | How to recover the file |
| --- | --- |
| Shift change | Reach Metro on foot with no heat. Press **E** when the clock turns cyan. The four-second window repeats every twelve seconds. |
| Power bypass | Press **E** at the Foundry junction. Clear three circuits by flipping crosses. Use **Z** to undo a move. |
| Wire Dogs | Press **E** on foot near the northwest edge of Foundry Circle. Face both collectors. Leave the block to withdraw and retry. |
| Air pickup | Board a flying vehicle with **F**, lift off with **V**, then press **E** above Metro at least three metres up. |

Return to the garage on foot and press **E** outside to choose between paying the workers quietly and publishing the recording. The route and recovered file are saved. If you change tracks or reload, open **L** and select **Clocked Out** to continue. You can change approaches before recovering the file.

## Blind Spots

Choose **Tab → Blind Spots → Track mission** after leaving the garage. This optional story works on existing saves. You can borrow the marked shells even at Link level 1.

1. **High ground** — Follow gold to the precinct and press **Q** near the pink Weaver. Tap **Space** on cyan three times. Use **W/S** to climb and **A/D** to cross the wall. At each pink ring, press **E** and stay in position for 1.5 seconds. The radar shows the sweep and the signals you find.
2. **Five heartbeats** — From the last ring, press **Q** to select Iona. Tap **Space** on cyan five times. Each attempt costs 30 energy. A miss leaves all three scans intact.
3. **Second shift** — As Iona, follow gold on foot to each survivor. Use **G** nearby to restore their pulse. If you release the shell, follow the marker and link to Iona again.

Each scan and rescue saves automatically. The chain awards ₡1,600 and 6 REP in total. Press **L** and choose **Blind Spots** for the briefing, or select the main story to return to it. Resume through **Tab → Blind Spots**.

## Conversations and menus

Press **E** to talk. Street conversations pause the city and frame the speaker next to a speech bubble. Use the arrow keys to highlight a response and **Enter** to choose. **Esc** leaves the conversation. During story scenes, click or press **Space**, **E** or **Enter** to advance. **Esc** skips to the decision. Skipping the opening keeps the repair cell.

The violet crew deck (**Tab**) links to the numbered quest board, the story journal (**L**), Nightline (**P**) and the city map (**M**). Match portraits across dialogue, radio and messages to follow each character. **Settings → Camera sway → Off** keeps the close-up steady. The game also respects the system preference for reduced motion in dialogue.

## Interiors and balconies

Press **E** at a street entrance. The counter at the back handles story conversations and services. Return to the cyan floor strip by the front door and press **E** to leave.

![Cutaway previews of Ramen, Clinic, Arcade and Metro](Kairo-Interiors.png)

- **Side rooms** have their own activities. Try Ramen Rush in the kitchen, Metro Switch in the signal room, Power bypass at the Circuit test bench or The missing beat in the Karaoke booth. The Arcade lets you play directly at the cabinets.
- **Gold markings** lead upstairs. Walk up the stairs in Ramen, Circuit, Arcade, Karaoke and Market. In Clinic, Metro, Precinct and the Night Crew garage, step onto the gold lift and press **E**. Use it again to descend.
- **Balconies** have a binocular stand by the railing. Press **E** there to mark the nearest uncollected street cache on the map.
- **Roof hatches** connect six buildings to the outdoor rooftops. Use **E** at the cyan door on the upper landing or at the cyan hatch on the roof. Try the Ramen by Foundry Circle, cross the rooftop bridge and enter Metro through its hatch.

## Movement and feedback

Tap **Space** to jump and press it again in the air for an air step. After an air step, a jump pressed up to 120 ms before landing carries into the next takeoff. The final 80 ms of action recovery also accepts a follow-up tap. Opening a menu or leaving the game window clears queued inputs.

### Radio

[Preview six stations](docs/FM-sampler.mp3)

Press **F6** or choose **Esc → Settings → Audio → Station** to listen and select a frequency. **N** advances one station, **comma** goes back and **period** skips to the next song. The station saves on this device. During a session the tuner remembers the song and playback position for each station.

| FM | Station | Sound | Rotation |
| --- | --- | --- | --- |
| 88.4 | Night Drive | Synthwave | Night Drive · Afterburn |
| 91.7 | Glass Signal | Ambient electronica | Glass Signal · Paper Moon |
| 94.2 | Oil Den | Jazz-hop | Steam Tables · Rent Due |
| 97.5 | Furnace | Industrial techno | Slag Line · Red Shift |
| 102.3 | Express 7 | Jungle and drum & bass | Overpass · Fast Mail |
| 106.8 | Canal Sound | Dub reggae | Floating Market · Low Tide |

Every track has a matching percussion layer that fades in during pursuits. Dialogue lowers the music. Open **Esc → Settings** to adjust master volume, music, effects and ambience independently. Turning off the radio leaves street sounds active.

The offline build includes the original Ghost-Drive theme, stereo radio masters and pursuit layers. To regenerate them, install NumPy, SciPy and FFmpeg and run `python3 sound/theme.py`, `python3 sound/score.py` and `python3 sound/airplay.py`, followed by `npm run build`. Test the radio with `node sound/radio.test.js` and `node smoke.js --radio`.

Footsteps follow the walking animation and change on wet streets and raised walkways. Nearby traffic and skyrail trains get louder as they approach and pan as they pass. Vehicle doors, onboard engines, elevator motors, and work equipment use the Effects level. Passing engines and rail rumble use the Ambience level. During driving, watch the rear wheels for tire slip and the cyan exhaust for boost. **Esc → Settings → Camera sway → Off** disables camera kicks and driving look-ahead, and softens screen flashes. Impact sounds and the payout indicator still work. With camera sway enabled, hits, vehicle boost, landings and nearby explosions produce brief camera impulses. Recoil follows the direction of the action.

## Car chases

Choose **Tab → Car chases** or **Quests → Car chases** between jobs. Pick up Pulse, Prism, Spark pistol or Comet carbine at an armory, then equip it through **I**. Drive any grounded car to the marked pickup near Foundry Circle. The drone leaves when you arrive.

- **Lost Signal** heads west. Break four shield layers for a base payout of ₡480.
- **Ghost Freight** weaves north from Foundry Circle. Break six layers for ₡850.

**J** fires ahead and assists with nearby drones in front of you. **Left click** aims direct shots at the clicked model, including its height. Click a rotor to aim at the drone’s body. Shots travel in a straight line, so moving targets can dodge them. Clicking empty space keeps the usual level aim. The cyan shield absorbs shots for 1.4 seconds after each hit. Keep up with the drone and watch for traffic. Hitting another car draws police attention. You can also fire in free roam. Racing, drone trials and airborne vehicles disable vehicle fire.

## Play Mini Games

Choose **Play Mini Games** on the title screen or crew deck (**Tab**). After discovering all the activities, the menu offers fourteen race routes, four Puck League opponents and three drone trials. Practice Run the Wire, Low Water, The Missing Beat or Power Bypass without changing mission progress. Link Timing is available at city arcade counters. Race records, Cup unlocks, league wins and arcade credits carry into the city. Start driving and sprint challenges outside between jobs with no pursuit.

- **Car racing** pairs Foundry Dash and Temple Descent with the tuned Talon or a high-grip Taxi. Hold **Shift** to boost.
- **Air racing** pairs Canal Slalom and Express Sky with the nimble Swift or the heavier Atlas. Each aircraft holds its own cruising altitude. Steer between the floating gold posts.
- In both modes use **WASD** to drive, **Space** to brake and **T** to pause, restart or withdraw. Cross the starting line to race Zip and Rill. Each vehicle and course pairing saves its own best time, splits and optional violet replay.
- **Ramen Rush** is also at ramen counters. Use **WASD** or arrows to move and **E** at a highlighted counter. Start the noodles, grab a topping and tap **E** three times at Chop. Drop each chopped topping at Assemble. When the pot is ready, press **E** at Assemble with empty hands and carry the bowl to Serve. Use the bin to discard mistakes. Serve five orders in 90 seconds for ₡150.
- **Metro Switch** is also at metro counters. Run between the three numbered consoles with **A/D** and press **E** to switch the corresponding track. Match the train’s A or B sign before its nose reaches the white fork. Route at least eight of ten trains correctly for ₡100.
- **Memory game** is also at arcade counters. Study the 16 cards for five seconds and find eight pairs in 20 turns for ₡75. Click cards or use the arrow keys and **Space**.
- **The missing beat** plays a loop over a moving timeline. Click the three pitch rows or use **1–3** for low, mid and high notes and **0** for a rest. **R** replays the reference, **P** previews your mix, **C** clears it and **Enter** checks the loop. Watch the white notes to play with sound off.
- **Power bypass** has three shuffled circuit boards. Each press flips a cross of lights. Black out the board to advance. Click or use arrows and **Space**, with **Z** to undo.
- **Run the wire** also offers a six-ring shuttle relay. Sprint with **Shift**, turn around at the last light, return to the first, then finish at the middle light.
- **Low Water** also offers Tidal Slalom. Steer between banks through seven aerial rings in 22 seconds.

## Midnight Cup

Choose **Play Mini Games → Midnight Cup** to start on a closed road in the Talon. For a race through live traffic, select **T → Midnight Cup** or press **E** by a checkered flag in the city. Drive your own car through the first gate. Accelerate with **W**, steer with **A/D**, boost with **Shift**, and brake with **Space**. Cross each gold gate in order. At the grid, your car lines up with the course. Read the route preview and wait for the start lights. The clock starts on **GO**. **T** pauses the stage and lets you restart or withdraw.

Finish Market Lights, Northbound Static and Last Bus Home within their time limits to unlock Afterglow trails and free bus rides. You can finish in any place. Last Bus Home opens the Lantern Hairpin encore. Finish it to unlock Ridge Reverb. Open the Night Bus timetable to mark a stop. Walk to the marked stop, wait for the coach and press **E** while it is boarding. Foundry Circle serves the outposts, which run return service to Foundry Circle. Stay aboard until your stop.

When you set a stage record, the game saves your drive locally. On a rematch, the violet car retraces your best run. A negative split means you reached the gate faster. Zip and Rill still determine your finishing position and bonus. **Hide best run** on the Cup board switches the splits back to the leading rival. Older records without a recording gain a ghost when you beat them.

## Night races

Look for checkered flags on the radar and map. Pin a flag with **M** and press **E** at the start, press **T** anywhere in the city or choose **Night races** on the map. Get into any car with **F** and drive to the gold starting line. At the grid, your car lines up with the course. Read the route preview and wait for the start lights. The clock starts on **GO**. Enter a skyway from its ramp. Driving underneath misses the gates.

| Event | Route | Limit | Base payout |
| --- | --- | --- | --- |
| Canal Run | South on the cyan skyway | 23s | ₡620 |
| Violet Rush | North on the magenta skyway | 18s | ₡850 |
| Outer Loop | Clockwise through all four regions | 165s | ₡1,750 |
| Polar Sprint | North from Foundry Circle | 23s | ₡510 |
| Last Local | West along the Canal Line | 46s | ₡980 |

The race minimap shows your cyan arrow, the next gold ring and the route ahead. Contact with Zip (pink) and Rill (lime) changes your velocity, their racing lines and finishing times. The violet personal replay remains non-colliding. Beat one for ₡150 extra or both for ₡350. Your best time for each course saves automatically. Press **T** during a race to resume or withdraw.

## Nightline

Press **P** to read the current chapter, review earlier messages and track the story. **Mika** offers crew contracts. **Dispatch** offers deliveries and taxi fares. Get into a taxi before requesting a passenger. Finish or cancel timed jobs in Tab to resume the investigation.

Press **E** at a parcel locker to start a delivery. Rollers, parcel trikes, Weavers on the ground and Kites at normal flight height can pick up and deliver parcels and recover caches. Finish as a Courier for an extra ₡100 or as a Roller for an extra ₡200.

Leave one backpack cell free before accepting a delivery or the Missing singer job. The parcel or stage mic stays in that cell until handoff, cancellation or timeout. Press **I** to see its destination. Press **E** near the destination to hand it over.

Each delivery has an optional bonus worth ₡100–160. Check the HUD for your goal. You might have to deliver ramen in 45 seconds, avoid hull damage, stay clear of pursuit or travel without a car. Missing the bonus leaves the normal payout and Roller bonus intact if you finish on time.

Traffic, weather, local outages, taxi conversations and destinations vary between sessions. Drone trials cycle in shuffled order. Race rivals change pace between attempts, while the routes and time limits stay fixed.

Open **Sol → Eleven Seconds** to investigate who bought Vale’s missing time. The ledger is on the west side of the precinct entrance. Approach in an Engineer shell, bring a live badge, use Ghost key, cut power or force the seal. A Weaver can climb to the upper port. A Kite can boost to reach it. Use **E** between 5 and 9 metres up. The ledger and your chosen destination survive a reload.

Give Pip the list for protection from civilian link reports, sell it to Circuit for a delivery premium, or broadcast it from the junction to stop reports of power diversions. Each outcome is permanent. Pip’s separate **Last backup** request affects Lumen’s fate. You can give Pip the cell from the prologue.

Use **Grid → Off-book work** to send a nearby Engineer to a junction. The worker must get there safely. Stay in the area and avoid scaring or borrowing the worker. You pay ₡160 on arrival. Repair dispatch waits 14 seconds. A precinct blackout also silences the reel alarm once you have access.

## Reading the city

The street camera keeps the same orthographic heading and tilt during normal driving. It slides farther in the direction of travel, with less look-ahead in reverse. The view widens as you travel faster and eases back in when you slow down. Hold **Z** for the widest view. **Camera motion → Reduced** disables automatic widening and driving look-ahead. The Weaver’s climbing view follows the wall.

Hold **Z** outdoors to pull the camera back over the skyline. Leave Foundry Circle westbound for the port or head east past the metro and take the fork toward Juno Strip. The 4–6 m alleys have orange curb markers and no regular through traffic. Wider roads carry two-way traffic. Watch for bright red brake lights when drivers slow for crossings and queues. Drivers brake for you on foot, but leave enough room for them to stop. Look for double amber lines on the 12–16 m arterials. The [street plan](Kairo-Streets.png) shows where shortcuts join them. The [regional atlas](Kairo-Atlas.png) covers the original settlements. The [Outer reaches map](Kairo-Outer-Reaches.png) shows the extended network and underground links.


### Outer reaches

Press **M → Outer reaches** to pick one of 11 destinations. The map now spans 1,120 m per side. About 5.6 km of new roads link the old race loop to the wooded north, the eastern salt flats, the southern islands and the western shelf. Each first discovery pays ₡100.

- Use **E** on foot at Lantern Hollow, Kiln Bazaar or Kite Anchorage to restore health and energy or ride back to the city for free.
- Visit Halo Ward or Delta Crown to mark the nearest lift. The two districts have rooftop bridges at 22 m and 15.2 m.
- Follow a ↓ marker on foot between jobs with no wanted stars. **E** enters the cave. Follow the colored trail between exits, or take the gold branch and press **E** beside the geode for ₡300 once per cave. Use **WASD** or the arrow keys to walk, hold **Shift** to run, press **E** at a lit arch to surface, or **Esc** to return to the entrance.

| Passage | Left exit | Right exit |
| --- | --- | --- |
| Root lattice | Rootwell | Mirror Fen |
| Amber seam | Keelbreaker | Rust Maw |
| Sunken garden | Tide Vault | Orchid Sink |

### Skyrail and canal roads

Open **M → Skyrail** or **Tab → Skyrail** to pin one of eight station lifts. The blue North Line links Lantern Row, North Gate, Juno Market and East Works. The amber Canal Line links Salt Wharf, Exchange, Canal Steps and Ruby Pier. White dots show the trains. Each line runs both ways.

**Drive a train.** Between jobs with no wanted stars, press **E** at a **RAIL** lift or a Metro counter. You take control of the live train on that line immediately. Metro counters use the nearest line. This works from the start of the game and costs no link energy. The optional **Q** scan still uses the level 3 link challenge.

Use **A/D** to drive west or east and **Space** to brake. Stop within 3 m of a platform and press **E** or **G** to open the doors. Each platform pays ₡100 on your first successful stop. **R** returns control to the timetable and switches back to Vale.

**Ride as a passenger.** Press **V** at a lift to choose a free ride. If you have another stop on the same line pinned, **V** takes you there directly. Walk between cars with **WASD** and sprint with **Shift**. Press **E** to get off at the next stop or at the current station while the train is stopped. Wait on the platform until your train arrives before boarding. At Metro counters, **V** opens the transit directory.

Look for brick lanes, concrete service alleys, parking bays and the expressway’s striped shoulders. Three lower bridges cross the canal alongside the two 8 m skyways. From west to east, Timber Walk has a 5.6 m plank deck rising 1.6 m, Pearl Boulevard has a 10.4 m deck rising 3.2 m, and Freight Bridge has a 7.6 m steel deck rising 2.4 m. You can cross each on foot or by car.

**Freight Bridge.** Find the eastern drawbridge through **M → Power grid → Bascule bridge**. Flashing lights and striped barriers announce a barge. Clear the deck so both leaves can rise, then wait for the barriers to reopen before crossing. The route turns red on the map while traffic is stopped. At Link level 3, use **Q** near either approach to link and **G** to request a cycle. Barges have priority. **R** releases control.

### Street clinics

Press **O** to track a clinic. Look for a gold cross and follow the cables to the pressure plates. Keep every plate down together for three seconds. The circuit checks what is touching the ground. Jumping, lifting off or moving cargo can interrupt it.

- Hold **U** on foot within 3.8 m of a movable street object to tow it. Release **U** to let go or press **Space** while holding **U** to throw it away from you. Walls can break the tether.
- Park a vehicle, leave a shell behind when you transfer, stand on a plate yourself or ask nearby residents for help with **E**. Volunteers walk there and stay for up to 40 seconds. They can be interrupted by traffic, panic or injury.
- During a blackout, a blue drum on a plate or beside the terminal powers that clinic. A drum within 2.4 m of a rink also powers the rink. At Foundry, one well-placed drum can do both while the rest of the block stays dark.

Press **E** at the cross once the core is ready. Each decision is permanent. Reopen the clinic for 2 REP, free hull repairs within 5 m on foot and automatic aid for crash victims within 16 m. Those services require power. Selling the core pays ₡650 and permanently closes that location. Core readiness and decisions persist across saves. Loose objects and volunteers reset with the street simulation.

**Pedestrians.** About three quarters of the crowd are residents. They walk between homes, shops, entertainment and transit stops. Talk to one with **E** for directions to the metro. Look near clinics for medics, junctions for engineers, and markets or stations for couriers. Workers can leave their starting area during the night. Walkers look ahead for moving people and vehicles, make room for responders and try a fresh route around blocked paths. Residents change plans if their destination loses power.

**Resident trips.** Try North Gate on the North Line. Residents take the station lift, wait by a train door and ride to the next stop. Open the doors if you take over the train. At street-level Metro entrances, residents also catch the express to another station. Their time underground depends on the distance between stations. At outdoor elevators, residents can call a free cab, walk onto the roof for a view and ride back down. Manual control and player calls take priority. Look for shoppers at noodle and flower carts and dancers by jukeboxes. Moving the cart interrupts a visit.

![A North Gate passenger, a lift rider and a noodle cart customer](./docs/resident-trips.png)

**Surface detail.** Old Town walls have staggered bricks, port buildings and haulers have ribbed panels, and lift floors have diagonal tread. Look for planks on crates, fasteners on metal plates and checker markings on taxis. Fine patterns fade as you pull the camera back.

**Building visibility.** When a building blocks the camera, its walls, roof and signs fade together. The foundation stays visible so you can see where the pavement ends. The building becomes solid again as the view clears. A Weaver’s current climbing wall stays opaque.

**On foot.** Brush past a pedestrian and they can brace and sidestep. A dash can knock a walker down. Market counters, curbside stalls, lamp posts, grid cabinets and rail supports block your path. Push loose carts and drums to move them, or jump onto a car roof. When leaving a vehicle, your character looks for an open spot beside it.

**Breakable scenery.** A slow bump against a streetlight stops the car. A hard hit breaks the pole at its base and costs momentum. Watch for the shaft bouncing across the road. Other cars can push it aside. Hard crashes shatter individual storefront windows, shutters and awnings. The bigger the impact, the wider the damage. Doors, walls and climbing routes remain usable. Loose chips settle and disappear after seven seconds. The city replaces broken fixtures and glass after at least a minute, once you leave the area.

**Emergency dispatch.** Open **M → Emergency dispatch** to track fires, outages, crash victims and streetlight repairs. Pale blue dots mark airborne crews. Fire crews mobilize for five seconds. Each flight takes eight seconds to approach and two more to lower the responder. The crew then works at the scene and departs. Maintenance waits for you and nearby vehicles to clear the base of a fallen pole.

**Fires.** A severe crash can ignite a damaged car or shattered storefront. Fires also occur occasionally during free roam. Watch for drivers abandoning their vehicles and pedestrians fleeing. Flames damage nearby shells and can spread to one parked car. If your car catches fire, press **F** to exit. You can wait for firefighters or press **E** on foot within 5 m for 20 link. Engineers can do this for free within 7 m. A Grid Medic van can suppress a fire within 10 m with **G**. Putting out a spontaneous fire earns ₡160 and 1 REP. The vehicle still needs repairs.

**Drivers.** Stand in front of a car or block its lane with your vehicle. After about two seconds the driver honks. After six to eight seconds a civilian driver may switch on the hazard lights and get out if there is space. Press **E** beside the driver to talk. Clear the lane and watch them get back in. Near shops, look for amber indicators as cars pull over. Drivers walk to the shop, stop for a few seconds, then return and wait for a gap in traffic.

**Crowd reactions.** Loud impacts and shots can startle bystanders. Some duck, others shout and run. The sound effects use synthetic robot voices and follow the game volume. Speech bubbles stay visible with audio muted. A witness on the sidewalk can report a crash and speed up medic dispatch. Drivers slow near disturbances and yield to people in the road. Pedestrians who stop making progress look for a short path around the entire obstruction, including clusters of crates and parked cars.

### City life and flight parking

Watch the pavements around Foundry Circle after leaving the garage. Some residents walk to the same workplace each shift, work outside the entrance, then walk home. Power cuts send them home early. Talk to them with **E** to hear where they’re headed. Other residents continue running errands between shifts.

Drivers signal, pull into a free curb space, open the door and walk to a nearby business. They look for the closest business with a clear walking route, including the new district stops. Shops draw quick pickups. The precinct, Mercy Annex and Berth Twelve draw shift workers. Diners and clubs see both staff and guests. They walk back to their own car, climb in and wait for a gap in traffic. If you take their parked car, the driver stays on foot.

Press **Y → Flight parking** and select a lot to mark it on the map. The Foundry lot is east of the garage. Look for cyan **P** signs at Foundry, West, East and Canal. Each starts with a free Swift and Atlas. Stand beside one and press **F** to board, then **V** to fly. Press **V** over clear pavement to land. The directory shows what is parked now. Public craft stay where you leave them during the session. Your personal delivery vehicles are separate.

**Traffic.** Drivers can signal and pass a stopped vehicle, cargo or a stationary pedestrian, even on gentle bends. They check for oncoming cars and a clear place to merge, then brake if someone steps into the gap. A growing queue can send traffic down a different street. When both sides are blocked, drivers wait for a safe opening. Cars on the skyway and the road below can cross independently.

**Street encounters.** During free roam, look for a short Nearby notice and a colored ring on the radar. Open **M** to pin the location, then approach on foot and press **E**. Pressing **E** at a lost parcel starts the 90-second delivery immediately. At a busker it starts the four-note duet. You can also share energy with a stranded sweeper or stop for a free bowl of broth or tea. These encounters are optional. Jobs and pursuits pause the encounter timer.

The first opportunity comes after 90–120 seconds of free roaming. The next ones are spaced 2–3 minutes apart. A spontaneous blackout can occur on the third opportunity and once every five after that if a working junction is nearby. Deliberate power diversions still work at any time between jobs.

**Power.** Open **M → Power grid** to track a junction. Look for amber radar dots and red outage circles. During a blackout, traffic slows, markets suspend league play, and street patrols lose tracking beyond eight metres. Officers already close enough can still catch you. Local Engineers walk over to restore power. If you interrupt them, another technician can take the call. If nobody can reach the junction, an airborne grid crew takes over. The power stays off until repairs finish.

- Approach the flashing cabinet on foot between jobs and press **E**. Restart a spontaneous outage before the crew arrives to earn ₡220 and 1 REP. It costs 25 link energy. An Engineer can do it for free, or you can tow a blue drum within 2.4 m of the cabinet before restarting it. Engineers can restart a faulty junction from 6 m away with a clear line of sight.
- Siphon a working junction with **E** to recover up to 40 link energy and cause an outage. A Weaver or Engineer hides the diversion. Other shells draw a wanted star. A pulse can also trip a junction. Restoring a fault you caused pays no reward.
- When a traffic collision disables a civilian, look for a mint dot. A nearby Medic can respond. Air medics cover calls that local medics cannot reach. Reach the victim and press **E** to reboot them for 20 link energy or free in a Medic shell from up to 6 m away with a clear line of sight. Helping at a crash you did not cause earns ₡120 and 1 REP.

## Night markets and Puck League

Look for the waving cat above **Lucky Nine**, east of the garage. Lanterns and a round floor marking lead to the south counter. Stand there on foot and press **E** between jobs, with no wanted stars. **Tab → Puck League** can pin the nearest branch of any club. Seventeen markets host four opponents, each with a different mascot and reaction speed.

Choose a duel or **2v2** with an AI keeper for each team. Collect a gold diamond for five seconds of smash shots or a green diamond for faster movement and shorter dash cooldowns. Guard the cyan goal on the left. Move with **WASD** or the arrow keys and press **Space** to dash in your movement direction. The puck rebounds off the top and bottom rails. Catch it on the front of a dash to drive it toward the red goal. Score three times to win, or press **Esc** to leave. Street activity pauses during play.

Each first club victory pays ₡400 and 2 REP. Defeat Lucky Nine, Moon Rabbit, Hot Springs and Red Oni to extend Roller turbo and Kite Rise from four seconds to six. Exhibition matches allow rematches without another payout.

## Link levels

Press **Q** to compare your Link level with each target. Select a red tag to see the requirement. Locked targets cost no energy and cause no alert. Unlocked targets still require the timing challenge. Press **K** to see the unlocks or invest in **Signal → Reserve → Fast reboot** for one bonus Link level, up to level 5.

| Link level | REP without training | Newly available |
| --- | --- | --- |
| 1 | 0 | Residents and scouts |
| 2 | 2 | Couriers, medics, rooftop elevators and solar trees |
| 3 | 4 | Engineers, Rollers, recyclers, parcel trikes, road beacons, Skyrail trains and the bascule bridge |
| 4 | 8 | Officers, Weavers, pulse turrets, jukeboxes and jet fans |
| 5 | 10 | Kites and pursuing patrol officers |

Look for orange dots on the radar to find powered devices. **M → Power grid** can mark the nearest rooftop elevator or pulse turret. Press **Q** nearby to link, **G** to activate the device and **R** to return to Vale. Each device shows its controls in the HUD.

- **Rooftop elevators** travel vertically. Hold **W/S** to raise or lower the cab and release the key to hold position. **G** sends it to the opposite landing and **Space** stops it. Stand on the platform as Vale to ride along. Release the link between floors with Vale aboard and the cab takes him to the nearest landing. Regular **E** rides still work without linking.
- **Pulse turrets** sit on selected power junctions. **A/D** rotates the head. **J** fires in the current direction and clicking aims and fires. Local blackouts disable the turret until power returns.
- **Parcel trikes** drive with **WASD**, brake with **Space** and boost with **G**. Other street equipment stays in place under remote control. Physical impacts can still move it.

## Street objects

[Watch a noodle cart tumble and settle](./Kairo-Cargo.mp4) in an offscreen render of the physics test with a fixed side camera.

Try holding **U** near a cart and walking around it to turn it by the attachment point. Press **Space** while towing to throw it. A light drum travels farther than a loaded cart. Hard collisions, shoves and fan blasts can send objects spinning, tipping and bouncing. Crates and drums have no controls and stay out of the scanner.

**Impact reactions.** A fast cart or drum can knock a character down, and a sliding character can shove another object. Watch the arms and knees brace as the character gets up. Hard landings kick up dust and can move nearby cargo. The character animation follows the impact direction and uses a timed recovery.

![Knockdown and recovery on the same street](./docs/knockdown-recovery.png)

Shots can tip cargo and spin cars hit near a corner. A raised crate can leave room for a shot underneath. Wood sheds splinters and metal rings on impact. Enemy shots can move your cover too. Damaged cars trail smoke, and the suspension compresses and rebounds after a drop. Turn off **Camera sway** in settings to reduce camera motion.

Planck simulates horizontal motion, yaw and impacts at 60 Hz. A 120 Hz solver handles gravity, pitch, roll, ground friction and rebound for loose cargo. The collision footprint follows the projected shape as it tilts. Street collisions still use a horizontal plane, so objects cannot stack or reliably clear one another in flight. Cars lean and pitch under acceleration, braking and impacts.

![Eight movable street objects](./Kairo-Street-Objects.png)

Walk east from Foundry Circle to find a noodle cart, a bloom cart and a solar tree. Press **E** beside equipment to use it on foot. Use the noodle and bloom carts on foot. Powered street equipment can also be activated remotely with **G** after linking. Hold **U** on foot to tow any of these onto a clinic plate. Only blue drums provide backup power.

| Object | Function |
| --- | --- |
| Noodle cart | Restore 30 hull. |
| Bloom cart | Calm panicked pedestrians in sight within 12 m. |
| Solar tree | Recharge 35 link energy every 30 seconds. |
| Recycler | Pull loose cargo within 8 m toward the bin. |
| Parcel trike | Start a delivery with **E**. Once linked, use **G** for a four-second sprint. |
| Road beacon | Slow nearby traffic for six seconds. |
| Jukebox | Project a five-second decoy to distract patrols. |
| Jet fan | Blow loose cargo within 8 m away from the fan. Stand on the fan and press **E** to launch yourself. |

Most activations cost 12 energy and take eight seconds to recharge. Capacitor halves the cost. Solar charging and picking up a delivery are free.

## Borrowed Time

Open **Tab → Borrowed Time → Track the relay** between jobs, or follow Ghost Signal through Circuit. A live officer badge can bypass the voice lock at the precinct. Each of the three voice fragments saves automatically and pays ₡300 and 2 REP.

Press **Q** near a machine. Check the rotating model and select the **◆** target with the arrows or mouse. Tap **Space** each time the moving bar enters cyan. Use **Q** again from a machine to transfer directly into the next body. **R** returns you to the spot where Vale left his own body. Switch back to a walking robot to enter a building, drive a car or use street tools.

| Shell       | Reconstruct the voice                                                                             | Elsewhere in the city                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Lime Roller | Drive east through three gates. Shift speeds up and G gives four seconds of turbo.                | Accept a Delivery job and press E at the destination in a Roller for an extra ₡200.                                                     |
| Pink Weaver | W and S climb and descend. A and D move sideways. Press E at the pink socket 8 m up the precinct. | G catches any wall or releases it. Traverse corners with A/D. Space kicks off. Press G again near a wall to catch it in midair. Above 5 m, E diverts up to two wanted stars once per wall per minute. |
| Amber Kite  | Cross the canal. G lifts you from 4 to 8 m for four seconds. Press E at the floating recorder.    | Gold circles along the canal mark six lost letters. Rise to 7 m and press E to read each one for ₡220 and 1 REP.                        |

**Roller and Kite handling.** Aim with **WASD** relative to the camera. The Roller steers toward your input. Ease off before a tight turn, especially in turbo. **Space** keeps your momentum over a jump, with limited steering until you land. The Kite banks as it changes direction. Release the keys just before a pickup so it has room to settle into a hover. The parcel trike steers its front wheel into turns and brakes with **Space**.

**Weaver rooftops.** Hold **W** to climb over a ledge, then walk across the roof or onto a connecting bridge. Walk into the next tower wall to climb higher. Press **G** near a roof edge and hold **S** to climb down. Use **E** at a marked hatch to enter the building or return to its roof.

**Weaver maintenance.** Hold **A** or **D** to follow a building around corners. The camera turns with you. **Shift** speeds up climbing and street travel. Hold **S** to walk off the bottom onto safe ground. **G** catches a new wall within 2.9 m. Follow the arrows to the pink panel on the side or rear. The final number shows the target height. Press **E** and turn off all nine lights for ₡180 and 1 REP once per building. The bars turn cyan after the repair. If you have heat, the first interaction may divert the trace.

Turbo and Rise each cost 12 energy. The Roller and Kite need two timed inputs to borrow, the Weaver needs three. Use the lime, pink and amber minimap dots to find them.

## Learning the city

**Indoor encounters.** Enter Precinct 4 after linking Detective 404 in Zero-Day Syndicate. Use **Q** to scan the cleaning robot, Inspector Vane, or a security device. **Space** completes the link or loops the device. **V** shuts down a selected device briefly. You can take Vane’s badge to the evidence terminal, bypass the camera, or disable the guard. Retrieving the legs starts the district lockdown. Shelves and booths block shots and scanner sightlines, and responding officers enter through the same door you used.

**Quiet Audit.** Open **Tab → Side missions → Quiet Audit** after reaching the Precinct chapter in Zero-Day Syndicate or earning 4 REP in Ghost Signal. Copy the Metro recorder using a badge, a camera loop or a disabled operator. Completing the job without triggering the room alarm pays extra.

**Investigations.** Open **Tab → Side missions → Investigations** or use the journal. **Borrowed Names** follows Quiet Audit from Metro to Berth Twelve, Evidence Court, and Needle Relay. Check the original shipping record and decide whether to publish a redacted copy or send the evidence to the workers first. **Below the Meter** unlocks at 4 REP after the garage chapter in Zero-Day Syndicate or the first chapter in Ghost Signal. Follow a missing power reserve from Third Shift Works through Blackwater Rig to Mercy Annex. Read the three cabinets, restore the grid, and decide how to allocate the reserve. An Engineer chassis can handle the electrical work for free. Each checkpoint and final choice are saved.

**Campaign route.** The Zero-Day journal identifies the chapter’s location. Vex starts at Wrench-Monkey’s loft, investigates Berth Twelve and Jawbreaker Yard, breaks into the Precinct 4 evidence vault, and reaches the Neon Pagoda in the Night Market. The final assault takes place at Meridian Exchange in Halo Ward. The dock auction records and the precinct receipt each contain a piece of the evidence Vex uses against Kael.

**Shop holdups.** You can use **J** or a click to fire a sidearm and **X** to strike in public interiors. When the shopkeeper is disabled or linked, use **E** at the counter to empty the till. The payout is recorded in your save. A destroyed shopkeeper closes that counter. Wrench-Monkey’s remains a safehouse.

**Rooftops and stairs.** Open **M** and pin a gold ↕ elevator. On foot, press **E** at the lift to ride up, then walk toward the gold cube and press **E** to collect ₡180 once per roof. The map tracks all ten caches and turns the lift markers gray after collection. The Ramen and Metro terraces share a pedestrian bridge 28.8 m above the avenue. Cross it to descend at the other end. If the cab is missing, press **E** from the landing to call it, step aboard and press **E** again.

**Moving platforms.** Walk around inside a moving lift or press **E** to reverse it. Outdoor lifts also let you jump and walk off the open edge. The cab keeps going when you leave. To move cargo, pull it onto the platform with **U**. Step just outside the long edge and press **E** to send the load up on its own.

**Vehicle lifts.** Approach an outdoor lift parallel to the building face, with the car centered between the gold stripes. Press **E** when the dashboard shows the elevator prompt. You can steer, brake and drive off during travel. A hard landing damages the car. Try reversing the lift before the roof, or parking it on top and exiting with **F**.

Four mint ▟ markers show the foot of the stairs on the two skyways. Walk up the gold-edged steps and turn through the gap in the railing. To descend, walk back through the same gap. The stairs work in both directions without an interaction key.

**Motion.** Hold Space for a higher leap. Press it again in the air for a second hop. Steer with WASD throughout the jump. Jump sideways off a skyway to reach the street below. Walk or jump into the canal and use WASD to swim to either bank. A completed footbridge gives you a faster crossing. Roller and Weaver shells can jump too. F opens the vehicle door and animates boarding or leaving. Steer as the door opens, or start walking to finish exiting. Jump onto a moving car roof to ride along. Stepping off carries your momentum forward. Land on market canopies, cabinets, crates and equipment to get a better view or set up your next jump. Press E on a cart to use its equipment or on a loose crate to kick off. A moving load carries you until you jump, step off or lose support.

### Shopping and skill training

Open **Shop directory** from **Tab** or **M**. Compare the nine brands and select one for directions to its closest branch. Each brand has three locations. Press **E** on foot at the signed door, then again at the counter or the side terminal.

| Map | Store | Stock or training |
| --- | --- | --- |
| W | Arc Supply | Pulse, Stasis, Prism, Spark pistol, Arc baton, Ribbon laser, Storm coil |
| W | Static Works | Pulse, Decoy, Repulsor, Neon blade, Nova grenade, Comet carbine, Meteor rocket launcher |
| W | Phase Vault | Prism, Siphon, Stasis, Starfall sniper, Frost grenade, Grid ghost, Laser katana |
| U | Redline Motors | Motion and Chassis. Vector motor, Grip control, Servo legs |
| U | Relay Lab | Signal and Infiltration. Dual capacitor, Ghost relay |
| U | Iron Loop | Survival and Chassis. Ceramic frame, Grip control, Dual capacitor |
| T | Slipstream Supply | Pit crew, Blue hour, Signal lime |
| T | Soft Circuit | Milk tea, Glacier, Redline |
| T | Afterglow | Night shift, Forest, Sunburst |

**Clothing.** Preview the colors and headgear before paying. Any clothing shop can switch Vale back to the original outfit or any purchased look for free. Your wardrobe and current outfit carry over between sessions. Borrowed characters keep their own clothes.

**Skills.** Start with one skill point and earn one more for every two reputation points. Press **K** to see effects and prerequisites for each skill. Expand **Link level** to review available shells. Preview each branch and choose **Find mechanic** for directions. Learn at the mechanic’s counter in order for 1 SP per skill. The Night Crew mechanic also offers all five branches and all six Talon upgrades.

**Inventory.** Press **I** to open Vale’s kit. Click or drag gear to a hand or backpack cell. Selecting an occupied destination swaps items if both fit. Prism, Repulsor, Siphon, Comet carbine, Ribbon laser, Meteor rocket launcher and Starfall sniper each need two adjacent cells in the same row of the 3×2 pack. The repair cell has its own slot. Press **H** to use it.

Click either hand or press **7** to change the active hand. **1–6** equip carried gear and **0** stows the active item if it fits. Automatic stowing can rearrange the pack. Open **I** at an armory counter or the Night Crew garage counter to use the shared locker. Extra gear from older saves goes there.

**Supplies.** Buy Spark tea for ₡65 at a market or ramen counter to recover 50 energy, or a hull patch for ₡55 at a clinic to repair 30 hull. Choose **Pack one**, then open **I**, select the item and choose **Use item**. Each takes one cell and is consumed on use. You can own one of each.

**Armory.** Choose **I → My gear** to check reward progress or select **Track nearest stockist**. Buy gear or collect an earned reward at a store that carries it. Your existing collection and progress carry over.

[View the three store interiors](Kairo-Shops.png)


| Slot | Weapon | Price | Free reward goal | Link energy | Effect |
| --- | --- | ---: | --- | ---: | --- |
| 1 | Pulse | ₡350 | Finish one job | 6 | A blue pulse can also trip a power junction. |
| 2 | Stasis | ₡850 | Recover three hidden caches | 22 | Freeze nearby robots for 3.5 seconds. Witnesses may alert the police. |
| 3 | Decoy | ₡700 | Win a street drone trial | 30 | Distract patrols with a hologram for five seconds. |
| 4 | Prism | ₡1,100 | Defeat a Puck League club | 18 | Send three pink shards out in a fan. |
| 5 | Repulsor | ₡1,400 | Finish two crew contracts | 26 | Push nearby robots and loose cargo away. |
| 6 | Siphon | ₡1,650 | Rescue three crash victims | 32 | Stun a pursuing patrol robot within 10 m and restore up to 25 missing hull. |
| I | Neon blade | ₡250 | Finish three jobs | 0 | Sweep a wide arc on foot. Uses no link energy. |
| I | Arc baton | ₡480 | Recover five hidden caches | 9 | A close strike that leaves robots stunned for six seconds. |
| I | Spark pistol | ₡420 | Finish two taxi fares | 3 | Quick gold sparks with low energy use. Works in cars. |
| I | Comet carbine | ₡950 | Finish six jobs | 14 | Fire three staggered comets with a single tap. Works in cars. |
| I | Ribbon laser | ₡1250 | Finish eight jobs | 21 | A green light trail cuts through multiple robots until it hits cover. |
| I | Starfall sniper | ₡1550 | Recover eight hidden caches | 26 | A heavy violet bolt reaches 62 m, or 90 m through the scope. |
| I | Meteor rocket launcher | ₡1200 | Finish two different field contracts | 32 | Bursts on contact or at the clicked point, scattering robots, cargo and vehicles. |
| I | Laser katana | ₡980 | Finish Signal above the flood | 7 | Parry incoming street patrol and gang bolts in the swing arc. Chain three swings for a longer gold sweep. |
| I | Storm coil | ₡1050 | Finish Hold the line | 24 | Stun up to three linked robots for 3.2 seconds. Each jump needs a clear path within 5.5 m. |
| I | Nova grenade | ₡800 | Finish four jobs | 25 | Lob a charged orb that scatters crowds and loose cargo on landing. |
| I | Frost grenade | ₡880 | Finish four taxi fares | 23 | Throw a freezing field that stops nearby robots for five seconds. |
| I | Grid ghost | ₡1050 | Finish ten jobs | 38 | Black out the nearest junction within 32 m. Out of range, mark it for free. |

**Melee on foot.** Left click to swing an equipped blade or baton toward the cursor. Right click to punch in that direction. Press **J** to swing forward or **X** to punch forward. The visible arc shows which side can make contact. Keep each katana swing within a second of the last to build the combo.

**Starfall scope.** On foot, hold **Z** with Starfall equipped. Pan with **WASD** or the arrow keys and hold **Shift** to pan faster. Click a visible target. Vale stays in place and can still take damage. Release **Z** to return.

Open **I** to assign any carried gear to a hand. The first six items also have number shortcuts. Press **J** or left click to use the active hand and **0** to stow its contents. Grenades recharge from link energy. Click a nearby point for a short throw or press **J** without a cursor target for the full arc. Grid ghost interrupts local traffic and cameras until the grid recovers or an engineer restores service. Your collection and selection persist across saves. You can always use **X** or right click for a close strike on foot.

**Street fights.** On foot with no active job or pursuit, press **Tab → Street fight / Wire Dogs** to challenge two rivals for ₡250. The orange rings mark a brawler and a ranged fighter. Each takes two hits. Their rings shrink after the first hit. You can also take over a rival with a successful link. Leave the block or withdraw in the crew deck to end the fight early.

**Patrols.** A red arc marks the reach of a punch. Step out of the arc, jump or interrupt the windup with **X**. A glowing hand and a shrinking circle mark a shot aimed at your current position. Sidestep before the bolt arrives or put a wall, car or crate between you and the officer. At three stars, watch for the shrinking red ring. Jump, move clear or break the scan behind a car or wall. At five stars, a third officer tries to flank you. Lose sight of the patrol to cool down faster. Losing all hull ends the active job and costs up to ₡200 on recovery. A repair cell restores up to 55 hull. Clinics sell replacements.

**Wanted levels.** The HUD shows when someone reports an incident, then displays the distance to the closest responding car. Listen for the siren getting louder and watch the red dots on the radar. Dispatch chooses from twenty patrol vehicles already on the roads, including two armored carriers. Traffic, turns and distance determine when they reach you.

| Stars | Police response |
| --- | --- |
| 1 | Dispatch calls a patrol after four seconds. The car stops and an officer gets out. A blocked crew may walk the last stretch. |
| 2 | The cruiser can keep following you while the officer pursues on foot. |
| 3 | After nine seconds at this level a second car can intercept you. After twelve seconds the Warden flies from the precinct. Leave the pink scan circle or put a building between you and the Warden. |
| 4 | After sixteen seconds a mech starts a four-second descent. Jump as the red ring closes or leave the amber circle before the stomp. |
| 5 | Dispatch calls a third vehicle after twenty seconds, preferably an armored carrier. A second mech starts descending after twenty-five seconds. |

Each timer runs while you are at or above its wanted level. These times mark dispatch, so a car coming from across town can arrive after a closer unit. Leaving the reported area helps the alert cool faster. Officers on foot keep their position if you pull ahead.

Use **G** as a Boss to jam nearby units. Three pulse hits briefly stun a mech. A disguise or a local blackout breaks vehicle tracking. Races suspend pursuit.

![Staged view of a five-star pursuit with the HUD hidden](Kairo-Police.png)


**Driving trials.** Drive on the ground between jobs and watch for a gold parcel drone. Press B within ten seconds to accept. Ignore the offer for a 90-second break from drone invitations. Cold Cargo asks for eight seconds between 25 and 55 km/h. Glass Run asks for 125 m of travel. Switchback asks for three alternating turns above 18 km/h. You have 25 seconds. Avoid damage and stay in the same car on the ground. Each win pays ₡240 and gives one reputation point.

**Four witnesses.** Choose Four witnesses on the map, then use E on foot at each settlement. The baths restore hull, the exchange restores energy, freight supplies a spare cell and the radio provides a lead. Record all four accounts to earn the dual capacitor or ₡550 if already installed.

## The Night Crew

Press **Tab** to pick **Second Hand**, the first of three crew contracts. You can play these alongside the Ghost Signal story. Follow the courier from 7–30 m away or link to him directly. **Low Water** takes you over the canal. Fly west through five gold rings. The first pickup starts a 35-second sprint. **The Quiet Vault** lets you try a stolen badge, an engineer shell, Ghost key, the switchboard or a forced entry. Your final decision changes future garage costs or earnings.

### Vehicle handling

The Taxi has a tight steering lock for city blocks. The Apex accelerates faster and lets its rear tires slide more easily. Patrol cruisers have extra grip, while the armored carriers take longer to accelerate and turn. **Space** loosens rear grip during braking on wheeled vehicles. The aircraft use **Space** to brake in both forward and sideways motion.

### Work vehicles

Press **Y → Work vehicles** on foot to buy a rig for ₡800–1,600 and unlock its delivery. Choose **Locate parked vehicle** to use it without buying it. You can also find these vehicles parked around the outer districts. Press **F** to board and **G** to operate the equipment. The crane holds its load, the tow stays connected and a stationary drill finishes its work when you get out. Release a load before requesting that vehicle elsewhere. The dashboard shows the action or remaining cooldown. Equipment switches off during races.

The Bore Rig and Bulldozer can pivot on the spot with **A** or **D**. Allow more room for turns with cargo on the Mag Crane or a car behind the Tow Truck. The Grid Medic can turn tightly between parked cars. Steer the Springtail in midair to adjust its landing.

![Work vehicles, from top left in table order](Kairo-Work-Vehicles.png)

| Vehicle | Parked near | Equipment |
| --- | --- | --- |
| Mag Crane | Lantern Hollow | Stop within 7 m of a loose object. Lift it, drive to a new location, then stop and press **G** again to drop it ahead. Red marks an obstructed drop. |
| Bore Rig | Kiln Bazaar | Press **G** to mark the nearest of 12 gold seams. Stop within 6 m and press **G** to drill for two seconds. Each seam pays ₡250 once per save. |
| Tow Truck | Delta Crown | Back up to a parked car within 11 m. Stop and attach the winch, then drive to pull it. Press **G** again to release. |
| Bulldozer | Halo Ward | Face crates, drums or street equipment and hit **G** to shove them with the blade. |
| Grid Medic | Kite Anchorage | Suppress a fire, repair damaged vehicles or restart a failed power junction within 10 m. |
| Springtail | Mirror Fen | Build speed before jumping. A jump lasts 1.2 seconds and reaches 3.6 m. Leave room to land. |
| Foam tender | Near Kite Anchorage’s Grid Medic | Face a vehicle or building fire within 20 m and press **G**. The cannon needs a clear path to the fire. |
| Mudskipper | Parked by a canal slipway | Press **G** to deploy pontoons, drive down the ramp, and cross the canal. Retract the pontoons after climbing back onto shore. |

Find the new rigs under **Y → Work vehicles**. Use **Locate parked vehicle** to try one in the city, or buy it to unlock delivery. Work rigs require a chassis that can operate their controls.

Use **Q** to scan the Signal Tech near Foundry Circle or the Salvage Tech near the canal slipway east of the city center. After linking, aim with the cursor and press **G**. The Signal Tech plants a decoy that draws active patrols for six seconds. The Salvage Tech pulls loose cargo toward you, so you can set up cover or weigh down a pressure switch.


**Vehicle market.** Open **Y** on foot or use **Tab → Vehicle market**. Confirm a one-time purchase, then select **Deliver** on a clear street with no wanted stars. The Talon costs ₡1,200, Swift ₡1,800, Atlas ₡2,400 and Night Cab ₡650. Each purchase is saved for that campaign. The Night Cab in The Block uses the same registration. Finish active jobs and release loads before moving a vehicle assigned to them.

**Borrowing.** Use **Y → Flight parking** for free aircraft. Taking a parked vehicle, hotwiring the Foundry getaway car or borrowing a race vehicle never unlocks delivery.

**Flight.** The **Swift** is a quick twin-pod courier that cruises at 7.2 m. The **Atlas** is a four-pod shuttle that turns more slowly and cruises at 5.4 m. The **Talon** flies at 4.2 m. The Swift changes direction fastest. The Atlas carries more sideways momentum, so start turning earlier and tap **Space** to tighten the approach. Purchased vehicles are marked on the map.

Board with **F**, lift off with **V**, steer with **WASD** and brake with **Space**. You can cross water and street traffic. Steer around buildings and press **V** over clear, dry ground to land before exiting. Higher civilian flights follow the main avenues and are scenery.

**Track garage** marks the workshop near Foundry Circle. Use **E** at the door, then again at the counter. Buy the Talon to unlock paint, repairs, underglow and its three performance upgrades. Personal upgrades are available without a vehicle. Servo legs enable a double tap of Shift to dash. On a clear street with no wanted stars, press **C** to recall the Talon, **F** to enter, then **V** to lift off. Stay clear of buildings and land on dry pavement. At three stars or more, keep moving out of the air patrol's pink scan rings. Three direct hits interrupt its scan and disable the patrol for eight seconds.

Press **G** outdoors on foot to use 25 link energy. All abilities share a 16-second cooldown, reduced to 10 seconds by Fast reboot.

| Shell    | Active ability                                             |
| -------- | ---------------------------------------------------------- |
| Vale     | Jam pursuing robots within 12 m for five seconds           |
| Resident | Mark the nearest uncollected cache on the map             |
| Scout    | Hide from patrols for eight seconds                        |
| Courier  | Double normal walking and running speeds for eight seconds |
| Engineer | Repair a damaged car within 6 m                            |
| Medic    | Recover up to 55 hull points                               |
| Officer  | Remove one wanted star once per live badge                 |

Scouts see green cache dots within 32 m. Ghost expands that range to 100 m on the map. Once every cache is recovered, a Resident can mark the nearest parcel locker. After making a false report, press **G** again with an active badge between jobs to mark the nearest crash victim, fire or blackout.

For a **taxi fare**, enter a yellow cab in the city and press **E**. Brake near the waving robot and press **E** to pick them up. Stop at the destination and press **E** to collect the fare. A fast trip without damage can earn up to ₡150 extra. Leaving the cab cancels the fare.

## Dead Air

Walk west from Foundry Circle to the pink music note and press **E** on foot between jobs. Use **Tab → Dead Air** to pin any available transmitter. You can visit the first three in any order. Restored holograms turn cyan.

- **The missing beat** plays a four-note phrase. Rebuild it on the sequencer and press **Enter**. Replay it with **R** for audio and visual cues.
- **Run the wire** gives you seven seconds to sprint east through three lights. Follow the cyan ring. Courier shells are faster.
- **Emergency reserve** lets you repair Vox with energy or a specialist shell, or sell the voice and face the police.
- **Dawn chorus** returns to Foundry Circle for a replayable street performance. Stay nearby to hear how your choice shaped the song.

Progress saves after each encounter. See the [design brief and source notes](DESIGN.md) for rules and verification criteria.

## Beyond the city

Press **M** for the region map. Select a region to set a waypoint or mark its nearest bus stop. Walk to the stop and wait for boarding. An outbound ride costs ₡65, and the return to Foundry Circle is free. Choose **City detail** for the nine urban districts and shop locations.

| Direction | Region      | Look for                                                        |
| --------- | ----------- | --------------------------------------------------------------- |
| North     | Glass Pines | Snow-covered forest and the rotating dish at Aurora Observatory |
| East      | Ember Flats | Red rock formations, solar arrays and Turbine Nine              |
| South     | Moss Delta  | Luminous fungi, marshes and the Spore Nursery                   |
| West      | Ion Coast   | A tidal shoreline, crystal formations and the Last Light beacon |

For **Lost Frequency**, stand in each relay circle and press **E** on foot to recover its recording. The four recordings can be found in any order. Recover them all to unlock free repairs and charging at the outposts. A parked vehicle is available near each relay.

Choose **Night races → Outer Loop** on the map for a clockwise driving challenge through all four regions. The nearest gate becomes your starting line. Complete the lap within 165 seconds for ₡1,750.

Story and crew progress, settings, credits, recordings, lap records, paint, upgrades, Pip's decision, caches and job totals are saved in local browser storage where available. Street damage, temporary outages, pedestrian routines, positions, vehicle damage, current shells, pursuit, traffic and active jobs reset on reload. Local file storage depends on browser settings.

## City lighting

The weather changes as you play. Rain and snow reduce grip and extend braking distance. Glass Pines can get blizzards, Ember Flats gets dust storms, and low-visibility weather makes it easier to break distant police sight. Lightning can knock out a nearby grid junction until repair crews restore power. The current conditions appear below the clock.

[Compare the updated streets, roofs and flight view](docs/lighting/index.html). Drag the slider or use the arrow keys to inspect both versions.

The renderer keeps dark gradients in a half-float buffer when supported. A fixed 4 × 4 dither pattern softens bands at the logical pixel resolution. Haze increases with the height difference between the player and the surface below. During flight, cyan arcs mark the ground point beneath the vehicle. The arcs can disappear under vehicles, rooftops or other obstacles.

Steel and charcoal surfaces carry most of the city. Windows use warm ivory or pale teal, with brighter color at signs, power junctions, route markers and alarms. Both lighting modes apply the same palette before the final pixel shading steps.

**Settings → Lighting** switches between **Neon** (default) and **Basic**. The setting is saved separately from pixel detail. Use Basic for a lighter GPU workload. Both modes shade the low-resolution image before enlarging it by an integer factor, so changing lights keeps the same square pixels.

Neon traces moonlight against simplified volumes for up to 28 nearby volumes representing buildings, vehicles and people. Depth samples add contact shadows and ambient occlusion around smaller shapes. Up to 32 local lights cast color from signs, markets, streetlamps, vehicle lights and patrol beacons. Mist brightens near lamps when it rains. A four-scale bloom pass spreads bright colors while keeping the base image sharp.

Ambient occlusion emphasizes nearby contact points. Indirect lighting gathers a single screen-space bounce from nearby surfaces, with a wider radius for reflected color. Wet-street reflections trace the visible depth buffer alongside the existing storefront reflections. Offscreen objects can disappear from these reflections. The effect uses WebGL shaders and requires no hardware ray-tracing extension. Dialogue and story inserts use orthographic cameras too. The hallway is staged as an open cutaway, with the roof and near wall out of the way.

[Compare three streets before and after the lighting update](Kairo-Neon.png). The original views are on the left and Neon is on the right. These offscreen renders omit the HUD, signs with text and some transparent effects.

## Self-hosted multiplayer

Follow the [Docker installation guide](docs/docker-install.md) to load the release image or build it from source. For local multiplayer, open the game in two browser profiles and use **Tab → Games & races → City online**. The rally requires a car.

Players share positions, round state and scores. The campaign, inventory and city simulation run locally. Sessions expire after six seconds without updates. The prototype trusts client positions and has no accounts or private rooms. Use a trusted network.

## Build and verification

[Release review](docs/release-review.md) · [Mechanics audit](docs/mechanics-audit.md)

- `npm run build` generates the Vite site in dist and the self-contained HTML file.
- Use `NIGHT_SEED=913 npm test` to replay a particular random sequence in the test harness. The default test seed is 42.
- `npm test` exercises the game module with simulated DOM and renderer calls and real Planck physics. It advances story objectives directly and checks game state. The suite checks the clearance of every street, simulates ambient traffic for 30 seconds and drives five routes with other cars disabled. It checks paths to doors and delivery addresses, architecture variety, the skyline camera, autonomous repairs, police alerts, rescues and reward limits. It exercises direct shell transfers, movement through the three voice objectives, scanner model selection, delivery bonuses, wall cooldowns and saved mail. It plays all four hockey opponents through movement and dash inputs, checks the championship unlock, and tests quitting and repeat payouts. It simulates a full Outer Loop lap and the airborne canal pickups. It checks the original four vault routes and both archive decisions. It also checks Nightline jobs, three ledger outcomes, a hired blackout, wall traversal and skyway jumps. It does not test browser rendering or playability end to end.

Street gameplay uses orthographic projection and damped tracking. Conversations use a separate orthographic camera for speaker close-ups. The shot tightens by shrinking the view rectangle, keeping parallel edges parallel. Robot bodies and service machines share an 8 cm grid, with 4 cm cells for small details. Camera translation snaps to the screen grid during rendering. The road shader reconstructs curves and lane paint from distance fields before the scene is scaled to square display pixels. The scanner uses the same scale as the street. Menus and text stay at display resolution. The pixel shader uses stepped shadows, a one-pixel silhouette and a limited range of brightness levels. At 1280 × 720, 1920 × 1080 and 3840 × 2160, Fine renders the scene at 640 × 360 and enlarges each pixel by an integer factor. [Night streets](docs/Kairo-night.png) · [Hallway](docs/Kairo-hall.png) · [Dialogue](docs/Kairo-dialogue.png). For slower GPUs, try Settings → Pixel detail → Classic. Vehicles use planar rigid bodies with a separate height model for ramps and overpasses. The road shader traces reflection rays against simplified neon panels. Lighting, glows and shadows are stylized. This prototype uses procedural assets and shared interiors. It has no hardware path tracer or full 3D vehicle destruction.
