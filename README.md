# Harness Complexity → Advance Sustainability

**Live page:** https://complexity-group.github.io/home/

An opening page for Complexity Group. Three living networks take turns behind the headline:

| Network | What it shows | Drawn as |
|---|---|---|
| Complexity Thinking | 52 complexity science terms, 108 connections | Neurons joined by axons |
| Social Challenges & Responses | 94 terms on food insecurity, poverty, forced migration, overconsumption, inequality, pollution, climate adaptation, sustainability, climate mitigation and grassroots innovations, 231 connections | People joined by social ties |
| Environmental Challenges | 33 terms on biodiversity loss, climate change and ecosystem degradation, 71 connections | Animals, plants, fungi and other organisms joined by roots and fungal threads |

The three share one structure where possible. The first 52 social terms have the same positions, colors and growth order as the 52 complexity terms, and the other 42 are placed among them. The environmental terms start from the positions of the first 33 complexity terms and spread out to fill the page. The matching positions are for design. They do not mean that the terms are equivalent.

- Each network starts with one term and grows to full size in about 25 seconds. The next network follows after 45 seconds. The rotation waits while someone explores, drags or has paused.
- Use the buttons at the top to choose a network.
- Choose a term in the network or the menu to read its definition and connections. The headline fades while someone explores.
- Find one of the shortest paths between two terms, highlight a group, zoom, pause or reset. Drag to turn the network.
- Networks appear at full size and still for people whose device is set to reduce motion.

To change the timing, edit `DRIFT`, `TURN`, `SIGNAL`, `FULL` (seconds to grow) and `HOLD` (seconds per network) in `app.js`.

The definitions are short introductions, and specialists in different fields may define some terms differently.

The drawings are metaphors, and the moving signals are not measurements. The connections show common relationships, not every possible one.

## Files

| File | What it is |
|---|---|
| `index.html` | The page and its headline |
| `terms-complexity.js`, `terms-society.js`, `terms-environment.js` | The terms, definitions, groups, colors and connections of each network |
| `app.js` | Draws the networks and rotates between them. It uses no outside libraries |
| `organisms.js` | The size and movement of the 21 kinds of organisms |
| `organisms/` | The pictures of the organisms, in a field guide style |
| `styles.css` | Type, colors and layout |

## How to cite

Complexity Group. (2026). *Harness Complexity → Advance Sustainability* [Interactive visualization]. https://complexity-group.github.io/home/

## Research methods disclosure

During the preparation of this page, Complexity Group used Claude (Claude Opus 5.6, Anthropic) to assist with choosing the terms and connections, drafting the definitions, designing the page layout and networks, and writing the HTML, CSS and JavaScript code. After using this tool, Complexity Group reviewed, edited, and validated all code and outputs and takes full responsibility for the final product.

## License

GNU General Public License v3.0. See `LICENSE`. The Newsreader and Manrope fonts are under the SIL Open Font License 1.1.
