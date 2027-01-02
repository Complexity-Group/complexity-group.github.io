# Harness Complexity → Accelerate Sustainability

**Live page:** https://www.complexitygroup.org/

The home page of Complexity Group. It opens with a living network behind the headline, followed by findings from the California dashboards, the projects with links to their own pages, who we are, about, our approach, why complexity matters, the global challenges, and how to get involved. Every section has the same space above it, set by `--gap` in `styles.css`.

The network shows Complexity Thinking: 59 complexity science terms in three groups with 128 connections, drawn as neurons joined by axons.

- It starts with one term and grows to full size in about 25 seconds.
- Choose a term in the network or the menu to read its definition and connections. The headline fades while someone explores.
- Find one of the shortest paths between two terms, view one category of terms, zoom, pause, or reset. Drag to turn the network.
- The network stops drawing while it is scrolled out of view. On a touch screen, swipe up or down to scroll and sideways to turn the network.
- The network appears at full size and still for people whose device is set to reduce motion.

To change the timing, edit `DRIFT`, `TURN`, `SIGNAL`, and `FULL` (seconds to grow) in `app.js`. `BEND` and `REACH` set how much the branches of each neuron move. `REST` is how many seconds a neuron rests after passing a signal on; a higher number makes the network calmer.

The definitions are short introductions, and specialists in different fields may define some terms differently.

The drawing is a metaphor, and the moving signals are not measurements. The connections show common relationships, not every possible one.

## Project list

Ten projects show at a time, and the rest scroll. `projects.js` sets the height of the list from its first ten rows.

## Adding a project

Copy one `<li>` in the projects list in `index.html`, then change its number, link, title, description, field, and activity. If the project has a new page, add its address to `sitemap.xml`. After changing a script or the style sheet, change the `?v=` value in `index.html` so that browsers load the new files.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: header and menu, headline, all sections, and the footer. To link a project to challenges, set `data-challenge` on its row to `economies`, `populations`, `thinking`, or several of them separated by spaces, and update the number of related projects under Global challenges |
| `photos/` | The photos in About and Approach, including the boards, and the team on the energy system page |
| `terms-complexity.js` | The terms, definitions, groups, colors, and connections of the network |
| `app.js` | Draws the opening network and the three small ones that take turns in Understanding complexity (their terms and places are at the end of the file). It uses no outside libraries |
| `contact/index.html` | The Contact page. The header and footer are repeated on every page, so change them on every page |
| `donate/index.html` | The Donate page. Its button leads to PayPal, where the payment takes place. It states that Complexity Group is a 501(c)(3) nonprofit |
| `green-stormwater-infrastructure/`, `ukraine-unpiloted-systems/`, `californias-energy-system/` | Pages of projects that have no site of their own, each at a short address: lowercase words joined by hyphens |
| `model-SOSIEL-algorithm/` | The page of the SOSIEL Algorithm, with its user guide and specifications in `docs/`. It has its own `styles.css`, the same as the SOSIEL Harvest Extension's, and its address matches that page's |
| `model-MGS-I-base/`, `model-MGS-I-social-identity/` | The pages of two studies of prosocial behavior that used the Multilevel Group Selection (MGS I) models, whose code is at [github.com/Multilevel-Group-Selection](https://github.com/Multilevel-Group-Selection). Both use the `styles.css` in `model-SOSIEL-algorithm/`, so change the `?v=` value in them too after changing it. Authors without a photo show their initials: to add one, put the photo in `photos/` and use an `<img>` as for Garry Sotnik |
| `about/`, `programs/`, `website/`, `database-childrens-books-advancing-complexity-thinking/` | Lead earlier addresses to their new places |
| `privacy/index.html` | The Privacy page: what Google Analytics collects, a button to turn it off, and how long data is kept (newsletter details in Mailchimp until unsubscribed, sales data for accounting). Change its Updated date when you edit it |
| `analytics.js` | Counts visits with Google Analytics, on this site and in the tools. It is left out of No-Look Hoops on purpose, because that game is for children. Set `ID` to the Measurement ID. Visitors in Europe are asked first |
| `404.html` | Shown at addresses that do not exist |
| `photos/energy-history.jpg` | The picture on the energy system page. That page also shows the timeline and the map from their own repositories, so changes there appear on it |
| `sitemap.xml` | Lists the pages and tools for search engines. Add a line for each new one |
| `robots.txt` | Lets search engines read the whole site and points them to the sitemap |
| `newsletter/index.html` | The Newsletter page. Its form sends the entry to the Mailchimp list. The newsletter is quarterly |
| `newsletter/thank-you/index.html` | Shown after a signup, once its address is set as the thank-you page in Mailchimp |
| `share.jpg` | The picture shown when someone shares a link to the site. The pages name its full address, so change that if the site moves |
| `projects.js` | Filters the projects, shows ten at a time in a scrolling list, and shows a project's description beside the list: the first project's, until someone points at another |
| `more.js` | Folds some of the home page on phones, behind Show buttons |
| `logo.svg` | The Complexity Group symbol, used in the header |
| `icon.svg`, `icon.png` | The symbol without its ring, used as the browser tab icon. The PNG is for browsers that do not support SVG icons |
| `favicon.ico` | The same symbol, which browsers use on any page of the site that does not name an icon |
| `styles.css` | Type, colors, and layout |

## How to cite

Complexity Group. (2026). *Harness Complexity → Accelerate Sustainability* [Interactive visualization]. https://www.complexitygroup.org/

## Acknowledgements

Complexity Group used Claude (Opus 5.6, Anthropic) to create the current 2.0 version of the webpage.

## License

GNU General Public License v3.0. See `LICENSE`. The Newsreader and Manrope fonts are under the SIL Open Font License 1.1.

The Complexity Group name and logo (`logo.svg`, `icon.svg`, `icon.png` and `favicon.ico`) are not covered by this license and may not be used without permission.

The photos in Approach are from Unsplash, under the [Unsplash License](https://unsplash.com/license): `paths.jpg` by [Jens Lelie](https://unsplash.com/photos/two-roads-between-trees-u0vgcIOQG08), `riverbank.jpg` by [The Tampa Bay Estuary Program](https://unsplash.com/photos/a-group-of-people-standing-next-to-a-river-CxL29J-aM5E), and `greenhouse.jpg` by [Luba Glazunova](https://unsplash.com/photos/adults-and-children-crafting-at-tables-with-plants-ukTZrFNqCXU).
