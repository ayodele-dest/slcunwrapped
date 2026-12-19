# Anniversary challenge review | 19 December 2026

## Scope

Additive seventh-anniversary content, revised attendance wording, corrected theme gating, optional 28-item SLCian Challenge and separate bonus rating.

## Browser evidence

| State | Viewport | Result |
| --- | --- | --- |
| Core personality recap | 1440 x 900 | Passed; bonus offered after the main result |
| Bonus introduction | 390 x 844 | Passed; timeframe, optionality and non-faith disclaimer visible |
| Services and prayer checklist | 390 x 844 | Passed; seven native checkboxes, 72-80px targets, no horizontal overflow |
| Services and prayer checklist | 1440 x 900 | Passed; two-column selectable surfaces and visible selection count |
| Zero-selection bonus result | 1440 x 900 | Passed; 0 of 28 and The Story Continues shown without affecting main result |

The browser session also verified five-scene progression and the Back to my recap action. The main recap progress initially fell below 100% after adding optional steps; the calculation was corrected so the main journey completes before the bonus begins.

## Functional evidence

- Anniversary schema requires exactly 28 unique stable item IDs.
- Rating boundary tests cover 0, 9, 10, 14, 15, 22, 23, 27 and 28.
- Duplicate and unknown IDs do not increase the bonus count.
- Bonus state is stored separately from main answers and does not enter weighted scoring.
- Existing schema-version-one sessions receive a default empty bonus state instead of being discarded.
- January and February theme prompts are inactive pending exact wording.
- Selecting no Sunday-service attendance records the existing zero-frequency option without inferring missed programmes.

## Limitations

- Anniversary event editorial approval and deduplication against Annual Convention remain unresolved.
- The six anniversary trivia candidates remain unapproved and are not enabled.
- Exact 200% zoom, screen-reader testing, real-device virtual keyboard and exported bonus card remain NOT VERIFIED.
- No approved anniversary flyer asset is registered, so the interface uses original campaign graphics and supplied logos.
