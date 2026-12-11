# Geneos Best Practice Guide - Naming Conventions

>[!NOTE]
>**Audience:** Geneos Administrators and Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Names are easy to choose at the start and hard to change later. A name appears in [XPaths](../../reference/glossary.md#xpath), in [Rules](../05-configuration/06-rules.md), in Include files, in alerts and in the State Tree. When you rename an item, you must find and change each place that uses the old name. This guide gives one set of name patterns, so that all the people who work on your estate choose names in the same way.

Your organization can already have internal standards for the names of the parts of your IT estate. Follow them where possible. Then Geneos fits into your estate, and alerts have meaning outside your immediate team. A Configuration Management Database (CMDB) can supply these names.

## General Rules

<a id="bp-name-1"></a>
>[!TIP]
>**BP-NAME-1:** Choose one name pattern for each kind of item, write it down, and use it for every item of that kind. Use plain ASCII characters, avoid spaces in names that leave Geneos or that people type, and avoid changeable information, such as a version, a date or a person, in a name.

A fixed pattern lets people predict a name instead of searching for it. A name with changeable information becomes wrong when the information changes. You cannot rename the item without a change to each XPath and Rule that uses it.

Use these rules for all names:

* **Use ASCII characters.** Use letters, numbers, underscores and hyphens. Avoid quotation marks, brackets, slashes and other punctuation. These characters need escaping in XML, in XPaths and in shell commands. See [Spelling and language](./04-entity-attributes.md#spelling-and-language).

* **Avoid spaces in names that leave Geneos or that people type.** Use no spaces in Gateway names, Managed Entity names, Sampler names, Dataview names and the column names of Toolkit and SQL Toolkit data. Geneos passes these names to other systems, to scripts, to reports and to commands. A space then needs quoting or escaping. A tool that does not do this splits the name into two parts. Use an underscore between words, for example `Retail_Payments`. A name of an item that stays in the Gateway setup, such as an Environment, a Rule or an active time, can have spaces. Use a pattern that is the same for all items of that kind.

* **Use underscores between words, and hyphens only where the source has them.** This is the same rule as for [attribute names](./04-entity-attributes.md), and you can follow it for other names to be consistent. It is less important for names than for attributes. Keep a host name as it is, because it often has hyphens.

* **Make the name describe the purpose.** A name such as `Trading_Production` tells the reader what the item is. A name such as `Group 7` does not.

* **Keep the name short.** Names appear in the State Tree, in alerts and in Dataview titles. A long name is cut off or is difficult to read.

* **Use one case style, and match the case exactly.** Keep the same use of capital letters for each kind of item. Treat all names in Geneos configuration as case-sensitive, for example in XPaths, in Rule and Action references, and in variable, Type and Environment names. Avoid relying on a case-insensitive match, unless the documentation says that the item is different. Some data values are different, for example the keys in a File Keyword Monitor (FKM) table with `BASIC` matching. These are data and not names.

* **Avoid using a name for a fact that an attribute holds.** Put the environment, location and similar facts in [attributes](./04-entity-attributes.md). Then you can change them without a rename.

## Naming Geneos Components

<a id="bp-name-2"></a>
>[!TIP]
>**BP-NAME-2:** Name each Gateway after its role, and not after its host, so that the name stays the same if you move the Gateway to a different server. Use the same Gateway name on both Gateways of a hot standby pair.

A Gateway name identifies the monitoring service, and not the server. The name of a Gateway appears in the XPath of every item that the Gateway shows, in Actions and in the configuration of every Netprobe that connects to it. A name that includes a hostname is wrong after a server replacement.

Use a pattern that makes the role of the Gateway clear. These items are normally in the name:

1. The business unit or line of business (LOB).

1. The application or the service that the Gateway monitors.

1. The environment, for example `Prod` or `Dev`.

1. An instance number, if there is more than one Gateway for the same role.

For example, `Retail_Payments_Prod_01`. Two Gateways in a [hot standby](../05-configuration/10-hot-standby.md) pair have the same Gateway name, because they are one logical Gateway.

The instance name that you use with the `geneos` command can be different from the Gateway name that is set with `gatewayname`. Use a short instance name that is easy to type, and set the Gateway name to the full pattern.

The `geneos` command accepts instance names that have letters, numbers, dots, hyphens and underscores. It also accepts spaces, but avoid them (see [BP-NAME-1](#bp-name-1)). It does not accept a name that is the same as a component type, or the word `all`. You can add more reserved names with the `reservednames` setting.

### Netprobes

<a id="bp-name-3"></a>
>[!TIP]
>**BP-NAME-3:** Name each [Netprobe](../../reference/glossary.md#netprobe) after its host and its function, with the port if a host has more than one Netprobe with the same function. Keep the Netprobe name different from the name of the Managed Entity.

Operators seldom see a Netprobe name. Administrators use it to find the Netprobe in the Gateway setup and in logs. A pattern of host, then function, then port (for example `host01_7036`) gives a unique name that shows where the Netprobe runs.

A Self-Announcing Netprobe (SAN) sets its own name. Use the same pattern in the SAN configuration, so that Probes that connect by themselves follow the same rule as Probes that you configure on the Gateway.

### Other Components

* **Web Server and Web Slinger.** Name them after the Gateway that they connect to, followed by the port.

* **The site name.** The `geneos` command uses the site name for the names of Include directories and files. Choose a name for the company, customer or client, and not for a region or an environment. Use the same site name on all servers. If you change it later, the existing Gateway setups do not change. See [Include Files](../05-configuration/02-include-files.md).

## Naming Configuration Items

Give clear and meaningful names to these items in Geneos. Make the names unique where possible. Use the guidance for each item when you create it:

* **[Managed Entities](../../reference/glossary.md#managed-entity).** Managed Entities are the core collection object for Geneos monitoring. Give each Managed Entity a unique name across your whole monitored estate. A common pattern is the host name followed by a short purpose, such as `host01_Infrastructure` and `host01_Trading`. See [BP-NAME-4](#bp-name-4).

* **Types and [Samplers](../../reference/glossary.md#sampler).** Types represent related collections of Samplers. Their names must show the overall objective of that monitoring. Sampler names must be unique on one Gateway. A Managed Entity can use more than one instance of a Sampler if you use Types to distinguish them, but this is rare.

  Gateways often share Types and Samplers through [Include files](../../reference/glossary.md#include-file). Their names must therefore be clear and meaningful in the context of the monitoring that is distributed over those Gateways.

* **Rules.** Name a Rule after the condition that it checks, for example `Disk Space Used`, and not after the severity that it sets. Operators and Administrators see Rule names in the Gateway log and in the editor.

* **Variables and Environments.** Use a name that shows the purpose of the variable, and use one meaning for each variable. Name an Environment after the kind of set and its value, such as `Region - Tokyo` or `Tier - Production`. See [Variables and Environments](../05-configuration/04-variables-and-environments.md).

* **Active times.** Name an active time after the time that it describes, for example `Office Hours London`. Include the region or calendar in the name when the same schedule exists for more than one region. See [Active Times](../05-configuration/05-active-times.md).

* **Include files.** Name each file with a prefix for its owner, then its layer, then its function. The supplied files use `itrs.layer1.server-health.xml`, and the matching site files use your site name in place of `itrs`. Keep file names lowercase, with dots between the parts and hyphens inside a part. See [Include Files](../05-configuration/02-include-files.md).

### Managed Entities

<a id="bp-name-4"></a>
>[!TIP]
>**BP-NAME-4:** Give each Managed Entity one name pattern that is unique across the whole estate, and put the environment, location and other facts in attributes instead of in the name.

A Managed Entity name must be unique in the whole Gateway setup. A name that is unique on one Gateway can also conflict with an entity in a shared Include file. The name pattern must therefore include enough to be unique on every Gateway that shares the files, such as the host name and the purpose.

The name must not hold facts that can change. If the name includes `Prod`, and the system moves to a different environment, the name is wrong. The [attributes](./04-entity-attributes.md) hold these facts. The View Path then builds the State Tree from the attributes.

## Names and Paths Decide What Merges

<a id="bp-name-5"></a>
>[!TIP]
>**BP-NAME-5:** To override an item from another Include file, such as a Sampler or a Rule, give your item the same name and put it at the same path through the groups. Avoid using the same name for a different item at a different path.

The Gateway merges the main setup file and the Include files before it validates the setup. The merge does the override, and the Gateway does not do it when it reads the configuration later. The merge matches items by their name and by their path through the groups. If both match, the item with the higher priority replaces the other item completely. If the name matches but the path is different, the merge does not see one item. It keeps both items, and the validation then reports an error for the duplicate name. Sampler names must be unique on one Gateway.

For example, the supplied file `itrs.layer1.server-health.xml` has a Sampler in a group. You copy the Sampler into your own file with a higher priority, to change one setting:

```text
itrs.layer1.server-health.xml, priority 10010 (example)
- 📁 Layer 1 - Server Health
  - 🟦 Sampler: CPU

Your site file, priority 520, the path matches
- 📁 Layer 1 - Server Health
  - 🟦 Sampler: CPU            <- replaces the supplied Sampler

Your site file, priority 520, the path is different
- 📁 My Samplers
  - 🟦 Sampler: CPU            <- not a replacement; the validation reports a duplicate name
```

The same is true for the main setup file. A Sampler in the main setup file with a higher priority replaces a Sampler from an Include file only if the names of all the Sampler groups on the path are the same. Names of groups are part of the path, so they are part of the name that you must keep stable.

This has these results for your names:

* **Do not rename a shared group or Sampler.** If you rename the group in your copy, the override stops working and the validation reports an error.

* **Copy the path as well as the name.** When you copy an item to override it, create the same groups above it with the same names, and then put the item in them.

* **Use the same group names in every file.** Groups merge by name, so groups with different names do not merge. See [Grouping and Hierarchies](#grouping-and-hierarchies).

* **Keep names the same across versions.** When you write a shared file, avoid renaming an item or a group in a new version. A user has an override that depends on the old name. See [Writing Include Files for Distribution](../05-configuration/07-writing-include-files.md).

For the full merge rules, see [Merging at the Configuration Item Level](../05-configuration/02-include-files.md#merging-at-the-configuration-item-level).

## Grouping and Hierarchies

Name [Managed Entity Groups](../../reference/glossary.md#managed-entity-group) after the value of the primary attribute that the group sets. Keep the group names identical wherever the same group appears in more than one Include file, because Geneos merges groups by name, and the group path is part of the identity of every item in the group (see [BP-NAME-5](#bp-name-5)). See [Aligning the group hierarchy with the View Path](./04-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path).

## Related Chapters

* [Entity Attributes](./04-entity-attributes.md): attribute names and values.

* [Include Files](../05-configuration/02-include-files.md): file layout and priorities.

* [Variables and Environments](../05-configuration/04-variables-and-environments.md): when to use variables.
