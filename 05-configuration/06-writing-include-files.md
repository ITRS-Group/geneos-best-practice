# Geneos Best Practices - Writing Include Files for Distribution

>[!NOTE]
>**Audience:** Monitoring Engineers, who write Include files. Geneos Administrators, who distribute them, are consulted. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

An Include file that you distribute to other Gateways, or to other teams, must be easy to use, to maintain and to upgrade. This guide describes how to structure it. For the basics of Include files, see [Include Files](./02-include-files.md).

## Two Kinds of Include File

The Cordial includes show the pattern. Each Layer has two files.

* **The functional file**, for example `itrs.layer1.server-health.xml`, is read-only and versioned. Users do not edit it. You can replace it with a newer version without asking users to change anything. It holds the Types, the Samplers, the Rules and the default values of every variable.

* **The site file**, for example `config.layer1.server-health.xml`, is a template that the user copies, renames and owns. It holds the user's choices: which Managed Entities get the Type, which attributes they get, and any changed variable values.

The two files cooperate through the Gateway merge rules, so a user changes the behavior of the functional file without editing it.

>[!NOTE]
>The Gateway merges items that have the same name and the same place in the hierarchy. The functional file and the site file both define a group, or an Environment, with the same name. The Gateway merges them into one, and the file with the higher priority wins where both set the same item. See [Priorities](./02-include-files.md).

## Defaults in the Functional File

Every value that a user may want to change must be a variable, and its default must be defined in the functional file.

* Put the default values of all variables, for all of the Samplers in the Type, in an Environment named `<Type> Defaults`, for example `Layer 1 - Server Health Defaults`. Never leave a variable without a default, because the Sampler then fails to load.

* Put the Environment in an Environment Group named after the Type, for example `Layer 1 - Server Health`.

* Set that Environment on the Type.

* Document every variable, with its default and its effect, in the documentation that accompanies the file.

* Do not put defaults for per-entity values, such as file paths, in the Type Environment. A variable in the Type Environment beats the same variable set on a Managed Entity, so the default hides the real value. Set per-entity values on the entity.

## Overrides in the Site File

The site file contains the stub: the minimum structure that the user needs to attach the functional content to their own Managed Entities and to override its defaults.

### An Empty Override Environment

Create an Environment with the same name as the Type, with `Local` added, for example `Layer 1 - Server Health Local`, and leave it empty. Place it in the Environment Group that has the same name as the Type. The user adds a variable to this Environment to override the default of the same name. The user never edits the `Defaults` Environment, so a new version of the functional file does not lose the change.

Reference this Environment in the Managed Entity Group, next to the Type. Variables that are set there override the defaults for every Managed Entity in the group.

```xml
<environments>
	<environmentGroup name="Layer 1 - Server Health">
		<environment name="Layer 1 - Server Health Local"/>
	</environmentGroup>
</environments>
```

### A Stub Managed Entity Group

Define a Managed Entity Group with the name of the Type. Give it the attributes that fit the Layer, and add the Type with the override Environment. Users then do one of two things:

* Place their Managed Entities in this group, and add or change attributes on it.

* Add the Type to their own groups, with the same Environment.

```xml
<managedEntityGroup name="Layer 1 - Server Health">
	<attribute name="CATEGORY">Infrastructure</attribute>
	<attribute name="COMPONENT">System</attribute>
	<addTypes>
		<type ref="Layer 1 - Server Health">
			<environment ref="Layer 1 - Server Health Local"/>
		</type>
	</addTypes>
</managedEntityGroup>
```

Because the stub lives in the site file, the user is free to extend it. A group in a higher priority file, with the same name and the same place in the hierarchy, can:

* change an attribute, for example `CATEGORY`;

* add an attribute, for example `CMDB_ID`;

* add sub-groups, each with their own attributes, such as `ENVIRONMENT`, and Managed Entities.

A Managed Entity inherits the attributes of every group above it, as usual. See [Entity Attributes](../04-planning/03-entity-attributes.md).

>[!NOTE]
>A stub Managed Entity Group in a read-only functional file is possible, but it is a poor fit now. The user cannot change the file, so any extension must be a second definition in another file, and the stub then adds nothing. Put stubs in the writable site file, and keep the functional file for definitions that must not change.

<a id="bp-inc-4"></a>
>[!TIP]
>BP-INC-4: When you distribute an Include file, keep the defaults of every variable in a read-only functional file, in an Environment named after the Type with `Defaults` added. Provide a writable site file that holds a stub Managed Entity Group and an empty override Environment, so users change behavior without editing the functional file.

## Checklist

* The functional file can be replaced by a newer version with no change to the site file.

* Every variable has a documented default.

* The Type, the Environment Group and the stub Managed Entity Group are named consistently.

* The stub group sets the attributes that your [attribute policy](../04-planning/03-entity-attributes.md) requires, as high in the hierarchy as is reasonable.

* The priorities follow your [priority scheme](./02-include-files.md).

## Document Control

| Version | Date       | Author        | Notes                                                   |
| ------- | ---------- | ------------- | ------------------------------------------------------- |
| 1.0     | 2026-12-08 | Peter Galbavy | Ported from the new-guide draft and updated for Cordial |
