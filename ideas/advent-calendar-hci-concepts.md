# Advent calendar: one HCI concept per door

Status: brainstorming (2026-12-01). Nothing is built yet; `advent.js` so far has the
Advent wreath and the star that comes closer every day.

## Idea

24 doors, one per day until Christmas Eve. Behind each door is a concept from HCI
research that people outside the field are unlikely to know, so that visitors feel
they learned something. Where possible, concepts come from our own group (IMIS,
University of Lübeck) and from usable safety and security.

## What a door contains

- **Name:** "Heutiges Konzept: …" / "Today's concept: …"
- **2–3 sentences** describing the concept itself, in a neutral voice: no "you
  experienced…", no study design, sample sizes or numbers. The last sentence says why
  it matters.
- **Reference:** first author et al. (year) only. Readers can look it up themselves.
- No interactive parts, no charts.

```
┌─────────────────────────────────────────────┐
│  12. Dezember                               │
│  Heutiges Konzept:                          │
│  Priming und Anchoring in Visualisierungen  │
│                                             │
│  2–3 sentences about the concept            │
│                                             │
│  Calero Valdez et al. (2018)                │
└─────────────────────────────────────────────┘
```

## The 24 concepts

The order is a first proposal: the Norman door opens the calendar of doors, the
curb-cut effect closes it on Christmas Eve. Texts are English drafts in the agreed
style; German versions follow once the list is final. ★ = our group.

| # | Concept | Draft text | Reference |
|---|---|---|---|
| 1 | Norman door | A door whose handle says "pull" when it has to be pushed is a design failure, not a user failure. Good objects show how they are meant to be used. | Norman (1988) |
| 2 | Fitts's law | The time to hit a target grows with its distance and shrinks with its size. Screen edges and corners are the easiest targets of all, because the pointer stops there however far it overshoots. | Fitts (1954) |
| 3 | Hick's law | Decision time grows with the number of choices, but only slowly (logarithmically): eight options do not take twice as long as four. | Hick (1952) |
| 4 | Mental models | People act on their own idea of how a system works, right or wrong. Many turn a thermostat up high to heat faster, although it is a switch that stops at the set temperature, not an accelerator. | Kempton (1986) |
| 5 | Wizard of Oz | A system can be tested before it exists: a hidden person plays the computer. Early tests of speech recognition used a typist in the next room. | Gould et al. (1983) |
| 6 | Think-aloud | Test participants say everything they think while using a product. Their spoken doubts reveal problems no questionnaire would find. | Lewis (1982) |
| 7 | Paradox of the active user | People rarely read manuals; they start using a system right away, even when reading first would be faster. Designs have to work for learning by doing. | Carroll et al. (1987) |
| 8 | Banner blindness | Anything that looks like an advertisement gets overlooked, even an important notice placed where ads usually sit. | Benway et al. (1998) |
| 9 | Dark patterns | Interfaces designed to trick their users, such as the "roach motel": signing up takes one click, cancelling is hidden. Many are now banned on large platforms in the EU. | Brignull (2010) |
| 10 | ★ ATI scale | Affinity for technology interaction describes how much someone likes to engage with technology. Volunteers for user studies tend to score higher than the people a product is for, so products risk being tested by the wrong people. | Franke et al. (2019), short form: Wessel et al. (2019) |
| 11 | Desire paths | The trampled shortcut across a lawn shows where the path should have been. Real behaviour is the best design brief; fresh snow makes it especially visible. | (no single source) |
| 12 | ★ Priming and anchoring in visualizations | The same chart isn't always judged the same way: an earlier image shifts the judgment of a following one. Perception is not a blank slate. | Calero Valdez et al. (2018) |
| 13 | 0.1 / 1 / 10 seconds | Under 0.1 s a response feels instant, under 1 s the train of thought stays intact, after about 10 s attention wanders off. | Miller (1968) |
| 14 | Faster progress bars | A progress bar that speeds up towards the end feels shorter than one that slows down, even when both take exactly as long. Perceived time is designable. | Harrison et al. (2007) |
| 15 | ★ Privacy-utility trade-off | Data that is better protected, through anonymisation or added noise, is less useful for machine learning. More useful data reveals more about individuals. This trade-off is fundamental to all data analysis. | Calero Valdez et al. (2019) |
| 16 | Forcing functions | Cash machines return the card before the money, so nobody walks off without it. Good design makes an error impossible instead of warning about it. | Norman (1988) |
| 17 | Warning habituation | After seeing the same security warning a few times, the brain barely processes it any more. Warnings that change their appearance keep working longer. | Anderson et al. (2015) |
| 18 | "Users are not the enemy" | People who write down passwords are rarely careless; usually the password rules were impossible to follow. Security has to fit the people who use it. | Adams et al. (1999) |
| 19 | Ironies of automation | The more a system does on its own, the rarer and harder the moments when a human has to take over, and the less practised they are for them. | Bainbridge (1983) |
| 20 | Swiss cheese model | Accidents happen when the holes in several safety layers line up. No single layer has to be perfect, but their holes must not line up. | Reason (1990) |
| 21 | ★ Threshold of limited immersion | Virtual reality can secretly rotate the world a little, so that people walk in circles in a small room while believing they walk straight ahead. The point where people notice the trick is not the point where the illusion breaks. What counts is not only what people notice, but what they still experience. | Schmitz et al. (2018) |
| 22 | Gorilla arm | Waving at screens looks great in films, but after a minute the arm aches. This is one big reason desktop screens aren't touchscreens. | Hincapié-Ramos et al. (2014) |
| 23 | Proteus effect | People behave a little like their avatar in virtual worlds: taller avatars, for example, negotiate more boldly. The effect is small but has held up across many studies. | Yee et al. (2007) |
| 24 | Curb-cut effect | Lowered kerbs were fought for by wheelchair users and now help everyone with a pram, a suitcase or a bike. Designing for some helps all. | Blackwell (2017) |

## Dropped, and why

- **The power of defaults:** probably already well known.
- **Mode errors:** hard to grasp in a few sentences.
- **Slips vs. mistakes:** removed.
- **Midas touch (eye tracking):** dropped to keep exactly 24.
- **Collaboration lenses (Schröder et al. 2023):** more a research tool than a concept.

## Spares

Uncanny valley; calm technology (Xerox PARC's "Dangling String", which twitched with
network traffic); novelty effect; crosswalk buttons that do nothing.

## Checked

- **Proteus effect:** still holds as a small-to-medium effect. A meta-analysis of 46
  experiments calls it reliable (Ratan et al. 2020); a 2024 review questions the
  explanation, not the effect (Coesel et al. 2024). Hence the cautious wording.

## Still open

- **Which doors a visitor can open:** the card is usually opened once, from a link.
  Someone opening it on Dec 15 could find only today's door, every door up to today,
  or all 24.
- **German texts** for all 24 (in the agreed style).
- **Year** of the privacy-utility paper: 2019 (journal volume) or 2018 (online/preprint).
- **Order** of the doors (above is a first proposal).
- **Elves:** whether a fitting elf comments on a door (e.g. André on desire paths in
  the snow).
