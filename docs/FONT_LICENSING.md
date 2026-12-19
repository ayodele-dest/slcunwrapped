# Project font licensing

## Moga

The supplied `font/` folder identifies Moga as the intended project display typeface. Its bundled 1001 Fonts licence and readme limit the supplied files to personal use and require a separate licence for promotional or commercial use.

SLC Unwrapped is a publicly reachable promotional church experience. The supplied files are therefore not embedded, copied into `public`, converted to webfont formats or committed as application assets until a suitable web/promotional licence is documented.

The implementation exposes a central `--font-display` token in `src/app/globals.css`. It currently resolves to the safe UI fallback. After licensing is confirmed:

1. Record the licence owner, permitted domains, embedding rights and expiry or renewal terms.
2. Add only the required webfont weights, ideally Regular and Bold or Black.
3. Load them locally through the framework font loader or governed `@font-face` declarations.
4. Set `--font-display` to the licensed family while retaining fallbacks.
5. Rerun layout QA at every governed viewport, 200% text scaling and card export sizes because Moga metrics will change wrapping.

Do not commit the existing font files merely to make them downloadable from the repository. Distribution rights must also be confirmed.
