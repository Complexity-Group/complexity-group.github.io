# Harness Complexity → Advance Sustainability

**Live page:** https://complexity-group.github.io/website/

The home page of Complexity Group. It opens with three living networks behind the headline, followed by a list of projects that links to each project's own page.

The three networks take turns:

| Network | What it shows | Drawn as |
|---|---|---|
| Complexity Thinking | 52 complexity science terms in three groups, 108 connections | Neurons joined by axons |
| Social Challenges, Responses, & Interventions | 94 terms on food insecurity, poverty, forced migration, overconsumption, inequality, pollution, climate adaptation, sustainability, climate mitigation and grassroots innovations, in three groups, 231 connections | People joined by social ties |
| Environmental Challenges, Responses, & Interventions | 33 terms on climate change, pollution, biodiversity loss and resource depletion, 71 connections | Animals, plants, fungi and other organisms joined by roots and fungal threads |

The three share one structure where possible. The first 52 social terms have the same positions and growth order as the 52 complexity terms, and the other 42 are placed among them. The environmental terms start from the positions of the first 33 complexity terms and spread out to fill the page. The matching positions are for design. They do not mean that the terms are equivalent.

- Each network starts with one term and grows to full size in about 25 seconds. The next network follows after 45 seconds. The rotation waits while someone explores, drags or has paused.
- Use the buttons at the top to choose a network.
- Choose a term in the network or the menu to read its definition and connections. The headline fades while someone explores.
- Find one of the shortest paths between two terms, highlight a group, zoom, pause or reset. Drag to turn the network.
- The networks stop drawing while they are scrolled out of view. On a touch screen, swipe up or down to scroll and sideways to turn the network.
- Networks appear at full size and still for people whose device is set to reduce motion.

To change the timing, edit `DRIFT`, `TURN`, `SIGNAL`, `FULL` (seconds to grow) and `HOLD` (seconds per network) in `app.js`.

The definitions are short introductions, and specialists in different fields may define some terms differently.

The drawings are metaphors, and the moving signals are not measurements. The connections show common relationships, not every possible one.

## Adding a project

Copy one `<li>` in the projects list in `index.html`, then change its number, link, title, description, field and activity. After changing a script or the style sheet, change the `?v=` value in `index.html` so that browsers load the new files.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: header and menu, headline, and the list of projects |
| `terms-complexity.js`, `terms-society.js`, `terms-environment.js` | The terms, definitions, groups, colors and connections of each network |
| `app.js` | Draws the networks and rotates between them. It uses no outside libraries |
| `contact/index.html` | The Contact page. The header is repeated here, so change the menu in both pages |
| `projects.js` | Shows a project's description beside the list when someone points at it |
| `logo.svg` | The Complexity Group symbol, used in the header |
| `icon.svg`, `icon.png` | The symbol without its ring, used as the browser tab icon. The PNG is for browsers that do not support SVG icons |
| `organisms.js` | The size and movement of the 21 kinds of organisms |
| `organisms/` | The pictures of the organisms, in a field guide style |
| `styles.css` | Type, colors and layout |

## How to cite

Complexity Group. (2026). *Harness Complexity → Advance Sustainability* [Interactive visualization]. https://complexity-group.github.io/website/

## Research methods disclosure

During the preparation of this page, Complexity Group used Claude (Claude Opus 5.6, Anthropic) to assist with choosing the terms and connections, drafting the definitions, designing the page layout and networks, and writing the HTML, CSS and JavaScript code. After using this tool, Complexity Group reviewed, edited, and validated all code and outputs and takes full responsibility for the final product.

## License

GNU General Public License v3.0. See `LICENSE`. The Newsreader and Manrope fonts are under the SIL Open Font License 1.1.

The Complexity Group name and logo (`logo.svg`, `icon.svg` and `icon.png`) are not covered by this license and may not be used without permission.
