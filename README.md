# Portfolio

[![A koi pond at night. Fish swim past the name Appar, and four lily pads work as the menu](pictures/pond.gif)](https://apparlim.github.io/portfolio/)

This is my site: **[apparlim.github.io/portfolio](https://apparlim.github.io/portfolio/)**. It's a koi pond under a full moon. Each fish carries a project, and you catch one to play it. There's a button that turns night into day.

You don't have to read about the projects. They run right on the page.

| | | |
|---|---|---|
| [![A character with headphones stands in a sunny field](pictures/sound-field.jpg)](https://apparlim.github.io/portfolio/#project-sound-field) | [![An email from a bank, with the buttons Looks safe and It's a scam](pictures/spot-the-phish.jpg)](https://apparlim.github.io/portfolio/#project-spot-the-phish) | [![A pink fish with purple stripes on drawing paper](pictures/draw-a-fish.jpg)](https://apparlim.github.io/portfolio/#project-draw-a-fish) |
| [Sound Field](https://apparlim.github.io/portfolio/#project-sound-field). An animal is hiding in the grass. Close your eyes, listen, point at it. ([code](https://github.com/Apparlim/sound-field)) | [Spot the Phish](https://apparlim.github.io/portfolio/#project-spot-the-phish). Six emails. Some are fine, some want your password. | [Draw a Fish](https://apparlim.github.io/portfolio/#project-draw-a-fish). Draw one, even a bad one, and it swims away. |

## My other work

- [PatchProof](https://github.com/Apparlim/patchproof) checks whether a security fix closes the hole or only blocks the reported example.
- [Jetlag](https://apparlim.github.io/jetlag/) looks at two logins and works out whether one person could have made the trip. A panda stamps the answer. ([code](https://github.com/Apparlim/jetlag))
- [FirmwareCI](https://github.com/Apparlim/FirmwareCI) boots a tiny Raspberry Pi program in an emulator on every push.

## How it's built

Plain HTML, CSS and JavaScript. No framework and no build step.

- `js/site.js` has all the words. To change something, start there.
- `js/pond.js` has the water, the fish, the pages, Spot the Phish and Draw a Fish.
- `js/pictures.js` lists the drawings and photos in `pictures/`.
- `games/sound-field/` is a copy of Sound Field, so it can run inside the page.

To see it on your own computer, and to check that no file has gone missing:

```bash
python3 -m http.server     # http://localhost:8000
node --test
```

It used to be a single 3 MB file with every picture packed inside.

## Credits

Fonts, all under the [SIL Open Font License 1.1](https://openfontlicense.org): Jost, plus small changed versions of Ma Shan Zheng (by the MaShanZheng Project Authors) and Nanum Pen (by NHN Corporation and Sandoll Communications). "Chhekyo Chhekyo" by Nepathya plays from Music Nepal's YouTube upload.

The code is under the [MIT license](LICENSE). The photos of me and my trips are not, so please don't reuse them.
