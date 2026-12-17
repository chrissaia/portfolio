# Reference audit

Measured on December 16, 2026 using Playwright with Chrome’s DevTools Protocol, CSSOM, computed styles, layout bounds, screenshots and live interactions. [Mimic](https://github.com/sumanrox/mimic) informed the measure–rebuild–compare workflow. [Site Deep Clone](https://github.com/viniciuscffreitas/site-deep-clone) informed viewport, CSSOM, hover and runtime motion sampling. The audit used independent scripts and public rendering behavior. [Reference](https://sjoerd.dev/)

## Type, palette and spacing

| Element | Measured values |
| --- | --- |
| Typeface | Geist Variable, weights 100–900, fallback system sans. Regular 400 for text and statistics, medium 500 for the name and project headings |
| Hero | `clamp(29.6px, 3.45vw, 49.6px)`, line height 1.2, tracking −0.034em. Computed line heights 35.52px at 390 and 768, 59.52px at 1440 |
| Hero introduction | 16px mobile, 17px from 640px, line height 1.625, 28px margin above |
| Hero links | 14px/20px, 36px margin above, 28px column gap and 8px row gap |
| Project heading | 36px/40px at mobile, 48px/48px at tablet, 56px/56px at desktop, tracking −0.04em. Marks 32px mobile and 40px from 640px, with a 16px gap |
| Project dates and links | 16px/24px mobile and 18px/28px from 640px, 12px margin below the title |
| Statistics | 36px, 48px, 68px in ascending viewport order, tracking −0.045em. Labels 14px or 15px with a 10px gap |
| Palette | Black `#000` field, white `#fff` emphasis, `#7c7c84` hero text, `#66666b` introduction, `#5c5c62` date and footer metadata, `#78787f` stat labels, `#8a8a8e` social links |
| Dividers | Major sections use a 1px white rule at 12% opacity. Footer rule is 10% |

The container maxes out at 1320px. Side padding is 24px, 40px and 56px at the three measured widths. Hero top padding is 104px on mobile and 136px from 640px. Its bottom padding is 56px or 64px. Desktop uses 12 tracks with a 56px gap, a seven-track text block and a five-track visual space with a right-aligned 420×525px footprint. The visual space collapses below 1024px. The horizontal statistics gap is 32px, with two columns on tablet and mobile and four on desktop. Project blocks use 80px, 112px and 128px vertical padding. Other major sections typically use 80px on mobile and 112px from 640px. CSSOM exposes 640px, 768px, 1024px, 1280px and 1536px responsive media rules. The main layout changes occur at 640px and 1024px.

## Media and interaction

- The first desktop product visual measures 672×404px and sits on the right of its related copy. The next visual has three overlapping phones with a 236×512px centered screen and smaller, dimmer side screens around 203×440px. Screen content uses top-aligned cropping. Choosing a side phone or a text control changes the central screen. The selected control is white and underlined.
- The desktop-and-phone composition pairs an approximately 561×421px web view with a 192×400px phone overlapping its bottom right. Desktop previews use an approximately 4:3 web area. The phone crops from the top. Its text controls switch both views together.
- The first project includes a compact listening widget in the reference. The collapsed control uses a 40px cover slot and 32px action button. The rendered expanded surface offers recent-track previews and top artists sourced from the reference owner’s listening account.
- Underlines strengthen on regular text links and muted social links lighten on hover. The first hero project link changes from white to green over 200ms. Gallery controls change text color and the phone panel can move on hover. The footer offers an email copy action.
- The root uses smooth scrolling. Scroll-triggered elements reveal as they enter the viewport. Sampled project reveals run 650ms with `cubic-bezier(.22,1,.36,1)`. Statistics use per-digit vertical reels, retaining punctuation and suffixes. The sampled reels ran 950ms with `cubic-bezier(.16,1,.3,1)`. The duplicated partner marquee travels horizontally. The heading enters with staggered clipped text, and DevTools reported a 1350ms linear highlight sweep on the name.
- The hero canvas changed at a fixed scroll position within a 150ms sample. Its measured bounds were 1440×785, 768×560 and 390×588px. The dark center and groove spacing are stable while the angular highlights move. Moving the pointer across the reference changes the reflection angle, with a more visible sweep on horizontal movement. The record is larger and further right on desktop. The canvas fades into the solid black page bottom. The rebuild draws original grooves into a cached canvas and eases its rotating highlights toward the mouse position. The exact reference lighting and rotation curve were approximated from rendered frames. The rebuild pauses offscreen and uses a still frame under reduced motion.

## Reproduction limits

The project media are original illustrations. The supplied DirectRec and Churn demo URLs returned HTTP 500 or 503 during screenshot attempts. The illustrations are replaceable in the content module. The portrait is from the existing portfolio. Brand marks, third-party screenshots, album artwork and the reference owner’s content are absent from production assets.

The listening feed needs an account, listening dataset and licensed previews for this portfolio, so the build omits it. The tools marquee replaces the reference’s partner logos. Earlier projects use text rows because compatible project photos weren’t available. Content density and total page length vary with the user’s projects and links. The rebuild uses a CSS hero entrance, so the reference’s individual text-mask timing and name highlight are approximated. The project and portrait previews use native modal dialogs.

## Comparison

Captures use 1440×1000, 768×1024 and 390×844. The first pass showed five desktop headline lines, three tablet headline lines, a 26px mobile shift from the introduction and an 8px offset in the larger stat grids. I shortened the copy, capped the mobile headline measure at 310px and adjusted the larger stat gap. The final comparison matched the headline's top position and height at all three sizes, along with the first project title and stat grid’s vertical positions. The mobile headline uses a narrower measure to retain the reference’s five lines with the new copy.

| Viewport | Headline top and height | First project top | First stat grid top |
| --- | --- | --- | --- |
| Desktop | 240px, 179px | 853px | 1013px |
| Tablet | 136px, 71px | 522px | 674px |
| Mobile | 104px, 178px | 608px | 732px |

The full-page review confirmed the three featured media arrangements and responsive single-column stacking. The rebuild has a shorter lower half because the Earlier section uses text and the research and experience sections have different content. See `artifacts/visual/geometry.json` for page heights. Different copy, artwork and live reference state make the geometry and side-by-side screenshots more informative than a whole-page pixel score.
