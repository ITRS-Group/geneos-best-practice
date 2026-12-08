# Geneos Best Practice Guide - Variables and Environments

>[!NOTE]
>**Audience:** Monitoring Engineers. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Variables can be use in many set-up fields as an interpolated part of a larger string or, for other fields, as an alternative to a static value.

If you are creating new [sampler](../01-overview/02-glossary.md#sampler) configurations then don't expose every setting as a variable, but be mindful of how you can re-use your work again later on. Select common settings that may need alternative values, such as the Sample Interval, file paths and [Active Times](../01-overview/02-glossary.md#active-time).

Thresholds for generic rules

Variables should almost always be used for encrypted passwords. The environments containing these can then be stored with more restricted permissions.

## Environments

Environments are collections of variables.

Environments can be attached to Types or to a [Managed Entity](../01-overview/02-glossary.md#managed-entity) (but not a group) or an instance of a Type on a Managed Entity or Group.

## Using Defaults

Environments inherit values from their parent environments and this can be used to create a structure with default and more specific values with ease.

For example, a "Database" environment, with "MySQL" and "SQLServer" sub-environments, then in each of these further specific values for individual database instances. Changing a value such as a shared hostname can be done in one place.

All Types should have default for individual variables or a default environment.
