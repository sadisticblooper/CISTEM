<p align="center"><img src="docs/logo.png" width="104" alt="Blue hatchling"></p>

# Dragon Genetics Lab

**Can two blue dragons hatch a green baby?** Ember and Willow both have blue scales, but their babies can be green. Look at the letters under each parent to figure out why.

An interactive experiment for children aged 6–12, built for [Children in STEM](https://www.craftora.tech/hackathons/children-in-stem/). Children predict what a dragon will look like, hatch it, and follow each inherited letter back to its parent.

[Watch the captioned demo (58 seconds)](docs/CISTEM-demo.mp4) · [Run locally](#run-locally) · [How the odds work](#how-the-odds-work)

![Ember and Willow in the hatchery with their traits lined up below them](docs/01-hatchery.jpg)

## Try the experiment

1. **Compare the parents.** Start with Ember and Willow. Tap **Body colour** to see which letters each can pass on. Tap a dragon to choose from 12 parents.
2. **Predict all seven traits.** Choose colour, horns, spots, wings, tail spikes, breath and size. Use **Gene guide** if a letter is unfamiliar.
3. **Hatch the egg.** Open any trait in the result to see which letter came from each parent. The shaded boxes show all the ways to get that pair.
4. **Test your idea again.** Name and save your baby, then select **Hatch a sibling**. Compare them in **Family album**. Which features changed? Which stayed the same?

| Make a prediction | Meet the hatchling |
| --- | --- |
| ![Seven choices with probabilities](docs/02-predictions.jpg) | ![Naming a hatchling and examining its genes](docs/03-hatchling.jpg) |

## How the odds work

For each trait, the baby gets one randomly chosen copy from each parent. Ember and Willow both carry `Bb`. In this model, one `B` is enough for blue scales. Green scales need two `b` copies.

| Ember ↓ / Willow → | B | b |
| --- | --- | --- |
| **B** | BB · blue | Bb · blue |
| **b** | Bb · blue | bb · green |

One of four equally likely combinations is green. **Every egg has a fresh 25% chance** with these parents. Four eggs could all be blue. Try recording the colours of ten siblings and compare your results with a friend’s.

The seven traits use a simplified model of independent inheritance. The prediction score counts matches with the inherited traits. Bonus looks such as a crown or golden scales are fictional and scored separately from the artwork: they never change a guess. Real traits can involve many genes and the environment.

## Run locally

Use a modern browser and Python 3. No build, package installation or API key is required. Serve the folder over HTTP so the browser can load JavaScript modules.

```sh
git clone https://github.com/sadisticblooper/CISTEM.git
cd CISTEM
python -m http.server 8317 --bind 127.0.0.1
```

Open [localhost:8317](http://localhost:8317/). Use `python3` instead of `python` if needed. If you downloaded a ZIP, extract it and run the server from the folder containing `index.html`.

**Tests:** with Node.js 20+ installed, run `npm test`. The tests check dominant and recessive outcomes, Punnett squares, parent-to-baby inheritance and bonus appearances.

**Hosting:** the app is static and uses relative paths. On a repository eligible for GitHub Pages, choose **Settings → Pages → Deploy from a branch → main → / (root)**, then save. GitHub shows the site URL after the first deployment.

## Inside the lab

- [genetics.js](genetics.js) calculates inheritance, visible traits and the four possible letter pairs.
- [roster.js](roster.js) defines the parents; [art.js](art.js) draws the dragons in SVG.
- [app.js](app.js) manages predictions, sound, charts and the family album. [index.html](index.html) and [style.css](style.css) define the interface.

Names and saved hatchlings stay in the current browser’s local storage. No account or external service is needed to play. Sound can be switched off and the interface respects reduced-motion preferences.

## Credits

Created for Craftora × Teen Build. AI assistance was used for brainstorming, code, SVG illustration, testing, documentation and demo production. The demo records the running app using Playwright and includes original synthesised music. The project uses no external datasets or runtime libraries.

Code licensed under [MIT](LICENSE).
