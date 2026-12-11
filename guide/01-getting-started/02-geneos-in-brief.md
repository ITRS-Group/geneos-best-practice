# Geneos Best Practice Guide - Geneos in Brief

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

[Geneos](https://www.itrsgroup.com/products/geneos) is the ITRS monitoring product for the _Always-On Enterprise_. It has a particular focus on financial services. This page gives a short introduction for new readers. It does not replace the product documentation, which is the authority on what each feature does. For the full description, read [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html).

## The Components

Geneos has a small number of components. Each component does one job. Learn these components first, because every guide refers to them.

* **Netprobe.** Runs on or near the monitored item and collects the data. A Netprobe runs [Samplers](../../reference/glossary.md#sampler). Each Sampler collects one kind of data, such as CPU, a log file or a database query.

* **Gateway.** Collects the data from many Netprobes. It applies the rules that decide what is normal, raises alerts and gives the data to users. The Gateway holds the configuration, so most of these guides are about the Gateway.

* **Active Console and Web Dashboard.** These are the user interfaces. Operators and Viewers use them to see the state of the estate and to do tasks on it.

* **Licence Daemon.** Gives licences to the Gateways and records their use. A production Gateway needs it.

* **Collection Agent.** This is a newer method to collect data. It runs with a Netprobe. This guide does not cover it yet.

The arrows in [Figure 1](#figure-1) show which component opens each connection.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  UI["Active Console and<br/>Web Dashboard<br/>(Operators and Viewers)"] -->|connects to| GW["Gateway<br/>(the control room)"]
  GW -->|connects to| NP1["Netprobe<br/>(sensors on a server)"]
  GW -->|connects to| NP2["Netprobe<br/>(sensors on another server)"]
  SAN["Self-Announcing Netprobe<br/>(for example on a desktop)"] -->|connects to| GW
```

<a id="figure-1"></a>**Figure 1.** Geneos components and the connections between them.

>[!NOTE]
>**The city comparison.** You can compare your IT estate to a city. The infrastructure (servers, networks and storage) is like the utilities of the city. The monitoring agents are like sensors in buildings. The Gateway is like the control room. It collects the readings and raises an alarm when a reading is abnormal.
>
>A hospital has sensors that you install and connect to the control room in advance. In Geneos, a server with a Netprobe that you install in advance is like the hospital. A home registers itself when someone lives in it. A desktop computer is like the home, and it uses a [Self-Announcing Netprobe](../../reference/glossary.md#self-announcing-netprobe).

## The Terms You Will Meet

These four terms appear in all of the guides. Read each definition once now. The [Glossary](../../reference/glossary.md) describes each term and links to the official documentation.

* **Managed Entity.** A [Managed Entity](../../reference/glossary.md#managed-entity) is the monitored item, usually a server or an application instance. [Attributes](../04-planning/04-entity-attributes.md) describe it, and [rules](../05-configuration/05-rules.md) apply to it.

* **Dataview.** A [Dataview](../../reference/glossary.md#dataview) is the table of live data that a Sampler produces. Rules examine the cells of a Dataview and set their severity.

* **Include file.** An [Include file](../../reference/glossary.md#include-file) holds a piece of Gateway configuration that you can share and reuse. This guide recommends that you build your configuration in layers with Include files.

* **Severity.** [Severity](../04-planning/05-severities.md) shows whether an item is normal, needs attention or has failed. The user interfaces show it with a color. It moves up the tree of items to the place where an Operator sees it.

You do not need to know these terms in detail to continue. Each guide introduces the terms that it needs.
