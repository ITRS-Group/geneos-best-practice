# Geneos Best Practice Guide - Naming Conventions

>[!NOTE]
>**Audience:** Geneos Administrators and Monitoring Engineers. See [Roles and Responsibilities](../overview/roles-and-responsibilities.md).

## Naming Geneos Components

Gateway

Business Unit / LOB
Application
Environment - Prod, Dev etc.
Instance number

Netprobe

Hostname '_' Port

Webserver / Webslinger follows Gateway + port

## Naming Configuration Items

Your organisation may already have internal standards on naming components of your IT estate. Follow those where possible to ensure that Geneos integrates cleanly and any alerts and other interactions have meaning outside your immediate team. You may have a Configuration Management Database (CMDB) that drives this.

Things in Geneos that should have clear, sensible and (generally) unique names:

* Probes

  Each Netprobe is normally identified using a combination of the hostname and either it's function or the port it listens on. Normally probe names are not visible to end-users.

* Managed Entities

  Managed Entities form the core collection object for Geneos monitoring. Each Managed Entity should be uniquely named across your whole monitored estate.

* Types and Samplers

  Types represent related collections of samplers and their names should reflect the overall objective of that monitoring. Sampler names must be unique on a particular Gateway but more than one instance of a Sampler can be used in a Managed Entity as long as you use Types to distinguish them. This is however rare.

  Both Types and Samplers are often shared between Gateways through Include Files and because of this their names should be clear and meaningful given the context of the monitoring distributed over those Gateways.

## Grouping and Hierarchies
