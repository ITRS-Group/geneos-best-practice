# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who maintain the shared configuration. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This section explains how to build and maintain the configuration of a Gateway. This page is a map. It shows the order in which to work, and it links to the chapter for each step.

## The Idea Behind This Section

The configuration of a large estate must be shared, versioned and easy to change. A Gateway setup that you build by hand in one file does not have these qualities. The chapters in this section describe one method that gives them:

* **Shared files that you do not edit.** ITRS supplies read-only [Include files](../../reference/glossary.md#include-file) with the Types, [Samplers](../../reference/glossary.md#sampler) and [Rules](./06-rules.md). You replace them with a newer version, and you do not change them.

* **Your own files that choose and change.** Your site files say which [Managed Entities](../../reference/glossary.md#managed-entity) use the shared monitoring. They also change the default values of the shared files.

* **Defaults and overrides.** The shared file sets a default for each value that a user can change. Your file overrides the default through a variable or through the merge rules of the Gateway. You can then upgrade the shared files without losing your changes.

* **Version control.** Every file is in a version control system, so you can see who changed what and why, and you can go back to an earlier state.

## The Order of Work

Follow these steps in order. Each step uses the results of the steps before it.

1. **Plan the names and the attributes.** Decide how to name items and which [attributes](../04-planning/04-entity-attributes.md) each Managed Entity has. Attributes build the State Tree and select the monitoring. See [Naming Conventions](../04-planning/03-naming-conventions.md) and [Entity Attributes](../04-planning/04-entity-attributes.md).

1. **Choose the Include file layout.** Decide which files are shared, which are local and which are generated. See [Include Files](./02-include-files.md). To use the files that ITRS supplies, see [Using Best Practice Includes](./03-using-best-practice-includes.md). If you write files for other teams, see [Writing Include Files for Distribution](./07-writing-include-files.md)

1. **Abstract the differences.** Use variables and Environments for the settings that change between systems or regions. See [Variables and Environments](./04-variables-and-environments.md).

1. **Set the times.** Define when monitoring is active, and how it follows holidays and time zones. See [Active Times](./05-active-times.md).

1. **Set the severities with Rules.** See [Severities](../01-getting-started/03-severities.md) for the meaning of each severity, and [Rules](./06-rules.md) for how to write a Rule that follows it.

1. **Put the files under version control.** See [Version Management](./08-version-management.md).

1. **Plan for failure.** If the Gateway must not be a single point of failure, see [Hot Standby](./10-hot-standby.md). To monitor the monitoring, see [Monitoring Health](../06-operations/04-self-monitoring.md).

## Related Chapters

* [Monitoring Layers](../04-planning/02-monitoring-layers.md): how the supplied Include files divide the monitoring.

* [Authentication and Security](../03-security/03-authentication.md): who can change the configuration.

* [Profiles](../02-installation/08-profiles.md): how to build the Gateway and its first Include files repeatably.
