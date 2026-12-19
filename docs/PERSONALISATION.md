# Personalisation and rewards

Personality and achievements are independent of score and should celebrate different kinds of engagement. All labels below are proposed copy. Use transparent deterministic signals, not opaque AI classification or spiritual rankings.

## Personality rules
Each type has a bounded 0-10 signal from available answered items; no missing answer equals inferred preference. Suggested defaults below. Normalise activity raw scores to 0-10; cap summed signals at 10. An item may inform more than one personality but may only score once globally.

| ID / Name | Signals and suggested copy |
| --- | --- |
| word / The Word Collector | Favourite Word +5; notes +2; message replay up to +3. "You made sure the Word stayed with you." |
| worship / The Worship Enthusiast | Favourite worship +5; worship/song moments +3 each. "Some of your favourite moments happened with your hands lifted." |
| prayer / The Prayer Regular | Favourite prayers +5; prayer participation up to +5. "Prayer was an important part of your year." |
| builder / The Silent Builder | Reported volunteering up to +5; favourite serving +5. "You helped make things happen, seen or unseen." |
| connector / The Connector | Invitations up to +3, cell participation up to +3, favourite community +4. "You shared the journey with others." |
| programmes / The Programme Enthusiast | Programme participation ratio up to +6; favourite programmes +4. "You made some memories along the way." |
| digital / The Digital Disciple | Mostly online participation +5, live online events ratio up to +3, sermon replay up to +2. "Distance didn't stop you from connecting." |
| memory / The Kingdom Encyclopaedia | Mean applicable knowledge accuracy up to +10; allow only after enough verified questions (minimum 5 answered across 2 knowledge categories). "The themes and the moments? You remember them." |
| balanced / The All-Rounder | At least 3 activity dimensions >= 7 and none clearly dominant (top minus third <= 2). "You experienced SLC in more ways than one." |
| new / The New Chapter | Recently joined, insufficient experience for other assignments. "Your SLC story is just beginning." |
| unfolding / The Story Unfolding | No meaningful signals, guest or preference not given. "Every journey is different, and yours is still unfolding." |

Algorithm:
1. Derive signals from answered items only. Require at least 2 answered relevant signals and score >= 5 for any personality, except recent joiners and fallback. If no type qualifies, use new or unfolding.
2. Apply balanced condition if supported by data. Otherwise select highest eligible type.
3. Tie-break by chosen favourite aspect when one matches; otherwise deterministic stable type ID order. If secondary score within 1 point and >= 6, optionally display secondary type. Do not show a hybrid if the evidence is weak.
4. Return reasons referencing actual selected answers. Keep copy respectful and not psychological diagnosis.

## Badges
Award only when criteria are met and relevant items are confirmed/eligible. Never award "all" on an empty set; exact denominators matter.

| ID | Label | Criteria (proposed) |
| --- | --- | --- |
| all_events | Never Missed a Moment | All eligible global events live (minimum 3), not replay/highlights |
| strong_start | Strong Start | Confirmed NBC plus January prayer participation, both at least some |
| faith | Faith in Motion | Participated in confirmed Faith Conference live or replay |
| afro | Afro Praiser | Participated in confirmed Afro Gospel live or replay |
| wots | Elshaddai Experience | Participated in WOTS live or replay |
| wonders | The Wonders Experience | Confirmed Night of Wonders local experience, live or replay |
| grateful | Grateful Heart | All eligible confirmed Thanksgiving events (minimum 2), live or replay |
| scholar | Kingdom Scholar | All 11 eligible scored Jan-Nov themes correct; only enable when all 11 are verified |
| theme_memory | Memory Master | All eligible theme questions correct (minimum 4); display denominator |
| dna | SLC DNA | Both official mission and vision items completed correctly |
| early | Early Bird | Regular early morning prayers |
| repeat | On Repeat | Regular sermon replay |
| builder | Behind the Scenes | Reported volunteering |
| digital | No Distance | Primarily online and regular service engagement |
| invite | Come and See | Reported inviting someone |
| locations | SLC Everywhere | Experience at two or more confirmed physical expressions (online is not a physical location) |
| fresh | Fresh Beginnings | Joined in 2026 |
| bingo | Full House | All enabled bingo items selected; only if bingo implemented |
| archive | Kingdom Archivist | >=90% knowledge score over at least 8 factual items |

Badge names are not official achievements. Show up to 3 featured badges in the result card; full list can be viewed on screen.

## Cards
Minimum launch: one downloadable portrait card (1080x1350 PNG) with optional nickname, personality, score/rank if eligible and enabled, 1-2 verified answer-derived stats and campaign branding/link. Optional alternate 1080x1920 story or reflection card. Omit unavailable data cleanly; never invent values. A private reflection may be included only if explicitly chosen with clear preview.
