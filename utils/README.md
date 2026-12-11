# Building the Guide

This page is for the people who maintain the guide. It describes how to build the PDFs and the web site. The authoring rules are in the [Author's Guide](./docs/AUTHORS-GUIDE.md).

## PDF Generation

To build the PDFs, run:

```shell
make pdf
```

The `make pdf` command writes these files to `pdf/`:

* `geneos-best-practice-guide.pdf`: the whole guide.

* `geneos-best-practice-NN-NAME.pdf`: one PDF for each part of the guide, for example `geneos-best-practice-02-installation.pdf`.

* `geneos-best-practice-reference.pdf`: the reference pages.

There is no PDF for each chapter. The chapters keep the same numbers in the part PDFs and in the whole guide. A link to a chapter in another part opens the PDF of that part.

The PDFs use the Barlow font, GitHub alert handling and Mermaid support. Each page has the ITRS logo and the tag "ITRS Professional Services" in the header. The footer has the title of the guide with its version, for example "Geneos Best Practice Guide v2.0 (in review)", and the page number. The PDFs are a team publication, not an official ITRS Group publication, and the cover says so. They carry a copyright notice, and they are not confidential.

The whole guide has a cover, a Document Control page, a one-page introduction and a table of contents with page numbers. The guides follow in order, in parts. Each part and each chapter starts on a new page, and the PDF has bookmarks for all of them. Every link between guides is an internal link to the chapter or section. The best practice index, the glossary and the roles are the appendices. The cover text, the parts and the order of the chapters are in `utils/pdf/book/book.json`. The version, the status (for example "In review"; empty for a release), the date, the author, the copyright notice and the history are in `utils/pdf/book/document-control.json`. The introduction is `utils/pdf/book/introduction.md`. Set `BOOK_VERSION` and `BOOK_DATE` to override the version and date.

A diagram is never split between two pages, and the build keeps diagrams small enough that a page break before a diagram leaves at most about a third of a page empty. A wide diagram that would be too small to read on a portrait page goes on its own landscape page.

The build makes the PDFs smaller with Ghostscript and converts them to PDF/A-2b for archives. The PDF/A conversion keeps the bookmarks and the links. It removes the accessibility tags that Chrome adds.

To build only the whole guide, or only the part PDFs, use:

```shell
make book
make pdf PDF_TARGET=sections
```

To remove the generated PDFs, use `make pdf-clean`.

## Website

The guides are also published as a static web site on GitHub Pages at <https://itrs-group.github.io/geneos-best-practice/>. The site has a landing page with the PDF downloads, a contents drawer that you can open and close, breadcrumbs, a list of the headings on each page, previous and next links, and search. The settings menu sets the theme (system, light or dark) and the font, and it downloads the PDF of the section, the PDF of the whole guide, or the Markdown of the chapter. Each code block has a copy button. The site shows GitHub alerts (Note, Tip, Important, Warning and Caution) in the same way as the PDFs, and it shows the Mermaid diagrams, with a separate dark version of each for the dark theme. The page does not print well on paper, so a printed page tells the reader to use the PDFs.

To build the site on your computer, run:

```shell
make site
```

The `make site` command writes the site to `site/`. Open `site/index.html` in a browser. If `pdf/` has PDFs from `make pdf`, the site includes them and links to them. A link to a file that is not part of the site, such as a file in `archived-guides`, goes to the file in the GitHub repository. The build stops with an error when a link points to a heading that does not exist.

The workflow `.github/workflows/pages.yml` builds the PDFs and the site and publishes them when a change reaches the `main` branch. For the first publication, set the source of GitHub Pages to "GitHub Actions" in the repository settings.

>[!NOTE]
>Earlier versions of these guides are in DOC and PDF format in the [Archived Guides](../archived-guides/README.md) area. The current guides are live documents. The authors update them when Geneos has new features and when they learn better ways to use Geneos.

