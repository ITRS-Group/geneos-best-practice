# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guides are grouped by lifecycle stage and each says who it is for. See [Roles and Responsibilities](./reference/roles-and-responsibilities.md).

This guide shows the recommended ways to install, configure, operate and maintain [Geneos](https://www.itrsgroup.com/products/geneos). The ITRS Professional Services team wrote most of it. The team has many years of experience with Geneos.

New readers start with [Geneos in Brief](./guide/01-introduction/01-geneos-in-brief.md) and [About This Guide](./guide/01-introduction/02-about-this-guide.md). Then they read the guide in order.

>[!IMPORTANT]
>These guides do not show how to use the [Active Console](./reference/glossary.md#active-console). They are for the people who manage the Geneos environment.

## Contents

The **guide** gives the topics in the order that you need them. The **reference** holds the detail.

### Guide

* Introduction

  * [Geneos in Brief](./guide/01-introduction/01-geneos-in-brief.md)

  * [About This Guide](./guide/01-introduction/02-about-this-guide.md)

  * [Getting the Tools](./guide/01-introduction/03-getting-the-tools.md)

* Install and Set Up

  * [Demo System](./guide/02-installation/01-demo-system.md)

  * [Host Preparation](./guide/02-installation/02-host-preparation.md)

  * [Licensing](./guide/02-installation/03-licensing.md)

  * [Software Archives](./guide/02-installation/04-software-repository.md)

  * [Installation of Core Components](./guide/02-installation/05-installing.md)

  * [Installing Endpoint Agents](./guide/02-installation/06-installing-endpoints.md)

  * [Profiles](./guide/02-installation/07-profiles.md)

  * [TLS Certificates](./guide/03-security/01-tls-certificates.md)

* Plan and Design

  * [Monitoring Layers](./guide/04-planning/01-monitoring-layers.md)

  * [Naming Conventions](./guide/04-planning/02-naming-conventions.md)

  * [Entity Attributes](./guide/04-planning/03-entity-attributes.md)

  * [Severities](./guide/04-planning/04-severities.md)

* Configure

  * [Configuration](./guide/05-configuration/01-configuration.md)

  * [Include Files](./guide/05-configuration/02-include-files.md)

  * [Variables and Environments](./guide/05-configuration/03-variables-and-environments.md)

  * [Active Times](./guide/05-configuration/04-active-times.md)

  * [Rules](./guide/05-configuration/05-rules.md)

  * [Writing Include Files for Distribution](./guide/05-configuration/06-writing-include-files.md)

  * [Gateway Configuration Version Management](./guide/05-configuration/07-version-management.md)

  * [Hot Standby Gateways](./guide/05-configuration/08-hot-standby.md)

  * [Authentication and Security](./guide/03-security/02-authentication-and-security.md)

* Operate and Upgrade

  * [Operations and Maintenance](./guide/06-operations/01-operations-and-maintenance.md)

  * [Upgrades and Releases](./guide/06-operations/02-upgrades-and-releases.md)

  * [Monitoring Health](./guide/06-operations/03-self-monitoring.md)

  * [Monitoring Coverage with GDNA](./guide/06-operations/04-gdna.md)

### Reference

* [Roles and Responsibilities](./reference/roles-and-responsibilities.md)

* [Glossary](./reference/glossary.md)

* [Best Practice Index](./reference/best-practices.md)

* [Author's Guide](./utils/docs/AUTHORS-GUIDE.md)

## Document History

| Version | Date       | Authors       | Description     |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-09-10 | Peter Galbavy | Initial release |

## PDF Generation

To build one PDF for each Markdown document and one combined book, run:

```shell
make pdf
```

The `make pdf` command writes the PDFs to `pdf/`. It uses the Barlow font, GitHub alert handling, Mermaid support and qpdf compression. Each page has the ITRS logo and the tag "ITRS Professional Services" in the header. The footer has the document title and the page number. The PDFs are a team publication, not an official ITRS Group publication, and the book says so on its cover and on its Document Control page.

The per-file PDFs keep their Markdown base names and output structure. For example, `guide/05-configuration/02-include-files.md` becomes `pdf/guide/05-configuration/02-include-files.pdf`. A link to another Markdown file becomes a link to the matching PDF.

The book is `pdf/geneos-best-practice-guide.pdf`. It has a cover, a Document Control page, a one-page introduction and a table of contents with page numbers. The guides follow in order, in parts. Each part and each chapter starts on a new page, and the PDF has bookmarks for all of them. Every link between guides is an internal link to the chapter or section. The book lists the best practice index, the glossary and the roles as appendices. Change the cover text, the version, the parts and the order of the chapters in `utils/pdf/book/book.json`. The introduction is `utils/pdf/book/introduction.md`. Set `BOOK_VERSION` and `BOOK_DATE` to override the version and date.

To build only the book, or only the per-file PDFs, use:

```shell
make book
make pdf PDF_TARGET=files
```

The build does not include other subdirectories until they are ready for publication. To include more directories recursively in the per-file PDFs, set a colon-separated list:

```shell
make pdf PDF_SUBDIRS='guide/06-operations'
```

To remove the generated PDFs, use `make pdf-clean`.

## Web Site

The guides are also published as a static web site on GitHub Pages at <https://itrs-group.github.io/geneos-best-practice/>. The site has a menu of all the guides, a list of the headings on each page, previous and next links, and links to the PDFs. It shows GitHub alerts (Note, Tip, Important, Warning and Caution) in the same way as GitHub, and it shows the Mermaid diagrams.

To build the site on your computer, run:

```shell
make site
```

The `make site` command writes the site to `site/`. Open `site/index.html` in a browser. If `pdf/` has PDFs from `make pdf`, the site includes them and links to them. A link to a file that is not part of the site, such as a file in `legacy`, goes to the file in the GitHub repository. The build stops with an error when a link points to a heading that does not exist.

The workflow `.github/workflows/pages.yml` builds the PDFs and the site and publishes them when a change reaches the `main` branch. For the first publication, set the source of GitHub Pages to "GitHub Actions" in the repository settings.

>[!NOTE]
>Earlier versions of these guides are in DOC and PDF format in the [Legacy](legacy/README.md) area. The current guides are live documents. The authors update them when Geneos has new features and when they learn better ways to use Geneos.

## ITRS Resources

Read these guides together with the official ITRS Geneos documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)

* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
