# Geneos Best Practice Guide - Roles and Responsibilities

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](./roles-and-responsibilities.md).

Several groups of people work with Geneos. They range from the teams that provide servers and network access to the people who only look at dashboards. This guide defines the roles that the best practice guides use. It describes who is usually responsible for each activity. It shows where responsibilities overlap or differ between organizations.

A role describes what a person does, not their job title. In a small organization, one person can have every role. In a large organization, each role can be a separate team, or several teams can share a role.

## Roles

### System Administrator

Provides and maintains the hosts and platform services that Geneos runs on. This includes work that other teams do for the System Administrator, such as Identity and Access Management (IAM), desktop, network and firewall teams. The System Administrator asks these teams to do a task, for example to open a port, create a service account or issue a certificate. They do not do Geneos tasks.

In some organizations, the System Administrator also installs the core Geneos components on dedicated servers. In most organizations, the System Administrator installs endpoint agents on the monitored servers.

### Geneos Administrator

Runs the Geneos platform, mostly from the command line with the `geneos` command or equivalent tools. The tasks include installing, upgrading, starting and stopping components, managing Transport Layer Security (TLS) certificates and doing daily health checks. They also manage the configuration on disk, such as YAML files, templates and [include files](./glossary.md#include-file) in the file system. The Geneos Administrator distributes Include files to Gateways. The Geneos Administrator does not usually decide what to monitor.

In some organizations, the Geneos Administrator also installs the core Geneos components on dedicated servers.

### Monitoring Engineer

Decides what to monitor and how to monitor it. Makes those changes in the Gateway configuration, usually with the [Gateway Setup Editor](./glossary.md#gateway-setup-editor). The tasks include [Managed Entities](./glossary.md#managed-entity) and attributes, Rules, Dataviews, Actions, [Active Times](./glossary.md#active-time) and the content of Include files.

This role covers the people who are also called "power users". They need configuration access. They are not responsible for the platform.

### Operator

Uses the Geneos user interfaces ([Active Console](./glossary.md#active-console) and Web Dashboard) in their daily work. The Operator acts on what they see, for example they acknowledge or snooze alerts, run commands and raise incidents. The Operator has no access to the Gateway configuration.

### Viewer

Has read-only access to the user interfaces, usually to dashboards for an application team. A Viewer cannot act on Geneos items. Most Viewers do not need to read these guides.

[Figure 17](#figure-17) shows how the roles relate to each other and to the Geneos Gateways.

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

<a id="figure-17"></a>**Figure 17.** How the roles relate to each other and to the Gateways.

## Responsibility Matrix

The matrix uses these codes.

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
| Install the `geneos` command | C | A | | | |
| Install core components (Gateways, Licence Daemon, Web Dashboard) | \* | \* | | | |
| Install Netprobes (endpoint agents) | A | C | | | |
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
| Upgrade the `geneos` command | | A | | | |
| **Retire** | | | | | |
| Decommission components and endpoints | R | A | C | | |

## Overlaps

Some activities do not belong to a single role. Agree these activities in your organization.

* **Include Files.** The Monitoring Engineer owns the content. The Geneos Administrator owns how the files reach the Gateways. Both roles review a change to the content. The Geneos Administrator needs a way to see what is deployed.

* **Certificates.** The System Administrator, often with an IAM or security team, owns the policy and any external Certificate Authority (CA). The Geneos Administrator uses the `geneos tls` commands to create and renew the certificates that Geneos uses.

* **Upgrades.** The Geneos Administrator does the upgrades. The System Administrator must approve host changes and outage windows. Monitoring Engineers test that the existing configuration still works.

* **Alert handling.** Operators act on alerts. The Monitoring Engineer decides if an alert is meaningful. Send repeated noisy alerts to the Monitoring Engineer. Avoid acknowledging them repeatedly.

## Variations Between Organizations

* **Who installs core components.** Where hosts have strict controls, the System Administrator installs them. Where the Geneos Administrator has the access, the Geneos Administrator installs them. In both cases, consult the Geneos Administrator on layout and versions, and consult the System Administrator on the host.

* **Who is the Monitoring Engineer.** In smaller organizations, this is the Geneos Administrator. In larger organizations, this can be a central team, or application teams that have access to a limited part of the configuration.

* **Change control.** Some organizations require formal approval and records for every change. Others use peer review. See [Version Management](../guide/05-configuration/07-version-management.md) for how to record each change.

* **Use of the `cordial` tools.** The guides describe how to do tasks with the `geneos` command, `dv2email`, `servicenow2`, `ims-gateway` and `libemail.so`. Each topic also explains the aim. Organizations that do not use these tools can meet the same aim with other methods.

## Starting Points

* System Administrators start with the guides for installation and TLS.

* Geneos Administrators read all of the guides, in particular the guides for installation, operations and maintenance, and Include files.

* Monitoring Engineers start with the guides for configuration, entity attributes and Include files.

* Operators and Viewers do not need these guides. The Geneos Administrator usually provides their access and training.

For a list of every best practice statement and the roles for each, see the [Best Practice Index](./best-practices.md).
