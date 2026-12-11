# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Geneos Administrators, with System Administrators who provide the servers. Monitoring Engineers read the chapters about health and coverage. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

>[!IMPORTANT]
>Good operation depends on severities that Operators trust. Read [Severities](../01-getting-started/03-severities.md) first. It explains why a view must be green or grey in normal operation, and how to snooze an item without hiding a real fault.

This section explains how to run a Geneos estate after the installation: the daily commands, the upgrades, and how to check that the monitoring itself works.

## The Questions That Each Chapter Answers

| Question | Chapter |
| -------- | ------- |
| How do I start, stop, inspect and change the components? | [Operations and Maintenance](./02-operations-and-maintenance.md) |
| How do I move to a new release, and go back if I must? | [Upgrades and Releases](./03-upgrades-and-releases.md) |
| How do I know that the monitoring itself is working? | [Monitoring Health](./04-self-monitoring.md) |
| How do I find the servers that Geneos does not monitor? | [Monitoring Coverage with GDNA](./05-gdna.md) |

## The Order of Work

Start with the daily commands, because every other chapter uses them. Plan the upgrades next, because a Geneos release changes the components that you operate. Then add the monitoring of the monitoring: first the health of the components, and then the coverage of the estate.

## Operations in Other Sections

Some operations tasks are in other sections, because they belong to the task that they support:

* [Gateway Configuration Version Management](../05-configuration/08-version-management.md) and [Promoting Changes with a Pipeline](../05-configuration/09-promotion-and-pipelines.md) explain how to change the configuration safely.

* [Hot Standby Gateways](../05-configuration/10-hot-standby.md) explains how to protect a Gateway from a server fault.

* [TLS Certificates](../03-security/02-tls-certificates.md) explains how to renew certificates.
