# Geneos Best Practice Guide

>[!NOTE]
>**Audience:** Everyone. The guides are grouped by lifecycle stage and each says who it is for. See [Roles and Responsibilities](./overview/roles-and-responsibilities.md).

In this guide we show you how we recommend you install, configure, operate and maintain Geneos. This guide has been written largely by the ITRS Professional Services team who have, between them, many decades of experience with Geneos.

>[!IMPORTANT]
>These guides do not show you how to use the [Active Console](./overview/glossary.md#active-console) and are intended for those who will be managing the Geneos environment.

[Geneos](https://www.itrsgroup.com/products/geneos) is a powerful, complex and mature monitoring product for the _Always-On Enterprise_ with a particular focus on financial services.

While it is not critical that you have Geneos experience, it would be better if you take some time to familiarize yourself with the architecture of the software. To find out more about Geneos as an enterprise monitoring platform, please take a look around the online documentation, starting with [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html).

## Contents

* Start

  * [Roles and Responsibilities](./overview/roles-and-responsibilities.md)

  * [Glossary](./overview/glossary.md)

  * [Getting Started](./overview/getting-started.md)

* Plan and Design

  * [Monitoring Layers](./planning/monitoring-layers.md)

  * [Naming Conventions](./planning/naming-conventions.md)

  * [Entity Attributes](./planning/entity-attributes.md)

  * [Severities](./planning/severities.md)

* Install and Set Up

  * [Host Preparation](./installation/host-preparation.md)

  * [Installation of Core Components](./installation/installing.md)

  * [Software Archives](./installation/software-repository.md)

  * [Installing Endpoint Agents](./installation/installing-endpoints.md)

  * [Demo System](./installation/installing-demo.md)

  * [TLS Certificates](./security/tls-certificates.md)

* Configure

  * [Configuration](./configuration/configuration.md)

  * [Include Files](./configuration/include-files.md)

  * [Variables and Environments](./configuration/variables-and-environments.md)

  * [Active Times](./configuration/active-times.md)

  * [Rules](./configuration/rules.md)

  * [Authentication and Security](./security/authentication-and-security.md)

* Operate and Upgrade

  * [Operations and Maintenance](./operations/operations-and-maintenance.md)

  * [Upgrades and Releases](./operations/upgrades-and-releases.md)

  * [Monitoring Health](./operations/self-monitoring.md)

* Reference

  * [Best Practice Index](./best-practices.md)

## Document History

| Version | Date       | Authors       | Description     |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-09-10 | Peter Galbavy | Initial release |

## PDF Generation

Build one PDF for each Markdown document in the top level and in the `overview`, `planning`, `installation`, `security`, `configuration` and `operations` directories with:

```shell
make pdf
```

The PDFs are written to `pdf/` using the same Barlow font, GitHub alert
handling, Mermaid support, print stylesheet, and qpdf compression used by
Cordial. Files keep their Markdown base names and output structure, so
`configuration/include-files.md` becomes `pdf/configuration/include-files.pdf`.

Other subdirectories are opt-in until they are ready for publication. To include
future directories recursively, set a colon-separated list:

```shell
make pdf PDF_SUBDIRS='collection-agent:guides'
```

For example, `collection-agent/example.md` becomes
`pdf/collection-agent/example.pdf`. Use `make pdf-clean` to remove generated
PDFs.

>[!NOTE]
>Previous versions of these guides were published in DOC/PDF format and are available in the [Legacy](legacy/README.md) area. This current guides are maintained as live documents and will be updated as new features are added to Geneos and as we learn more about how to use it effectively.

## ITRS Resources

These guides should be read in conjunction with the official ITRS Geneos documentation.

### Documentation and Releases

* [Geneos Documentation](https://docs.itrsgroup.com/docs/geneos/current/index.html)
* [ITRS Downloads](https://resources.itrsgroup.com/downloads)
