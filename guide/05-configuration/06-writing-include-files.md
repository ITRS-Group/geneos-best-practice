# Geneos Best Practice Guide - Writing Include Files for Distribution

>[!NOTE]
>**Audience:** Monitoring Engineers, who write Include files. Geneos Administrators, who distribute them, are consulted. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

An Include file that you distribute to other Gateways or to other teams must be easy to use, to maintain and to upgrade. This guide describes how to structure it. For the basics of Include files, see [Include Files](./02-include-files.md).

## Two Kinds of Include File

The Cordial Include files show the pattern. Each Layer has two files, and each file has a different owner:

* **Functional file.** The functional file, for example `itrs.layer1.server-health.xml`, is read-only and versioned. Users do not edit it. You can replace it with a newer version, and users do not have to change anything. It holds the Types, the Samplers, the Rules and the default values of every variable.

* **Site file.** The site file, for example `config.layer1.server-health.xml`, is a template that the user copies, renames and owns. It holds the choices of the user. These are the Managed Entities that get the Type, the attributes that they get, and any changed variable values.

The two files work together through the Gateway merge rules. A user can change the behavior of the functional file without editing it.

>[!NOTE]
>The Gateway merges items that have the same name and the same place in the hierarchy. The functional file and the site file can both define a group, or an Environment, with the same name. The Gateway merges them into one item. If both files set the same item, the file with the higher priority wins. See [Priorities](./02-include-files.md).

## Defaults in the Functional File

Every value that a user can change must be a variable, and the functional file must define its default. Follow these steps:

* **Defaults Environment.** Put the default values of all variables, for all of the Samplers in the Type, in an Environment named `<Type> Defaults`, for example `Layer 1 - Server Health Defaults`. Avoid a variable without a default, because the Sampler then fails to load.

* **Environment Group.** Put the Environment in an Environment Group named after the Type, for example `Layer 1 - Server Health`.

* **Type.** Set this Environment on the Type.

* **Documentation.** Document every variable, with its default and its effect, in the documentation that comes with the file.

* **Per-entity values.** Do not put defaults for per-entity values, such as file paths, in the Type Environment. A variable in the Type Environment beats the same variable set on a Managed Entity, so the default hides the real value. Set per-entity values on the Managed Entity.

## Overrides in the Site File

The site file contains the stub. The stub is the minimum structure that the user needs to attach the functional content to their own Managed Entities and to override its defaults.

### An Empty Override Environment

Create an Environment with the same name as the Type, with `Local` added, for example `Layer 1 - Server Health Local`. Leave it empty. Put it in the Environment Group that has the same name as the Type. The user adds a variable to this Environment to override the default of the same name. The user does not edit the `Defaults` Environment, so a new version of the functional file does not remove the change.

Reference this Environment in the Managed Entity Group, next to the Type. Variables that are set there override the defaults for every Managed Entity in the group.

```xml
<environments>
	<environmentGroup name="Layer 1 - Server Health">
		<environment name="Layer 1 - Server Health Local"/>
	</environmentGroup>
</environments>
```

### A Stub Managed Entity Group

<a id="bp-inc-4"></a>
>[!TIP]
>**BP-INC-4:** When you distribute an Include file, keep the defaults of every variable in a read-only functional file, in an Environment named after the Type with `Defaults` added. Provide a writable site file that holds a stub Managed Entity Group and an empty override Environment, so that users change behavior without editing the functional file.

A user can then change the behavior with only the site file. A new version of the functional file replaces the old version and does not remove the changes of the user.

Define a Managed Entity Group with the name of the Type. Give it the attributes that fit the Layer, and add the Type with the override Environment. Users then use one of these two methods:

* **Use the stub group.** Put their Managed Entities in this group, and add or change attributes on it.

* **Use their own groups.** Add the Type to their own groups, with the same Environment.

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

The stub is in the site file, so the user can extend it. A group in a file with a higher priority, with the same name and the same place in the hierarchy, can do these things:

* **Change an attribute.** For example, change `CATEGORY`.

* **Add an attribute.** For example, add `CMDB_ID`.

* **Add sub-groups.** Add sub-groups that have their own attributes, such as `ENVIRONMENT`, and add Managed Entities.

A Managed Entity inherits the attributes of every group above it. See [Entity Attributes](../04-planning/03-entity-attributes.md).

>[!NOTE]
>A stub Managed Entity Group in a read-only functional file is possible, but it is not suitable. The user cannot change the file, so each extension must be a second definition in another file. The stub adds nothing. Put stubs in the writable site file. Use the functional file only for definitions that must not change.

## Checklist

Check these items before you distribute an Include file. Each item says what you must see:

* **Replaceable file.** You can replace the functional file with a newer version, and the site file does not change.

* **Documented defaults.** Every variable has a documented default.

* **Consistent names.** The Type, the Environment Group and the stub Managed Entity Group are named consistently.

* **Attributes.** The stub group sets the attributes that your [attribute policy](../04-planning/03-entity-attributes.md) requires, as high in the hierarchy as possible.

* **Priorities.** The priorities follow your [priority scheme](./02-include-files.md).

## Document Control

| Version | Date       | Author        | Notes                                                   |
| ------- | ---------- | ------------- | ------------------------------------------------------- |
| 1.0     | 2026-12-08 | Peter Galbavy | Ported from the new-guide draft and updated for Cordial |
