# JORJ1989F22

| Game | Play |
| --- | --- |
| Seamrippers Beta | [games/seamrippers-beta](https://jorj1989f.github.io/JORJ1989F22/games/seamrippers-beta/) |
| Plush Bedlam '99 Beta | [games/plush-bedlam-beta](https://jorj1989f.github.io/JORJ1989F22/games/plush-bedlam-beta/) |

Seamrippers Beta is a remaster in progress of Seamrippers, nine plush games in one. The ninth, Plush Bedlam '99 Beta, is the wrestling game and opens from the same title screen. The originals are unchanged in JORJ1989F07.

## The riders

Build 7 has 338 riders: the first crew of 12, and 326 more from house cats to trilobites. Each has its own look, stance, stats, specials, story and two signature moves, and all 326 are open from the start. **All 338 riders** on the rider page opens the toy shelf, where they are sorted into groups and can be searched. Races, competitions and the title screen use them too. The wrestling game keeps its own cast of 192.

- `games/seamrippers-beta/js/cast/words.js`: the animals, what each plush looks like, their names and their stories. One line each.
- `games/seamrippers-beta/js/cast/looks.js`: how each one is cut out and how it rides. One line each.
- `sew.js`, `cloth.js` and `trims.js` beside them turn those lines into fur, patterns, faces, hats and props. `index.js` puts it all together.

To add an animal, add a line to both lists, at the end of its group.

## The one-third view

**Options, Picture while playing** can show the game on one third of the screen, centered in the page. Only a third as much is drawn, so it runs faster: 1.8 to 2.6 times as many frames in tests on a computer with no graphics card. Menus stay full size. The wrestling game has the same choice in its own options.

Produced by Jack Orville Rose Jr
