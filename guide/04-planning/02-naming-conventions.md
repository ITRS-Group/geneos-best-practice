# Geneos Best Practice Guide - Naming Conventions

>[!NOTE]
>**Audience:** Geneos Administrators and Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

## Naming Geneos Components

Gateway

Business Unit / LOB
Application
Environment, for example Prod or Dev
Instance number

[Netprobe](../../reference/glossary.md#netprobe)

Hostname '_' Port

Webserver / Webslinger follows Gateway + port

## Naming Configuration Items

Your organization can have internal standards for the names of the components of your IT estate. Follow them where possible. Then Geneos integrates cleanly, and alerts and other interactions have meaning outside your immediate team. A Configuration Management Database (CMDB) can drive these standards.

Give clear and meaningful names to these items in Geneos. Make the names unique where possible. Use the guidance for each item when you create it:

* **Probes.** Normally, the name of each Netprobe combines the hostname with its function or with the port that it listens on. Normally, end users do not see probe names.

* **[Managed Entities](../../reference/glossary.md#managed-entity).** Managed Entities are the core collection object for Geneos monitoring. Give each Managed Entity a unique name across your whole monitored estate.

* **Types and [Samplers](../../reference/glossary.md#sampler).** Types represent related collections of Samplers. Their names must show the overall objective of that monitoring. Sampler names must be unique on one Gateway. A Managed Entity can use more than one instance of a Sampler if you use Types to distinguish them, but this is rare.

  Gateways often share Types and Samplers through [Include files](../../reference/glossary.md#include-file). Their names must therefore be clear and meaningful in the context of the monitoring that is distributed over those Gateways.

## Grouping and Hierarchies

Name [Managed Entity Groups](../../reference/glossary.md#managed-entity-group) after the value of the primary attribute that the group sets. Keep the group names identical wherever the same group appears in more than one Include file, because Geneos merges groups by name. See [Aligning the group hierarchy with the View Path](./03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path). Names of groups, entities and other configuration items must use only plain ASCII characters (see [Spelling and language](./03-entity-attributes.md#spelling-and-language)).
