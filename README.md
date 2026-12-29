# Spotty Diff

A spot-the-difference game for phones that installs to the home screen and works offline. Plain HTML, CSS and JavaScript, with no dependencies, no build step and no server. It's live at https://spottydiff.doad.es.

## What's in it

- Six ways to play: Side by side, Hidden hounds, Mirror, Memory, Torch and Odd one out. All but the last come in seven levels.
- New pictures every day for every type and level, the same for everybody, with a calendar for catching up, streaks and badges. The first go at each one every day is its daily.
- A boss picture every Sunday, monthly trophies, streak savers, hat-tricks, and colours, confetti and emoji to unlock.
- A very easy lesson for each game, a ghost of your best game to race, and a year in review to share as a picture.
- As many other pictures as you like. Each is put together on the phone from hundreds of drawings, so they don't run out and don't repeat.
- Hints that start with a free look at the right area. Then it can tell you what kind of thing to look for, or show you.
- Emoji results at the end of every game and in Stats, and links that challenge a friend to beat your time.
- A puzzle made from your own photo, which never leaves the phone, and pictures you change yourself and send to somebody.
- A replay of each finished game that stops where you looked longest, a worked example of every kind of change, and practice at the ones that catch you out.

## Add more art

Pictures are made of **things** (a mug, a tree, a dog) set out in **scenes** (a kitchen, a park). Both are short bits of SVG in `art/`. Add one, run `npm run art`, and it turns up everywhere it fits. A new thing adds to every scene it suits, and a new scene fills itself from everything there is. `art/README.md` explains how to draw them.

New art joins the dailies on a start date a couple of days off, so that everybody still gets the same daily while phones update. Changing a drawing that's already out can change dailies people have played, and a test fails if that happens.

## Run it

`npm start`, then open http://localhost:8080. To put it on a phone it has to be on HTTPS, which is what makes installing and offline play work.

## Before you release a change

Raise the number in `js/version.js`, say what's new, then run `npm run stamp`. Players see that number by tapping Spotty Diff on the home page. The stamp goes in `sw.js`, and is how installed copies notice there's something new. They fetch it in the background and switch over by themselves the next time nobody's in the middle of anything. `npm test` fails if you forget.

## Layout

| File | What it does |
| --- | --- |
| `art/things`, `art/scenes` | The drawings |
| `art/index.js`, `art/measured.js` | A list of them all, and where everything is in each one. Made by `npm run art`, not by hand |
| `js/engine.js` | Sets out pictures, finds and picks differences, hides dogs, and works out the dailies |
| `js/draw.js`, `js/palette.js` | Turn art into SVG, and name the colours |
| `js/board.js` | The pictures on screen: zooming, the torch, taps, rings |
| `js/app.js` | Screens, input, game state |
| `js/photo.js` | Makes a puzzle from a photo |
| `js/coach.js` | What to practise, and where a finished game got stuck |
| `js/rewards.js` | Streaks, trophies, unlocks and ghosts, all worked out from the saved results |
| `js/boss.js` | The weekly boss |
| `js/review.js` | The year in review, and its picture |
| `js/effects.js` | Animations. Dailies get the big ones, other games stay quiet |
| `js/store.js` | Saving and backups |
| `js/merge.js` | Adds scores copied from another copy of the app to this one's |
| `js/content.js` | Icons, tips, badges |
| `js/version.js` | Version number and what's new |
| `scripts/art.mjs` | Checks and measures the art |
| `sw.js` | Offline cache |

Everything in the engine comes from a seed and uses only plain arithmetic, so a seed makes the same picture on every phone. Colour changes are picked so that they show with red-green colour blindness too.

## Tests

- `npm test` checks the engine: the right number of differences, spaced out enough to tap, dogs with their faces showing, and dailies that never change.
- `npm run test:pictures` draws puzzles in every scene and checks, pixel by pixel, that each difference shows and nothing else differs. Add a number to try more: `node tests/pictures.mjs 5`.
- `npm run test:ui` plays the app in a phone-sized Chromium. To run only some of its groups, name them: `node tests/ui.mjs "" daily,make`.
- `npm run test:offline` loads the app once, stops the server, then plays.
- `npm run test:update` releases new versions under a running app.

All but the first need Playwright.

The font is Atkinson Hyperlegible Next, under the licence in `fonts/LICENSE.txt`.
