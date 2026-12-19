# Experience and copy

## Interaction principles
One main question or grouped task per screen, quick feedback, clear continue, back and progress, no exam-like wall of text. Retain answers when navigating backwards. Offer a skip on optional prompts. Show first-attempt recall feedback, no answer revelation before submission. Do not count duplicate/replayed prompts toward one session's score.

## Flow
| Stage | Suggested headline | Interaction |
| --- | --- | --- |
| 1 | You lived it. Now unwrap it. | Start |
| 2 | Let's get to know you | Optional name, expression, join period, mode, membership |
| 3 | You had to be there | Global programmes checklist, then optional local memories |
| 4 | Were you paying attention? | Theme recall |
| 5 | The SLC DNA Challenge | Mission, vision, identity |
| 6 | Remember the moments | Programme trivia |
| 7 | Beyond Sunday | Regular engagement and community |
| 8 | The unofficial SLC experience | Fun choices or optional bingo |
| 9 | Look what the Lord has done | Optional reflection |
| 10 | Unwrapping your Kingdom year | Results |
| 11 | Your story isn't over | Download, share, finish or restart |

### Opening
SLC Unwrapped 2026
One Kingdom. Many stories.
The programmes. The themes. The praise. The memories. Let's find out what your SLC year looked like.
CTA: Unwrap my year

### Onboarding
- What should we call you? (optional nickname, max 30 characters)
- Where did you experience SLC this year? (multi-select published expressions and "Other / not listed"; online church is separate from merely attending online)
- When did you first join or start participating in SLC? (before 2026, one of 12 months, guest / not a member, prefer not to say)
- How did you join most often? (physically, online, both, occasional visitor)
- Were you part of a service team this year? (yes, part of the year, no, prefer not to say)
- Optional: Were you still participating for the rest of the year? (yes, had a break; no need to disclose reasons; advanced eligibility filter only if dates are explicitly recorded).

No onboarding points. Do not penalise visitors or newcomers.

### Programme section
"Which of these moments did you experience?"
Group confirmed global events into short lists by month or quarter. For each eligible event: physically, live online / watch centre, replay, highlights only, missed, skip. If a confirmed multi-session programme has reliable session data, allow all/most/some instead; no double counting.
"My expression's memories" can display confirmed local programmes for selected expressions outside the score. Deduplicate global events even when attended in a watch centre.

### Themes
"Which month was this?" or "Complete the theme."
Use at most 11 distinct scored theme prompts, one per eligible confirmed January-November theme. For the MVP, use all eligible verified themes as a grouped sequence, not random subsets with incomparable difficulty. Only reveal the answer after first submitted attempt. Avoid near-identical ambiguous distractors.
December's Finishing Strong is a recap highlight only.
Examples in content/questions.json.

### SLC DNA
"You know the moments. But how well do you know your church?"
Questions: What does SLC stand for? What was the 2026 annual theme? Complete the mission statement. Complete the vision statement.
Require official mission/vision wording before enabling those items. Offer one fill-in-the-blank per statement as a consistent scored challenge. Optional advanced reconstruction does not give extra overall points. Show correct wording after submission, with minor punctuation/case tolerances. No invented placeholder text in public UI.

### Programme trivia
Choose a small fixed set of confirmed question-answer pairs for the year, tailored to eligibility where appropriate. Prioritise verified event themes, months, sequence and names. Examples: WOTS meaning/theme/date, Trybe Sunday month, Annual Thanksgiving sequence. Guest minister and sermon trivia are gated until verified. Do not ask unsupported questions or repeat the same factual recall in multiple scoring categories.

### Beyond Sunday (scored as activities, not faith)
Regular service participation (nearly every week, most weeks, sometimes, rarely, none, skip).
Early morning prayers (regularly, sometimes, a few times, never, skip).
Revisited a message (often, occasionally, once, not this year, skip).
Community: shared SLC content, invited someone, participated in cell/community, helped/volunteered. Answer options yes regularly, yes at least once, not this year, skip. Avoid double counting duplicate activity as a service and community item.
Worker details are optional and not automatic score multipliers.

### Fun (unscored)
Choose your most relatable SLC moments: took sermon notes, joined prayers from bed, saved a flyer, shared a sermon link, said "this message is for me", made a church friend, stayed back chatting, took a Sunday picture, had a favourite worship song, rewatched a message, lost track of time in worship.
Favourite part of service: Word, worship, prayers, serving, community, programmes, no preference.
Use these signals only for personality and optional bingo badges. Keep jokes affectionate.

### Reflection (unscored and optional)
Describe your 2026 in one word (max 24 characters).
Most memorable programme or experience (verified list plus Other).
What are you most grateful to God for? (private optional text; default keep locally, never put on share card without opt-in).
What are you believing God for in 2027? (private optional; later feature if needed).

### Intermissions
- A year of Kingdom, one moment at a time.
- Physical or virtual, you showed up!
- It's all coming back now, isn't it?
- Every moment counts.
- There's more to your story.

Use contextual reactions without implying that low attendance equals weak faith.

### Results story
1. Your Kingdom year: welcome back, optional nickname.
2. Programmes experienced: count distinct eligible global events with any participation; identify what "experienced" means.
3. Themes remembered: correct out of actually eligible theme prompts; omit if unsupported.
4. Favourite moment and personal participation highlights.
5. Achievement badges (only earned).
6. Personality and one short reason based on answers.
7. Score/rank, or a supportive unranked result. Show scoring basis and "For fun, based on your responses."
8. Your year in one word if provided.
9. Closing: "One Kingdom. Many stories. To God be all the glory." Download/share/restart.

Card export defaults to nickname (if supplied), personality, score when available, a few factual self-reported stats, SLC Unwrapped 2026 and approved campaign URL. Allow hiding the score/name. Never expose private reflection answers by default.
