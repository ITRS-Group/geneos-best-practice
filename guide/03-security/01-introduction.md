# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators, and any security or Identity and Access Management (IAM) team, are consulted. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This section explains how to secure a Geneos estate. Security in Geneos answers three questions. Each question has a chapter:

| Question | Chapter |
| -------- | ------- |
| Can the components trust each other, and is the traffic between them encrypted? | [TLS Certificates](./02-tls-certificates.md) |
| Who can log in to a Gateway, and what can each person do? | [Authentication](./03-authentication.md) |
| What can a Netprobe run on the monitored host? | [Netprobe Security](./04-netprobe-security.md) |

## The Order of Work

Read the chapters in the order of the table. The order follows the order in which a project needs the decisions:

1. **Certificates first.** Decide who issues the certificates before you install the production components, because every component uses them. The installation chapters assume that you have decided.

1. **Then the users.** A demo system can run without authentication. A production Gateway needs authentication and roles before people use it.

1. **Then the Netprobes.** A Netprobe can run commands on the host for the users that connect through a Gateway. Set its password and permissions before you add it to a production estate.

## Security in Other Chapters

Some security settings belong to the task that they affect, so they are in other chapters:

* [Installing Netprobes](../02-installation/07-installing-endpoints.md) has the service account, secure mode and trusted Gateways of a Netprobe.

* [Include Files](../05-configuration/02-include-files.md) explains how to protect the files that hold the configuration.

* [Demo System](../02-installation/02-demo-system.md) explains why a demo system is not secure.

## The ITRS Documentation

These chapters do not replace the ITRS security documentation. They explain which controls to use and why, and each chapter ends with a See Also section that lists the ITRS pages with the details. The start of the ITRS documentation is [Security](https://docs.itrsgroup.com/docs/geneos/current/security/index.html).
