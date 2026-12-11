# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guides are grouped by lifecycle stage and each says who it is for. See [Roles and Responsibilities](./reference/roles-and-responsibilities.md).

This guide shows the recommended ways to install, configure, operate and maintain [Geneos](https://www.itrsgroup.com/products/geneos). The ITRS Professional Services team wrote most of it. The team has many years of experience with Geneos.

New readers start with the [Introduction](./guide/01-getting-started/01-introduction.md) and [Geneos in Brief](./guide/01-getting-started/02-geneos-in-brief.md). Then they read the guide in order.

>[!IMPORTANT]
>These guides do not show how to use the [Active Console](./reference/glossary.md#active-console). They are for the people who manage the Geneos environment.

## Contents

The **guide** gives the topics in the order that you need them. The **reference** holds the detail.

### Guide

* Getting Started

  * [Introduction](./guide/01-getting-started/01-introduction.md)

  * [Geneos in Brief](./guide/01-getting-started/02-geneos-in-brief.md)

  * [Best Practice in Brief](./guide/01-getting-started/03-best-practice-in-brief.md)

  * [Getting the Tools](./guide/01-getting-started/04-getting-the-tools.md)

* Installation

  * [Introduction](./guide/02-installation/01-introduction.md)

  * [Demo System](./guide/02-installation/02-demo-system.md)

  * [Host Preparation](./guide/02-installation/03-host-preparation.md)

  * [Licensing](./guide/02-installation/04-licensing.md)

  * [Software Archives](./guide/02-installation/05-software-repository.md)

  * [Installation of Core Components](./guide/02-installation/06-installing.md)

  * [Installing Netprobes](./guide/02-installation/07-installing-endpoints.md)

  * [Profiles](./guide/02-installation/08-profiles.md)

* Security

  * [Introduction](./guide/03-security/01-introduction.md)

  * [TLS Certificates](./guide/03-security/02-tls-certificates.md)

  * [Authentication](./guide/03-security/03-authentication.md)

  * [Netprobe Security](./guide/03-security/04-netprobe-security.md)

* Planning

  * [Introduction](./guide/04-planning/01-introduction.md)

  * [Monitoring Layers](./guide/04-planning/02-monitoring-layers.md)

  * [Naming Conventions](./guide/04-planning/03-naming-conventions.md)

  * [Entity Attributes](./guide/04-planning/04-entity-attributes.md)

  * [Severities](./guide/04-planning/05-severities.md)

* Configuration

  * [Introduction](./guide/05-configuration/01-introduction.md)

  * [Include Files](./guide/05-configuration/02-include-files.md)

  * [Variables and Environments](./guide/05-configuration/03-variables-and-environments.md)

  * [Active Times](./guide/05-configuration/04-active-times.md)

  * [Rules](./guide/05-configuration/05-rules.md)

  * [Writing Include Files for Distribution](./guide/05-configuration/06-writing-include-files.md)

  * [Gateway Configuration Version Management](./guide/05-configuration/07-version-management.md)

  * [Promoting Changes with a Pipeline](./guide/05-configuration/08-promotion-and-pipelines.md)

  * [Hot Standby Gateways](./guide/05-configuration/09-hot-standby.md)

* Operations

  * [Introduction](./guide/06-operations/01-introduction.md)

  * [Operations and Maintenance](./guide/06-operations/02-operations-and-maintenance.md)

  * [Upgrades and Releases](./guide/06-operations/03-upgrades-and-releases.md)

  * [Monitoring Health](./guide/06-operations/04-self-monitoring.md)

  * [Monitoring Coverage with GDNA](./guide/06-operations/05-gdna.md)

### Reference

* [Roles and Responsibilities](./reference/roles-and-responsibilities.md)

* [Glossary](./reference/glossary.md)

* [Best Practice Index](./reference/best-practices.md)

* [Author's Guide](./utils/docs/AUTHORS-GUIDE.md)

## Document History

The guide has one version for all chapters. The version, the date, the author and the history are in `utils/pdf/book/document-control.json`. The guides do not have their own document control tables.

| Version | Date       | Author                         | Description |
| ------- | ---------- | ------------------------------ | ----------- |
| 2.0     | 2026-12-10 | ITRS Professional Services (PG) | First unified edition. The earlier guides (version 1.x) are in [archived-guides](./archived-guides/). |

Copyright 2026 ITRS Group. All Rights Reserved. This document is not company confidential.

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
>Earlier versions of these guides are in DOC and PDF format in the [Archived Guides](archived-guides/README.md) area. The current guides are live documents. The authors update them when Geneos has new features and when they learn better ways to use Geneos.

## ITRS Resources

Read these guides together with the ITRS Geneos product documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)

* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
