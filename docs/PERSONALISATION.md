# Personalisation and rewards

Personality and achievements are independent of score and should celebrate different kinds of engagement. The 11 personalities and 12 badges below were agreed on 25 December 2026. Use transparent deterministic signals, not opaque AI classification or spiritual rankings.

Labels and copy live in `flow/highlights.ts`. Rules live in `domain/personalisation.ts` and `flow/model.ts`.

## The two questions
Both are optional, unscored and kept on the device.
- **What did you enjoy most about SLC this year?** One choice.
- **Which of these were part of your 2026?** Any number of ticks. An unticked item means nothing was claimed, not that the answer was no.

## Personality rules
Each signal is 0 to 10. A type needs a score of 5 and two pieces of evidence. A chosen favourite, mostly online attendance and serving are specific enough to count alone.

| ID | Name | Signals |
| --- | --- | --- |
| word | The Word Merchant | Favourite 8.5; notes 3; replay 3 |
| worship | The Worship Enthusiast | Favourite 8.5 |
| prayer | The Prayer Regular | Favourite 8.5; morning prayers 3 |
| connector | The Community Plug | Favourite 8.5; invited someone 3; Trybe 3 |
| builder | The Kingdom Builder | Favourite 8.5; served 6 |
| programmes | The Programme Enthusiast | Favourite 8.5 |
| digital | The Digital Disciple | Mostly online 9 |
| memory | The Kingdom Encyclopaedia | Accuracy out of 10, from at least 5 answers in 2 knowledge categories |
| balanced | The All-Rounder | No favourite chosen, and active in at least 3 of Word, prayer, community and serving |
| new | The New Chapter | Joined in 2026 and no other type qualifies |
| unfolding | The Story Unfolding | No other type qualifies |

All-Rounder is checked first. Otherwise the highest score wins, then the chosen favourite, then ID order. A second type within 1 point, scoring at least 6, is mentioned in the recap.

## Badges
Skipped and missing answers count against the knowledge badges. The recap lists every badge earned. The share card names up to three, with the total when there are more, and people can hide them.

| ID | Label | Criteria |
| --- | --- | --- |
| archive | Kingdom Archivist | At least 90% correct over at least 8 eligible knowledge questions |
| theme_memory | Theme Keeper | Every eligible theme correct, minimum 4 |
| dna | SLC DNA | Mission and vision both correct |
| locations | SLC Everywhere | Two or more physical expressions, and attended in person at least part of the time |
| fresh | Fresh Beginnings | Joined in 2026 |
| digital | No Distance | Mostly attended online |
| builder | Behind the Scenes | Served in a unit or team |
| invite | Come and See | Invited someone |
| early | Early Bird | Joined morning prayers |
| repeat | On Repeat | Replayed a message |
| notes | Sermon Archivist | Took sermon notes |
| trybe | Trybe Insider | Took part in a Trybe activity |

Programme badges were considered and declined.

## Cards
Minimum launch: one downloadable portrait card (1080x1350 PNG) with optional nickname, personality, score/rank if eligible and enabled, 1-2 verified answer-derived stats and campaign branding/link. Optional alternate 1080x1920 story or reflection card. Omit unavailable data cleanly; never invent values. A private reflection may be included only if explicitly chosen with clear preview.
