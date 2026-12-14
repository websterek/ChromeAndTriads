# Chrome & Triads release review

## Product direction

The visual identity reads as pixel noir. The muted buildings, hard-edged silhouettes, restrained cyan and amber cues, and orthographic street camera carry through the title and loft. The opening establishes a vulnerable Ghost-Drive and a concrete reason to take a new body. The chassis and physical world interactions are the clearest reasons to keep playing.

The game has accumulated several ways to reach the same activity. They compete for attention when exposed on the title screen, journal, map, and pause menu at the same time. The release treatment puts the campaign objective first and keeps side activities reachable through their existing venues, the phone, and the pause menu. The main campaign and legacy campaign keep independent saves.

## Changes verified in this pass

- The title puts Continue or New Game first. Saved runs and settings stay at the front. Legacy campaign selection and discovered quick-play games live under Extras.
- The opening marks the actual loft route to the lift and then to the garage exit. The journal and HUD use the same local objective while Vex is home.
- The main journal has a dedicated story history page. Chassis progress appears once it becomes part of the story. Active contracts have their own tracking action.
- Inventory shows the active hand, backpack, and context actions with fewer repeated labels. The locker collapses when connected, and switching between stored items does not attempt to store the selected item again.
- The regional map prioritizes the four regions, outposts, player position and route. The city view retains detailed transit, shopping and activity markers.
- Destructible service structures and their tanks respect the outer highway clearance now. The regional route test checks every highway sample.

## Release gate

The complete default-seed smoke suite and production build passed. The local HTTP server served the revised standalone build. Browser verification included keyboard activation and inspection of the title, opening, journal, inventory, pause menu, settings and map in Chromium. The title list fit at 1280 × 800, and inventory fit without scrolling at 390 × 844. Narrow-screen inspection checks desktop controls in a narrow window. A full human playthrough on target hardware is still needed to judge difficulty progression, frame pacing, and whether the systems remain engaging over an entire run.

The release Docker image is available as `chrome-and-triads:1.0.0`. See the [installation guide](docker-install.md). The existing self-hosted multiplayer mode remains scoped to trusted playtest networks.
