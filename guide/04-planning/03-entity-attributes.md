# Geneos Best Practice - Configuration - Attributes

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who define the attribute taxonomy. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Attributes are fixed name/value pairs that apply only to [Managed Entities](../../reference/glossary.md#managed-entity) ("entities"). Use them to label, group and filter entities quickly. The [Glossary](../../reference/glossary.md) lists the Geneos terms in this guide. Use attributes in a consistent way across your monitored estate to get the best results from Geneos.

## Use Attributes Instead of Entity Names

<a id="bp-attr-1"></a>
>[!TIP]
>**BP-ATTR-1:** Use attributes to label, group and filter Managed Entities, and avoid relying on wildcard matching of entity names.

An attribute is a defined label that you set once. Consistent attributes across the estate make the grouping and filtering of entities reliable, which a wildcard match on entity names does not give.

<!-- CHECK: this "why" for BP-ATTR-1 is new text; confirm it states the reasons you want (for example, entity names change or follow no pattern). -->

## Set Attributes at the Highest Level

<a id="bp-attr-2"></a>
>[!TIP]
>**BP-ATTR-2:** Set attributes at the highest level possible (Managed Entity Groups or Dynamic Mapping Groups) to ensure consistency and reduce repetitive configuration.

When you set an attribute once on a group, every entity below it gets the same value, and you do not repeat the configuration. You can set attributes on [Managed Entity Groups](../../reference/glossary.md#managed-entity-group) and on individual Managed Entities. You can also set them on Dynamic Mapping Groups and Dynamic Mappings, which create [Dynamic Entities](../../reference/glossary.md#dynamic-entity). A Managed Entity inherits the attributes of its Managed Entity Group. A Dynamic Mapping inherits the attributes of its Dynamic Mapping Group, and each Dynamic Entity inherits them from its Dynamic Mapping.

## Attribute Basics

<a id="bp-attr-3"></a>
>[!TIP]
>**BP-ATTR-3:** Avoid overloading entities with too many attributes; use only those that are relevant for labeling, grouping, and filtering. Use Annotations for additional name/value pairs needed for Actions and Effects.

Too many attributes on an entity make the Gateway configuration difficult to manage and maintain. Use only the attributes that you need to label, group and filter your entities. The [taxonomy](#recommended-taxonomy) below is a list to choose from, not a set to adopt in full. Use [Annotations](../../reference/glossary.md#annotation) for extra values that pass contextual information to Actions and Effects. Do not use attributes for these values.

Attribute names and values are case-sensitive. Use the same case every time, so that they stay consistent across the Geneos estate.

### Names

<a id="bp-attr-4"></a>
>[!TIP]
>**BP-ATTR-4:** Keep attribute names in all **CAPITALS**, using only plain ASCII letters, digits and underscores (not dashes or spaces), to ensure consistency and ease of use across your Geneos estate.

Geneos also exports attributes outside Geneos (see [Uses](#uses-of-entity-attributes) below). It passes each attribute to the scripts that Actions and Effects run, as an environment variable of the form `NAME=VALUE`. It also sends each attribute to ITRS Analytics as an `ENTITY_ATTRIBUTE` metric. These rules apply even if the [Gateway Setup Editor (GSE)](../../reference/glossary.md#gateway-setup-editor) allows a wider character set. A name must work as an environment variable name, so dashes and spaces are not allowed. Check each new attribute name against these rules. A name must be:

* in all **CAPITALS**

* made of letters, digits and underscores only, with no digit as the first character and a single underscore between words, for example `OS_FAMILY` and not `OS-FAMILY` or `OS FAMILY`

* in plain ASCII characters only, as are all labels in Geneos (see [Spelling and language](#spelling-and-language))

### Spelling and language

Your organization's policy decides the spelling and language of attribute names and values. Write the policy down and apply it everywhere, because `DATACENTER` and `DATACENTRE` are different attributes to Geneos. The table shows the likely pairs where the spelling differs by region:

| US (used in this guide) | British            |
| ----------------------- | ------------------ |
| `DATACENTER`            | `DATACENTRE`       |
| `ORGANIZATION`          | `ORGANISATION`     |
| `Center`, `Color`       | `Centre`, `Colour` |

This guide uses US spelling. If your policy is British spelling, change the spelling in the examples.

The exception is the name of a Geneos product, component or feature. It must match the official ITRS documentation, whatever your policy for other words. For example, the ITRS documentation names the component the _Licence Daemon_ and the plugin _Licence Usage_. The profiles of the `geneos` command generate the attribute `LICENCE_DAEMON` for it. Do not change it to `LICENSE_DAEMON`, although this guide otherwise uses US spelling. The ITRS documentation uses "license" in some generic text, log output and cell names such as `licenseFile`. These uses are not the name of the component.

>[!IMPORTANT]
>If your organization works in a language other than English, you can use names and values in that language, for example `STANDORT` or `RECHENZENTRUM`. Geneos supports only plain ASCII for all of its labels, not only attribute names and values. Do not use accented or non-Latin characters (`é`, `ü`, `ß`, `ñ`, `日本`). Transliterate them (`ue` for `ü`, `ss` for `ß`) or use the English term instead.

### Values

The values of an attribute can be more general than the names, but they must be consistent across your estate. Avoid these inconsistencies:

* mixed case, such as `London` and `LONDON`

* a mix of abbreviations and full names, such as `PROD` and `Production`

* different word separators, such as `Data Center 1` and `Data-Center-1`

Each value must have a clear meaning. Enforce this with a policy of consistent definition and use. The [Attribute Validation](#enforcing-the-policy-with-attribute-validation) check, described below, supports the policy.

Some values name a group of like things. These values appear as nodes in the [Active Console](../../reference/glossary.md#active-console) State Tree when you use them in a [View Path](../../reference/glossary.md#view-path). In practice, these are `COMPONENT` and `SUBCOMPONENT`. Make these values plural, for example `Gateways`, `Netprobes` and `Web Servers`. Attributes that identify one specific item, for example `GATEWAY` or `NETPROBE`, are singular and hold the name of that item.

Use one agreed pair of values, such as `True` and `False`, for Boolean-style attributes, for example `INCIDENT` and `MAINTENANCE`. Do not use other values for them.

>[!IMPORTANT]
>Values, like names and every other label in Geneos, must use plain ASCII characters only. Geneos does not support other characters here. Do not use accented or non-Latin characters in values such as city names. Transliterate them (`Zurich`, not `Zürich`) or use the English form. See [Spelling and language](#spelling-and-language).

## Core Attributes

To start, use the attributes below. Begin with the primary list and then add the secondary and tertiary attributes as required. The [taxonomy](#recommended-taxonomy) gives a longer list of suggested names and their uses.

The attributes form two small hierarchies, shown in the list below. Avoid gaps in them: set a level only if the level above it is set. The one deliberate exception is that infrastructure entities set `COMPONENT` without `APPLICATION` (see [When to set APPLICATION](#when-to-set-application)). Gaps change where entities appear in the State Tree (see [below](#state-tree-hierarchy-in-active-console-via-the-view-path-setting)). Set the levels in this order:

* `CATEGORY` > `SUBCATEGORY`

* `APPLICATION` > `COMPONENT` > `SUBCOMPONENT`

### Primary

<a id="bp-attr-5"></a>
>[!TIP]
>**BP-ATTR-5:** Use `ENVIRONMENT`, `LOCATION` and `CATEGORY` attributes for all entities to ensure consistent classification and easier management across your Geneos estate.

| Attribute     | Examples                                      | Description                                  |
| ------------- | --------------------------------------------- | -------------------------------------------- |
| `ENVIRONMENT` | `Production`, `QA`, `UAT`, `Development`      | The environment in which the entity operates |
| `LOCATION`    | Data center name, City, Country, Cloud Region | The physical or cloud location of the entity |
| `CATEGORY`    | `Infrastructure`, `Application`, `Database`   | The high-level category of the entity        |

Choose values that fit your environment and use cases. Consistent attribute names make your Geneos estate easier to manage and understand. Pick one spelling for each value, for example `Production` or `PROD`. Do not use both.

>[!NOTE]
>`ENVIRONMENT` is the attribute name only. Geneos also has a configuration item called an _Environment_ (a collection of variables, see [Variables and Environments](../05-configuration/03-variables-and-environments.md)). The two are unrelated.

### Secondary

<a id="bp-attr-6"></a>
>[!TIP]
>**BP-ATTR-6:** Consider using `SUBCATEGORY`, `APPLICATION`, `COMPONENT` and `SUBCOMPONENT` attributes for a more detailed classification of entities, if they show meaningful distinctions in your environment. Do not leave gaps between levels, other than the absence of `APPLICATION` for infrastructure.

| Attribute      | Examples                           | Description                                                                                              |
| -------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `SUBCATEGORY`  | `Servers`, `Switches`              | Refines the `CATEGORY`                                                                                   |
| `APPLICATION`  | `Geneos`, `Jenkins`, `Oracle`      | The specific software product or business service being monitored; see [below](#when-to-set-application) |
| `COMPONENT`    | `Database Servers`, `Web Servers`  | A class of part within the `APPLICATION` (or infrastructure)                                             |
| `SUBCOMPONENT` | `Front End`, `Pluggable Databases` | Refines the `COMPONENT`, only where a further split is useful                                            |

For example, a trading platform can use `APPLICATION=Trading`, `COMPONENT=Web Servers` and `SUBCOMPONENT=Front End`. An Oracle database can use `APPLICATION=Oracle`, `COMPONENT=Instances` and `SUBCOMPONENT=Pluggable Databases`.

#### When to set APPLICATION

<a id="bp-attr-7"></a>
>[!TIP]
>**BP-ATTR-7:** Set `APPLICATION` for every entity that monitors a specific program or service (Layer 2 and above) and leave it unset for infrastructure entities; do not invent placeholder values.

`APPLICATION` names a piece of software or a business service, so it does not apply to every entity. Infrastructure, such as the operating system, CPU, memory and disks of a server, does not belong to an application. Do not give it a made-up value such as `Infrastructure`, `None` or `N/A`. Such a value duplicates `CATEGORY` or adds false values to the list that you filter on.

Use these rules for each of the [monitoring layers](01-monitoring-layers.md):

* **Layer 0 and Layer 1** (Gateway and server health) are infrastructure. Set `CATEGORY=Infrastructure` and describe what is monitored with `COMPONENT` (for example `System`). Leave `APPLICATION` unset.

* **Layer 2 and above** monitor a specific program, database or service, so always set `APPLICATION`. The supplied Layer 2 Include files give the `CATEGORY` and `COMPONENT`, but only you know the application. Set `APPLICATION` on the Managed Entity or its group in your own site configuration.

* **Layer 3** (Geneos itself and other products) sets `APPLICATION` to the product name.

`APPLICATION` is therefore required when `CATEGORY` is not `Infrastructure`. The Attribute Validation check below applies one list of required attributes to every entity, so it cannot check this conditional rule. Avoid adding `APPLICATION` to the required list. Instead, set it through your Include file structure, on the Managed Entity Group that holds the entities of each application.

>[!NOTE]
>An infrastructure entity with no `APPLICATION` skips that level in a View Path such as `ENVIRONMENT`, `CATEGORY`, `APPLICATION`, `COMPONENT`. It appears as `Production` > `Infrastructure` > `System` > entity. This is safe if every entity in the Infrastructure branch skips the level in the same way. It is also safe only if no value at the skipped level can also be a value at the next level. See [State Tree Hierarchy](#state-tree-hierarchy-in-active-console-via-the-view-path-setting) for how Geneos handles missing levels.

### Tertiary

| Attribute   | Examples                                    | Description                                                                               |
| ----------- | ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OS_FAMILY` | `Windows`, `Linux`, `Solaris`               | The operating system family of the entity                                                 |
| `DASHBOARD` | Dashboard filter name for synthesized views | The name of the dashboard filter used for synthesized views                               |
| `GATEWAY`   | Gateway name                                | The Gateway an entity reports to, useful when merging many Gateways in one Active Console |

## Enforcing the policy with Attribute Validation

A taxonomy is useful only if you apply it, and the easiest way to apply it is to check it. The Layer 0 Foundation Include file (`itrs.layer0.foundation.xml`) has an _Attribute Validation_ [sampler](../../reference/glossary.md#sampler) in the _Gateway Validation Tools_ group. See the [Foundation include documentation](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer0.foundation.md#attribute-validation). The sampler reads the attributes of every Managed Entity on the Gateway. It produces one row for each entity with these columns:

| Column    | Meaning                                                          |
| --------- | ---------------------------------------------------------------- |
| `name`    | The Managed Entity name                                          |
| `status`  | `OK` if all required attributes are present, otherwise `Missing` |
| `missing` | The names of the missing attributes, comma separated             |

An entity that is missing an attribute also appears in the wrong place in the State Tree, as described [below](#state-tree-hierarchy-in-active-console-via-the-view-path-setting). The check therefore protects the View Path and your policy. The sampler checks only that each required attribute exists. It does not check values, so value consistency depends on your naming policy.

The list of required attributes comes from the variable `requiredAttributes` in the global [Operating Environment](../../reference/glossary.md#operating-environment). It is an _external config file_ variable and is empty by default. Every entity shows `OK` until you set the variable.

### Example: a minimal working set

In this example, your policy says that every entity must have the three primary attributes. In your site [Include file](../../reference/glossary.md#include-file) or the main setup file, override the `requiredAttributes` variable. Set its content to one attribute name per line:

```text
ENVIRONMENT
LOCATION
CATEGORY
```

The sampler ignores blank lines, surrounding spaces and duplicates. Names are case-sensitive, so use the exact capitalized names from your policy.

An entity with no `LOCATION` then appears as in this table:

| name    | status    | missing  |
| ------- | --------- | -------- |
| `web01` | `OK`      |          |
| `db01`  | `Missing` | LOCATION |

Define the variable once, in the Include file that all Gateways share, so that all Gateways check the same policy. See [Include Files](../05-configuration/02-include-files.md) and [Variables and Environments](../05-configuration/03-variables-and-environments.md) for where to put it and how priorities decide which definition applies.

### Rolling it out

<a id="bp-attr-8"></a>
>[!TIP]
>**BP-ATTR-8:** Set the `requiredAttributes` variable to the minimum attribute set your policy requires, and act on the Attribute Validation results so that every entity conforms.

Do these steps in this order:

1. **Set the policy.** Set `requiredAttributes` to your policy. Do not alert on the results at first. Give the `Missing` rows to the Monitoring Engineers as a list of tasks.

1. **Fix the groups.** Fix the Managed Entity Groups, not individual entities (see BP-ATTR-2), until every entity shows `OK`.

1. **Add a Rule.** Add a Rule on the `status` cell of the Attribute Validation view. The Rule raises a warning when a new entity breaks the policy.

1. **Extend the policy.** When you extend the policy, add the name to the list of the affected Gateway only. For example, add `APPLICATION` for a Gateway where all entities are Layer 2.

<!-- CHECK: the page is long and the Enforcing and Rolling it out sections could move under Core Attributes or a separate page; not restructured here. -->

## Uses of Entity Attributes

Attributes have four uses. Read the section for each use that applies to your plan:

1. [State Tree Hierarchy](#state-tree-hierarchy-in-active-console-via-the-view-path-setting): the View Path setting builds the hierarchy in the Active Console.

1. [Fast filtering of XPath targets](#fast-filtering-of-xpath-targets): an XPath selects entities by their attributes.

1. [Parameters to Actions and Effects](#passed-as-parameters-to-actions-and-effects): scripts receive each attribute as an environment variable.

1. [ITRS Analytics](#sent-to-itrs-analytics): the Gateway sends each attribute as a metric.

### State Tree Hierarchy in Active Console via the View Path setting

The View Path in the Active Console lets the user build a hierarchy of entities in the State Tree window. Attribute names identify the levels and their order. The attribute values are the names of the nodes in the State Tree. Without a View Path, the State Tree does not show the Managed Entity Groups or any other hierarchy. It is a flat, ordered list of Managed Entities. The attributes create the hierarchy. Operators never see the group structure in the Gateway configuration.

The Active Console can connect to many Gateways and aggregate their data. The View Path is therefore the main way to merge the entities of all connected Gateways in a useful way.

Geneos places each entity by working through the View Path in order. It matches each level to the attribute of that name on the entity. The official documentation (linked from the [State Tree](../../reference/glossary.md#state-tree) glossary entry) says that an entity with no value for a View Path attribute is inserted at the same level in the State Tree as the unique values for that attribute. In practice, if an entity has no attribute for a View Path level, Geneos does not place the entity under that level. Two cases apply:

* **No matching level.** Geneos shows entities that match none of the levels in alphabetical order, after the folders built from the entities that match.

* **Missing middle level.** Geneos skips a missing level in the middle. If the View Path is `ATTR1`, `ATTR2`, `ATTR3` and an entity has only `ATTR1` and `ATTR3`, it appears as `ATTR1` > `ATTR3` > entity.

Skipped levels can therefore produce two folders with the same name that Geneos does not merge. For example, the View Path is `CATEGORY`, `APPLICATION`, `COMPONENT`. An entity with `APPLICATION=Trading` and no `COMPONENT` appears under `Application` > `Trading`. An entity with `COMPONENT=Trading` and no `APPLICATION` appears in the same way. The two entities appear in two separate `Trading` folders. Give entities a complete, consistent set of attributes for the View Path in use. The [Attribute Validation](#enforcing-the-policy-with-attribute-validation) check helps with this.

The supplied Foundation include uses `ENVIRONMENT`, `CATEGORY`, `APPLICATION` and `COMPONENT` as the levels of its severity views. A longer path gives a deeper tree. Use `SUBCOMPONENT` for filtering. Add it to a View Path only where the extra level helps.

### Fast filtering of XPath targets

Geneos uses XPaths extensively to select data from the live directory of monitored data. Use attributes in the XPaths of these configuration sections to select entities without wildcard matches on names:

* Rules

* Commands

* User and Role Permissions

* Dashboard modifiers

### Passed as parameters to Actions and Effects

When the Gateway runs an action from a rule, or an effect when an alert fires, it passes a set of name/value pairs. They contain information about the data item that triggered it, including internal parameters and all the attributes set on the entity. Each pair is exported as an environment variable of the form `NAME=VALUE`. A script therefore sees an attribute `LOCATION` with the value `London` as `LOCATION=London`.

>[!NOTE]
>With Annotations, you do not need to add extra name/value pairs to entities for use only by Actions and Effects. Annotations are a separate set of configurable name/value pairs. Geneos passes them only to Actions and Effects. You can define Annotations at a finer level than entities.

### Sent to ITRS Analytics

When the Gateway sends data to ITRS Analytics, it sends the attributes of Managed Entities as `ENTITY_ATTRIBUTE` metrics on the matching ITRS Analytics entity (see [ITRS Analytics](../../reference/glossary.md#itrs-analytics)). Use them there to group and filter the data. Consistent attribute names and values are as important in ITRS Analytics as in the Active Console.

## Sources

You can set attributes in three places in Geneos. Use the first for most entities:

1. [Gateway configuration](#gateway-configuration): the recommended place for most users.

1. [Self-Announcing Netprobe configuration](#self-announcing-netprobe-configuration): the place for entities that a Netprobe declares.

1. [Dynamic Entities](#dynamic-entities): the place for entities that the Gateway creates from external data.

### Gateway configuration

In the main Gateway configuration file, you can set attributes on these elements:

* Managed Entity Groups

* Managed Entities

Merging and inheritance in the Gateway configuration file mean that the attributes of an entity depend on the complete Gateway configuration and the position of the entity in the hierarchy.

This is the most common way to set attributes and the recommended method for most users. Create a hierarchy of Managed Entity Groups that reflects your chosen attributes. Entities then inherit the attributes, and you set each attribute only once.

#### Aligning the group hierarchy with the View Path

<a id="bp-attr-9"></a>
>[!TIP]
>**BP-ATTR-9:** Build the Managed Entity Group hierarchy to mirror your View Path, one attribute level per group level in a fixed order, naming each group after the value of its primary attribute, setting attributes as high as possible, and giving all sibling groups the same attribute names.

The State Tree does not display Managed Entity Groups. Without a View Path it is a flat, ordered list of entities. With a View Path, Geneos builds the hierarchy only from the attribute values of the entities. The group structure in the GSE is therefore only a way to set those attributes. Align it with the View Path that you plan to use. Each level of nesting then corresponds to one attribute, in the same order as the View Path. The shape of the configuration in the GSE then matches the tree that your operators see. From the position of an entity in the GSE, anyone can see which attributes it has and where it appears.

Use these rules:

1. **One attribute (or small set) per level.** Each level of groups sets one attribute, the _primary_ attribute for that level. Use the same order everywhere, matching your View Path. A suitable order is `ENVIRONMENT`, `LOCATION`, `CATEGORY`, `APPLICATION`, `COMPONENT`, `SUBCOMPONENT`. Stop at the level that is useful for that branch.

1. **Set attributes as high as possible and use inheritance.** Set an attribute once, on the group at its level. Every group and entity below inherits it. Do not repeat an attribute on a Managed Entity if a group above it sets it (BP-ATTR-2).

1. **Name each group after the value of its primary attribute.** The group `Production` sets `ENVIRONMENT=Production`. The group `London` sets `LOCATION=London`. If a group must set more than one attribute at its level, for example `COUNTRY` and `REGION` with `LOCATION`, name the group after the primary attribute. Treat the others as additional labels. The _primary_ attribute is the most important attribute at that level for the way your organization works. This is a local policy decision. For example, a group that sets `LOCATION=London`, `COUNTRY=United Kingdom` and `REGION=EMEA` is normally named `London`, because operators work with sites. An organization that runs its operations by region can make `REGION` primary and name the group `EMEA`.

1. **All sibling groups set the same attributes.** Every group at a given level under the same parent defines the same attribute names, with different values. If `London` sets `LOCATION` and `COUNTRY`, `New York` must set them too. The tree stays predictable, and the same Rules, Attribute Validation policy and XPath filters work for every branch.

1. **Entities sit at the bottom and set no attributes.** Managed Entities inherit all of their attributes from their group and normally have none of their own. Set an attribute on an entity only for a single special case. First check if a group level is missing.

The one expected exception to the same-attributes rule is `APPLICATION`, as described in [When to set APPLICATION](#when-to-set-application). Under `CATEGORY`, the `Infrastructure` group has no `APPLICATION` level and goes directly to its `COMPONENT` groups. The `Application` group has an `APPLICATION` level below it. The sibling groups at the `CATEGORY` level still set the same attribute (`CATEGORY`). Only the levels below them differ.

This example is for a Gateway that serves the London production estate:

```text
📁 Production                     ENVIRONMENT=Production
  📁 London                       LOCATION=London, COUNTRY=United Kingdom, REGION=EMEA
    📁 Infrastructure             CATEGORY=Infrastructure
      📁 System                   COMPONENT=System
        🟦 lon-web01
        🟦 lon-db01
    📁 Application                CATEGORY=Application
      📁 Trading                  APPLICATION=Trading
        📁 Web Servers            COMPONENT=Web Servers
          📁 Front End            SUBCOMPONENT=Front End
            🟦 lon-web01-trading
        📁 Database Servers       COMPONENT=Database Servers
          🟦 lon-db01-trading
```

In this example, `lon-web01-trading` gets `ENVIRONMENT=Production`, `LOCATION=London`, `COUNTRY=United Kingdom`, `REGION=EMEA`, `CATEGORY=Application`, `APPLICATION=Trading`, `COMPONENT=Web Servers` and `SUBCOMPONENT=Front End`, without any attributes set on the entity itself. The infrastructure entities for the same servers have no `APPLICATION`. With a View Path of `ENVIRONMENT`, `LOCATION`, `CATEGORY`, `APPLICATION`, `COMPONENT`, the State Tree nests the entities in the same way as the groups above, although it never shows the groups.

If one host is monitored for more than one purpose, use a separate Managed Entity for each purpose (infrastructure and each application). Each entity then has its own attributes. Do not give one entity a mixture of attributes.

This method also works with Include files. Groups with the same name at the same position are merged (see [Include Files](../05-configuration/02-include-files.md)). The Include file of each application can therefore repeat the path from the top (`Production` > `London` > `Application` > `Trading`) and add only its own groups and entities. The Gateway merges them into the single hierarchy above. This works only if the group names are exact, so name groups after the attribute value and nothing else. Plan early how many Include files you need, because one for each application can become difficult to manage (see [BP-INC-3](../05-configuration/02-include-files.md#bp-inc-3)).

The same method applies to Dynamic Mapping Groups for Dynamic Entities. Set the same attributes as Local Attributes at the matching levels.

### Self-Announcing Netprobe configuration

A Self-Announcing [Netprobe](../../reference/glossary.md#netprobe) (SAN) can declare its own entities and set attributes on them. The SAN configuration must therefore follow the same naming and value policy as the Gateway configuration. Set the attributes on each entity in the SAN configuration. You can also tell a SAN which Types to apply.

The `deploy` command and the profile support of the `geneos` command build SAN configurations for you. The `--attribute NAME=VALUE` option adds your policy attributes, such as `ENVIRONMENT` and `LOCATION`, to every entity that the command creates. You can repeat the option. See the profile documentation in the [cordial repository](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/internal/component/profile/profile.md).

#### Attributes Added by the `geneos` Command Profiles

The supplied profiles also add attributes to the entities that they create for installed Geneos components:

| Attribute                                                                             | Value                                                              |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `APPLICATION`, `CATEGORY`, `SUBCATEGORY`                                              | Fixed values describing Geneos health monitoring                   |
| `COMPONENT`                                                                           | The plural class of component, for example `Gateways`, `Netprobes` |
| `<TYPE>`, for example `GATEWAY`, `NETPROBE`, `LICENCE_DAEMON`, `WEB_DASHBOARD_SERVER` | The name of the individual instance                                |
| Any `--attribute` given                                                               | Added to every entity, so use it for `ENVIRONMENT` and `LOCATION`  |

The `<TYPE>` attributes are the model for any attribute that identifies one specific item. The name is in capitals with underscores between words, and the value is the name of the item.

### Dynamic Entities

Geneos can ingest metrics from external sources and use them to create Dynamic Entities. The Gateway creates these entities when it receives the data. You can set attributes on them in two ways. Use the Dynamic Mapping Group for attributes that apply to every mapping:

* Dynamic Mapping Groups

* Dynamic Mappings

Fixed _Local Attributes_ can include strings with variables. This is unique to Local Attributes. A mapping that sets the entity name also sets the same dimension as an attribute on the created entity. These created attributes usually do not follow the advice in this guide, and they are likely to have lowercase names. Do not use them in your policy. Set your own correctly named Local Attributes on the Dynamic Mapping Group instead. Treat the lowercase attributes as an internal detail of the source.

## Recommended Taxonomy

Attributes are arbitrary name/value pairs, but choose a set that meets your specific needs. For each row, use the name shown. Do not use synonyms, such as `DC` for `DATACENTER`.

Attributes fall into four common categories. Choose attributes from each category in the sections below:

1. (Physical or Logical) Location

1. Technology

1. Organizational

1. Miscellaneous

### Location

Location attributes refer to the physical or logical position of an entity. In traditional on-premises deployments, they can include a data center name, city, country and region. In cloud and orchestrated environments, they can be the cloud region or availability zone, the tenancy, the cluster or the virtual machine instance.

1. General

    | Attribute  | Examples               | Description                                                                       |
    | ---------- | ---------------------- | --------------------------------------------------------------------------------- |
    | `LOCATION` | `Core A`               | A general purpose indication of the location of the entity                        |
    | `REGION`   | `EMEA`, `us-central-1` | A geographical area or a cloud region; combine with `PLATFORM` to say which cloud |

1. Physical Location Attributes

    | Attribute    | Examples   | Description                     |
    | ------------ | ---------- | ------------------------------- |
    | `COUNTRY`    | `France`   | Country of the entity           |
    | `STATE`      | `Illinois` | State, province or county       |
    | `CITY`       | `London`   | City or town                    |
    | `DATACENTER` | `Alpha`    | Name of the data center or site |

1. Logical Location Attributes

    | Attribute   | Examples                    | Description                                                   |
    | ----------- | --------------------------- | ------------------------------------------------------------- |
    | `PLATFORM`  | `AWS`, `Azure`, `Rackspace` | The hosting platform; this can also be a technology attribute |
    | `ZONE`      | `eu-west-2a`                | Availability zone                                             |
    | `VPC`       | `prod-vpc-1`                | Virtual private cloud or network                              |
    | `CLUSTER`   | `appCluster1`               | The cluster the entity is part of                             |
    | `NAMESPACE` | `kotsadm`, `cert-manager`   | Orchestrator namespace                                        |
    | `NODE`      | `node-12`                   | The node, host or virtual machine instance                    |
    | `ESTATE`    | `Retail`                    | A named part of your overall estate                           |

### Technology

Technology attributes are less likely to be hierarchical. They represent a matrix of properties of the monitored elements. The `CATEGORY`, `SUBCATEGORY`, `APPLICATION`, `COMPONENT` and `SUBCOMPONENT` attributes are described in [Core Attributes](#core-attributes).

| Attribute      | Examples                                                             | Description                                                                     |
| -------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `PLATFORM`     | `AWS`, `Azure`                                                       | This can also be used as a logical location label                               |
| `CATEGORY`     | `Infrastructure`, `Application`, `Database`, `Information`, `Health` | The high-level category                                                         |
| `SUBCATEGORY`  | `Publishers`, `Routers`                                              | Refines the category                                                            |
| `APPLICATION`  | `Superduper`                                                         | The name of the application being monitored                                     |
| `COMPONENT`    | `Database Servers`, `Web Servers`                                    | A class of part of the application                                              |
| `SUBCOMPONENT` | `Front End`                                                          | Refines the component                                                           |
| `OS_FAMILY`    | `Linux`, `Windows`                                                   | The operating system family                                                     |
| `DATABASE`     | `PostgreSQL`, `SQLServer`                                            | Database product; useful where one server hosts more than one database endpoint |

### Organizational

1. General

    | Attribute     | Examples                    | Description                                  |
    | ------------- | --------------------------- | -------------------------------------------- |
    | `ENVIRONMENT` | `Production`, `Development` | The environment in which the entity operates |
    | `CMDB_ID`     |                             | The identifier of the entity in your CMDB    |

1. Purpose

    | Attribute       | Examples | Description                              |
    | --------------- | -------- | ---------------------------------------- |
    | `LOB`           |          | Line of business or division             |
    | `BUSINESS_UNIT` |          | The business unit that the entity serves |
    | `DEPARTMENT`    |          | The department that the entity serves    |
    | `TEAM`          |          | The team responsible for the entity      |

1. Owner / User

    | Attribute      | Examples | Description                                                  |
    | -------------- | -------- | ------------------------------------------------------------ |
    | `ORGANIZATION` |          | The organization or company the entity belongs to            |
    | `VENDOR`       |          | Vendor managing the entity or host the entity is deployed on |
    | `OWNER`        |          | Role-based contact for entity being monitored                |
    | `CLIENT`       |          | The client or customer the entity serves                     |
    | `USER`         |          | The user of the entity                                       |

### Miscellaneous

1. Functional Attributes

    | Attribute        | Examples | Description                                                                                                                  |
    | ---------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
    | `INCIDENT`       | `True`   | Shows if an incident must be created when a critical severity is raised on this entity. See [Severities](./04-severities.md) |
    | `SLA`            | `2h`     | Service Level Agreement for the entity                                                                                       |
    | `MAINTENANCE`    | `True`   | Indicates if the entity is currently under maintenance                                                                       |
    | `DECOMMISSIONED` | `True`   | Indicates if the entity has been decommissioned                                                                              |
    | `DASHBOARD`      | `PROD`   | The name of the dashboard filter used for synthesized views                                                                  |
    | `GATEWAY`        | `Prod 1` | The Gateway that the entity reports to                                                                                       |
