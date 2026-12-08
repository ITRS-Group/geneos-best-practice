# Geneos Best Practice Guide - Glossary

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](./01-roles-and-responsibilities.md).

This glossary gives a short description of the Geneos features and terms that the guides refer to, with a link to the official ITRS documentation for each. The descriptions are only an introduction, so if they differ from the official documentation, the official documentation is correct. The links are to the `current` version of each page, so check that a feature is available in the Geneos version that you run.

For an overview of how the components fit together, see [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html).

## Action

A user-provided script or executable that the Gateway runs in response to a configured event, such as a [rule](#rule) firing. Actions can call [Effects](#effect).

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Passed as parameters to Actions and Effects](../04-planning/03-entity-attributes.md#passed-as-parameters-to-actions-and-effects)

## Active Console

The standalone desktop application that connects to one or more Gateways to show real-time monitoring data and to run commands. These guides do not explain how to use it.

* Official documentation: [Introduction to Active Console](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/intro-to-active-console/index.html)

## Active Time

A named schedule that switches Gateway features, such as [rules](#rule), [actions](#action) and [samplers](#sampler), on and off at set times.

* Official documentation: [Active Times](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/gateway_active_times/index.html)

* In this guide: [Active Times](../05-configuration/04-active-times.md)

## Annotation

A name/value pair defined in the Gateway setup and targeted, using [XPaths](#xpath), at particular data items. The values are available to [Actions](#action) and [Effects](#effect) (and so to scripts and email templates) wherever a standard parameter can be used, but are not used for grouping or filtering. Use an Annotation, not an [attribute](#attribute), for values that only need to be passed to Actions and Effects.

* Official documentation: the _Annotations_ section of [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [BP-ATTR-3](../04-planning/03-entity-attributes.md#bp-attr-3)

## Attribute

A fixed name/value pair on a [Managed Entity](#managed-entity) or [Managed Entity Group](#managed-entity-group) (and on [Dynamic Entities](#dynamic-entity)) that is used to label, group and filter entities. Attributes are inherited from a group by the groups and entities inside it. The Active Console uses them to build the [State Tree](#state-tree) through the [View Path](#view-path).

* Official documentation: the _Attributes_ section of [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Entity Attributes](../04-planning/03-entity-attributes.md)

## Dynamic Entity

A [Managed Entity](#managed-entity) that the Gateway creates automatically from incoming Collection Agent data, which suits applications with a short lifetime. _Mappings_ and _Mapping Groups_ in the Gateway setup decide how the data becomes entities and can set _Local Attributes_ on them.

* Official documentation: [Dynamic Entities](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/dynamic_entities/index.html)

* In this guide: [Dynamic Entities](../04-planning/03-entity-attributes.md#dynamic-entities)

## Effect

A configured response that is called by an [Action](#action) or by an alert. An Effect always runs in the context of the data item that caused the event, so it can use that item's [attributes](#attribute) and [annotations](#annotation).

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

## Environment

A named collection of variables that a [Type](#type) or a [Managed Entity](#managed-entity) can refer to, so that the [samplers](#sampler) on it can resolve their variables. Environments can inherit from other environments. This is a Geneos configuration item and is not related to the `ENVIRONMENT` attribute.

* Official documentation: [User Variables and Environments](https://docs.itrsgroup.com/docs/geneos/current/processing/gateway-administration/gateway_user_variables_and_environments/index.html)

* In this guide: [Variables and Environments](../05-configuration/03-variables-and-environments.md)

## Gateway

The central Geneos server component. It takes data from [Netprobes](#netprobe), applies [rules](#rule), runs [actions](#action) and serves the data to the [Active Console](#active-console) and other clients. It is configured from a setup file, normally using the [Gateway Setup Editor](#gateway-setup-editor).

* Official documentation: [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html)

## Gateway Setup Editor

The standalone application used to edit a Gateway's setup file ("GSE").

* Official documentation: [Gateway Setup Editor](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gse_user_guide/index.html)

## Include File

An additional setup file that the Gateway merges with its main setup file, in priority order, to build the running configuration. Each file must have a unique priority (1 is the highest). Items with a name are replaced by the higher-priority definition, but group items, such as Managed Entity Groups, are merged.

* Official documentation: the _Includes_ and _File merging_ sections of [Gateway Setup Files](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_setup_files/index.html)

* In this guide: [Include Files](../05-configuration/02-include-files.md)

## ITRS Analytics

The ITRS platform that a Gateway can send Geneos data to ("IAX"). Managed Entity [attributes](#attribute) are sent as `ENTITY_ATTRIBUTE` metrics on the matching ITRS Analytics entity.

* Official documentation: [Connect Geneos to ITRS Analytics](https://docs.itrsgroup.com/docs/geneos/current/processing/data-access-and-publishing/connect-geneos-to-itrs-analytics/index.html)

## Licence Daemon

The Geneos component, often called `licd`, that holds the Geneos licence and which Gateways connect to for their licensing. The attribute for it is `LICENCE_DAEMON`, following the spelling in the official documentation.

* Official documentation: [Geneos Licence Daemon](https://docs.itrsgroup.com/docs/geneos/current/administration/licence-daemon/index.html)

## Managed Entity

A logical grouping of [samplers](#sampler) on a probe, and the main object that Geneos monitoring is organized around. Each Managed Entity should have a name that is unique across your estate, and can have [attributes](#attribute).

* Official documentation: [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Naming Conventions](../04-planning/02-naming-conventions.md)

## Managed Entity Group

A container in the Gateway setup for [Managed Entities](#managed-entity) and other groups. Everything inside a group inherits its [Types](#type), [attributes](#attribute) and variables, so groups are the place to set them once. Groups are only visible in the setup, not in the [State Tree](#state-tree).

* Official documentation: [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Aligning the group hierarchy with the View Path](../04-planning/03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path)

## Netprobe

The lightweight agent that runs on each monitored host and collects data using plug-ins, which it sends to a [Gateway](#gateway). Netprobes are called _probes_ in the [Gateway Setup Editor](#gateway-setup-editor). A Netprobe can be normal, floating or [self-announcing](#self-announcing-netprobe).

* Official documentation: [Introduction to Netprobe](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/introduction/netprobe-overview/index.html)

## Operating Environment

The top-level section of the Gateway setup for settings that apply to the whole Gateway, including its user variables.

* Official documentation: [Operating Environment](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_operating_environment/index.html)

## Rule

A configured test of the monitored data that sets a severity or other value, and the main way to trigger [Actions](#action). A rule's own priority sets the order in which rules are evaluated and is separate from the priority of an [Include File](#include-file).

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Rules](../05-configuration/05-rules.md)

## Sampler

The configuration of a plug-in that collects a particular set of data and publishes it as dataviews. Samplers are attached to [Managed Entities](#managed-entity), normally through [Types](#type).

* Official documentation: [Samplers](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_samplers/index.html)

## Self-Announcing Netprobe

A [Netprobe](#netprobe) ("SAN") that connects to a Gateway and declares its own Managed Entities, [Types](#type) and [attributes](#attribute) from its own setup file, so nothing has to be configured on the Gateway for it in advance. The Gateway must have self-announcing probes enabled.

* Official documentation: [Manage Self-Announcing Netprobes](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/manage-self-announcing-netprobes/index.html) and [Self-Announcing Netprobes](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/geneos_selfannounce_netprobe_tr/index.html)

* In this guide: [Self-Announcing Netprobe configuration](../04-planning/03-entity-attributes.md#self-announcing-netprobe-configuration)

## Severity

The state of a Dataview cell, set by [Rules](#rule): `undefined`, `ok`, `warning` or `critical`. It is what Operators see, what [Actions](#action) and notifications act on, and what rolls up to the [Managed Entity](#managed-entity).

* Official documentation: the Rules sections of [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Severities](../04-planning/04-severities.md)

## Snooze

A Gateway function that temporarily takes a data item (a cell, Dataview, Managed Entity and so on) out of attention, for a time period, until its severity changes, until a cell's value changes, or until the first of several conditions is met. A snoozed item does not propagate its severity to its parents, and does not run Actions or alerts.

* Official documentation: the _Snooze commands_ section of [Gateway Commands](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_commands_tr/index.html) and the FAQ [Why are severity changes on snoozed cells not reported on the Event Ticker](https://docs.itrsgroup.com/docs/faq/geneos/360019832457-geneos-active-console-why-are-severity-changes-on-snoozed-cells-not-reported-on-the-event-ticker/index.html)

* In this guide: [Snooze](../04-planning/04-severities.md#snooze)

## State Tree

The Active Console window that shows the monitored estate. In _logical_ mode it uses the [View Path](#view-path) to group [Managed Entities](#managed-entity) by their [attributes](#attribute). With no View Path it is a flat, ordered list of Managed Entities, and it never shows [Managed Entity Groups](#managed-entity-group). In _physical_ mode it is organised by Gateway.

* Official documentation: [State tree dockable](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/view-customization/state-tree-dockable/index.html)

* In this guide: [State Tree Hierarchy](../04-planning/03-entity-attributes.md#state-tree-hierarchy-in-active-console-via-the-view-path-setting)

## Type

A named, reusable bundle of [samplers](#sampler), with optional [environment](#environment) and variable settings, that is attached to Managed Entities or [Managed Entity Groups](#managed-entity-group) by name so that they all get the same monitoring. Type names must be unique.

* Official documentation: [Types](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_types/index.html)

## View Path

The Active Console workspace setting (_Workspace settings_, _General_, _Viewpath_) that lists, in order, the names of the [attributes](#attribute) used to build the [State Tree](#state-tree). Attribute names in the list are case-sensitive, and each value of an attribute becomes a node in the tree.

* Official documentation: [State tree dockable](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/view-customization/state-tree-dockable/index.html)

* In this guide: [State Tree Hierarchy](../04-planning/03-entity-attributes.md#state-tree-hierarchy-in-active-console-via-the-view-path-setting)

## XPath

The query language that Geneos uses to select items in the live directory of monitored data. XPaths are used in rules, commands, user and role permissions, [annotations](#annotation) and dashboards, and can filter on [attributes](#attribute).

* Official documentation: [XPath Quick Guide with Examples](https://docs.itrsgroup.com/docs/faq/geneos/115004022025-geneos-xpath-quick-guide-with-examples/index.html)

* In this guide: [Fast filtering of XPath targets](../04-planning/03-entity-attributes.md#fast-filtering-of-xpath-targets)
