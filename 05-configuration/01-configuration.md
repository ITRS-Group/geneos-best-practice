# Geneos Best Practice Guide - Configuration

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who maintain the shared configuration. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

## Introduction

### Read-Only

### Templates

### Defaults and Overrides

## Managed Entities

### Attributes

See [Attributes](../04-planning/03-entity-attributes.md), in particular [Aligning the group hierarchy with the View Path](../04-planning/03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path) for how to structure [Managed Entity Groups](../01-overview/02-glossary.md#managed-entity-group) and [Enforcing the policy with Attribute Validation](../04-planning/03-entity-attributes.md#enforcing-the-policy-with-attribute-validation) for how to check them.

## Include Files

[Include files](../01-overview/02-glossary.md#include-file) allow you to divide your configuration into reusable parts. 

Classes of Include file:

* Remote, read-only
* Local, shared
* Local, gateway specific

### Version Control

XML Comments

## Shared Data

### Exported Data Sets

## Database Logging

Table names and types

Event table

## Related Guides

* [Naming Conventions](../04-planning/02-naming-conventions.md)

* [Entity Attributes](../04-planning/03-entity-attributes.md)

* [Include Files](./02-include-files.md)

* [Variables and Environments](./03-variables-and-environments.md)

* [Active Times](./04-active-times.md)

* [Authentication and Security](../03-security/02-authentication-and-security.md)
