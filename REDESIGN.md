# Academic homepage redesign

A custom academic presentation for Haoyang Wu, preserving the existing GitHub Pages / Jekyll repository and publication URLs.

## Open-source selection (checked 2026-09-22)

| Project | License | Last repository push | Fit and integration cost |
| --- | --- | --- | --- |
| [minimal-light](https://github.com/yaoyao-liu/minimal-light) | CC0-1.0 | 2026-07-21 | Chosen for its lightweight image / title / authors / venue / resource-links publication component. Works with standard Jekyll and requires no new frontend dependencies. |
| [academic-homepage](https://github.com/luost26/academic-homepage) | MIT | 2026-09-13 | Strong publication previews and structured academic content; adopting the complete Bootstrap-based shell would require migrating more of the existing site. |
| [al-folio](https://github.com/alshedivat/al-folio) | MIT | 2026-09-21 | Rich bibliography and academic features; its plugin and bibliography pipeline introduces more migration work than this homepage needs. |

All three repositories were non-archived when checked. Push dates describe repository activity, not a guarantee of future maintenance. The reference site https://zhangzhh.cn/ informed the paper-thumbnail and concise-summary arrangement; its code and personal content were not copied.

The publication component adapts `_includes/publications.md` from minimal-light at commit `1ea07f39518ac44644406380c83da6f89037c4fc`. It retains the figure/title/authors/venue/optional-links structure, mapped onto this site's Jekyll collections. The full upstream license is in `licenses/minimal-light-CC0.txt`. The existing AcademicPages license remains intact. The site shell, typography, CSS, navigation, and responsive layouts are custom.

## Editing content

- Homepage biography, research, education and industry projects: `_pages/about.md`.
- Publications: one Markdown file per work in `_publications/`.
- Add `featured: true` and `display_order` to include a paper in the redesigned lists.
- Paper metadata: `short_venue`, `display_year`, `status`, `author_line`, `summary`, `topic`, `project_name`.
- Paper images: `image`, `image_alt`, `figure_label`, `figure_caption`, and attribution fields for published figures.
- Preview framing uses `image_width`, `image_height` and the reviewed region in `_data/figure_bounds.json`. The overview and archive share this region. Detail pages and full-size links keep the complete source. The older `thumbnail_crop` values remain in front matter for historical versions.
- Paper links: `paperurl` (full URL), optional `paper_label` / `paper_action_label`, `pdfurl`, `htmlurl`, and `code`; existing overview permalinks remain unchanged.
- Teaching: `_teaching/`, with `course_name`, `teaching_role`, and `summary`.
- Shared design: `_layouts/academic.html`, `_layouts/academic-detail.html`, `assets/academic/style.css` and `site.js`.

## Preview / build

Use a current Ruby runtime and Bundler:

```sh
bundle install
bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

The site remains compatible with the repository's existing GitHub Pages build. No frontend build step is needed for the new design. The original theme's package manifest and assets are preserved for legacy pages.

## Content and image boundaries

The biography and paper statuses come from the existing homepage and repository. Two published method figures were extracted from the final IEEE papers and matched to their DOI and captions. MCTS-Track uses an author manuscript figure and remains marked under review. No experimental results were regenerated or independently validated for this redesign.

The publishing branch is `master`. The pre-redesign version is preserved at `backup/pre-redesign-2026-09-22`; all updates remain reversible through Git history.

## Homepage engagement (2026-09-24)

The separate Chinese name below the English name follows the typographic hierarchy of https://zheng-kai.com/; no personal content or code was copied.

The hero statement uses Newsreader, matching the English name. The Chinese name uses Adobe's [Source Han Serif SC Medium 2.003](https://github.com/adobe-fonts/source-han-serif/tree/2.003R/OTF/SimplifiedChinese), self-hosted as a WOFF2 subset containing only 吴昊阳. The subset is renamed `Haoyang Name Serif` to respect the reserved font name; its original glyph outlines are preserved. The upstream OFL notice is included as `assets/academic/fonts/Source-Han-Serif-OFL.txt`.

`assets/academic/engagement.js` adds a shared like count using the public Applause API at `https://applause.chabouis.fr`, the replacement service recommended by [applause-button](https://github.com/ColinEberhardt/applause-button). The small heart component is a custom implementation of its documented GET/POST protocol. All homepage URL variations use `https://henricwu.github.io/` as their key. Only confirmed server responses update the count. A local browser flag and Web Locks prevent ordinary repeat likes in the same browser; this is not account-based voting or fraud prevention. Clearing storage or using another browser removes that local restriction. A network failure never generates a fake increment or automatically retries a write.

The footer uses [Busuanzi](https://busuanzi.ibruce.info/)'s official script and `site_pv`. The script runs once per homepage load on the production hostname only, grouping homepage query/hash variants into the same total. Inner pages and local previews do not increment visits. This counts page loads, including repeat visits and checks, rather than unique people; ad blockers, disabled JavaScript or service outages can prevent a visit from being recorded. Counts depend on these third-party public services, and `—` indicates unavailable data. No credentials or private keys are embedded. The counters do not reconstruct historical visits before integration.

The earlier version used a rotating photo border, staggered diagram scans, click ripples, confirmed-like heart particles and subtle label/status pulses. Visible photo/diagram loops pause offscreen and in hidden tabs; reduced-motion settings disable decorative animation. The existing five-photo carousel and four-paper selection are preserved.

At the owner's request, displayed counts include fixed starting values of 1,283 likes and 1,891 homepage views. These are presentation baselines, not measured historical interactions. Each displayed number is its baseline plus the corresponding live provider total. Provider data is unchanged; successful likes still add exactly one, and service failures still show `—`. Baselines are configured in `assets/academic/engagement.js`.

## Appearance

The top-right appearance control offers Auto / Light / Dark on every redesigned page. Auto is the default and follows the visitor's local clock: light from 07:00 (inclusive) to 19:00 (exclusive), dark overnight. It rechecks once a minute and whenever the tab becomes visible. Explicit choices are saved in browser storage and synchronized across tabs; blocked storage still permits changes for the current page. `theme.js` runs before styles for the correct initial paint, and subsequent changes fade naturally unless reduced motion is requested. Paper figures retain their original white backgrounds for readability. Without JavaScript the site remains readable in the default light appearance.

## Publication update (2026-10-04)

The selection now contains five works. ReWorld-Track is a public arXiv preprint (2609.36677, v1, 2026-09-29), with the title and author order copied from its public abstract page. Its unchanged Fig. 2 SVG comes from https://arxiv.org/html/2609.36677v1/fig2_overview.svg under CC BY 4.0. The overview distinguishes illustrative bars/curves from experimental results. Links point to the abstract, PDF, and HTML. No code release is asserted.

MCTS-Track and AmbiCorrect list the full author order and OpenReview profile/paper URLs supplied by the owner; both remain Under review without a conference name. Opti3D credits Haoyang Wu as co-first and corresponding author, as clarified by the owner. Both existing IEEE DOI links were matched to the paper titles in Crossref. OpenReview automated access presented a verification challenge; its supplied URLs are retained without a claim of independently verified public access.

At the owner's subsequent request on 2026-10-04, the OpenReview paper and profile links for MCTS-Track and AmbiCorrect were removed while review is ongoing. Full author lists remain as plain text, with Haoyang Wu emphasized, and both statuses remain Under review.

ReWorld-Track author capitalization was corrected to Wang Sihan at the owner's request, in both the byline and citation.

## Visit counter recovery (2026-10-05)

The original Busuanzi JSONP endpoint returned HTTP 502 HTML and timed out; Chrome blocked its response with ERR_BLOCKED_BY_ORB. Homepage views now use Vercount's public JSON API at https://events.vercount.one/api/v2/log, following the request contract in its official https://events.vercount.one/js client and https://www.vercount.one/ documentation. There is exactly one request per production homepage load, no automatic retry, and no request on inner pages or local previews. The canonical homepage URL groups query/hash variants. Only page views are used; isNewUv is false and no visitor cookie is introduced. Existing owner-requested display baselines are unchanged. Vercount documents legacy Busuanzi synchronization, but complete historical migration has not been independently verified.

A successful, validated provider total is cached in this browser. During a later outage it remains visible with a dated Last recorded label; a first visit without a saved total shows no invented count. Storage failures do not prevent live results. API errors, malformed/non-integer/negative/unsafe counts, and timeouts cannot replace a saved total. Likes are unchanged.

## Previous compact publication browser (2026-10-22)

The homepage's Research in print section now starts with a compact, continuously rightward-moving filmstrip. Selecting a card opens the full list and focuses the corresponding paper; the native Explore papers disclosure also opens or closes all entries. The separate publications archive retains its full list. Both views are generated from the same featured publication collection, so new entries and the displayed paper count update together.

The filmstrip supports touch scrolling, arrow keys, explicit pause/play, and hover pause. Automatic motion stops while the full list is open, offscreen, or in a hidden tab, and starts paused when reduced motion is requested. Duplicate cards are excluded from keyboard navigation and the accessibility tree. Without JavaScript, the disclosure and original detail links remain usable. Printing expands the full list. Figure cropping is shared with the existing full publication rows.

Validated locally and after deployment at 1440px and 390px in light/dark appearances, including card selection, keyboard disclosure, pause controls, manual scrolling, reduced motion, no-JavaScript use, and the unchanged archive.

Selecting a filmstrip card now shows only that paper's details; selecting another replaces the visible row. The disclosure label follows the selected paper, and the archive remains the entry point for browsing all papers. The motion control has a contrasting circular play/pause SVG icon alongside its label, a 44px minimum target, and keyboard focus styling. Resuming motion closes the detail panel so the playback action takes effect immediately.


## Previous single-slide preview (v2)

The opening tracks a point along the portrait's SVG path once. The readout reports coordinates in the SVG viewBox. The portrait and research illustrations keep their static layout when scripts or motion are disabled.

Each featured work has one slide. Use the arrows, progress marks, swipe, Home or End to change slides. Manual navigation stops playback. The toolbar stays above the changing figure. Users can open an untrimmed original or zoom and pan in the dialog. Press Escape to return. The project title expands the matching entry. Closing it restores the complete Explore papers list. With scripting disabled, the strip scrolls horizontally and the disclosure and links remain native.

### Checking figure boundaries

Run the offline audit from the repository root with Pillow, NumPy, SciPy and PyMuPDF installed. It reads the public figures and writes the measurements to standard output. Jekyll needs only the reviewed JSON.

```sh
python3 _tools/figure_bounds.py > /tmp/homepage-figure-bounds.json
diff -u _data/figure_bounds.json /tmp/homepage-figure-bounds.json
```

The near-white edge flood produces a candidate. The display uses the stricter box plus five pixels where available. It excludes only pure white connected to the outside. The vector figure retains its entire viewBox. When replacing a figure, check the hash, source dimensions, labels, legends and arrows before accepting its new display box. A missing record or a dimension mismatch shows the whole image.

| Figure | Source | Display region (x, y, width, height) | Items checked at the edges |
| --- | --- | --- | --- |
| BindAdapt | 1536 × 556 | 15, 23, 1510, 512 | Input and output labels, return path, legend |
| CoWeave | 1536 × 663 | 19, 19, 1498, 626 | Output arrow, memory paths, training row |
| VoxPivot | 1536 × 594 | 19, 19, 1498, 571 | Policy headings, replay legend, bottom labels |

## Native publication strip (v3)

The cards glide from right to left at 26 CSS pixels per second. New papers enter from the right in publication order. At the loop boundary the two halves of the grid exchange positions. The scroll offset compensates in the same frame so each paper needs only one set of links. The meter wraps with the visible papers.

The blue entry light and violet exit light follow the scroll position. Each one brightens as a gap passes its edge. Both fade out when scrolling pauses and stay hidden in reduced motion or forced colors.

Clicking a card pauses the strip. A partly visible card moves fully into view. Play resumes from the current position. Horizontal swipes and keyboard navigation pause playback. Vertical page scrolling and hovering leave it running. The strip suspends motion offscreen and in hidden tabs. Reduced motion disables autoplay. The full list, direct links, original figures and native horizontal scrolling remain available without JavaScript.

Left and Right step between cards. Home and End reach the first and last papers. The All publications link leads directly to the complete archive.
