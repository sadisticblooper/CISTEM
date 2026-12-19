<p align="center"><img src="docs/logo.png" width="90" alt="Blue dragon hatchling"></p>

# Dragon Genetics Lab

**Can two blue dragons have a green baby?** Willow and Thorn both look blue. Each can still pass on a little `b`. In this browser game for ages 6 to 12, children work out the odds, hatch a dragon and see which letters it actually inherited.

[Play the game](https://sadisticblooper.github.io/CISTEM/) · [Watch the demo](https://sadisticblooper.github.io/CISTEM/docs/CISTEM-demo.mp4) · [Try the pea flowers](https://sadisticblooper.github.io/CISTEM/#stem)

![The hatchery, parent genes and seven prediction questions](docs/01-hatchery.jpg)

## Your first egg

1. Start with Willow and Thorn, or tap a parent to choose another dragon. The rows below the nest show each parent's two copies of a gene.
2. For each of seven traits, choose the more likely outcome. Pick **Equal chance** for a tie. A wrong guess opens the four possible pairings. Try again without losing the other answers.
3. Get all seven right to unlock **Hatch egg**. The game now draws one letter from each parent for every trait. A less likely outcome can still hatch.
4. Your hatchling goes straight into **My dragons**. Rename it, open its inheritance details, or select **Breed again** to pair it with a dragon from another family.

| Count the possible pairs | Meet a hatchling |
| --- | --- |
| ![A prediction with a worked explanation](docs/02-predictions.jpg) | ![A saved hatchling and its parents](docs/03-hatchling.jpg) |

## Why predicting blue can lead to a green dragon

Each of the four boxes is equally likely. The two mixed boxes look alike, but the capital letter comes from a different parent in each.

| Willow down / Thorn across | B | b |
| --- | --- | --- |
| **B** | BB · blue | Bb · blue |
| **b** | bB · blue | bb · green |

Three boxes give blue and one gives green. Blue is the better prediction. Green still has a one-in-four chance **every time**. Ask a child why a green hatchling doesn't mean their prediction was wrong.

Below the game, children use the same rule to make a white flower from two purple-flowered pea plants. They can change one letter at a time and watch the result. The lab models seven independent traits with simple dominance. Many real traits also involve other genes and the environment. Decorative markings and accessories do not affect the quiz.

## Run locally

Serve the files over HTTP so the browser can load JavaScript modules. Python 3 is enough; the game needs no package installation, build step or account.

```sh
git clone https://github.com/sadisticblooper/CISTEM.git
cd CISTEM
python -m http.server 8321 --bind 127.0.0.1
```

Open [127.0.0.1:8321](http://127.0.0.1:8321/). Use `python3` if needed. With Node.js 20 or newer, `npm test` runs the inheritance, probability and hatch checks. GitHub Pages serves `main` from the repository root.

## How it works

- [genetics.js](genetics.js) calculates the four possible combinations and randomly samples each parent's contribution.
- [hatchery.js](hatchery.js) checks predictions, prevents duplicate hatches and tracks related dragons. [roster.js](roster.js) defines the 12 starting parents.
- [app.js](app.js) handles feedback, flower interactions and the local album. Saved names and dragons stay in this browser's local storage.
- [art.js](art.js) draws the dragons in SVG. [index.html](index.html) and [style.css](style.css) contain the scene and responsive layout. [hatchery.m4a](hatchery.m4a) is the original soundtrack. Sound starts on interaction and can be switched off.

## Credits

0day team · [Children in STEM](https://www.craftora.tech/hackathons/children-in-stem/) · Craftora x Teen Build

Project tools: Playwright for recording and browser checks, FFmpeg for video and audio, and AI assistance for code, illustrations, tests and documentation. No third-party game engine or dataset is required.

[MIT licence](LICENSE)
