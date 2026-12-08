# Geneos Best Practice Guide - Roles and Responsibilities

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](./01-roles-and-responsibilities.md).

Running Geneos well involves several groups of people, from the teams who provide servers and network access to the people who only look at dashboards. This guide defines the roles used throughout the best practice guides, describes who is normally responsible for what, and shows where responsibilities overlap or vary between organizations.

Roles describe what someone does, not their job title. In a small organization one person may hold every role. In a large one each role may be a separate team, or be split across several.

## Roles

### System Administrator

Provides and looks after the hosts and platform services that Geneos runs on. This includes the work done by other teams on their behalf, such as identity and access management (IAM), desktop, and network and firewall teams, who are usually asked to do something rather than doing Geneos tasks themselves, for example opening a port, creating a service account or issuing a certificate.

In some organizations the System Administrator also installs the core Geneos components on dedicated servers. In most they install endpoint agents on the servers being monitored.

### Geneos Administrator

Runs the Geneos platform, mostly from the command line using the `geneos` program or equivalent tools. This includes installing, upgrading, starting and stopping components, managing TLS certificates, daily health checks, and the configuration that lives on disk, such as YAML files, templates and [include files](./02-glossary.md#include-file) stored on the filesystem. They distribute Include files to Gateways but do not normally decide what the monitoring should be.

In some organizations the Geneos Administrator also installs the core Geneos components on dedicated servers.

### Monitoring Engineer

Decides what is monitored and how, and makes those changes in Gateway configuration, normally using the [Gateway Setup Editor](./02-glossary.md#gateway-setup-editor). This includes [Managed Entities](./02-glossary.md#managed-entity) and attributes, Rules, Dataviews, Actions, [Active Times](./02-glossary.md#active-time) and the content of Include files.

This role covers the people who would otherwise be called "power users". They need configuration access but are not responsible for running the platform.

### Operator

Uses the Geneos user interfaces ([Active Console](./02-glossary.md#active-console) and Web Dashboard) interactively as part of their daily work. They act on what they see, for example by acknowledging or snoozing alerts, running commands and raising incidents. They do not have access to Gateway configuration.

### Viewer

Has read-only access to the user interfaces, usually to dashboards for an application team. Viewers cannot act on Geneos items. Most Viewers never need to read these guides.

The diagram shows how the roles relate to each other and to the Geneos Gateways:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  SA["System Administrator"] -->|"hosts, accounts,<br/>network, certificates"| GA["Geneos Administrator"]
  GA -->|"installs, upgrades,<br/>distributes include files"| GW["Gateways and<br/>Netprobes"]
  ME["Monitoring Engineer"] -->|"defines what is monitored<br/>in Gateway configuration"| GW
  GW -->|"Dataviews and events"| OP["Operator"]
  GW -->|"read-only Dataviews"| VW["Viewer"]
  OP -.->|"noisy or missing alerts"| ME
```

## Responsibility Matrix

The matrix uses these codes:

* **R**: Responsible. Does the work.

* **A**: Accountable. Owns the outcome and approves the work. Where a role is both, only **A** is shown.

* **C**: Consulted. Gives input before the work is done.

* **I**: Informed. Told after the work is done.

* **\***: Varies by organization. See [Variations](#variations-between-organizations).

| Activity | System Administrator | Geneos Administrator | Monitoring Engineer | Operator | Viewer |
| -------- | :------------------: | :------------------: | :-----------------: | :------: | :----: |
| **Plan and design** | | | | | |
| Naming conventions and entity attributes | C | A | R | C | |
| Monitoring layers and coverage | C | C | A | C | I |
| **Install and set up** | | | | | |
| Servers, accounts, ports and firewall rules | A | C | | | |
| Certificates and trust for TLS | R | A | | | |
| Prepare and maintain the software archives | C | A | | | |
| Install the `geneos` program | C | A | | | |
| Install core components (Gateways, Licence Daemon, Web Dashboard) | \* | \* | | | |
| Install endpoint agents (Netprobes) | A | C | | | |
| **Configure** | | | | | |
| Gateway configuration and Include file content | | C | A | I | |
| Distribute Include files to Gateways | | A | C | | |
| On-disk configuration (YAML, templates) | | A | I | | |
| Gateway user accounts and permissions | C | A | I | | |
| **Operate** | | | | | |
| Daily platform health checks | | A | I | | |
| Start, stop and restart components | I | A | | | |
| Respond to and act on alerts | | I | C | A | |
| Dashboards for application teams | | C | A | | I |
| **Change and upgrade** | | | | | |
| Approve configuration changes | | C | A | I | |
| Upgrade Geneos releases | C | A | I | I | I |
| Upgrade the `geneos` program | | A | | | |
| **Retire** | | | | | |
| Decommission components and endpoints | R | A | C | | |

## Overlaps

Some activities cannot be assigned to a single role. These are the ones to agree explicitly in your organization.

* **Include Files.** The Monitoring Engineer owns what is in them and the Geneos Administrator owns how they reach the Gateways. A change to content should be reviewed by both, and the Geneos Administrator should have a way to see what is deployed.

* **Certificates.** The System Administrator, often with an IAM or security team, owns the policy and any external certificate authority. The Geneos Administrator uses `geneos tls` to create and renew the certificates that Geneos uses.

* **Upgrades.** The Geneos Administrator carries them out, but the System Administrator must agree host changes and outage windows, and Monitoring Engineers should test that existing configuration still works.

* **Alert handling.** Operators act on alerts but the Monitoring Engineer owns whether an alert is meaningful. Repeated noisy alerts should come back to the Monitoring Engineer, not be acknowledged away.

## Variations Between Organizations

* **Who installs core components.** The System Administrator installs them where hosts are tightly controlled, and the Geneos Administrator does where they have the access to do it. Whoever does it, the Geneos Administrator should be consulted on layout and versions, and the System Administrator on the host.

* **Who is the Monitoring Engineer.** In smaller organizations this is the Geneos Administrator. In larger ones it may be a central team, or application teams who are given access to a limited part of the configuration.

* **Change control.** Some organizations require formal approval and records for every change, and others rely on peer review. See the guide on change management for how to apply best practice in each case.

* **Use of the `cordial` tools.** The guides describe how to do things with `geneos`, `dv2email`, `servicenow2`, `ims-gateway` and `libemail.so`. Each topic also explains what must be achieved, so that organizations that do not use these tools can meet the same aim another way.

## Starting Points

* System Administrators should start with the guides for installation and TLS.

* Geneos Administrators should read all of the guides, in particular installation, operations and maintenance, and Include files.

* Monitoring Engineers should start with configuration, entity attributes and Include files.

* Operators and Viewers should not need these guides. Their access and training will normally be provided by the Geneos Administrator.

For a list of every best practice statement and the roles involved in each, see the [Best Practice Index](../best-practices.md).
