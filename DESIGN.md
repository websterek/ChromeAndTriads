# Neon Syndicate • Ghost Signal

**Pitch** — In a city of robots, a gangster can borrow almost any body. The missing seconds of every stolen life are turning into a voice he recognizes.

**Player and format** — A solo player who enjoys short open-world jobs, improvisation and finding stories away from the main route. Desktop WebGL 2, keyboard and mouse, high orthographic camera, voxel silhouettes and synthesized music.

**The loop** — Spot a landmark → read the situation → choose a shell or vehicle → act under pressure → spend credits or live with the decision. A new body should open a useful option and have a cost. Starting a link spends 30 energy. Service shells and the consenting courier carry no heat. A witnessed civilian transfer risks a report. An officer transfer always alerts dispatch. A stolen badge buys a short window of cover.

## Physical interactions

A machine owns its motion. Activation sends it a command and the player keeps control of their movement. Resolve contact at the surface height, preserve the rider’s position relative to the moving surface, and let them leave before travel ends. An unattended machine keeps its load and work state. A physical obstruction can interrupt it.

Test each new moving surface by approaching off center, crossing it during operation, leaving early and returning from the other end. Try a vehicle and loose cargo where they fit. Check that actors passing underneath stay independent and that a departing load keeps its velocity until contact.

## Geography and street life

The original coastline uses bays, port districts and causeways inspired by the geographic ideas in the [Night City Atlas](https://rtalsoriangames.com/wp-content/uploads/2025/01/RTG-CPR-DLC-NightCityAtlasv1.01.pdf). A shared metre grid supplies the water shader, district map, collision fixtures and route finder. Foundry Circle joins the old trade road to two north–south routes. The port has narrow freight branches, the north bank has long sweeping avenues and the delta has staggered bridge approaches. The map and traffic lanes follow the curves in `roads.js`. A quarter-metre texture stores centre distance, half-width, stripe phase and junction clearance for the paving shader. The same data keeps road space clear during parcel placement and gives drivers a lower routing cost on pavement. Alleys below seven metres are open to the player and excluded from normal through traffic.

A coordinate seed determines the shape, height and setbacks of each development. Doorways and maintenance catwalks share the same footprint as the building collision hull. The camera substitutes a low roof model where a building would obstruct the player.

Nearby robots route to shops and homes, wait for passing traffic, pause and talk. Injury and power calls interrupt their plans. Medic and Engineer responders use ordinary hackable shells. A transfer or a scare can interrupt a repair. An automatic fallback clears unattended incidents. Credits and reputation survive a reload. Individual incidents and travel plans are temporary.

## The market circuit

A beckoning mascot above the stalls marks a playable rink. The garage exit frames Lucky Nine, the easiest opponent. The other three clubs give players a reason to cross the city. Unlocking longer service-shell boosts ties the tournament to movement in the streets.

An angled bumper at each corner prevents dead balls. A short impulse frees the puck when it stays pinned along a rail. Matches pause the street simulation and end at three goals. Only the first win per club awards reputation and credits.

## Borrowed Time

The precinct tests two ways of impersonating a robot. A short-lived stolen badge gets Vale through the door quietly. Reassembling Lumen’s voice takes three transfers across road, wall and water. Each checkpoint stores an independent fragment so a bust only costs the current stage. The same machines have uses between missions. The Roller rewards fast deliveries, the Weaver can redirect pursuit and the Kite can recover the stories in six undelivered letters.

## One playable route

Leave Foundry Circle and head west to the pink note. Rill teaches the four-note phrase both visually and by ear. Return to the gold route to meet Mika. Steal the marked courier shell, then decide whether to detour for the relay while its speed bonus is available.

| Place                | Player decision                                   | Feedback and recovery                                                         |
| -------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------- |
| Pink note            | Play low, high, mid, high                         | Lit diamonds mark progress. A wrong note restarts the phrase.                 |
| Lightning bolt       | Sprint east through three rings in seven seconds  | The next ring turns cyan. A missed run leaves a return pin.                   |
| Heart                | Spend 45 energy, borrow a specialist, or sell Vox | Sale pays ₡400 extra, adds two wanted stars and changes the finale.           |
| Foundry Circle stage | Start or replay the song                          | A 16-second performance mixes the collected voices. The first show pays ₡750. |

**Scope and risk** — Ambient robot models enter the scene within 60 m and leave beyond 78 m. Their state stays in memory. Active shells and taxi riders retain their models. Art templates, terrain, traffic and physics stay resident. Check transitions by repeatedly crossing districts and using the metro.

**Acceptance** — The simulated run must complete the relay with movement inputs, recover after a timeout, exercise both Vox outcomes, restore progress and prevent duplicate payouts. A human playtest should check whether players spot the note without a waypoint, understand the link cost and can follow the relay at driving camera zoom. Browser performance and that playtest remain unverified.

## Design references

- The [original vehicle game proposal](https://www.gamedevs.org/uploads/grand-theft-auto.pdf) and its [searchable copy](https://ia601000.us.archive.org/28/items/vghf_design_doc_archive/Grand-Theft-Auto-Design-Document_text.pdf#page=4) informed the emphasis on moving street characters and navigating the city.
- The [AI Game Dev template](https://ai-game.dev/blog/game-design-document-template), [Indie Game Academy guide](https://indiegameacademy.com/free-game-design-document-template-how-to-guide/) and [one-page vertical slice](https://dev.to/dinesh_04/how-to-plan-a-game-vertical-slice-in-7-days-with-a-one-page-gdd-e7) informed the brief, explicit rules and test scope.
- [The Level Design Book on wayfinding](https://book.leveldesignbook.com/process/blockout/wayfinding) and [Open World Encounter Design](https://iuliu-cosmin-oniscu.medium.com/open-world-encounter-design-b0bc2123996d) informed the distinct icons, optional tracking and use of existing abilities.
- The [open-world streaming thesis](https://www.researchgate.net/publication/303998274_Open_World_Streaming_Automatic_memory_management_in_open_world_games_without_loading_screens) and [level streaming overview](https://medium.com/@business.sebastian1524/level-streaming-in-open-world-games-revolutionizing-immersive-experiences-0afdd8ffed88) informed the separation of pedestrian state from the nearby animated models.

## Progress and resolution

The garage prologue gives Vale a reason to follow the gold route. Its first choice trades an immediate repair for cash. The story ends at Karaoke with a persistent world bonus and a choice to continue exploring. A bust resets pursuit and the active job while keeping permanent progression.

Short encounters give driving its own goals. Ground travel attracts a radio drone between jobs. Accept a trial, protect the chassis, and earn reputation toward the next skill. Four witness settlements tie the inner city to curved feeder roads. Each gives a piece of Lumen's story and one service.

The traffic regression runs 1,800 physics steps without player driving. It reports both damage and motion so stationary traffic cannot pass by avoiding every collision. This check covers one seeded layout and one time window. It does not measure rendered frame rate or every junction.


## Eleven Seconds

Sol’s invoice connects the eleven seconds in the opening scene with Lumen’s bounty. Nightline preserves each chapter message and the ledger decision. The main campaign can continue without taking the case. Crew contracts and street jobs interrupt route guidance while their timers run.

The reader checks the actual power state at the precinct. Storms, a player diversion and a hired Engineer can all disable the same alarm. The Engineer uses pedestrian routes, waits for traffic and can be interrupted. A successful visit delays repair dispatch. The upper port checks the shell and its height. Reaching it by climbing or flying leaves the district powered.

The final choice changes a shared rule for the rest of the save. Protecting the list suppresses civilian transfer reports, selling it changes delivery payouts, and publishing it changes junction interactions. Officers still report badge theft.

## Campaign and interface review

The opening now gives the player a single immediate destination. The HUD changes at the door, counter and exit. On foot before meeting Rook, the shortcut list stays short and nearby clinic notices yield to the main objective. The journal restores story tracking after a detour. Free exploration remains available.

The countdown connects the opening hallway to the stolen identity investigation. In the courier chapter the drone makes three attempts. The return from the precinct raises that to five. A lock stays on its original position for 1.55 seconds. A hit costs 12 hull before upgrades. Scanning and menus pause the clock. Leaving the tracked mission cancels a lock. A reload restarts an unfinished chapter’s pursuit. Police attention remains separate, so borrowing Rook with consent still keeps the player’s record clean.

| Area | Finding and verification |
| --- | --- |
| Inventory and skills | Global HUD selectors placed both inventory sections in the same position. Scoping those styles fixed the overlap. Skill effects and prerequisites now stay in normal document flow. |
| Readability | Chromium checks at 1280×720, 800×600 and 420×680 found no horizontal overflow in inventory, skills, crew, journal, map or phone in English or Polish. Narrow windows need vertical scrolling. The Polish inventory check used all six backpack cells. |
| Progression | A saved chapter launches with its title. The second act keeps its route stable between navigation updates and lets the player enter a building while a case is active there. The automated story run covers the opening act and garage handoff. A continuous second-act playthrough remains unverified. |
| Traffic and pedestrians | Drivers try a bypass sooner at blocked junctions. Pedestrians clear Freight Bridge during its warning. The seeded merge scenario saw two safe passes and seven of twenty nearby cars waiting. In a separate thirty-second run, 177 of 198 cars moved above 2 m/s and none sustained damage. |
| Vehicles and elevators | Low-speed exits settle the parked vehicle. Flooding shows remaining recovery time and a flight hint for owned aircraft. Simulations covered lift reversal, moving loads, roof landings, car surfing and flight. Vehicles still use planar physics with separate vertical motion. |
| Effects | Blasts use pooled meshes and emit light into the existing street lighting pass. The pursuit tests cover dodges, hits, interruptions and both wave lengths. Frame rate on lower-end hardware remains unmeasured. |
| Multiplayer | Two HTTP clients in an isolated Docker container completed the three-gate rally and received the same winner. Remote latency, tag under load and simultaneous campaign progression were outside this check. |

The most useful human playtest is a first-time player going from the garage to Circuit without opening the manual. Observe whether they find the counter, recognize the consent marker and move in time when the drone locks on. Repeat with a full backpack and a saved chapter in Polish.

## Mission and activity starts

Start with the immediate goal, the action the player can take, and the condition that ends the attempt. Show those through the game when possible. A race needs a marked grid, aligned cars, a route preview and a visible start signal. A timed cabinet game needs a demonstration or a ready screen. A story contract can show the site with a short conversation and a marker for the next physical step.

Keep the clock and threats tied to the moment the player gains control. Repeatable work can use shorter radio calls, clear curb or cargo markers, and progress feedback instead of a cutscene every time. Update the HUD when the rules change, such as a drone's shield opening or an incoming defense wave. Show what happened on failure and make the restart path visible.
