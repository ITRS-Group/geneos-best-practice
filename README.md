# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guide is in parts by lifecycle stage and each chapter says who it is for. See [Roles and Responsibilities](./reference/roles-and-responsibilities.md).

This guide shows the recommended ways to plan, install, configure, operate and maintain [Geneos](https://www.itrsgroup.com/products/geneos). The ITRS Professional Services team wrote most of it. The team has many years of experience with Geneos.

>[!IMPORTANT]
>This guide does not show how to use the [Active Console](./reference/glossary.md#active-console). It is for the people who manage the Geneos environment.

## Read It Online

For the best experience, read the guide on the web site: **<https://itrs-group.github.io/geneos-best-practice/>**

The site has search, a contents drawer, light and dark themes, diagrams that you can zoom, and a copy button on each code block. It also has the Document Control and Upcoming Changes pages.

New readers start with the Introduction and Geneos in Brief, then read the guide in order. The site has the full contents list.

## Download the PDFs

The PDFs have the same text as the web site. Use them to read offline or to print. The version and the date are on the cover of each PDF.

| Download | Contents | Size |
|----------|----------|------|
| [Whole guide](./pdf/geneos-best-practice-guide.pdf?raw=true) | All six parts and the reference | 4.0 MB |
| [Part 1: Getting Started](./pdf/geneos-best-practice-01-getting-started.pdf?raw=true) | How to use this guide, what Geneos is, what severities mean and how to get the tools | 335 KB |
| [Part 2: Installation](./pdf/geneos-best-practice-02-installation.pdf?raw=true) | Hosts, licensing, software archives, core components and Netprobes | 786 KB |
| [Part 3: Security](./pdf/geneos-best-practice-03-security.pdf?raw=true) | TLS certificates, authentication and Netprobe security | 471 KB |
| [Part 4: Planning](./pdf/geneos-best-practice-04-planning.pdf?raw=true) | Monitoring layers, names, attributes and severities | 530 KB |
| [Part 5: Configuration](./pdf/geneos-best-practice-05-configuration.pdf?raw=true) | Include files, variables, rules, version management and pipelines | 1.4 MB |
| [Part 6: Operations](./pdf/geneos-best-practice-06-operations.pdf?raw=true) | Daily operation, upgrades, monitoring health and coverage | 624 KB |
| [Reference](./pdf/geneos-best-practice-reference.pdf?raw=true) | Roles, glossary and the best practice index | 374 KB |

## Upcoming Changes and Earlier Editions

The [Upcoming Changes](./TODO.md) page lists the work that is planned for the next releases. If you find that something is missing, wrong or out of date, please [raise an issue](https://github.com/ITRS-Group/geneos-best-practice/issues). Please tell us which chapter and section you mean.

The earlier guides (version 1.x) are in DOC and PDF format in the [Archived Guides](./archived-guides/README.md) area. This guide replaces them. Use this guide for new work.

## Document History

The guide has one version for all chapters. The version, the date, the author and the history are in `utils/pdf/book/document-control.json`.

| Version | Date       | Author                          | Description |
| ------- | ---------- | ------------------------------- | ----------- |
| 2.0.2   | 2026-12-16 | ITRS Professional Services (PG) | Installing Netprobes: RPM and `tar.gz` installation, with upgrade and rollback commands. |
| 2.0.1   | 2026-12-14 | ITRS Professional Services (PG) | Minor changes to the web site only. The content of the guide is not changed. |
| 2.0     | 2026-12-11 | ITRS Professional Services (PG) | First unified edition. The earlier guides (version 1.x) are in [archived-guides](./archived-guides/). |

Copyright 2026 ITRS Group. All Rights Reserved. This document is not company confidential. ITRS Professional Services writes and maintains it. It is a team publication, not an official ITRS Group publication.

## Maintaining the Guide

To write or change a chapter, follow the [Author's Guide](./utils/docs/AUTHORS-GUIDE.md). To build the PDFs and the web site, see [Building the Guide](./utils/README.md). The web site publishes from the `main` branch with GitHub Pages.

## ITRS Resources

Read this guide together with the ITRS Geneos product documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)

* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
