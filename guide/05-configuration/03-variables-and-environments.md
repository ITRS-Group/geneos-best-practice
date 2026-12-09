# Geneos Best Practice Guide - Variables and Environments

>[!NOTE]
>**Audience:** Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

You can use variables in many set-up fields. In some fields, a variable is a part of a larger string. In other fields, a variable replaces a static value.

When you create new [Sampler](../../reference/glossary.md#sampler) configurations, do not expose every setting as a variable. Think about how you can reuse your work later. Select common settings that can need other values, such as the Sample Interval, file paths and [Active Times](../../reference/glossary.md#active-time).

Thresholds for generic rules

Use variables for encrypted passwords. You can then store the Environments that contain them with more restricted permissions.

## Environments

Environments are collections of variables.

You can attach an Environment to a Type, to a [Managed Entity](../../reference/glossary.md#managed-entity) (but not to a group), or to an instance of a Type on a Managed Entity or Group.

## Using Defaults

Environments inherit values from their parent Environments. Use this to create a structure with default values and more specific values.

For example, create a "Database" Environment with "MySQL" and "SQLServer" sub-environments. In each of these, set more specific values for individual database instances. You can then change a value, such as a shared hostname, in one place.

Give all Types a default for each variable, or a default Environment.
