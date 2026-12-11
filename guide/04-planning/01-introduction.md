# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who define the policy for names, attributes and severities. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This section explains what to decide before you write the configuration. A change to the plan costs little. A change to a live estate costs much more, because names, attributes and severities appear in every Gateway, in every Rule and in the view of every Operator.

## The Decisions

>[!IMPORTANT]
>Planning depends on a clear idea of severity. If you have not read [Severities](../01-getting-started/03-severities.md), read it first.

Make these decisions in this order. Each decision uses the results of the one before it:

| Decision | What you decide | Chapter |
| -------- | --------------- | ------- |
| What to monitor | Which layers of monitoring you need, and where to start | [Monitoring Layers](./02-monitoring-layers.md) |
| What to call it | The names of components, Include files, Samplers and groups | [Naming Conventions](./03-naming-conventions.md) |
| How to describe it | The attributes of each Managed Entity, which build the State Tree and select the monitoring | [Entity Attributes](./04-entity-attributes.md) |
| What it means | What each severity means, how severities escalate and who responds | [Severities](../01-getting-started/03-severities.md) |

## What You Have at the End

Write down the result of each decision. The configuration chapters use the results:

* a list of the layers that you monitor, with an owner for each layer;

* a naming standard;

* a taxonomy of attributes, with the values that each attribute can have; and

* a severity policy.

The next section, Configuration, shows how to build the Gateway configuration from these decisions. See [Introduction](../05-configuration/01-introduction.md) in that section for the order of work.
