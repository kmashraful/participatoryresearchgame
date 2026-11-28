# Design Specification: Participatory Research Simulator, Conference Edition

This document records how the game was redesigned for a talk at the Oregon State University Engagement Conference.
It covers the audience, the sources, every design decision, and the reason behind each one.
The code in this repository implements this document.
When the two disagree, update one of them so they match again.

Revision 2 (2026-11-27) replaced the vector scenes with the author's ink-and-wash painting.
It also moved the measures onto a glass panel over the painting, added a discipline bonus question, put the overall score first on the ending, and held back the source paper until the end.

## 1. The job of the design

The audience is researchers, faculty, and some students attending a talk.
About 90 percent of them will play on a phone after scanning a QR code from a slide.
They are not a class, and they are not graded.
They will give the game a few minutes of attention between parts of a talk.

The design has one job.
It must take a person from scanning the QR code to the first decision in under fifteen seconds.
It must then end with one memorable number and one question worth discussing with a neighbor.

Every decision below serves that job.

## 2. Sources

| Source | Location | What it contributed |
| --- | --- | --- |
| Painting | `DesignandUI/Misty Japanese Mountain Valley Waterscape.png` (outside the repo); a cropped WebP ships as `assets/valley.webp` | The artwork on every screen. It keeps the earlier scene's layout: three peaks, a village on the left, a factory upstream on the right, and a winding river between them. |
| Painting style guide | `DesignandUI/japanese_landscape_design_style.md` (outside the repo) | The painting's palette, its arch frame, and its rules: muted mineral colors, mist for depth, no gloss, no added motifs. |
| Mood board | `DesignandUI/design_insp_and_color_palette.jpg` (outside the repo) | The arch-topped mobile card, spaced small-caps labels, italic titles, and pill buttons near the bottom. |
| UI style guide | `DesignandUI/UI_components.png` (outside the repo) | Soft clay components: mint primary, warm off-white surface, pill buttons, chips, tabs, alerts, layered elevation, and a focus ring. Its printed hex labels are garbled, so every color was sampled from the pixels instead. |
| Previous deck | `DesignandUI/presentation_old.pptx` (outside the repo) | The classroom format: groups of four or five, ten minutes of play, scores written down, and a show of hands by score. |
| Framework paper | Duea et al. (2022), https://doi.org/10.35844/001c.32605 | Exact domain names and the methods listed in Tables 1 to 5. Read on 2026-11-27. |

## 3. What changed from the classroom version

| Aspect | Classroom version | Conference version | Reason |
| --- | --- | --- | --- |
| Setting | Groups, 30 minutes, facilitator-led | Individuals on phones inside a talk, about 5 minutes | Audience brief |
| Layout | Desktop card, hover effects | Mobile-first single column, thumb-zone actions, no hover dependence | 90 percent phone use |
| Artwork | None | One ink-and-wash painting, framed differently on each screen | Gives each goal a place in the valley |
| Measures | A row of four purple tiles | Four meters on a frosted glass panel over the painting | The measures sit inside the story's world |
| Domain names | Paraphrased (for example "Mobilization for Change") | The paper's exact names | A research audience will check them |
| Source | Named on the first screen | Revealed only on the final screen | The reveal lands after people have felt the five goals |
| Choice order | The conventional option was always choice A | The conventional option moves between positions | Researchers spot a fixed pattern by the second round |
| Choosing | One tap committed the choice | Tap to select, then a separate commit button | Prevents accidental commits while scrolling |
| After each choice | Outcome text only | Outcome, animated stat changes, and the main concept behind the choice | Gives researchers something new to learn |
| Extra question | None | One bonus question per discipline, worth 0, 5, or 10 points to the weakest measure | Rewards critical thinking about one's own field |
| Ending | A score and seven questions | The overall score first, then the profile, trends, a neighbor question, and the reveal | Peak-End Rule and a talk-friendly debrief |
| Icons | Emoji | SVG line icons | Emoji render differently on every phone and cannot be styled |
| Accessibility | Role cards were not keyboard reachable | Native radio inputs and buttons, visible focus, live regions, reduced-motion support | WCAG 2.1 AA |
| Interruptions | A reload lost all progress | Progress is saved on the device and offered back on return | Phones lock and people switch apps during talks |

The scenario text, the choice text, the outcomes, the role perspectives, and the stat effects are the author's original content.
They are unchanged, apart from the choice order, the domain names, and one added article ("Help the community").

## 4. Experience flow

```
Scan QR ─► Welcome ─► Discipline ─► Goal 1 ... Goal 5 ─► Bonus ─► Score and profile
                                    │                    │
                                    └─ each: Situation ─► Outcome
                                                         └─ Question ─► Result
```

The game has fourteen screens: Welcome, Discipline, five Situation screens, five Outcome screens, the bonus Question and its Result, and the ending.
Each screen asks for one decision or shows one result.
The primary action always sits in a bar fixed to the bottom of the screen, inside the thumb zone.

### 4.1 Welcome

```
┌──────────────────────────────┐
│   ╭──────────────────────╮   │
│  │  the whole valley:     │  │  the painting, the focal point
│  │  village, river,       │  │
│  │  factory, three peaks  │  │
│  └────────────────────────┘  │
│  Participatory Research      │  italic serif, burgundy
│  Simulator                   │
│  Lead a community water...   │  one-sentence premise
│  ▸ How it works              │  disclosure, closed by default
├──────────────────────────────┤
│  [   Choose your discipline ]│  fixed bottom bar
└──────────────────────────────┘
```

The landing has no eyebrow and no info pills, at the author's request; the title and premise carry it.
If a saved game exists, a banner offers to continue, with "Start a new game instead" as a text link.
The welcome screen never names the source paper.

### 4.2 Discipline

Four full-width radio cards, each with an icon, the discipline name, and its lens in one line.
The page says the discipline also decides the bonus question.
A short block below explains the four measures and their starting value of 50.
Until a discipline is selected, the disabled button reads "Pick a discipline to start".

### 4.3 Situation (one per goal)

```
┌──────────────────────────────┐
│ ▬▬▬ ▬▬▬ ▭▭▭ ▭▭▭ ▭▭▭  Goal 2/5 │  segmented progress
│   ╭──────────────────────╮   │
│  │ painting, framed on    │  │
│  │ this goal's place      │  │
│  │ ┌ glass ─────────────┐ │  │  the four measures on frosted glass
│  │ │ Trust 65  Impact 55│ │  │
│  │ │ Res   45  Align  70│ │  │
│  │ └────────────────────┘ │  │
│  └────────────────────────┘  │
│  EXPLORATION AND VISIONING   │  eyebrow
│  Whose questions?            │  italic serif title
│  Context, then situation     │
│  ┌ Your lens: Geography ───┐ │  lens card
│  What do you do?             │
│  ( ) Choice A                │  radio cards, at least 64 px tall
│  ( ) Choice B                │
│  ( ) Choice C                │
├──────────────────────────────┤
│  [ Pick a choice to continue]│  becomes "Commit to this choice"
└──────────────────────────────┘
```

### 4.4 Outcome (one per goal)

The same part of the painting stays on screen, so the player knows they are still at the same goal.
The glass panel now shows each measure's change, and the fills animate from the old value to the new one.
Below it come a recap of the choice and the outcome text.
A status alert appears only when a measure falls to 25 or below.
A "Main concept" card names the method behind the choice and lists the methods for that goal as chips.
The bottom button reads "Next: Goal 3 of 5", or "Next: your bonus question" after Goal 5.

### 4.5 Bonus question and result

The bonus screen frames the far bank of the river.
The glass panel flags the weakest measure with a ring, a target icon, and the word "Weakest".
A card under the question states the stakes: which measure is weakest, its value, and that a strong answer adds up to 10 points to it.
The card also warns the player to think before picking the answer that sounds best.

The result screen shows the points earned, the measure they went to, and why the chosen answer scored as it did.
A closed disclosure explains the other two answers and their points.

### 4.6 Ending

```
┌──────────────────────────────┐
│   ╭──────────────────────╮   │
│  │ ┌ glass ─────────────┐ │  │
│  │ │   OVERALL SCORE    │ │  │
│  │ │        75          │ │  │  96 px serif, counts up from 0
│  │ │    out of 100      │ │  │
│  │ └────────────────────┘ │  │
│  └────────────────────────┘  │
│  YOUR PARTNERSHIP PROFILE    │
│  All-in partner              │
│  Summary, discipline, bonus  │
│  How your measures moved     │  four small-multiple sparklines
│  ┌ Turn to someone near you ┐│  featured question
│  Your path (5 goals + bonus) │
│  ▸ More questions to discuss │
│  ▸ How your score and        │
│    profile work              │
│  ┌ Where the five goals ────┐│  the reveal: Duea et al. (2022)
│  │ come from               ││
├──────────────────────────────┤
│ [Share]  [ Play again      ] │
└──────────────────────────────┘
```

The score is the single focal point.
It sits where the artwork sits on every other screen, so the eye goes there first.
The page does not state the highest possible score; the presenter reveals it during the reflection.

## 5. Visual language

### 5.1 The motif: an arched window onto one valley

The painting and the mood board both frame the landscape in an arch.
The game keeps that arch as its single repeated shape.
Nothing else in the interface uses decorative shapes.

### 5.1a Brush calligraphy

The cream background carries a large brush-written 参加 ("sanka", participate) in the Yuji Boku face, at 9 percent opacity in warm ink brown.
It is set vertically and pushed off the bottom-right corner, so only part of it shows.
It sits above the background and below all content, so cards and text cover it.
On wide screens it stays inside the centered card.
It is decorative, hidden from screen readers, and the font request is subset to those two glyphs.

### 5.2 One painting, many framings

Every screen uses the same painting, `assets/valley.webp`.
It was cropped to the painted arch (1608 by 818 px) and compressed from 3.2 MB to 251 KB, which matters on conference Wi-Fi.
The page preloads it, so later screens draw it from cache.

Each screen frames a different part of the valley, like a camera panning across one scroll.
`ART` in `js/app.js` defines each frame as a focal point and a zoom.
The code centers the focal point and clamps the frame to the painting's edges.

| Screen | Frame | Why there |
| --- | --- | --- |
| Welcome | The whole valley | Sets the place before the story starts |
| Goal 1, Engagement and Capacity Building | The village | The first meeting happens with the community |
| Goal 2, Exploration and Visioning | Misty hills | Visioning is about the wider view |
| Goal 3, Visual and Narrative | The river | Data collection is about the water itself |
| Goal 4, Mobilization | The factory | Acting on evidence means facing the source |
| Goal 5, Evaluation | The wide valley | Evaluation looks back over everything |
| Bonus | The far bank and its forest | A different vantage for a discipline's own question |
| Ending | The peaks above the valley | Open sky behind the score |

On arrival, the painting settles from 105 percent scale to 100 percent over 1.4 seconds.
Reduced-motion settings turn this off.
The painting is decorative and carries an empty `alt`; the text on each screen carries all the information.

### 5.3 Liquid glass

The measures and the ending score sit on a frosted panel over the painting.
The panel uses a cream tint at 58 percent opacity, so it stays in the UI's paper palette rather than turning grey or blue.
A backdrop blur of 18 px, with saturation at 150 percent and brightness at 106 percent, softens the painting behind it.
A bright one-pixel rim along the top edge and a soft-light radial highlight make it read as curved glass.
An inner glow lifts the bottom edge.

Text on the panel is ink (`#26302b`) on a light, blurred field, so contrast stays high.
Browsers without backdrop blur get a solid cream panel at 94 percent opacity, so text never sits on raw paint.

### 5.4 Color tokens

Colors were sampled from the images with `PIL` median-cut quantization and point sampling.
Contrast ratios are WCAG 2.x values, computed rather than estimated.

| Token | Hex | Source | Use | Contrast |
| --- | --- | --- | --- | --- |
| `--backdrop` | `#a8707a` | Author's request | Plain light burgundy behind the app on wide screens | n/a |
| `--bg` | `#f3ebdf` | Style guide surface, warmed | App background | n/a |
| `--surface` | `#fdf8ef` | Mood board cream | Cards, choice cards | n/a |
| `--washi` | `#f1e4cb` | Painting's paper | Shown behind the painting while it loads | n/a |
| `--glass-tint` | `rgba(253, 248, 239, 0.58)` | Surface cream | Glass panels | n/a |
| `--sunken` | `#ebe2d4` | Style guide inset track | Pills, disabled button | n/a |
| `--ink` | `#26302b` | Mood board deep pine | Body text, headings | 12.9:1 on surface |
| `--ink-2` | `#56615b` | Pine mixed toward sage | Secondary text | 6.1:1 on surface |
| `--accent-text` | `#9c4a3a` | Terracotta, darkened | Italic titles, eyebrows | 5.8:1 on surface |
| `--mint` | `#b5e0ca` | Style guide primary | Primary button fill | Ink on mint 9.4:1 |
| `--mint-deep` | `#2f7d61` | Mint, deepened | Selected borders, weakest-measure ring | 4.7:1 on surface |
| `--focus` | `#1f6b55` | Style guide focus ring, deepened | 3 px focus ring with a mint halo | 5.4:1 on bg |
| `--line` | `#8e8372` | Style guide border, darkened | Radio rings, secondary button border | 3.5:1 on surface |
| `--warn` | `#efdc94` | Style guide warning alert | Low-measure alert, with icon and text | Ink on it 10.0:1 |
| `--critical` | `#eaa59e` | Style guide error alert | Critical-measure alert, with icon and text | Ink on it 6.7:1 |

The wide-screen backdrop was a peach-to-terracotta gradient in revision 1.
It is now plain light burgundy, at the author's request, after a baby pink read as too pink.
On phones the app fills the screen, so the backdrop does not show.

### 5.5 Chart colors (ColorBrewer)

The meters and the ending sparklines are charts, so they follow the author's ColorBrewer rules in `~/.claude/dataviz/brewer-palette.md`.

| Element | Palette | Hex | Note |
| --- | --- | --- | --- |
| Meter fill, sparkline line | Greens, step 7 | `#238b45` | 4.1:1 against the surface |
| Meter track | Greens, step 3 | `#c7e9c0` | A lighter step of the same ramp |
| Increase mark | PiYG, green pole | `#4d9221` | Always paired with an up arrow and a plus sign |
| Decrease mark | PiYG, pink pole | `#c51b7d` | Always paired with a down arrow and a minus sign |

All four measures share one hue, because each meter is its own labeled chart.
Each sparkline is a single series, so it has no legend; its title names the measure.
Values and labels use text inks, never the series color.
Change is never shown by color alone.

### 5.6 Typography

| Role | Font | Size and line height (mobile) | Weight |
| --- | --- | --- | --- |
| Overall score | Fraunces | 96 / 96 px (76 px under 360 px wide) | 600 |
| Display (game title) | Fraunces italic, the scene-title style, in backdrop burgundy `#a8707a` (3.4:1, AA for large text) | 34 / 38 px | 500 |
| Profile name | Fraunces italic | 40 / 43 px | 600 |
| Scene title | Fraunces italic | 26 / 31 px | 500 |
| Section heading | Inter | 18 / 24 px | 600 |
| Body | Inter | 17 / 26 px | 400 |
| Secondary | Inter | 15 / 22 px | 400 |
| Eyebrow | Inter, uppercase, 0.12em tracking | 13 / 16 px | 600 |

Fraunces loads with its `SOFT` axis at 50 and its `WONK` axis at 0.
The default "wonky" italic joined the double l in "All-in" into an unreadable shape, so the axis stays off.
Inter matches the neutral grotesk in the style guide.
Both load from Google Fonts with `display=swap`, and system fonts take over if the request fails.
Body text never drops below 15 px, and the page never disables zoom.

### 5.7 Space, shape, elevation, and motion

| Token group | Values |
| --- | --- |
| Spacing | 4, 8, 12, 16, 24, 32, 48 px |
| Radius | 12 px (chips), 20 px (cards), 22 px (glass), 999 px (pills), elliptical arch top on the painting |
| Elevation 1 | Cards: a 1 px inner highlight plus two soft warm shadows |
| Elevation 2 | The selected choice and the talk card |
| Pressed | Inner shadow, with no change in size |
| Motion | 120 ms press, 240 ms state change, 600 ms meter fill, 1.1 s score count-up, 1.4 s painting settle |

With `prefers-reduced-motion: reduce`, every transition becomes instant, the painting does not settle, and the score appears without counting.

## 6. Components

| Component | Style guide element | Behavior |
| --- | --- | --- |
| Primary button | "Primary Action" | Mint pill, at least 52 px tall, full width in the bottom bar |
| Secondary button | Outlined pill | Surface pill with a line border |
| Disabled button | "Disabled" | Sunken fill, muted text, native `disabled`, and a label that says what to do |
| Choice card | Card | Native radio input inside a label; selected state adds a mint tint, a deep mint border, and a check. The script also sets `is-selected`, so browsers without CSS `:has()` still show the selection |
| Discipline card | Card | Same radio pattern, with an SVG icon |
| Glass panel | Card, level 2, made translucent | Holds the meters on goal, outcome, and bonus screens, and the score on the ending |
| Progress | Underline tabs | Five segments; done, current, and upcoming differ in fill and height |
| Meter | Tab track | Greens fill on a Greens track, value printed beside the label |
| Change mark | Chips | Arrow icon and signed number, or "No change" |
| Weakest flag | Selected chip | Ring, target icon, and the word "Weakest" |
| Points badge | Chips | 10 points: mint fill. 5 points: mint tint with a ring. 0 points: sunken fill |
| Method chip | "Selected" chip | Lists the goal's methods; the match gets a check and a mint fill |
| Alert | Warning and Error alerts | Shown only when a measure reaches 25 or below; icon plus text |
| Disclosure | Not in the guide | Native `details` and `summary`, 52 px tall |

## 7. Content

### 7.1 Domain names

The code uses the paper's names: Engagement and Capacity Building, Exploration and Visioning, Visual and Narrative, Mobilization, and Evaluation.
They appear as eyebrows during play, without naming the paper.

The paper groups methods by partnership goal, not by project stage.
It says the domains overlap and never describes them as a cycle or a feedback loop.
The reveal card on the ending says so.
The diagram in the old deck draws a feedback loop, so that slide needs the same correction.

### 7.2 Main concepts, and the reveal

After each choice, a "Main concept" card names the method behind it, such as "a CBPR community advisory board, a core Engagement and Capacity Building method".
No text during play says "the paper", and no screen before the ending names Duea et al.
The page's meta description leaves the source out too.

The ending closes with "Where the five goals come from".
It lists the five goals, explains that every main concept came from one guide, and gives the full citation and link.
The reveal sits last, so it lands after people have worked through the goals themselves.

| Goal | Choice | Main concept shown |
| --- | --- | --- |
| 1 | Advisory board with decision-making power | CBPR community advisory board (CAB) |
| 1 | Ask them to share first | Listening first; structured listening sessions return under Exploration and Visioning |
| 2 | Visioning session for common ground | Close to future search and world café |
| 3 | Photovoice | Photovoice |
| 3 | Technical monitoring plus oral histories | Oral histories as storytelling |
| 4 | Present findings to local government together | Serves policy change, a central aim of Mobilization |
| 4 | Public awareness campaign | Close to boot camp translation |
| 5 | Co-create evaluation criteria | Participatory evaluation |
| 5 | Storytelling circle about the journey | Close to ripple effects mapping |

The conventional options say plainly that they are not participatory methods.

### 7.3 Choice order

The conventional option sits at position 2, 3, 1, 2, and 3 across the five goals.
The order is fixed, not random, so a presenter can still ask the room "who chose B at Goal 2?"

### 7.4 The bonus question

After Goal 5, each discipline gets its own question with three answers worth 0, 5, and 10 points.
The points go to whichever measure is lowest at that moment.
Ties go to the first measure in the order Trust, Impact, Resources, Alignment.

Each question is built so the answer that sounds best to an engaged audience is a trap.
The trap sounds open, rigorous, respectful, or green, but hides a cost.
The 10-point answer sits in a different position for different disciplines.

| Discipline | Question | 0 points (the trap) | 5 points | 10 points |
| --- | --- | --- | --- | --- |
| Natural Resources | A unanimous vote | Proceed, because the board is the community's voice | Visit the absent families and report back | Ask the board how to reach absent members, and fund it |
| Geography | Whose map is it? | Publish the full map as open data | Keep everything on university servers | Let residents choose which layers to share, generalize, or withhold |
| Forestry | A generous offer | Accept the company's tree buffer | Decline on the community's behalf | Bring the offer to the board with an independent account |
| Engineering | Within limits | Report compliance as the objective answer | Recommend home filters | Sample during storms and test for unlisted compounds |

The result screen explains why the chosen answer scored as it did, and a disclosure explains the other two.

### 7.5 Profiles and score

The ending names a profile, calculated from the final measures after the bonus.
The first rule that matches wins.

| Profile | Rule |
| --- | --- |
| Co-creator | Trust and Alignment at least 80, Resources at least 15 |
| All-in partner | Trust and Alignment at least 80, Resources below 15 |
| Pragmatist | Trust 45 or more, not in the two above |
| Outside expert | Trust below 45 |

The thresholds were calibrated by simulating all 243 paths, then rerun with each bonus value.

| Bonus earned | Co-creator | All-in partner | Pragmatist | Outside expert | Best score |
| --- | --- | --- | --- | --- | --- |
| 0 points | 55 | 41 | 99 | 48 | 85 |
| 5 points | 66 | 30 | 105 | 42 | 86 |
| 10 points | 78 | 18 | 110 | 37 | 88 |

The 32 paths with no conventional choice matter most, because an engagement audience will mostly play them.
With a 0-point bonus, 28 of those 32 end as All-in partners.
With a 10-point bonus, they split evenly, 16 and 16.
Thinking critically about one's own discipline is what rescues the budget.

The overall score is the mean of the four measures.
The highest possible score is 88.
Exactly one goal path reaches it, and it also needs the 10-point bonus.
That path takes the conventional option at Goal 3 and, at the other four goals, asks the community to share first, runs the visioning session, presents to local government together, and co-creates the evaluation criteria.
No path reaches 100.

### 7.6 Discussion questions

Each profile features one question for the player to discuss with a neighbor.
It sits below the measure trends on the ending.
The seven general questions were rewritten for researchers and placed in a closed disclosure.

## 8. Accessibility and mobile behavior

| Requirement | Implementation |
| --- | --- |
| Touch targets | Every control is at least 48 px tall, with at least 8 px between targets |
| Thumb zone | The primary action sits in a fixed bottom bar that respects `env(safe-area-inset-bottom)` |
| Small screens | Works from 320 px wide with no horizontal scroll; bottom-bar icons hide under 360 px so labels stay on one line |
| Large screens and projectors | A centered column of at most 520 px, on the plain light burgundy backdrop |
| Semantics | Native `button`, radio `input`, `details`, and heading order on every screen |
| Focus | 3 px pine ring with a mint halo; focus moves to each new screen's heading |
| Screen readers | Stat changes are announced through a polite live region; the score heading carries its full value as an `aria-label` while the number counts up |
| Glass legibility | Ink text on a light blurred field; a solid fallback where blur is unsupported |
| Color independence | Arrows, signs, labels, rings, and segment heights carry meaning beside color |
| Motion | All motion respects `prefers-reduced-motion` |
| Theme | One light theme, set with `color-scheme: light` |
| Interruptions | State is saved to `localStorage` after each step, inside `try` and `catch` |
| Privacy | Nothing leaves the device; there is no analytics and no sign-in |

Tested in headless Chrome at 320, 390, and 1280 px wide, through complete games with both a 10-point and a 0-point bonus.
Not yet tested on a physical iPhone or Android phone, with a screen reader, or with reduced motion enabled.

## 9. Laws of UX applied

| Decision | Law |
| --- | --- |
| One decision per screen | Hick's Law, Cognitive Load |
| Primary action in a large bottom bar | Fitts's Law |
| Tap to select, then commit | Error prevention from Fitts's Law and Tesler's Law |
| Five-segment progress and "Goal 2 of 5" | Goal-Gradient Effect, Zeigarnik Effect |
| Measures on the painting instead of a separate strip | Law of Common Region, Cognitive Load |
| Weakest measure flagged before the bonus question | Paradox of the Active User: guidance at the moment it is needed |
| Overall score as the single focal point at the end | Peak-End Rule, Von Restorff Effect |
| Source revealed last | Serial Position Effect: the last item is remembered |
| Neighbor question below the trends, other questions folded away | Choice Overload |
| One painting and one arch across every screen | Law of Similarity, Prägnanz |
| Meter changes within 600 ms of committing | Doherty Threshold |

## 10. Technical structure

```
index.html            page shell, font links, image preload, script tags
css/styles.css        tokens, glass, and component styles
js/content.js         roles, goals, choices, main concepts, bonus questions, profiles
js/app.js             painting frames, state, rendering, storage, sharing
assets/valley.webp    the painting, cropped to its arch (251 KB)
assets/favicon.svg    arch icon in the painting's palette
DESIGN.md             this document
```

The site has no build step and no dependencies.
It runs from GitHub Pages and also from a double-clicked local file.
The scripts are classic scripts, not ES modules, so they load from `file://` without a server.

## 11. Running it in the talk

Put the QR code and the short URL on one slide, and leave it up while people load the page.
Play takes about five minutes.
Ask the room to raise hands by score band first, then by profile name.
Three facts from the simulation make good prompts.
First, nobody can reach 100, and the best possible score of 88 includes one conventional choice at Goal 3.
Second, fully participatory players end with an empty budget unless they reason well on their discipline's bonus question.
Third, every discipline's trap answer sounded like the most responsible choice.
Reveal the source slide after the room has played, to match the game's own reveal.

## 12. Open decisions for the author

| Question | Current default |
| --- | --- |
| Should the conference edition add disciplines such as public health, education, Extension, or social science? Each needs five perspectives and a bonus question. | Four original disciplines |
| Should choices become closer trade-offs, so the conventional option is not easy to spot? | Original effects kept |
| Should results be pooled live for the room? This needs a small backend or a shared form. | No pooling; nothing leaves the device |
| Should the welcome screen name the conference and year? | Not named |
| Is a dark theme wanted for a dim room? | Light theme only |
