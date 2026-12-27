# Drawing for Spotty Diff

Every picture is put together from **things** (a mug, a tree, a cat) set out in a **scene** (a kitchen, a park). Add a thing and it turns up in every scene it suits. Add a scene and it fills itself from everything there is.

1. Open a file in `art/things/` or `art/scenes/`, or make a new one. Any name will do.
2. Add an entry, as below.
3. Run `npm run art`. It checks the drawing, works out what can change in it, and lists it for the app.
4. Run `npm run art -- --look somewhere` to see pictures of everything.

`npm run art -- --pack NAME DIR` tries out just `art/things/NAME.js` and `art/scenes/NAME.js`, and saves pictures to `DIR`, without changing any other file.

New art joins the dailies on its own start date (see `EDITIONS` in `art/measured.js`), so everyone keeps getting the same daily while phones update.

## A thing

```js
mug: {
  on: 'top',                      // the kinds of place it can go
  of: 'home kitchen office',      // the themes it suits
  size: [34, 26],                 // the box it's drawn in, starting from 0,0 at the top left
  ink: { a: 'cloth', b: 'white cream yellow' },  // colours that can change
  art: `<g part="handle">…</g><path d="…" fill="a"/><path d="…" fill="a-"/>…`,
}
```

### Places (`on`)

| Name | What goes there | Rough size |
| --- | --- | --- |
| `top` | Stands on a table, counter or shelf | 18–56 wide, 20–56 tall |
| `floor` | Stands on an indoor floor | 30–90 wide, 30–100 tall |
| `wall` | Flat on a wall | 24–64 wide, 20–60 tall |
| `ceiling` | Hangs down. Its top edge is where it's fixed | 20–60 wide, 30–80 tall |
| `ground` | Stands outdoors | 30–110 wide, 40–120 tall |
| `lawn` | Small, on the ground outdoors | 16–48 wide, 14–44 tall |
| `road` | Vehicles, side on | 60–110 wide, 36–70 tall |
| `sky` | In the air | 24–80 wide, 20–70 tall |
| `sea` | Swimming under water | 18–80 wide, 14–60 tall |
| `seabed` | Stands on the sea floor | 20–70 wide, 20–80 tall |
| `water` | Floats on the surface, side on. The bottom of the box is the waterline | 24–100 wide, 20–90 tall |
| `space` | Floats in space | 20–80 wide, 20–80 tall |
| `moon` | Stands on another planet | 24–90 wide, 24–100 tall |
| `flat` | Lying on a surface, seen from above | 18–70 wide, 18–70 tall |

Things that stand must touch the bottom of their box. Every box should fit its drawing closely.

### Themes (`of`)

`home kitchen food cafe sweets shop bath bed toys office school music workshop garden park farm wild camping jungle savanna desert beach harbour sea polar snow xmas city travel space castle magic spooky fair party sport lab museum` and `sky` (anything that suits any outdoor sky). Use every theme that fits, so that things turn up in lots of scenes. New themes are fine.

### Markup

Plain SVG shapes only: `g path circle ellipse rect line polyline polygon`. No text, gradients, ids, classes, styles or filters. Every shape needs a `fill`, or `fill="none"` with a `stroke`, either on itself or on a group around it.

**Colours** go by name, from `js/palette.js`: `red coral orange amber yellow gold lime green leaf pine mint teal sky blue navy indigo purple lilac pink rose plum brown wood tan sand cream white snow silver grey slate ink dusk night peach honey caramel cocoa umber`. Add `-` for the shaded side, `--` for darker still, `+` for lighter, `++` for nearly white.

**Inks** are the colours that can change. Give each a one-letter name and a list to choose from, then use the letter as a colour: `fill="a"`, `fill="a-"`. Lists can use these sets: `bright soft deep cloth wood metal skin hair fur leafy bloom walls skies`.

**Groups that can change.** These are what the player has to spot, so give each thing three or more ways to change, counting its inks:

- `<g part="handle">…</g>` can go missing. Add `maybe` for something that's only sometimes there, like a hat.
- `<g each="spots">…</g>` holds several shapes, and any one can go missing.
- `<g any="face"><g>…</g><g>…</g></g>` shows one of its children: two or more designs that fit the same spot.
- `<g turn="hand" at="21 21" by="0 90 180">…</g>` turns about a point, to one of those angles.

Each needs a name that's unique within the drawing, and they can't go inside one another. A thing must still look right with any one part gone, so draw whatever's behind it. Each should be big enough to see: about 4×4 units at the very least.

### Style

- Flat, chunky, rounded and friendly. No outlines.
- Each main shape has a darker `-` side, usually on the right, and perhaps a small lighter `+` highlight.
- Fine detail is lost on a phone, where one unit is about one pixel. Nothing thinner than 1.3 units.
- Faces are simple: ink dots for eyes, pink cheeks, small curved mouths.
- Side-on or straight-on views, all to roughly the same scale within a kind of place.
- Things that face one way are best, because then they can be turned round.
- No letters, numbers, flags, logos or characters that belong to somebody. Pictures get flipped, and words would give it away.
- **No dogs**, outside the dog pack. In Hidden hounds, any dog in a picture has to be one that counts.

`examples.js` in both folders shows how it's done.

## A scene

```js
kitchen: {
  name: 'Kitchen',
  of: 'kitchen home food',             // themes to fill it from
  ink: { w: 'walls', c: 'teal navy' },
  layers: [                            // drawn in order, back to front
    `<rect width="400" height="300" fill="w"/>…`,
    { on: 'top', line: [16, 122, 82], tall: 44 },
    { on: 'wall', spots: [[336, 60]], wide: 60 },
    `<path … counter front …/>`,
    { on: 'floor', line: [10, 390, 292], many: 5, gap: 16 },
  ],
}
```

A picture is 400 wide and 300 tall, and the art must fill it. The scene's own art follows the same rules as a thing's, and its parts can change too, so give it several: a curtain, a drawer handle, the view from the window. Leave out things that could be separate `things`.

The rest of the layers are places to put things. Each has `on`, and one of:

- `line: [x0, x1, y]`: in a row, standing on (or hanging from, or centred on) `y`.
- `area: [x0, y0, x1, y1], many: 8`: dotted about, furthest first. `y` is where their feet are. `far: 0.7` starts the furthest ones off smaller, and `lap: 0.3` lets them overlap more.
- `spots: [[x, y], …]`: one at each.

And any of: `of` (themes, if they're different from the scene's), `scale`, `tall` and `wide` (the most room there is), `many`, and `gap` (between things in a line).

A few more settings for the whole scene: `oneWay: true` if it mustn't be flipped, and `dogs`, which says which sort of dogs can hide there (`'sea'`, `'space'`), or `''` if there's nothing for one to hide behind.

A busy picture should have 25 to 50 things in it, with little empty space, and still be easy to read: quiet backgrounds, and colour in the things. Every place needs at least ten different things to choose from.
