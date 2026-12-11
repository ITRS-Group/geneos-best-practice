# Repository instructions

This repository is the Geneos Best Practice Guide: Markdown chapters, a PDF build and a GitHub Pages site. It is a team publication by ITRS Professional Services. Read this file first in a new session. Details are in [README.md](README.md) and [utils/docs/AUTHORS-GUIDE.md](utils/docs/AUTHORS-GUIDE.md), and the Author's Guide is the authority on writing style.

## Layout

* `guide/NN-part/NN-chapter.md`: the chapters, in six parts (Getting Started, Installation, Security, Planning, Configuration, Operations). The file names set the order.

* `reference/`: the appendices (best practice index, glossary, roles). `reference/best-practices.md` is generated. Never edit it by hand. Add a statement's roles to `utils/docs/bp-roles.json`, add any new area to `AREAS` in `utils/docs/bp-index.py`, then run `python3 utils/docs/bp-index.py`.

* `TODO.md`: the "Upcoming Changes" page of the web site. Only the maintainer gives the items. Do not invent items.

* `archived-guides/`: the version 1.x guides (DOC and PDF era). Keep them as they are. Do not change links or versions inside them. `archive/` is a different directory, with drafts.

* `utils/pdf/`: the PDF build. `utils/pdf/book/book.json` has the parts, the appendices and the cover text. `utils/pdf/book/document-control.json` is the single version, date, status, authors and history for the whole guide. `utils/pdf/book/introduction.md` is the PDF's one-page introduction.

* `utils/site/`: the GitHub Pages generator. `utils/docs/`: authoring tools.

* `pdf/`: the built PDFs, committed. `/site/` and `/build/` are build output and are ignored by Git.

## Authoring standards

Follow the Author's Guide. The rules that are easiest to miss:

* Write ASD-STE100 Simplified Technical English: short sentences, active voice, present tense, one word for one meaning, no idioms. Keep the articles. Use the terms of the Glossary.

* Use US English, except ITRS product names and the noun "licence" ("Licence Daemon", "licence file"). Use "license" for the verb. Keep code names as the product spells them.

* Use plain ASCII for Geneos labels. Attribute names are in capitals, with letters, digits and underscores only.

* Leave a blank line before and after every list item, including nested lists. In a block quote use an empty quoted line (`>`).

* Call the whole publication "the guide", never "the book". The PDF and the site both say "guide".

* Write "the `geneos` command" in headings and at first use, so that it is not confused with the Geneos product. Name the side where it matters: client, Gateway or proxy.

* A best practice statement is a `>[!TIP]` callout with a bold label (`**BP-AREA-N:**`) and an `<a id="bp-area-n"></a>` anchor, directly under the heading it covers. One statement for each section.

* A diagram is a Mermaid block followed by a numbered caption in the form `<a id="figure-N"></a>**Figure N.** Caption.` The numbers run through the whole guide in reading order. The PDF build fails when a number is out of order.

* Give every code block a language. `bash`, `console`, `xml`, `yaml`, `ini`, `cron` and `rule` get a Copy button on the web. `text`, or no language, does not (directory trees, lists). Start a user's command with `$ ` (the site shows the prompt and does not copy it, or the output after it). Use `# ` as a root prompt only in `console` blocks, because it is a comment in `bash`.

* Link to the official documentation with `current` in the URL, not a version number, for example `https://docs.itrsgroup.com/docs/geneos/current/...`. Check that a changed link opens.

* Do not rewrite the official documentation. Explain why and when, and link to it for how.

* The web pages must not say "This document is not company confidential". That sentence is only in the PDF, from `document-control.json`.

## PDF build

* Run `make pdf` (needs Docker). It builds the image `geneos-best-practice-docs` from the `Dockerfile` and writes the whole guide, one PDF for each part and the reference PDF to `pdf/`. Use `make pdf PDF_OUTPUT=build/pdf` to keep the committed files unchanged. `make book` builds only the whole guide. `make pdf PDF_TARGET=sections` builds only the parts. `make pdf-test` runs the unit tests and the shell syntax checks.

* The pipeline: Markdown with markdown-it, Mermaid to SVG with `mmdc`, Chrome (Puppeteer) to PDF, then Ghostscript to PDF/A-2b and a smaller size. Barlow is the font. Ligatures are off in `book.css` so that "fi" and "fl" stay searchable after the PDF/A step.

* Diagram sizes are set in `utils/pdf/render.cjs` (`diagramSize`). A diagram never splits across pages. A wide diagram goes on a landscape page.

* The guide has one version, in `document-control.json`. For a release, set `status` to an empty string, update `date`, add a history row, rebuild with `make pdf`, update the sizes in the download table of `README.md` (and the version in its Document History), and commit the PDFs.

* The PDF build prints a warning for the link from the Getting Started Introduction chapter to `archived-guides/README.md`, because the file is not in the guide. That is expected.

## GitHub Pages site

* The site is built by `make site` (Docker again) into `site/`, or `SITE_OUTPUT=...`. It uses the PDFs in `PDF_OUTPUT` for the download links. `.github/workflows/pages.yml` builds the PDFs and the site on every push to `main` and deploys them. The repository's Pages source must be "GitHub Actions".

* The generator is `utils/site/site.cjs`, with `site.css`, `site.js`, `landing.md` (the text of the landing page), `darken-mermaid.cjs`, the two `mermaid-config*.json` files and `build-site.sh`. The unit tests are `site.test.cjs`. The README is not a page. `index.html` is the landing page. `Document Control` is generated from `document-control.json`, and `TODO.md` becomes the Upcoming Changes page.

* All links are relative, so the site works under `/geneos-best-practice/` and under any other path. `SITE_BASE` is only for the 404 page. A link to a file that is not in the site goes to the repository on GitHub. A link to a heading that does not exist fails the build.

* Search is Pagefind, run at the end of `build-site.sh` on the pages that have `data-pagefind-body`.

* Diagrams are drawn twice, light and dark. `darken-mermaid.cjs` rewrites each diagram's own theme and pastel colors for the dark copy. Diagrams use Arial through `mermaid-config.json`, because a diagram is sized for the font that draws it and a browser image cannot load the site's fonts. Do not set another font in a diagram. Labels are SVG text, so they cannot be cut off. An SVG gets its width and height from its `viewBox`, and the page shows it at that size or smaller. A click opens the zoom dialog.

* The site font is `"Barlow", Helvetica, sans-serif`, as on itrsgroup.com. Text is justified with hyphenation, as in the PDF.

* `.gitignore` uses `/site/` and `/build/`, with the leading slash. A plain `site/` also hides `utils/site/` and the generator is then not committed.

* To look at a build, serve the output directory, for example `python3 -m http.server 8080 --directory build/site`. Check the result in a real browser: light and dark, a narrow window, and the contents drawer. Headless Chrome in the image is available for screenshots.

## Working in the repository

* Make one commit for each branch or pull request, so that the pull request text fills in from it. Do not commit generated files except the PDFs in `pdf/`.

* Do not invent facts about Geneos behavior. Check commands and options in the product or the official documentation.

* The audience is Geneos Administrators, Monitoring Engineers and System Administrators. Each chapter starts with a Note that names its audience.
