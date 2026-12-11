# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guide is in parts by lifecycle stage and each chapter says who it is for. See [Roles and Responsibilities](./reference/roles-and-responsibilities.md).

This guide shows the recommended ways to plan, install, configure, operate and maintain [Geneos](https://www.itrsgroup.com/products/geneos). The ITRS Professional Services team wrote most of it. The team has many years of experience with Geneos.

>[!IMPORTANT]
>This guide does not show how to use the [Active Console](./reference/glossary.md#active-console). It is for the people who manage the Geneos environment.

## Read It Online

For the best experience, read the guide on the web site: **<https://itrs-group.github.io/geneos-best-practice/>**

The site has search, a contents drawer, light and dark themes, diagrams that you can zoom, and a copy button on each code block. It also has the Document Control and Upcoming Changes pages.

New readers start with the [Introduction](./guide/01-getting-started/01-introduction.md) and [Geneos in Brief](./guide/01-getting-started/02-geneos-in-brief.md). Then they read the guide in order.

## Download the PDFs

The PDFs have the same text as the web site. Use them to read offline or to print. The version and the date are on the cover of each PDF.

| Download | Contents |
|----------|----------|
| [Whole guide](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-guide.pdf) | All six parts and the reference |
| [Part 1: Getting Started](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-01-getting-started.pdf) | How to use this guide, what Geneos is and how to get the tools |
| [Part 2: Installation](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-02-installation.pdf) | Hosts, licensing, software archives, core components and Netprobes |
| [Part 3: Security](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-03-security.pdf) | TLS certificates, authentication and Netprobe security |
| [Part 4: Planning](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-04-planning.pdf) | Monitoring layers, names, attributes and severities |
| [Part 5: Configuration](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-05-configuration.pdf) | Include files, variables, rules, version management and pipelines |
| [Part 6: Operations](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-06-operations.pdf) | Daily operation, upgrades, monitoring health and coverage |
| [Reference](https://github.com/ITRS-Group/geneos-best-practice/raw/main/pdf/geneos-best-practice-reference.pdf) | Roles, glossary and the best practice index |

## Contents

The guide has six parts, in the order that you need them. The reference holds the detail.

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

## Upcoming Changes and Earlier Editions

The [Upcoming Changes](./TODO.md) page lists the work that is planned for the next releases. If you find that something is missing, wrong or out of date, please [raise an issue](https://github.com/ITRS-Group/geneos-best-practice/issues). Please tell us which chapter and section you mean.

The earlier guides (version 1.x) are in DOC and PDF format in the [Archived Guides](./archived-guides/README.md) area. This guide replaces them. Use this guide for new work.

## Document History

The guide has one version for all chapters. The version, the date, the author and the history are in `utils/pdf/book/document-control.json`.

| Version | Date       | Author                          | Description |
| ------- | ---------- | ------------------------------- | ----------- |
| 2.0     | 2026-12-10 | ITRS Professional Services (PG) | First unified edition. The earlier guides (version 1.x) are in [archived-guides](./archived-guides/). |

Copyright 2026 ITRS Group. All Rights Reserved. This document is not company confidential. ITRS Professional Services writes and maintains it. It is a team publication, not an official ITRS Group publication.

## Maintaining the Guide

To write or change a chapter, follow the [Author's Guide](./utils/docs/AUTHORS-GUIDE.md). To build the PDFs and the web site, see [Building the Guide](./utils/README.md). The web site publishes from the `main` branch with GitHub Pages.

## ITRS Resources

Read this guide together with the ITRS Geneos product documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)

* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
