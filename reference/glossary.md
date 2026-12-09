# Geneos Best Practice Guide - Glossary

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](./roles-and-responsibilities.md).

This glossary gives a short description of the Geneos features and terms that the guides refer to, with a link to the official ITRS documentation for each. The descriptions are only an introduction. If they differ from the official documentation, the official documentation is correct. The links go to the `current` version of each page. Make sure that a feature is available in the Geneos version that you run.

For an overview of how the components fit together, see [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html).

## Action

A script or program that the user supplies and that the Gateway runs in response to a configured event, such as a [rule](#rule) that triggers. Actions can call [Effects](#effect).

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Passed as parameters to Actions and Effects](../guide/04-planning/03-entity-attributes.md#passed-as-parameters-to-actions-and-effects)

## Active Console

The desktop application that connects to one or more Gateways to show real-time monitoring data and to run commands. These guides do not explain how to use it.

* Official documentation: [Introduction to Active Console](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/intro-to-active-console/index.html)

## Active Time

A named schedule that switches Gateway features, such as [rules](#rule), [actions](#action) and [samplers](#sampler), on and off at set times.

* Official documentation: [Active Times](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/gateway_active_times/index.html)

* In this guide: [Active Times](../guide/05-configuration/04-active-times.md)

## Annotation

A name/value pair that you define in the Gateway setup and apply to particular data items with [XPaths](#xpath). The values are available to [Actions](#action) and [Effects](#effect), and so to scripts and email templates, wherever you can use a standard parameter. Geneos does not use them for grouping or filtering. Use an Annotation, not an [attribute](#attribute), for values that you only pass to Actions and Effects.

* Official documentation: the _Annotations_ section of [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [BP-ATTR-3](../guide/04-planning/03-entity-attributes.md#bp-attr-3)

## Attribute

A fixed name/value pair on a [Managed Entity](#managed-entity), a [Managed Entity Group](#managed-entity-group) or a [Dynamic Entity](#dynamic-entity). Geneos uses it to label, group and filter entities. The groups and entities inside a group inherit its attributes. The Active Console uses them to build the [State Tree](#state-tree) through the [View Path](#view-path).

* Official documentation: the _Attributes_ section of [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Entity Attributes](../guide/04-planning/03-entity-attributes.md)

## Dataview

A table of live data that a [Sampler](#sampler) publishes on a [Netprobe](#netprobe), with a row for each item measured and a column for each measure. [Rules](#rule) examine the cells of a Dataview and set their [severity](#severity).

* Official documentation: [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html)

## Dynamic Entity

A [Managed Entity](#managed-entity) that the Gateway creates automatically from incoming Collection Agent data. It is suitable for applications that run for a short time. _Mappings_ and _Mapping Groups_ in the Gateway setup decide how the data becomes entities. They can set _Local Attributes_ on the entities.

* Official documentation: [Dynamic Entities](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/dynamic_entities/index.html)

* In this guide: [Dynamic Entities](../guide/04-planning/03-entity-attributes.md#dynamic-entities)

## Effect

A configured response that an [Action](#action) or an alert calls. An Effect always runs in the context of the data item that caused the event, so it can use the [attributes](#attribute) and [annotations](#annotation) of that item.

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

## Environment

A named collection of variables that a [Type](#type) or a [Managed Entity](#managed-entity) can refer to, so that the [samplers](#sampler) on it can find the values of their variables. Environments can inherit from other environments. This is a Geneos configuration item. It is not related to the `ENVIRONMENT` attribute.

* Official documentation: [User Variables and Environments](https://docs.itrsgroup.com/docs/geneos/current/processing/gateway-administration/gateway_user_variables_and_environments/index.html)

* In this guide: [Variables and Environments](../guide/05-configuration/03-variables-and-environments.md)

## Floating Netprobe

A [Netprobe](#netprobe) that connects to a [Gateway](#gateway), instead of the Gateway connecting to the Netprobe. The Gateway has an entry for the Netprobe, with a name and no connection details. The Netprobe sends that name when it starts, and the Gateway accepts it only if the name matches an entry. Its setup is between that of a standard Netprobe and that of a [Self-Announcing Netprobe](#self-announcing-netprobe).

* Official documentation: [Manage floating Netprobes](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/manage-floating-netprobes/index.html)

* In this guide: [How an Endpoint Joins the Gateway](../guide/02-installation/06-installing-endpoints.md#how-an-endpoint-joins-the-gateway)

## Gateway

The central Geneos server component. It takes data from [Netprobes](#netprobe), applies [rules](#rule), runs [actions](#action) and gives the data to the [Active Console](#active-console) and other clients. You configure it with a setup file, normally with the [Gateway Setup Editor](#gateway-setup-editor).

* Official documentation: [Geneos Architecture](https://docs.itrsgroup.com/docs/geneos/current/getting-started/architecture/index.html)

## Gateway Setup Editor

The application that you use to edit the setup file of a Gateway ("GSE").

* Official documentation: [Gateway Setup Editor](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gse_user_guide/index.html)

## Include File

An additional setup file that the Gateway merges with its main setup file, in priority order, to build the running configuration. Each file must have a unique priority (1 is the highest). The definition with the higher priority replaces an item that has the same name and the same place in the hierarchy. The Gateway merges group items, such as Managed Entity Groups.

* Official documentation: the _Includes_ and _File merging_ sections of [Gateway Setup Files](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_setup_files/index.html)

* In this guide: [Include Files](../guide/05-configuration/02-include-files.md)

## ITRS Analytics

The ITRS platform that a Gateway can send Geneos data to ("IAX"). The Gateway sends Managed Entity [attributes](#attribute) as `ENTITY_ATTRIBUTE` metrics on the matching ITRS Analytics entity.

* Official documentation: [Connect Geneos to ITRS Analytics](https://docs.itrsgroup.com/docs/geneos/current/processing/data-access-and-publishing/connect-geneos-to-itrs-analytics/index.html)

## Licence Daemon

The Geneos component, often called `licd`, that holds the Geneos license. Gateways connect to it to get their licenses. The attribute for it is `LICENCE_DAEMON`, with the spelling that the official documentation uses.

* Official documentation: [Geneos Licence Daemon](https://docs.itrsgroup.com/docs/geneos/current/administration/licence-daemon/index.html)

## Managed Entity

A logical group of [samplers](#sampler) on a probe. It is the main object that Geneos monitoring uses. Each Managed Entity needs a name that is unique across your estate. It can have [attributes](#attribute).

* Official documentation: [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Naming Conventions](../guide/04-planning/02-naming-conventions.md)

## Managed Entity Group

A container in the Gateway setup for [Managed Entities](#managed-entity) and other groups. Everything inside a group inherits its [Types](#type), [attributes](#attribute) and variables, so set them once on the group. Groups are visible only in the setup, not in the [State Tree](#state-tree).

* Official documentation: [Managed Entities and Managed Entity Groups](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_managed_entities/index.html)

* In this guide: [Aligning the group hierarchy with the View Path](../guide/04-planning/03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path)

## Netprobe

The small agent that runs on each monitored host and collects data with plug-ins. It sends the data to a [Gateway](#gateway). The [Gateway Setup Editor](#gateway-setup-editor) calls Netprobes _probes_. A Netprobe can be standard, [floating](#floating-netprobe) or [self-announcing](#self-announcing-netprobe).

* Official documentation: [Introduction to Netprobe](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/introduction/netprobe-overview/index.html)

## Operating Environment

The top-level section of the Gateway setup for settings that apply to the whole Gateway, including its user variables.

* Official documentation: [Operating Environment](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_operating_environment/index.html)

## Rule

A configured test of the monitored data that sets a severity or other value. It is the main way to trigger [Actions](#action). The priority of a rule sets the order in which the Gateway evaluates rules. It is separate from the priority of an [Include File](#include-file).

* Official documentation: [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Rules](../guide/05-configuration/05-rules.md)

## Sampler

The configuration of a plug-in that collects a particular set of data and publishes it as Dataviews. You attach Samplers to [Managed Entities](#managed-entity), normally through [Types](#type).

* Official documentation: [Samplers](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_samplers/index.html)

## Self-Announcing Netprobe

A [Netprobe](#netprobe) ("SAN") that connects to a Gateway and declares its own Managed Entities, [Types](#type) and [attributes](#attribute) from its own setup file. You do not configure anything on the Gateway for it in advance. The Gateway must have self-announcing probes enabled.

* Official documentation: [Manage Self-Announcing Netprobes](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/manage-self-announcing-netprobes/index.html) and [Self-Announcing Netprobes](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/geneos_selfannounce_netprobe_tr/index.html)

* In this guide: [Self-Announcing Netprobe configuration](../guide/04-planning/03-entity-attributes.md#self-announcing-netprobe-configuration)

## Severity

The state of a Dataview cell, set by [Rules](#rule): `undefined`, `ok`, `warning` or `critical`. Operators see it. [Actions](#action) and notifications use it. It moves up to the [Managed Entity](#managed-entity).

* Official documentation: the Rules sections of [Gateway Rules, Actions, and Alerts](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_rulesactionsalerts_tr/index.html)

* In this guide: [Severities](../guide/04-planning/04-severities.md)

## Snooze

A Gateway function that temporarily removes a data item from attention. The item can be a cell, a Dataview or a Managed Entity. The snooze lasts for a time period, until the severity changes, until the value of a cell changes, or until the first of several conditions is true. A snoozed item does not send its severity to its parents, and does not run Actions or alerts.

* Official documentation: the _Snooze commands_ section of [Gateway Commands](https://docs.itrsgroup.com/docs/geneos/current/processing/monitoring-and-alerts/geneos_commands_tr/index.html) and the FAQ [Why are severity changes on snoozed cells not reported on the Event Ticker](https://docs.itrsgroup.com/docs/faq/geneos/360019832457-geneos-active-console-why-are-severity-changes-on-snoozed-cells-not-reported-on-the-event-ticker/index.html)

* In this guide: [Snooze](../guide/04-planning/04-severities.md#snooze)

## State Tree

The Active Console window that shows the monitored estate. In _logical_ mode it uses the [View Path](#view-path) to group [Managed Entities](#managed-entity) by their [attributes](#attribute). With no View Path it is a flat, ordered list of Managed Entities. It does not show [Managed Entity Groups](#managed-entity-group). In _physical_ mode it groups the items by Gateway.

* Official documentation: [State tree dockable](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/view-customization/state-tree-dockable/index.html)

* In this guide: [State Tree Hierarchy](../guide/04-planning/03-entity-attributes.md#state-tree-hierarchy-in-active-console-via-the-view-path-setting)

## Type

A named, reusable group of [samplers](#sampler), with optional [environment](#environment) and variable settings. You attach it by name to Managed Entities or [Managed Entity Groups](#managed-entity-group), so that they all get the same monitoring. Type names must be unique.

* Official documentation: [Types](https://docs.itrsgroup.com/docs/geneos/current/processing/configuration/gateway_types/index.html)

## View Path

The Active Console workspace setting (_Workspace settings_, _General_, _Viewpath_) that lists, in order, the names of the [attributes](#attribute) that build the [State Tree](#state-tree). Attribute names in the list are case-sensitive. Each value of an attribute becomes a node in the tree.

* Official documentation: [State tree dockable](https://docs.itrsgroup.com/docs/geneos/current/visualization/active-console/view-customization/state-tree-dockable/index.html)

* In this guide: [State Tree Hierarchy](../guide/04-planning/03-entity-attributes.md#state-tree-hierarchy-in-active-console-via-the-view-path-setting)

## XPath

The query language that Geneos uses to select items in the live directory of monitored data. Geneos uses XPaths in rules, commands, user and role permissions, [annotations](#annotation) and dashboards. XPaths can filter on [attributes](#attribute).

* Official documentation: [XPath Quick Guide with Examples](https://docs.itrsgroup.com/docs/faq/geneos/115004022025-geneos-xpath-quick-guide-with-examples/index.html)

* In this guide: [Fast filtering of XPath targets](../guide/04-planning/03-entity-attributes.md#fast-filtering-of-xpath-targets)
