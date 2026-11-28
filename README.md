# Participatory Research Game

A five-minute, mobile-first role-play about community-engaged research.
Play it at https://kmashraful.github.io/participatoryresearchgame/.

You lead a participatory research project with a rural community whose water quality is declining because of upstream industry.
You make one decision for each of the five domains in the Duea et al. (2022) framework.
Each decision shifts four measures: Trust, Impact, Resources, and Alignment.
A bonus question from your own discipline can lift your weakest measure.
At the end you get an overall score, a partnership profile, and a question to discuss with the person next to you.
The game names its source framework only on the final screen.

Framework: Duea, S. R., Zimmerman, E. B., Vaughn, L. M., Dias, S., & Harris, J. (2022). A Guide to Selecting Participatory Research Methods Based on Project and Partnership Goals. *Journal of Participatory Research Methods, 3*(1). https://doi.org/10.35844/001c.32605

## How the game works

| Element | Description |
| --- | --- |
| Disciplines | Natural Resources, Geography, Forestry, or Engineering. Your discipline sets the perspective you read at each goal and decides your bonus question. It does not change any goal's outcome. |
| Goals | 1. Engagement and Capacity Building: building trust with skeptical community members. 2. Exploration and Visioning: balancing competing priorities. 3. Visual and Narrative: choosing how to collect data. 4. Mobilization: deciding how to act on the evidence. 5. Evaluation: deciding who defines success. |
| Measures | Trust, Impact, Resources, and Alignment start at 50 and stay between 0 and 100. |
| After each choice | The outcome, the change in each measure, and the main concept behind your choice. |
| Bonus question | One per discipline, with answers worth 0, 5, or 10 points. The points go to your weakest measure. |
| Profiles | Co-creator, All-in partner, Pragmatist, or Outside expert, calculated from your final measures. |
| Score | The average of the four measures. The highest possible score is 88. |

## Running it

Open `index.html` in any modern browser.
There is no build step, no dependency, and no server requirement.
Nothing is collected or sent anywhere.
Progress is saved only in your own browser, so a locked phone or a reload does not lose your place.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | Page shell |
| `css/styles.css` | Design tokens and component styles |
| `js/content.js` | All scenario text, choices, effects, bonus questions, profiles, and discussion questions |
| `js/app.js` | Painting framings, game state, screens, and navigation |
| `assets/valley.webp` | The ink-and-wash painting shown on every screen |
| `DESIGN.md` | The design specification and the reasoning behind each decision |

To change the story, edit `js/content.js`.
Its header comment explains the rules for adding choices, roles, or methods.

## License

MIT License. See `LICENSE`.
