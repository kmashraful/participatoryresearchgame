/*
 * content.js
 * All words and numbers the game shows, kept apart from the logic in app.js.
 *
 * Editing guide
 *   - Scenario text, choices, outcomes, role perspectives, and stat effects are the
 *     author's original classroom content. Only the choice order and the domain names
 *     changed for the conference edition (see DESIGN.md, section 7).
 *   - Choices are listed in DISPLAY order. The letter shown to players (A, B, C)
 *     comes from that position, so moving a choice changes its letter.
 *   - Every goal needs a perspective for every role key in `roles`.
 *   - `method.chips` must match strings in that goal's `methods` list exactly,
 *     or the matching chip will not be highlighted.
 *   - Domain names and method names are verbatim from Duea et al. (2022), Tables 1 to 5.
 *   - Players are not told about the paper until the profile screen. Method notes name
 *     the concept, not the source, so keep "the paper" out of any text shown mid-game.
 *   - `scene` names a framing of the painting; the crops live in ART in app.js.
 *   - `bonus` holds one question per role. Each question needs three choices worth
 *     0, 5, and 10 points, in any order. Points go to the player's weakest measure.
 *
 * Loaded as a classic script (not an ES module) so the game also runs from file://.
 */
(function () {
  "use strict";

  /** The four measures. Every measure starts at `start` and is clamped to 0..100. */
  const stats = [
    { key: "trust", label: "Trust", definition: "How much the community believes you will follow through." },
    { key: "impact", label: "Impact", definition: "Tangible change for the community and its water." },
    { key: "resources", label: "Resources", definition: "The time, money, and staff you still have." },
    { key: "alignment", label: "Alignment", definition: "How closely the project matches community priorities." }
  ];

  /** Disciplines. `icon` names an SVG in app.js. `lens` is the original viewpoint text. */
  const roles = [
    {
      key: "natural-resource",
      name: "Natural Resources",
      icon: "leaf",
      lens: "You focus on ecosystem services, sustainability, and long-term environmental impact."
    },
    {
      key: "geography",
      name: "Geography",
      icon: "map",
      lens: "You emphasize spatial relationships, community mapping, and place-based knowledge."
    },
    {
      key: "forestry",
      name: "Forestry",
      icon: "pine",
      lens: "You prioritize forest management practices, community forestry, and resource use."
    },
    {
      key: "engineering",
      name: "Engineering",
      icon: "wrench",
      lens: "You focus on technical solutions, infrastructure needs, and measurable outcomes."
    }
  ];

  /**
   * The five goals, one per Duea et al. domain.
   * approach: "conventional" marks the extractive or academic-first option.
   * method.chips: names from `methods` to highlight; empty when the paper lists no match.
   */
  const goals = [
    {
      domain: "Engagement and Capacity Building",
      title: "The first meeting",
      scene: "village",
      context: "A rural community has experienced declining water quality due to upstream industrial activity. You’re tasked with initiating a participatory research project.",
      situation: "You’re meeting community members for the first time. The local elder seems skeptical of “researchers from the university” and mentions previous studies that never benefited the community.",
      perspectives: {
        "natural-resource": "You see this as a chance to collect baseline water quality data while building relationships.",
        "geography": "You recognize the importance of understanding territorial boundaries and community social structures.",
        "forestry": "You note the relationship between forest cover and water systems in the watershed.",
        "engineering": "You want to propose technical solutions but realize trust needs to be established first."
      },
      methods: ["Community engagement studio", "CBPR Charrette", "Patient-research networks (PRNs)", "CBPR community advisory board (CAB)"],
      choices: [
        {
          id: "d1-listen",
          approach: "participatory",
          text: "Ask them to share their knowledge and concerns first",
          outcome: "The elder appreciates being heard. Stories emerge about water changes over decades. The room feels warmer.",
          effects: { trust: 15, alignment: 10, impact: 5 },
          method: { chips: [], note: "Listening before proposing is the groundwork for every engagement method. Structured listening sessions return later, as community forums under Exploration and Visioning." }
        },
        {
          id: "d1-credentials",
          approach: "conventional",
          text: "Share your credentials and expertise",
          outcome: "The elder politely listens but remains distant. Other community members look uncomfortable. Trust is harder to build.",
          effects: { trust: -10, resources: 5, alignment: -5 },
          method: { chips: [], note: "Leading with credentials is not a participatory method. It keeps the researcher at the center." }
        },
        {
          id: "d1-board",
          approach: "participatory",
          text: "Propose a community advisory board with decision-making power",
          outcome: "This surprises them positively! A younger member says “Usually researchers just extract information.” You’ve set a collaborative tone.",
          effects: { trust: 20, alignment: 15, resources: -10 },
          method: { chips: ["CBPR community advisory board (CAB)"], note: "This is a CBPR community advisory board, a core Engagement and Capacity Building method." }
        }
      ]
    },
    {
      domain: "Exploration and Visioning",
      title: "Whose questions?",
      scene: "hills",
      context: "Trust is building. Now you need to define research questions together.",
      situation: "During a planning workshop, different voices emerge: Youth want job opportunities. Elders prioritize cultural practices. A local teacher wants educational programs. Your funding focuses on “water quality monitoring.”",
      perspectives: {
        "natural-resource": "You see connections between ecological health and all these concerns.",
        "geography": "You understand these reflect different spatial scales and temporal perspectives.",
        "forestry": "You think about sustainable livelihoods connected to healthy watersheds.",
        "engineering": "You’re concerned about scope creep but see the interconnections."
      },
      methods: ["SEED Method", "Concept mapping", "Community forum", "Future search", "World café", "Group level assessment"],
      choices: [
        {
          id: "d2-visioning",
          approach: "participatory",
          text: "Facilitate a visioning session to find common ground",
          outcome: "Through dialogue, “clean water for future generations” emerges as a shared vision connecting all concerns. It takes time but builds consensus.",
          effects: { alignment: 20, trust: 10, resources: -15, impact: 10 },
          method: { chips: ["Future search", "World café"], note: "A visioning session that builds common ground is close to a future search or a world café, two Exploration and Visioning methods." }
        },
        {
          id: "d2-subprojects",
          approach: "participatory",
          text: "Design sub-projects addressing each group’s interests",
          outcome: "Everyone feels heard, but coordination becomes complex. You’re stretched thin. Some initiatives are stronger than others.",
          effects: { alignment: 10, resources: -20, trust: 5, impact: 5 },
          method: { chips: [], note: "Separate tracks for each group are not one of the standard Exploration and Visioning methods." }
        },
        {
          id: "d2-funded",
          approach: "conventional",
          text: "Focus on the funded water quality work – it’s what you can deliver",
          outcome: "Participation drops. The teacher stops attending. Youth look disengaged. You have a focused project but less community ownership.",
          effects: { resources: 10, alignment: -15, trust: -10, impact: -5 },
          method: { chips: [], note: "Holding to the funded scope is not a participatory method." }
        }
      ]
    },
    {
      domain: "Visual and Narrative",
      title: "Gathering stories",
      scene: "river",
      context: "Research questions are defined. Now you’re collecting data with the community.",
      situation: "You want to document lived experiences with water quality changes. Community members have varying comfort with “data collection.”",
      perspectives: {
        "natural-resource": "You value indigenous ecological knowledge alongside scientific measurements.",
        "geography": "You see power in participatory mapping and spatial storytelling.",
        "forestry": "You understand traditional resource management practices hold valuable information.",
        "engineering": "You’re wondering how to make qualitative data rigorous and usable."
      },
      methods: ["Participatory GIS mapping", "Asset mapping", "Food mapping", "Photovoice", "Videovoice", "Storytelling (Digital)", "Participatory art-making methods"],
      choices: [
        {
          id: "d3-protocols",
          approach: "conventional",
          text: "Train community members to use standard scientific protocols",
          outcome: "Some excel, others feel intimidated. You get consistent data but miss deeper stories. An elder stops participating, saying “this feels like being tested.”",
          effects: { resources: 15, trust: -10, impact: 5, alignment: -5 },
          method: { chips: [], note: "Training residents in standard protocols is closer to community science than to Visual and Narrative methods." }
        },
        {
          id: "d3-photovoice",
          approach: "participatory",
          text: "Use photovoice – community members photograph what matters to them",
          outcome: "Powerful images emerge: children playing in streams, sacred sites, industrial runoff. Storytelling circles bring tears and solidarity. Data feels alive.",
          effects: { trust: 15, impact: 15, alignment: 10, resources: -5 },
          method: { chips: ["Photovoice"], note: "Photovoice is a core Visual and Narrative method." }
        },
        {
          id: "d3-combine",
          approach: "participatory",
          text: "Combine: technical monitoring by interested members, oral histories from elders",
          outcome: "The mix is rich but takes coordination. Youth learn from elders. Scientific and traditional knowledge begin informing each other.",
          effects: { trust: 10, impact: 10, resources: -15, alignment: 15 },
          method: { chips: ["Storytelling (Digital)"], note: "Oral histories are a form of storytelling, a Visual and Narrative method. Pairing them with water testing mixes methods across goals." }
        }
      ]
    },
    {
      domain: "Mobilization",
      title: "Evidence meets power",
      scene: "factory",
      context: "You have compelling evidence of water quality issues. Time to act.",
      situation: "Your data shows concerning contamination levels. The community wants action. The polluting company is a major employer. Local government is cautious.",
      perspectives: {
        "natural-resource": "You see regulatory pathways and restoration opportunities.",
        "geography": "You understand the political ecology – power, space, and resistance.",
        "forestry": "You think about community-based resource management alternatives.",
        "engineering": "You can propose technical remediation but know politics matter."
      },
      methods: ["Boot camp translation", "Deliberative methods", "Delphi processes"],
      choices: [
        {
          id: "d4-campaign",
          approach: "participatory",
          text: "Help the community create a public awareness campaign",
          outcome: "Social media, local news, community forums. Pressure builds. The company responds defensively but agrees to dialogue. You’re now in a complex negotiation.",
          effects: { impact: 15, alignment: 15, trust: 10, resources: -10 },
          method: { chips: ["Boot camp translation"], note: "Turning findings into public messages with partners is close to boot camp translation, a Mobilization method." }
        },
        {
          id: "d4-paper",
          approach: "conventional",
          text: "Write an academic paper – peer review adds credibility",
          outcome: "It takes 18 months to publish. By then, community momentum has faded. “Where were you when we needed you?” asks the elder.",
          effects: { resources: 5, impact: -15, trust: -20, alignment: -10 },
          method: { chips: [], note: "Academic publication is not a participatory method." }
        },
        {
          id: "d4-present",
          approach: "participatory",
          text: "Support the community in presenting findings to local government",
          outcome: "Youth, elders, and you present together. Your technical expertise validates their experience. The mayor agrees to investigate. It’s not solved but progress is visible.",
          effects: { impact: 20, trust: 15, alignment: 10, resources: -5 },
          method: { chips: [], note: "Presenting with partners to decision makers serves policy change, a central aim of Mobilization." }
        }
      ]
    },
    {
      domain: "Evaluation",
      title: "Who defines success?",
      scene: "wide",
      context: "The project is ending. Time to assess what happened and what changed.",
      situation: "Your university wants metrics: publications, citations, grant dollars. The community measures success differently: relationships built, youth engaged, respect shown.",
      perspectives: {
        "natural-resource": "You value both ecological outcomes and community capacity.",
        "geography": "You see power in counter-mapping and community-defined indicators.",
        "forestry": "You think about long-term stewardship and intergenerational knowledge transfer.",
        "engineering": "You want measurable outcomes but recognize some impacts are intangible."
      },
      methods: ["Participatory evaluation", "Partnership evaluation", "Ripple effects mapping"],
      choices: [
        {
          id: "d5-cocreate",
          approach: "participatory",
          text: "Co-create evaluation criteria with the community",
          outcome: "Together you identify: trust levels, knowledge shared, youth involvement, policy changes. Both community and academic goals are honored. The partnership continues.",
          effects: { trust: 20, alignment: 20, impact: 15, resources: -5 },
          method: { chips: ["Participatory evaluation"], note: "Co-creating criteria with the community is participatory evaluation, a core Evaluation method." }
        },
        {
          id: "d5-storytelling",
          approach: "participatory",
          text: "Facilitate a storytelling circle about the journey",
          outcome: "Emotions flow. Someone says “You actually listened.” Challenges are named alongside successes. You learn as much from this as any data analysis.",
          effects: { trust: 15, impact: 10, alignment: 15, resources: -10 },
          method: { chips: ["Ripple effects mapping"], note: "A shared story of what changed is close to ripple effects mapping, an Evaluation method." }
        },
        {
          id: "d5-metrics",
          approach: "conventional",
          text: "Focus on academic metrics – that’s how your career is evaluated",
          outcome: "You get publications but community members feel used. “Just like the others,” someone says at the final gathering. The partnership ends coldly.",
          effects: { resources: 15, trust: -25, impact: 5, alignment: -20 },
          method: { chips: [], note: "Reporting academic metrics alone is not a participatory method." }
        }
      ]
    }
  ];

  /**
   * End-of-game profiles. The first rule that returns true wins.
   * Thresholds were calibrated over all 243 paths (DESIGN.md, section 7.4).
   */
  const profiles = [
    {
      key: "co-creator",
      name: "Co-creator",
      rule: (s) => s.trust >= 80 && s.alignment >= 80 && s.resources >= 15,
      summary: "You shared decisions with the community and kept enough time and money in reserve to keep going. A partnership like this one can outlast a single grant.",
      question: "What let you share power and still keep resources in reserve? Which of those conditions exist where you work?"
    },
    {
      key: "all-in",
      name: "All-in partner",
      rule: (s) => s.trust >= 80 && s.alignment >= 80,
      summary: "Your partners trust you, and the project reflects their priorities. Your budget is nearly gone. Work like this lasts only with flexible funding and institutional support.",
      question: "Your partnership is strong and your budget is spent. Who at your institution would need to say yes to keep it going?"
    },
    {
      key: "pragmatist",
      name: "Pragmatist",
      rule: (s) => s.trust >= 45,
      summary: "You mixed conventional and participatory moves. You protected some time and money, and trust grew more slowly as a result.",
      question: "Which conventional choice felt necessary at the time? What would have made the participatory option possible?"
    },
    {
      key: "outside-expert",
      name: "Outside expert",
      rule: () => true,
      summary: "You protected your time, budget, and timeline. The community never fully joined the work, and the partnership is unlikely to continue.",
      question: "Which choices protected your time and budget? What did they cost your community partners?"
    }
  ];

  /**
   * Lens bonus: one extra question per discipline, asked after Goal 5.
   * Each is built so the most appealing answer for an engaged audience is a trap:
   * it sounds open, rigorous, or respectful, but hides a cost. `points` go to the
   * player's weakest measure at that moment (ties resolve in `stats` order).
   */
  const bonus = {
    maxPoints: 10,
    questions: {
      "natural-resource": {
        title: "A unanimous vote",
        situation: "The advisory board votes unanimously for a river restoration plan. Later you learn that two families who fish the river every day never attend, because meetings fall during their work shifts.",
        choices: [
          {
            id: "nr-proceed",
            points: 0,
            text: "Proceed. The board is the community’s chosen voice, and second-guessing it undermines the power you shared.",
            feedback: "A unanimous vote shows agreement among the people in the room. The people most exposed to the river were not there, so the vote cannot speak for them."
          },
          {
            id: "nr-board",
            points: 10,
            text: "Ask the board how it wants to reach members who cannot attend, and offer funds for evening meetings or paid participation.",
            feedback: "The board keeps its authority and widens who shapes its decisions. A community is never one voice, and fair representation costs money."
          },
          {
            id: "nr-visit",
            points: 5,
            text: "Visit the two families yourself and report their views back to the board.",
            feedback: "Their views now reach the board, but you have become the filter. What you choose to report, and how you frame it, shapes their voice."
          }
        ]
      },
      "geography": {
        title: "Whose map is it?",
        situation: "Residents have mapped their fishing spots, a spring used for ceremonies, and the places where runoff enters the river. A state agency asks you to post the full map on an open public portal so regulators can act on it.",
        choices: [
          {
            id: "geo-publish",
            points: 0,
            text: "Publish the full map. Open data gives the community’s evidence the widest reach.",
            feedback: "Open data can expose sensitive places to trespass, extraction, or ridicule. Openness serves a community only when the community decides what is open."
          },
          {
            id: "geo-layers",
            points: 10,
            text: "Ask residents which layers to share, which to generalize, and which to keep private, then publish only that version.",
            feedback: "Decision rights stay with the people the data describe, as data sovereignty principles such as CARE require. Regulators still get the runoff evidence they need."
          },
          {
            id: "geo-private",
            points: 5,
            text: "Keep the whole map on university servers so nothing sensitive leaks.",
            feedback: "The sacred sites stay protected, but the university now holds the community’s knowledge. Regulators never see the runoff evidence residents wanted them to act on."
          }
        ]
      },
      "forestry": {
        title: "A generous offer",
        situation: "The polluting company offers to fund a large tree-planting buffer along the river, using a fast-growing non-native species. It wants to announce the planting as part of its response to the contamination.",
        choices: [
          {
            id: "for-weigh",
            points: 10,
            text: "Bring the offer to the advisory board with an independent account of what a buffer can and cannot fix, and of what the company gains.",
            feedback: "A buffer can filter diffuse runoff, but it does nothing for a discharge pipe. The company gains a public story. The community can weigh both only when someone lays them out plainly."
          },
          {
            id: "for-accept",
            points: 0,
            text: "Accept. More trees along the river mean cleaner water.",
            feedback: "Riparian buffers help with diffuse runoff, not with industrial discharge. A non-native planting can crowd out native bank vegetation. The announcement may let the company look finished before anything is fixed."
          },
          {
            id: "for-decline",
            points: 5,
            text: "Decline on the community’s behalf. Company money would compromise the partnership.",
            feedback: "The instinct to avoid capture is sound. Deciding for the community, though, takes back the power you shared at the first meeting."
          }
        ]
      },
      "engineering": {
        title: "Within limits",
        situation: "Your monthly samples meet every regulatory limit. Residents still report rashes after swimming and fish kills after heavy rain. A county official asks you whether the water is safe.",
        choices: [
          {
            id: "eng-filters",
            points: 5,
            text: "Recommend home filters as a precaution while you keep sampling monthly.",
            feedback: "Filters ease worry, but they treat a problem you have not diagnosed. Monthly sampling will keep missing what residents see."
          },
          {
            id: "eng-compliant",
            points: 0,
            text: "Report that the water meets standards. Your data are the objective evidence.",
            feedback: "Meeting the standards shows only that what you measured, when you measured it, stayed under the limits. Monthly samples miss short pulses after storms and compounds that no standard lists."
          },
          {
            id: "eng-storms",
            points: 10,
            text: "Treat residents’ timing as data: sample during and after storms, and test for compounds the standard does not cover.",
            feedback: "Residents told you when the problem happens. Letting their observations reshape the sampling design is where local knowledge makes technical work more rigorous."
          }
        ]
      }
    }
  };

  /** Questions for any profile, shown folded away under the featured one. */
  const questions = [
    "How did your disciplinary training shape which options felt natural? What might your discipline miss?",
    "Compare paths with someone who played a different discipline. Where did your choices split, and why?",
    "Which of the five goals was hardest to serve in this story? What made it hard?",
    "Your institution counts publications and grants. Your partners count relationships and respect. How do you report both?",
    "This project ends at Goal 5. What would a second project with the same community look like, given how this one ended?",
    "Which options in this game were extractive, and which were participatory? Where is that line in your own work?",
    "How would the power dynamics change with a different partner, such as an Indigenous community, an urban neighborhood, or an industry group?"
  ];

  const paper = {
    citation: "Duea, S. R., Zimmerman, E. B., Vaughn, L. M., Dias, S., & Harris, J. (2022). A Guide to Selecting Participatory Research Methods Based on Project and Partnership Goals. Journal of Participatory Research Methods, 3(1).",
    url: "https://doi.org/10.35844/001c.32605"
  };

  window.PRG = window.PRG || {};
  window.PRG.content = {
    start: 50,
    /* Highest score any path can reach, including a 10-point bonus. From the
       243-path simulation in DESIGN.md 7.5; rerun it if any effect changes. */
    maxScore: 88,
    lowThreshold: 25,
    stats,
    roles,
    goals,
    bonus,
    profiles,
    questions,
    paper
  };
})();
