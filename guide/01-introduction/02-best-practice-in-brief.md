# Geneos Best Practice Guide - Best Practice in Brief

>[!NOTE]
>**Audience:** Everyone. Read this page if you do not have time to read the whole guide. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This page is a short summary of our approach. It gives the main ideas, the main risks and the main rules. Each section links to the guide that has the detail. The full list of rules is in the [Best Practice Statements](../../reference/best-practices.md).

## The Main Ideas

* **Plan first, then build.** Decide what you monitor, how you name it and what each severity means before you build. A change to the plan is cheap. A change to a live estate is not. See [Planning](../04-planning/01-monitoring-layers.md).

* **Build in layers.** Put the common monitoring in shared [Include files](../../reference/glossary.md#include-file). Put the local differences in small files with a higher priority. Do not copy a rule to many places. See [Include Files](../05-configuration/02-include-files.md).

* **Describe, do not list.** Give each [Managed Entity](../../reference/glossary.md#managed-entity) a few Attributes, such as its role and its environment. Let the rules select the right entities from those Attributes. Then a new server needs no new rule. See [Entity Attributes](../04-planning/03-entity-attributes.md).

* **Keep names and severities the same everywhere.** A shared naming scheme and one meaning for each severity make the estate easy to read. They also make rules and reports easy to write. See [Naming Conventions](../04-planning/02-naming-conventions.md) and [Severities](../04-planning/04-severities.md).

* **Keep the configuration in version control.** Every change has an author, a reason and a way back. See [Version Management](../05-configuration/07-version-management.md).

* **Change through a pipeline.** Test a change in a test system first. Then promote the same files to production. See [Promoting Changes with a Pipeline](../05-configuration/08-promotion-and-pipelines.md).

## Security

* **Use TLS everywhere.** Encrypt each connection between the components. Use certificates that your own certificate authority signs. See [TLS Certificates](../03-security/01-tls-certificates.md).

* **Give each person the least access that they need.** Use groups and roles, not shared accounts. Do not store a password in plain text. See [Authentication and Security](../03-security/02-authentication-and-security.md).

* **Keep secrets out of the repository.** Store private keys and passwords in a protected place. Store only the setup files in version control.

* **Open only the ports that you need.** Know which component opens each connection. See [Installing Endpoints](../02-installation/06-installing-endpoints.md).

## Planning and Installation

* **Get the licence files early.** A Gateway cannot run in production without a valid licence. Start the licence request as soon as you know the dates. See [Licensing](../02-installation/03-licensing.md).

* **Prepare each host in the same way.** Use the same user, directory layout and limits on all hosts. See [Host Preparation](../02-installation/02-host-preparation.md).

* **Keep a software repository.** Install from one set of approved packages. Then all hosts run the versions that you tested. See [Software Repository](../02-installation/04-software-repository.md).

* **Start with a demo system.** Use it to learn and to test an idea before it touches production. See [Demo System](../02-installation/01-demo-system.md).

## The Main Risks

| Risk | What happens | How to reduce it |
| --- | --- | --- |
| A change goes straight to production | A mistake raises false alerts or hides real ones | Test first, review each change and promote with a pipeline |
| Rules and names differ from team to team | Operators cannot trust or compare the data | Use one set of conventions and shared Include files |
| An Include file is not available | A Gateway does not start, or it runs old content | Mark only essential files as required, keep a cache and alert on errors |
| A certificate or a licence ends | Connections fail, or the Gateway stops | Record the end dates and alert before they pass |
| One Gateway fails | Monitoring stops | Use a hot standby pair and test the failover |
| Too many alerts | People ignore them | Define severities, tune the thresholds and review the alerts often |
| A change has no record | You cannot find the cause of a problem | Use version control and Gateway hooks |

See [Hot Standby Gateways](../05-configuration/09-hot-standby.md), [Rules](../05-configuration/05-rules.md) and [Self-Monitoring](../06-operations/03-self-monitoring.md).

## Changing the Configuration Safely

We recommend these steps for each change:

1. Make the change in a branch of the repository.

2. Let a second person review it.

3. Let the pipeline check the files, and publish them to the test environment.

4. Look at the result in the test Gateways.

5. Approve the release. The pipeline then publishes the same files to production.

6. Gateways load the new files at a planned time, outside the business operating hours.

7. Check that each Gateway runs the new version.

You can use the same steps for a rollback. See [Include Files](../05-configuration/02-include-files.md#include-files-from-a-url), [Active Times](../05-configuration/04-active-times.md) and [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md).

## Operating the Estate

* **Monitor the monitoring.** Use Health Gateways to watch your own Gateways, Netprobes and licences. See [Self-Monitoring](../06-operations/03-self-monitoring.md).

* **Keep a routine.** Keep the configuration in version control, review the alerts and plan the upgrades. See [Operations and Maintenance](../06-operations/01-operations-and-maintenance.md).

* **Upgrade in a fixed order.** Upgrade the test system first. Then upgrade the Licence Daemons, the Gateways and the Netprobes, in that order. See [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md).

## Where to Go Next

| If you are... | Read |
| --- | --- |
| New to Geneos | [Geneos in Brief](./01-geneos-in-brief.md), then [About This Guide](./03-about-this-guide.md) |
| Installing Geneos | [Installation](../02-installation/01-demo-system.md) and [Security](../03-security/01-tls-certificates.md) |
| Designing the monitoring | [Planning](../04-planning/01-monitoring-layers.md) |
| Writing configuration | [Configuration](../05-configuration/01-configuration.md) |
| Running the estate | [Operations](../06-operations/01-operations-and-maintenance.md) |
| Looking for a rule | [Best Practice Statements](../../reference/best-practices.md) |
