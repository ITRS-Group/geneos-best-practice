# Geneos Best Practices - Gateway Configuration - Include Files

>[!NOTE]
>**Audience:** Monitoring Engineers, who own the content of Include files, and Geneos Administrators, who distribute them to Gateways. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

<a id="bp-inc-1"></a>
>[!TIP]
>**BP-INC-1:** Use Include files to partition Gateway configurations into manageable, reusable, and synchronizable components across multiple Gateways.

Use Include files in all but the most trivial Geneos set-ups. An Include file divides a Gateway configuration into parts. Each part has a priority, and the Gateway can merge the parts. You can share these parts and synchronize them across multiple Gateways. This saves time in the long term. It also keeps the configurations consistent and easier to maintain.

>[!NOTE]
>**The city comparison.** Building regulations are a good comparison. Every building follows the same shared rules, so each architect does not have to work them out again. Local variations are recorded next to the shared rules. Include files do the same job for Gateway configuration.

This page describes best practices for Geneos Include files. It explains how to use them, how to structure them and how to share them across multiple Gateways.

## How Include Files Work

This page does not repeat the Geneos documentation. It gives a short description of the key features of Include files, especially the process that merges configurations.

### Priorities

<a id="bp-inc-2"></a>
>[!TIP]
>**BP-INC-2:** Use a consistent priority scheme across all Gateways, and use the same priority for the same Include file on all Gateways. This makes the configurations easier to manage and maintain.

A consistent priority scheme gives the same merge result on every Gateway. Every Include file and the main setup file must have a unique priority value. A lower number is a higher priority, and the lowest value is 1. The main setup file has the default priority of 1. You can change this value. Each Include file that you add must have its own value. The priority value can be different on different Gateways, but this is not common and ITRS advises against it. You can put the priority in the file name, but you must still set the value in the configuration.

```
Main `gateway.setup.xml`, priority 1 (highest)
- 📄 Include file `include-example1.200.xml`, priority 200
- 📄 Include file `include-example2.300.xml`, priority 300
```

### Grouping Applications

<a id="bp-inc-3"></a>
>[!TIP]
>**BP-INC-3:** Decide as early as possible how applications are grouped into Include files. Group related applications in one Include file to keep the number of files manageable. Consider the added complexity and the risk of misconfiguration before you use a few large Include files.

Plan how to divide the configuration between Include files before you have many of them. A separate Include file for each application is simple at first. As the number of applications grows, the number of Include files can become too large to manage. Group related applications in one Include file, for example those that belong to the same team, service or technology. In a few cases, one large Include file is correct. Larger Include files bring more complexity, a bigger effect from a single mistake and more opportunity for misconfiguration. See [Layer 3 - Applications](../04-planning/01-monitoring-layers.md#layer-3---applications).

### Merging and then Validating

The Gateway first merges the main setup file and all the enabled Include files, based on priority. Then it loads, validates and applies the resulting configuration. The order of this process is important. Some configuration items can have the same name, for example [samplers](../../reference/glossary.md#sampler), but be in different files and in a different folder hierarchy. These items cause errors about conflicting names during validation. The merge process does not check that items are valid. It only merges the files based on priority.

### Merging at the Configuration Item Level

The merge process also works at the level of configuration item folders. For example, a _Managed Entity Group_ can be defined in two Include files, or in one Include file and the main setup file. The resulting configuration is the sum of the two settings. The Gateway resolves conflicting parts based on priority. If one definition has attributes `A` and `B` and the other has `B` and `C`, the resulting group has attributes `A`, `B` and `C`. If both define attribute `B` with different values, the Gateway uses the value from the Include file with the higher priority. For example:

```
Main `gateway.setup.xml`, priority 1 (highest)
- 📁 Example Group: Attributes: A=1, B=2
  - 🟦 Entity: Attributes: C=3

Include file `include.xml`, priority 2
- 📁 Example Group: Attributes: B=3, D=4
```

After the merge, the resulting `Entity` has attributes `A=1, B=2, C=3, D=4`. `B` keeps the value from the higher priority main setup file. `D` comes from the lower priority Include file. `C` comes from the entity itself.

You can also build a [Managed Entity Group](../../reference/glossary.md#managed-entity-group) hierarchy that mirrors your attributes from many Include files. Each file repeats the group path from the top. It uses group names that exactly match the attribute values, and it adds only its own groups and entities. See [Aligning the group hierarchy with the View Path](../04-planning/03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path).

This does not apply to configuration items that are not groups or folders, for example Samplers. The Gateway does not merge these items. It uses the higher priority definition and ignores the lower priority definition.

This feature helps you to create a read-only base configuration in one Include file. You can then override specific settings in another Include file that has a higher priority. If you do not understand the merge process, it can cause unexpected results. This guide uses this feature later.

### Merging is not inheritance

The merge of Include files, and the merge of the content of configuration groups described above, is not the same as inheritance in the configuration. Merging happens first. Then the configuration items in a hierarchy of groups inherit settings from their parent groups. Inheritance is a separate process. Do not confuse it with merging.

---

**TODO BELOW HERE**

## Categories of Include Files

There are five kinds of Include files:

1. Functional - Redistributable common functionality, read-only, versioned and upgradeable

2. Shared configuration - Common settings for your organization across multiple Gateways, editable but versioned

3. Local configuration - Custom settings for a single Gateway or Gateway server, editable

4. Templates - Examples and starting points for new functionality, read-only and copyable

5. Metadata - Normally externally generated information about the configuration and structure of your Geneos environment, read-only

The main Gateway setup file, which loads the Include files, does not belong to any of these categories.

### Functional

A functional Include file contains specific monitoring functionality, and you can share it across multiple Gateways. These Include files are normally read-only and upgradeable. They give consistent monitoring across your environment.

* Read-only

* Upgradeable

* Infrastructure, Application Baseline, Geneos self-monitoring

* Specific tech solutions

* Naming: ORG.LAYER.PURPOSE.xml

* Located in `../../includes/...`

### Shared configuration

Shared configuration Include files provide common settings that you can use across multiple Gateways. These files are editable and reloadable, so updates are easy.

* Editable

* Shared, reloadable

* Should match base includes (like above) one-for-one

* Located in `../../shared/...`

### Local configuration

Local configuration Include files belong to a single Gateway. They hold custom settings that are unique to that Gateway. These files are editable and reloadable.

* Editable

* Separate file(s) for auth access and partitioning functionality

* Located in Gateway working directory

### Templates

Template Include files give examples and starting points for new monitoring functionality. These files are normally read-only. Copy and change them to create new Include files.

* Examples

* To be copied before editing

* Some automation to generate

* Located in other repo / directory, not directly loaded by gateways

### Metadata

Metadata Include files give information about the configuration and structure of your Geneos environment. These files are normally read-only. Use them to document your configuration and to give context to other users.

* Read-only

* Generated, reloadable

* Located in Gateway working directory / URL

## Specific Kinds of Include Files

### Authentication

## Using Include Files

Locations:

Use relative paths where possible, so that you can move the configuration files. You can also use URLs.

Priorities:

Group priorities by monitoring layer, for example 1000 and 2000. Put each Include file that does not override others, for example a local override, at the high end of the group.

Authentication/Access:

Use authentication settings to protect read-only files from all users except Administrators or specific local user types.

Reloading: On, with [Active Times](../../reference/glossary.md#active-time) in production.

General Rules:

* Put Probes and Entities only in the main setup file or a local Include file. Virtual Probes are an exception, but uniqueness constraints still apply.

* Use built-in features, such as self-monitoring, where possible. Configure them in the main setup file or a local Include file.

* Use meaningful and consistent names for items that appear in [XPaths](../../reference/glossary.md#xpath) or in Action and Effect environment variables, for example Probes, Samplers and Types.

* Put variables in Environments where possible.

* Use variables for key settings only, not for all settings.

* Generated Include files, such as `instance.setup.xml`, predefine all "macro" variables.

Writing Includes / main setup:

* Use matching groups to categorize different items. Base them on Entity hierarchies where appropriate.

* Design for overrides or for variables, but not for both.

* Use comments to explain the set-up, especially in templates.

* Use Sampler Include files for the four common plugins, to consolidate monitored data for each layer and function.

* Avoid many small files. Create units of functionality.

* Use the Include file merge rules to build empty group hierarchies, such as Entities, that you can use as templates in configuration Include files.

Sharing / Publishing

* Each functional Include file must also create shared datasets with consistent names.

* Disable publishing for Samplers that aggregate data, for example dashboard views.

Editing and Hot Standby Sync

* Edit all non-local Include files on only one Gateway. This Gateway must also be the only Gateway that synchronizes files, unless the synchronization is through a Version Control System (VCS) or URLs.

There are three common styles of Geneos Gateway Include files:

1. **Monitoring Modules**

    The first is used to encapsulate functionality and to enable specific monitoring functionality. These styles of include file are intended to be re-used and shared across multiple Gateways, potentially including versioning with an release and update process. Include files like this will have  common features:

    1. **Self-contained**
    
        Apart from being used in Managed Entity or Managed Entity Group via a Type or Samplers, these Include files do not need set-up beyond domain specific settings. Where possible, put defaults in the Include file itself, as far as the functionality allows.

    2. **Read-only**

        The Geneos Administrator who uses a shared Include file does not need to edit the file to use the functionality. Make the Include file read-only to prevent divergence from the original functions.

2. **Templates**

    Unlike Monitoring Modules above, Template include files are intended for sharing examples of monitoring functionality and to act as starting points for you, the Geneos administrator, to take and customise to your requirements. The result of your changes may then become an include file that meets the requirements for a Monitoring Module and becomes self-contained and read-only.

3. **Functional Segregation**

    The second is to segregate functionality within a single Gateway. This segregation may be for a number of reasons, including:

    1. For access control, to prevent unauthorised users from making changes

    2. For administrative convenience, to make it easier to manage defined monitoring especially in a large environment

## Previous

* Enable/Disable + Variables

* No disabled content

* Defaults for all variables

* Rules fixed priority for overrides

* Virtual probes

* Generic naming

* Suggested Roles

* Alerting to Roles

* Sampler Include Base Samplers

    * logs files

    * processes

* Static Vars

    * FKM Tables

        * Geneos Error / Ignore

        * Geneos-component specifics

        * Java-aware

    * Process Descriptors

        * Geneos-component specifics

### Framework

* Standard Actions

* Priming Namespaces

    * ME Group with Attributes names for load

* Defaults from default

    * Gateway Controlled Active Times

    * Self-monitoring off ?

    * Rule Threads N

* Exported Samplers

### Layer 0 ?

* Monitor-the-monitor

* Geneos Performance

    * Processes

    * Logs

    * Load

    * Rules

### Layer 1

* Infrastructure

    * Hardware

    * Networks

### Layer 2

* Processes

* Files

## Templates

* Copy and change

* Example Includes

    * Complex Plugins

    * Collection Agent

    * Monitoring Containers

    * Gateway-SQL for Dashboards

    * Active Times - Typical Schedules

    * ME Group Hierarchy with Attributes

### Authentication

