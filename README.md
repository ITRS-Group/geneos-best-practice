# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guides are grouped by lifecycle stage and each says who it is for. See [Roles and Responsibilities](./01-overview/01-roles-and-responsibilities.md).

In this guide we show you how we recommend you install, configure, operate and maintain Geneos. This guide has been written largely by the ITRS Professional Services team who have, between them, many decades of experience with Geneos.

>[!IMPORTANT]
>These guides do not show you how to use the [Active Console](./01-overview/02-glossary.md#active-console) and are intended for those who will be managing the Geneos environment.

[Geneos](https://www.itrsgroup.com/products/geneos) is a powerful, complex and mature monitoring product for the _Always-On Enterprise_ with a particular focus on financial services.

While it is not critical that you have Geneos experience, it would be better if you take some time to familiarize yourself with the architecture of the software. To find out more about Geneos as an enterprise monitoring platform, please take a look around the online documentation, starting with [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html).

## Contents

* Start

  * [Roles and Responsibilities](./01-overview/01-roles-and-responsibilities.md)

  * [Glossary](./01-overview/02-glossary.md)

  * [Getting Started](./01-overview/03-getting-started.md)

* Install and Set Up

  * [Host Preparation](./02-installation/01-host-preparation.md)

  * [Installation of Core Components](./02-installation/02-installing.md)

  * [Software Archives](./02-installation/03-software-repository.md)

  * [Installing Endpoint Agents](./02-installation/04-installing-endpoints.md)

  * [Demo System](./02-installation/05-installing-demo.md)

  * [TLS Certificates](./03-security/01-tls-certificates.md)

* Plan and Design

  * [Monitoring Layers](./04-planning/01-monitoring-layers.md)

  * [Naming Conventions](./04-planning/02-naming-conventions.md)

  * [Entity Attributes](./04-planning/03-entity-attributes.md)

  * [Severities](./04-planning/04-severities.md)

* Configure

  * [Configuration](./05-configuration/01-configuration.md)

  * [Include Files](./05-configuration/02-include-files.md)

  * [Variables and Environments](./05-configuration/03-variables-and-environments.md)

  * [Active Times](./05-configuration/04-active-times.md)

  * [Rules](./05-configuration/05-rules.md)

  * [Writing Include Files for Distribution](./05-configuration/06-writing-include-files.md)

  * [Authentication and Security](./03-security/02-authentication-and-security.md)

* Operate and Upgrade

  * [Operations and Maintenance](./06-operations/01-operations-and-maintenance.md)

  * [Upgrades and Releases](./06-operations/02-upgrades-and-releases.md)

  * [Monitoring Health](./06-operations/03-self-monitoring.md)

* Reference

  * [Best Practice Index](./best-practices.md)

  * [Author's Guide](./utils/docs/AUTHORS-GUIDE.md)

## Document History

| Version | Date       | Authors       | Description     |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-09-10 | Peter Galbavy | Initial release |

## PDF Generation

Build one PDF for each Markdown document in the top level and in the `01-overview`, `02-installation`, `03-security`, `04-planning`, `05-configuration` and `06-operations` directories with:

```shell
make pdf
```

The PDFs are written to `pdf/` using the same Barlow font, GitHub alert
handling, Mermaid support, print stylesheet, and qpdf compression used by
Cordial. Files keep their Markdown base names and output structure, so
`05-configuration/02-include-files.md` becomes `pdf/05-configuration/02-include-files.pdf`.

Other subdirectories are opt-in until they are ready for publication. To include
future directories recursively, set a colon-separated list:

```shell
make pdf PDF_SUBDIRS='07-collection-agent:guides'
```

For example, `07-collection-agent/example.md` becomes
`pdf/07-collection-agent/example.pdf`. Use `make pdf-clean` to remove generated
PDFs.

>[!NOTE]
>Previous versions of these guides were published in DOC/PDF format and are available in the [Legacy](legacy/README.md) area. This current guides are maintained as live documents and will be updated as new features are added to Geneos and as we learn more about how to use it effectively.

## ITRS Resources

These guides should be read in conjunction with the official ITRS Geneos documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)
* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
