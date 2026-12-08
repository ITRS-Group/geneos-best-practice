# Geneos Best Practice - Configuration - Attributes

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who define the attribute taxonomy. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Attributes are fixed name/value pairs (see the [Glossary](../01-overview/02-glossary.md) for the Geneos terms used in this guide) that are used with, and only apply to, [Managed Entities](../01-overview/02-glossary.md#managed-entity) ("entities") to label, group and filter those entities quickly and efficiently. Setting and using attributes should _always_ be preferred over using wildcard matching of entity names. Ensuring their consistent use across your organization's monitored estate is crucial to making the best use of Geneos.

<a id="bp-attr-1"></a>
>[!TIP]
>BP-ATTR-1: Always use attributes to label, group, and filter Managed Entities instead of relying on wildcard matching of entity names.

Attributes can be set on [Managed Entity Groups](../01-overview/02-glossary.md#managed-entity-group) and on individual Managed Entities. They can also be set on Dynamic Mapping Groups and Dynamic Mappings, which are used to create [Dynamic Entities](../01-overview/02-glossary.md#dynamic-entity). Attributes are inherited from the Managed Entity Group to the Managed Entity and from the Dynamic Mapping Groups to Dynamic Mappings and then to each Dynamic Entity created.

<a id="bp-attr-2"></a>
>[!TIP]
>BP-ATTR-2: Set attributes at the highest level possible (Managed Entity Groups or Dynamic Mapping Groups) to ensure consistency and reduce repetitive configuration.

## Attribute Basics

Don't be tempted to overload an entity with too many attributes, as this can make it difficult to manage and maintain your gateways. Use only those attributes that are relevant to the way you want to label, group and filter your entities. The [taxonomy](#recommended-taxonomy) below is a menu to choose from, not a set to adopt in full. Use [Annotations](../01-overview/02-glossary.md#annotation) for any additional values that are for passing contextual information to Actions and Effects and not for grouping and filtering.

<a id="bp-attr-3"></a>
>[!TIP]
>BP-ATTR-3: Avoid overloading entities with too many attributes; use only those that are relevant for labeling, grouping, and filtering. Use Annotations for additional name/value pairs needed for Actions and Effects.

Both attribute names and values are case-sensitive and you need to keep this in mind to ensure the consistency required across your growing Geneos estate.

### Names

Attributes are also exported outside of Geneos (see [Uses](#uses-of-entity-attributes) below). Every attribute is passed to scripts run by Actions and Effects as an environment variable of the form `NAME=VALUE`, and is sent to ITRS Analytics as an `ENTITY_ATTRIBUTE` metric, even if a wider character set is allowed by the [Gateway Setup Editor](../01-overview/02-glossary.md#gateway-setup-editor). A name must therefore be usable as an environment variable name, which is why dashes and spaces are not allowed. Names should be:

* all **CAPITALS**

* made up of letters, digits and underscores only, not starting with a digit, with words separated by a single underscore, e.g. `OS_FAMILY` and never `OS-FAMILY` or `OS FAMILY`

* in plain ASCII characters only, as are all labels in Geneos (see [Spelling and language](#spelling-and-language))

<a id="bp-attr-4"></a>
>[!TIP]
>BP-ATTR-4: Keep attribute names in all **CAPITALS**, using only plain ASCII letters, digits and underscores (never dashes or spaces), to ensure consistency and ease of use across your Geneos estate.

### Spelling and language

Which spelling and language you use for attribute names and values is a decision for your organization's own policies. What matters is that the policy is written down and applied everywhere, because `DATACENTER` and `DATACENTRE` are different attributes to Geneos. Where the guide's examples differ by region, the table below shows the likely pairs:

| US (used in this guide) | British            |
| ----------------------- | ------------------ |
| `DATACENTER`            | `DATACENTRE`       |
| `ORGANIZATION`          | `ORGANISATION`     |
| `Center`, `Color`       | `Centre`, `Colour` |

This guide defaults to US spellings. If your policy is British spelling, translate the examples.

The exception is the name of a Geneos product, component or feature, which should always match the official ITRS documentation, whatever your policy for other words. For example the ITRS documentation calls the component the _Licence Daemon_ (and the plugin _Licence Usage_), so the attribute the `geneos` profiles generate for it is `LICENCE_DAEMON` and should not be changed to `LICENSE_DAEMON`, even though this guide otherwise uses US spellings. The ITRS documentation does use "license" in some generic text, log output and cell names such as `licenseFile`, so do not take those as the name of the component.

>[!IMPORTANT]
>If your organization works in a language other than English, you can use names and values in that language, for example `STANDORT` or `RECHENZENTRUM`, but with the caveat that Geneos only supports plain ASCII for all of its labels, not just attribute names and values. Do not use accented or non-Latin characters (`é`, `ü`, `ß`, `ñ`, `日本`): transliterate them (`ue` for `ü`, `ss` for `ß`) or use the English term instead.

### Values

The values of each attribute can be more general than the names but must be consistent across your estate. Avoid mixing case like `London` and `LONDON`, mixing abbreviations and full names like `PROD` and `Production`, or using different word separators, e.g. `Data Center 1` and `Data-Center-1`. The values should have a clear meaning and this must be enforced through a policy of consistent definition and use, backed by the [Attribute Validation](#enforcing-the-policy-with-attribute-validation) check described below.

Values that name a group of like things and so appear as nodes in the [Active Console](../01-overview/02-glossary.md#active-console) State Tree when used in a [View Path](../01-overview/02-glossary.md#view-path), which in practice means `COMPONENT` and `SUBCOMPONENT`, should be plural, e.g. `Gateways`, `Netprobes`, `Web Servers`. Attributes that identify one specific item, e.g. `GATEWAY` or `NETPROBE`, are singular and hold that item's name.

Boolean-style values (for example `INCIDENT` and `MAINTENANCE`) should use one agreed pair, such as `True` and `False`, and nothing else.

>[!IMPORTANT]
>Values, like names and every other label in Geneos, must use plain ASCII characters only, as Geneos does not support anything else here. Do not use accented or non-Latin characters in values such as city names; transliterate them (`Zurich`, not `Zürich`) or use the English form. See [Spelling and language](#spelling-and-language).

## Core Attributes

To get you going, you should aim to use the attributes below, starting with the primary list and then, as required, the secondary and tertiary ones. A more extensive list of suggested names and their uses follows in the [taxonomy](#recommended-taxonomy).

The attributes form two small hierarchies. Do not leave gaps in them: a level should only be set if the one above it is, with the single deliberate exception that infrastructure entities set `COMPONENT` without `APPLICATION` (see [When to set APPLICATION](#when-to-set-application)). Gaps change where entities appear in the State Tree (see [below](#state-tree-hierarchy-in-active-console-via-the-view-path-setting)).

* `CATEGORY` > `SUBCATEGORY`

* `APPLICATION` > `COMPONENT` > `SUBCOMPONENT`

### Primary

| Attribute     | Examples                                      | Description                                  |
| ------------- | --------------------------------------------- | -------------------------------------------- |
| `ENVIRONMENT` | `Production`, `QA`, `UAT`, `Development`      | The environment in which the entity operates |
| `LOCATION`    | Data center name, City, Country, Cloud Region | The physical or cloud location of the entity |
| `CATEGORY`    | `Infrastructure`, `Application`, `Database`   | The high-level category of the entity        |

Remember that the values should be pertinent to your specific environment and use cases, but using consistent attribute names will make it easier to manage and understand your Geneos estate. Pick one spelling for each value, for example `Production` or `PROD` but not both.

>[!NOTE]
>`ENVIRONMENT` is the attribute name only. Geneos also has a configuration item called an _Environment_ (a collection of variables, see [Variables and Environments](../05-configuration/03-variables-and-environments.md)) which is unrelated.

<a id="bp-attr-5"></a>
>[!TIP]
>BP-ATTR-5: Always use `ENVIRONMENT`, `LOCATION`, and `CATEGORY` attributes for all entities to ensure consistent classification and easier management across your Geneos estate.

### Secondary

| Attribute      | Examples                           | Description                                                                                              |
| -------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `SUBCATEGORY`  | `Servers`, `Switches`              | Refines the `CATEGORY`                                                                                   |
| `APPLICATION`  | `Geneos`, `Jenkins`, `Oracle`      | The specific software product or business service being monitored; see [below](#when-to-set-application) |
| `COMPONENT`    | `Database Servers`, `Web Servers`  | A class of part within the `APPLICATION` (or infrastructure)                                             |
| `SUBCOMPONENT` | `Front End`, `Pluggable Databases` | Refines the `COMPONENT`, only where a further split is useful                                            |

For example, a trading platform might be `APPLICATION=Trading`, `COMPONENT=Web Servers`, `SUBCOMPONENT=Front End`, while an Oracle database could be `APPLICATION=Oracle`, `COMPONENT=Instances`, `SUBCOMPONENT=Pluggable Databases`.

<a id="bp-attr-6"></a>
>[!TIP]
>BP-ATTR-6: Consider using `SUBCATEGORY`, `APPLICATION`, `COMPONENT` and `SUBCOMPONENT` attributes to provide more detailed classification of your entities, which helps in organizing and filtering them effectively, if they convey meaningful distinctions within your environment. Do not leave gaps between levels, other than the absence of `APPLICATION` for infrastructure.

#### When to set APPLICATION

`APPLICATION` names a piece of software or a business service, and so it is not meaningful for every entity. Infrastructure, such as the operating system, CPU, memory and disks of a server, does not belong to an application, and it should not be given a made-up value like `Infrastructure`, `None` or `N/A`; that only duplicates `CATEGORY` or pollutes the values you filter on.

In terms of the [monitoring layers](01-monitoring-layers.md):

* **Layer 0 and Layer 1** (Gateway and server health) are infrastructure. Set `CATEGORY=Infrastructure` and describe what is monitored with `COMPONENT` (for example `System`), but leave `APPLICATION` unset.

* **Layer 2 and above** monitor a specific program, database or service, so `APPLICATION` should always be set. The supplied Layer 2 includes give you the `CATEGORY` and `COMPONENT`, but only you know what the application is, so set `APPLICATION` on the Managed Entity or its group in your own site configuration.

* **Layer 3** (Geneos itself and other products) sets `APPLICATION` to the product name.

The rule is therefore: `APPLICATION` is required whenever `CATEGORY` is anything other than `Infrastructure`. Because the Attribute Validation check below applies one list of required attributes to every entity, it cannot express that conditional rule, so do not add `APPLICATION` to the required list. Apply it through your include structure instead, by setting it on the Managed Entity Group that holds each application's entities.

>[!NOTE]
>An infrastructure entity with no `APPLICATION` skips that level in a View Path such as `ENVIRONMENT`, `CATEGORY`, `APPLICATION`, `COMPONENT` and is shown as `Production` > `Infrastructure` > `System` > entity. This is safe as long as every entity in the Infrastructure branch skips the level in the same way, and no value used at the skipped level can also be used at the next one. See [State Tree Hierarchy](#state-tree-hierarchy-in-active-console-via-the-view-path-setting) for how missing levels are handled.

<a id="bp-attr-7"></a>
>[!TIP]
>BP-ATTR-7: Set `APPLICATION` for every entity that monitors a specific program or service (Layer 2 and above) and leave it unset for infrastructure entities; do not invent placeholder values.

### Tertiary

| Attribute   | Examples                                    | Description                                                                               |
| ----------- | ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OS_FAMILY` | `Windows`, `Linux`, `Solaris`               | The operating system family of the entity                                                 |
| `DASHBOARD` | Dashboard filter name for synthesized views | The name of the dashboard filter used for synthesized views                               |
| `GATEWAY`   | Gateway name                                | The Gateway an entity reports to, useful when merging many Gateways in one Active Console |

## Enforcing the policy with Attribute Validation

A taxonomy is only useful if it is applied, and the easiest way to apply it is to check it. The Layer 0 Foundation include (`itrs.layer0.foundation.xml`, see the [Foundation include documentation](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer0.foundation.md#attribute-validation)) includes an _Attribute Validation_ [sampler](../01-overview/02-glossary.md#sampler) in the _Gateway Validation Tools_ group. It reads the attributes of every Managed Entity on the Gateway and produces one row per entity with these columns:

| Column    | Meaning                                                          |
| --------- | ---------------------------------------------------------------- |
| `name`    | The Managed Entity name                                          |
| `status`  | `OK` if all required attributes are present, otherwise `Missing` |
| `missing` | The names of the missing attributes, comma separated             |

An entity that is missing an attribute also ends up in the wrong place in the State Tree, as described above, so the check protects the View Path as well as your policy. The Sampler only checks that each required attribute exists. It does not check values, so value consistency still depends on your naming policy.

The list of required attributes comes from a variable called `requiredAttributes` in the global [Operating Environment](../01-overview/02-glossary.md#operating-environment). It is an _external config file_ variable and is empty by default, which means every entity shows `OK` until you set it.

### Example: a minimal working set

Suppose your policy says that every entity must carry the three primary attributes. In your own site [include file](../01-overview/02-glossary.md#include-file) (or the main setup file), override the `requiredAttributes` variable so that its content is one attribute name per line:

```text
ENVIRONMENT
LOCATION
CATEGORY
```

Blank lines, surrounding spaces and duplicates are ignored. Remember that the names are case-sensitive, so use exactly the capitalised names from your policy.

An entity that has not been given a `LOCATION` will then appear as:

| name    | status    | missing  |
| ------- | --------- | -------- |
| `web01` | `OK`      |          |
| `db01`  | `Missing` | LOCATION |

Define the variable once, in the Include file that is shared by every Gateway, so that all of them check the same policy. See [Include Files](../05-configuration/02-include-files.md) and [Variables and Environments](../05-configuration/03-variables-and-environments.md) for where to put it and how priorities decide which definition wins.

### Rolling it out

1. Set `requiredAttributes` to your policy and leave the results unalerted at first. Use the `Missing` rows as a to-do list for the Monitoring Engineers.

1. Fix the Managed Entity Groups, rather than individual entities, in line with BP-ATTR-2 until every entity shows `OK`.

1. Add a Rule on the `status` cell of the Attribute Validation view so that new entities that break the policy raise a warning.

1. When you extend the policy, for example by adding `APPLICATION` for a particular Gateway whose entities are all Layer 2, add the name to that Gateway's list only.

<a id="bp-attr-8"></a>
>[!TIP]
>BP-ATTR-8: Set the `requiredAttributes` variable to the minimum attribute set your policy requires, and act on the Attribute Validation results so that every entity conforms.

## Uses of Entity Attributes

Attributes have a number of uses:

1. State Tree Hierarchy in Active Console via the View Path setting

1. Fast filtering of XPath targets

1. Passed as parameters to Actions and Effects

1. Sent to ITRS Analytics

### State Tree Hierarchy in Active Console via the View Path setting

The View Path in the Active Console allows the user to build their own hierarchy of entities in the State Tree window. Attribute names are used to identify the levels and their order, while the values are the names of the nodes that appear in the State Tree. Without a View Path the State Tree does not show the Managed Entity Groups or any other hierarchy; it is a flat, ordered list of Managed Entities. The attributes are what create the hierarchy, and the group structure in the Gateway configuration is never visible to operators. Because the Active Console can connect to and aggregate the data from multiple gateways at once, the use of the View Path becomes the principal way to merge the entities from all of the connected gateways in a meaningful way.

Each entity is placed by working through the View Path in order and matching each level to the entity's attribute of that name. The official documentation (linked from the [State Tree](../01-overview/02-glossary.md#state-tree) glossary entry) describes an entity that has no value for a View Path attribute as being inserted at the same level in the State Tree as the unique values for that attribute. In practice, where a View Path level has no matching attribute on an entity, the entity is not placed under that level, and:

* entities that match none of the levels are shown after the folders built from the entities that do match, in alphabetical order

* a missing level in the middle is skipped. If the View Path is `ATTR1`, `ATTR2`, `ATTR3` and an entity only has `ATTR1` and `ATTR3`, it appears as `ATTR1` > `ATTR3` > entity

Skipped levels can therefore produce two folders with the same name that are not merged. For example, with a View Path of `CATEGORY`, `APPLICATION`, `COMPONENT`, an entity with `APPLICATION=Trading` and no `COMPONENT` is shown under `Application` > `Trading`, and so is one with `COMPONENT=Trading` and no `APPLICATION`, but they appear as two separate `Trading` folders. This is why entities should have a complete, consistent set of attributes for the View Path in use, and why the [Attribute Validation](#enforcing-the-policy-with-attribute-validation) check is worth having.

The supplied Foundation include uses `ENVIRONMENT`, `CATEGORY`, `APPLICATION` and `COMPONENT` as the levels of its severity views. A longer path gives a deeper tree, so `SUBCOMPONENT` is best used for filtering and only added to a View Path where the extra level helps.

### Fast filtering of XPath targets

Geneos uses XPaths extensively to select data from the live directory of monitored data. You may already have seen these used in the following configuration sections:

* Rules

* Commands

* User and Role Permissions

* Dashboard modifiers

### Passed as parameters to Actions and Effects

When the gateway runs either an action from a rule, or an effect as the result of an alert firing, it passes a set of name/value pairs that contain information about the data item that triggered it, including internal parameters and all the attributes that are set on the entity. Each is exported as an environment variable of the form `NAME=VALUE`, so an attribute `LOCATION` with the value `London` is seen by a script as `LOCATION=London`.

>[!NOTE]
>Another Geneos feature called Annotations means that you do not have to overload entities with extra name/value pairs that are only used for Actions and Effects. Annotations are a separate set of configurable name/value pairs that are only passed to Actions and Effects and not for anything else. Annotations can also be defined at a more granular level than entities.

### Sent to ITRS Analytics

When the Gateway sends data to ITRS Analytics ("IAX"), the attributes set on Managed Entities are sent as `ENTITY_ATTRIBUTE` metrics on the matching ITRS Analytics entity (see [ITRS Analytics](../01-overview/02-glossary.md#itrs-analytics)), so they can be used there to group and filter the data. Consistent attribute names and values matter just as much in ITRS Analytics as in the Active Console.

## Sources

Attributes can be set in a number of places in Geneos:

1. Gateway configuration

1. Self-Announcing Netprobe configuration

1. Dynamic Entities

### Gateway configuration

In the main gateway configuration file, attributes can be set on the following elements:

* Managed Entity Groups

* Managed Entities

Gateway configuration file merging and inheritance mean that the set of attributes applied to an entity will depend on the overall configuration of the gateway and the position of the entity in the hierarchy.

This is the most common way to set attributes and is the recommended approach for most users.

Create a hierarchy of Managed Entity Groups that reflects your chosen attributes, so that entities inherit them and you only set each attribute once.

#### Aligning the group hierarchy with the View Path

The State Tree does not display Managed Entity Groups. Without a View Path it is a flat, ordered list of entities, and with one the hierarchy is built purely from the entities' attribute values. The group structure in the Gateway Setup Editor ("GSE") is therefore only a way of setting those attributes, but it is worth aligning it with the View Path you intend to use. Each level of nesting then corresponds to one attribute, in the same order as the View Path, so the shape of the configuration in the GSE matches the tree your operators get, and anyone can tell from the position of an entity in the GSE which attributes it has and where it will appear.

The rules are:

1. **One attribute (or small set) per level.** Each level of groups exists to set one attribute, which is the _primary_ attribute for that level. Use the same order everywhere, matching your View Path. A suitable order is `ENVIRONMENT`, `LOCATION`, `CATEGORY`, `APPLICATION`, `COMPONENT`, `SUBCOMPONENT`, stopping at the level that is useful for that branch.

1. **Set attributes as high as possible and rely on inheritance.** An attribute is set once, on the group at its level, and every group and entity below inherits it. Do not repeat an attribute on a Managed Entity if a group above it already sets it (BP-ATTR-2).

1. **Name each group after its primary attribute's value.** The group `Production` sets `ENVIRONMENT=Production`; the group `London` sets `LOCATION=London`. If a group has to set more than one attribute at its level, for example `COUNTRY` and `REGION` alongside `LOCATION`, name the group after the primary one and treat the others as additional labels that go with it. Here _primary_ means the most important attribute at that level for the way your organization works, which is a local policy decision. For example, a group that sets `LOCATION=London`, `COUNTRY=United Kingdom` and `REGION=EMEA` is normally named `London`, because operators think in terms of sites. An organization that runs its operations by region could instead make `REGION` primary and name the group `EMEA`.

1. **All sibling groups set the same attributes.** Every group at a given level under the same parent defines the same attribute names, only with different values. If `London` sets `LOCATION` and `COUNTRY`, then so must `New York`. This keeps the tree predictable and means the same Rules, Attribute Validation policy and XPath filters work for every branch.

1. **Entities sit at the bottom and set nothing themselves.** Managed Entities inherit all of their attributes from their group and normally have none of their own. Only set an attribute on an entity for a true one-off, and ask yourself first if there is a missing group level.

The one expected exception to the same-attributes rule is `APPLICATION`, as described in [When to set APPLICATION](#when-to-set-application). Under `CATEGORY`, the `Infrastructure` group has no `APPLICATION` level and goes straight to its `COMPONENT` groups, while the `Application` group has an `APPLICATION` level below it. The siblings at the `CATEGORY` level still set the same attribute (`CATEGORY`); only what lies below them differs.

For example, for a Gateway serving the London production estate:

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

In this example `lon-web01-trading` ends up with `ENVIRONMENT=Production`, `LOCATION=London`, `COUNTRY=United Kingdom`, `REGION=EMEA`, `CATEGORY=Application`, `APPLICATION=Trading`, `COMPONENT=Web Servers` and `SUBCOMPONENT=Front End`, without any attributes set on the entity itself. The infrastructure entities for the same servers have no `APPLICATION`. With a View Path of `ENVIRONMENT`, `LOCATION`, `CATEGORY`, `APPLICATION`, `COMPONENT` the State Tree nests the entities in the same way as the groups above, even though the groups themselves are never shown.

Where the same host is monitored for more than one purpose, use a separate Managed Entity for each purpose (infrastructure, and each application) so that each carries its own attributes, rather than giving one entity a mixture.

This also works well with Include files. Because groups with the same name at the same position are merged (see [Include Files](../05-configuration/02-include-files.md)), each application's Include file can repeat the path from the top (`Production` > `London` > `Application` > `Trading`) and add only its own groups and entities, and the Gateway merges them into the single hierarchy above. That only works if the group names are exact, which is another reason to name groups after the attribute value and nothing else. Plan early how many Include files you will end up with, as one per application may become unmanageable (see [BP-INC-3](../05-configuration/02-include-files.md#bp-inc-3)).

The same approach applies to Dynamic Mapping Groups for Dynamic Entities, setting the same attributes as Local Attributes at the corresponding levels.

<a id="bp-attr-9"></a>
>[!TIP]
>BP-ATTR-9: Build the Managed Entity Group hierarchy to mirror your View Path, one attribute level per group level in a fixed order, naming each group after the value of its primary attribute, setting attributes as high as possible, and giving all sibling groups the same attribute names.

### Self-Announcing Netprobe configuration

A Self-Announcing [Netprobe](../01-overview/02-glossary.md#netprobe) ("SAN") can declare its own entities and set attributes on them, so the SAN configuration must follow the same naming and value policy as the Gateway configuration. The attributes are set on each entity defined in the SAN's configuration, and a SAN can also be told which Types to apply.

The `geneos` command's `deploy` and profile support builds SAN configurations for you, and supports repeating `--attribute NAME=VALUE` to add your policy attributes, such as `ENVIRONMENT` and `LOCATION`, to every entity it creates. See the profile documentation in the [cordial repository](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/internal/component/profile/profile.md).

#### Attributes added by the `geneos` profiles

The supplied profiles also add attributes to the entities they create for installed Geneos components:

| Attribute                                                                     | Value                                                                       |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `APPLICATION`, `CATEGORY`, `SUBCATEGORY`                                      | Fixed values describing Geneos health monitoring                            |
| `COMPONENT`                                                                   | The plural class of component, e.g. `Gateways`, `Netprobes`                 |
| `<TYPE>` e.g. `GATEWAY`, `NETPROBE`, `LICENCE_DAEMON`, `WEB_DASHBOARD_SERVER` | The name of the individual instance                                         |
| Any `--attribute` given                                                       | Added to every entity, so use these for `ENVIRONMENT`, `LOCATION` and so on |

The `<TYPE>` attributes are the model for any attribute that identifies one specific item: upper-case, underscore-separated name, and the item's own name as the value.

### Dynamic Entities

Metrics being ingested into Geneos from external sources can be used to create Dynamic Entities. These entities are created by the gateway when it receives the data and they can have attributes set on them in two ways:

* Dynamic Mapping Groups

* Dynamic Mappings

As well as fixed _Local Attributes_ (which can, uniquely, include interpolated strings from variables), mappings that set the entity name also set the same dimension as an attribute on the created entity. In general these created attributes do not follow the advice in this document and are likely to use names in lowercase etc. Do not rely on them in your policy; instead set your own correctly-named Local Attributes on the Dynamic Mapping Group, and treat the lower-case attributes as an implementation detail of the source.

## Recommended Taxonomy

While attributes themselves are arbitrary name/value pairs, it is best to consider them meeting specific needs and choosing a set based on those needs. For each row the name shown is the one to use; do not use synonyms, such as `DC` for `DATACENTER`.

Attributes fall into 4 common categories:

1. (Physical or Logical) Location

1. Technology

1. Organizational

1. Miscellaneous

### Location

Location attributes represent a way of referring to the physical or logical position of an entity. In more traditional on-premises deployments these could include a data-center name, city, country, region etc. In cloud and orchestrated environments this may be the cloud region or availability zone, the tenancy, cluster or virtual machine instance and so on.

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

Attributes that represent the technology being monitored are less likely to be hierarchical and more represent a matrix of properties of the monitored elements. The `CATEGORY`, `SUBCATEGORY`, `APPLICATION`, `COMPONENT` and `SUBCOMPONENT` attributes are described in [Core Attributes](#core-attributes).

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

    | Attribute        | Examples | Description                                                                                             |
    | ---------------- | -------- | ------------------------------------------------------------------------------------------------------- |
    | `INCIDENT`       | `True`   | Should an incident be created if a critical is raised on this entity? See [Severities](./04-severities.md) |
    | `SLA`            | `2h`     | Service Level Agreement for the entity                                                                  |
    | `MAINTENANCE`    | `True`   | Indicates if the entity is currently under maintenance                                                  |
    | `DECOMMISSIONED` | `True`   | Indicates if the entity has been decommissioned                                                         |
    | `DASHBOARD`      | `PROD`   | The name of the dashboard filter used for synthesized views                                             |
    | `GATEWAY`        | `Prod 1` | The Gateway that the entity reports to                                                                  |
