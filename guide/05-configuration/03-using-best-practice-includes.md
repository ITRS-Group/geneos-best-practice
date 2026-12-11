# Geneos Best Practice Guide - Using Best Practice Includes

>[!NOTE]
>**Audience:** Monitoring Engineers, who add the files to Gateways and set the local values, and Geneos Administrators, who install and upgrade them. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

ITRS supplies a set of ready-made Include files that follow this guide. They are the Best Practice Includes. This chapter explains what they contain, how to get them, how to add them to a Gateway and how to change their behavior without editing them. It does not repeat the full documentation of each file. That documentation is in the Cordial repository, and each section below links to it.

<!-- CHECK: this chapter matches the Best Practice Includes v2.1.0 and Cordial v1.32.0, released with the guide. Update the versions in the note below when a new version is released. -->

>[!NOTE]
>**Version.** The Best Practice Includes have their own version number. It is not the version of the `geneos` command or of Cordial. This chapter matches version 2.1.0. It needs `geneos` from Cordial v1.32.0 or later. Later versions of the includes can add files or variables. Check the [documentation of the includes](https://github.com/ITRS-Group/cordial/tree/main/pkg/includes) for changes.

<a id="bp-inc-10"></a>
>[!TIP]
>**BP-INC-10:** Start from the Best Practice Includes. Install them with the `geneos` command, add each one to a Gateway with a local configuration file beside it, and make all changes in the local file or in your own Include files. Never edit the supplied `itrs.*` files.

## What You Get

The supplied files are in two groups. The names tell you which group a file is in:

* **Functional files**, `itrs.*.xml`. They hold the Types, Samplers, Rules and commands. They are read-only. A newer version replaces them.

* **Configuration templates**, `config.*.xml`. They are empty or example files for your own settings. The installation copies each one once, as `<site>-config.*.xml`, and never replaces it.

Each functional file has a matching template. The template holds a `Local` Environment that overrides the defaults of the functional file. This is the method of [Writing Include Files for Distribution](./07-writing-include-files.md), and the supplied files follow it.

| File | Layer | What it supplies |
| ---- | ----- | ---------------- |
| `itrs.layer0.foundation.xml` | 0 | Self-monitoring of the Gateway, Rules for its own data, history periods, persistence, settings for Self-Announcing Netprobes and Attribute Validation. |
| `config.layer0.authentication.xml` | 0 | A template only. It turns on user authentication and has example roles and users. Authentication is different at each site, so there is no functional file. |
| `itrs.layer1.server-health.xml` | 1 | CPU, memory, disk, hardware and network Samplers and Rules, in one Type. |
| `itrs.layer2.programs-and-logs.xml` | 2 | Empty `Logs`, `Processes` and Windows Services Samplers, in one Type, for other files to extend. |
| `itrs.layer2.database-health.xml` | 2 | SQL Toolkit Types and connections for seven database products. It has no Rules. |
| `itrs.layer3.geneos.xml` | 3 | Monitoring of Geneos itself: instances, components and Gateway load. |

The files cover Layers 0 to 3 of the [Monitoring Layers](../04-planning/02-monitoring-layers.md). Layers 4 and 5 are specific to each business, so no supplied files cover them.

>[!WARNING]
>The `config.layer0.authentication.xml` template has an enabled catch-all user that gives every authenticated user administrative access, and example users that are disabled. Replace or remove all of them before you use the file in production. See [Authentication](../03-security/03-authentication.md).

## Where to Get Them

The `geneos` command has the current functional files and templates built in. A new installation that uses a [profile](../02-installation/08-profiles.md) gets the files it needs and adds them to the Gateway for you. For an existing installation, use these commands:

```console
$ geneos includes install
$ geneos includes list
```

The first command installs the built-in files into a new version directory, for example `itrs-v2.1.0`. It also links each file from the `includes` directory and copies the missing templates for your site name. It does not overwrite a template. The second command shows the installed files and which Gateways use them.

You can also install from a release archive, `geneos-includes-vX.Y.Z.tar.gz`, with `geneos includes install ARCHIVE`. The archive also has an installation script for a host that has no `geneos` command, and the documentation of each file as Markdown and PDF. For a host that is not connected to the Internet, copy the archive in the same way as the other [software archives](../02-installation/05-software-repository.md).

The layout on disk is the layout that [Include Files](./02-include-files.md#where-include-files-live) recommends:

```text
gateway/
├── includes/
│   ├── itrs.layer1.server-health.xml -> itrs-v2.1.0/itrs.layer1.server-health.xml
│   ├── itrs-v2.1.0/
│   │   └── itrs.layer1.server-health.xml
│   └── acme-config/
│       └── acme-config.layer1.server-health.xml
```

The name `acme` is your site name. Use one site name for the whole company or client, on all servers. The link is the path that Gateways use. When you install a new version, the link moves and no Gateway setup changes. See [BP-INC-6](./02-include-files.md#bp-inc-6).

## Adding a File to a Gateway

Installing a file does not use it. A Gateway uses a file only when its setup has an `includes` entry for it. Each file needs two entries, one for the functional file and one for its local template:

```xml
<includeGroup name="ITRS Layer 1 - Server Health">
    <include>
        <priority>1000</priority>
        <required>true</required>
        <location>../../includes/itrs.layer1.server-health.xml</location>
    </include>
    <include>
        <priority>500</priority>
        <required>true</required>
        <location>../../includes/acme-config/acme-config.layer1.server-health.xml</location>
    </include>
</includeGroup>
```

Note these points:

* **The local file has the lower number.** A lower number wins, so the template of your site overrides the functional file. Each priority must be unique on the Gateway. Use your own priority scheme (see [BP-INC-2](./02-include-files.md#bp-inc-2)). The numbers above are an example.

* **Use the link, with a relative path.** Never use the version directory.

* **Attach the Type.** The Types do nothing until a Managed Entity uses them. The `Layer 1 - Server Health` Managed Entity Group in the local template adds the Type and its `Local` Environment. Put your Managed Entities in the group, or add the Type to them yourself. For a Self-Announcing Netprobe, name the Type in the Netprobe configuration.

* **Use the profiles as an example.** The profiles that `geneos` supplies use priorities from 10000 upward for the functional files and from 500 upward for the local files. You can use them as a starting point for your own scheme.

## Changing the Behavior

You can change what a file does in three ways. Use the first way that fits.

1. **Set a variable.** Each functional file keeps its settings, such as sample intervals, in a `Defaults` Environment. Set a new value in the `Local` Environment of your template. Layer 1 has `FAST_SAMPLE`, `NORMAL_SAMPLE`, `SLOW_SAMPLE` and `EXPECTED_PARTITIONS`. The documentation of each file lists its variables. See [Variables and Environments](./04-variables-and-environments.md).

1. **Replace a Sampler or Rule.** Define an item with the same name in the same group, in a file with a lower priority number. It replaces the item in the functional file completely. It does not merge with it. Copy the whole item before you change it.

1. **Add your own.** Put new Samplers, Rules and commands in your own file. For example, the Layer 2 `Logs` and `Processes` Samplers are empty on purpose. Your files add the log files and processes to them.

When you upgrade, a replaced item does not change with the new version. Read the update notes of the includes, and check each replaced item.

## The Supplied Files

Each section tells you what the file gives you and what you must still decide. The linked documentation has the full lists of Samplers, variables and Rules.

### Layer 0: Foundation

The [Foundation file](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer0.foundation.md) is the base of every Gateway. It monitors the Gateway itself, checks the configuration with Attribute Validation, and sets the history periods, the persistence and the Self-Announcing Netprobe settings. Add it to every Gateway, and give it the highest priority number so that every other file can override it.

You do not attach a Type to use it. You must set `requiredAttributes` if you want Attribute Validation to check your [Entity Attributes](../04-planning/04-entity-attributes.md). The [Monitoring Health](../06-operations/04-self-monitoring.md) chapter explains how to use the data that it creates.

The [Authentication template](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/config.layer0.authentication.md) belongs to this layer. Install it once, and then make it your own.

### Layer 1: Server Health

The [Server Health file](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer1.server-health.md) monitors CPU, memory, disks, hardware and network interfaces with a single Type, `Layer 1 - Server Health`. Use it for every server that you monitor.

You must decide which partitions each server is expected to have (`EXPECTED_PARTITIONS`), and whether the sample intervals suit your servers. Because all Samplers are in one Type, you can attach it to a large number of Managed Entities with a Managed Entity Group.

### Layer 2: Programs and Logs

The [Programs and Logs file](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.programs-and-logs.md) gives each Managed Entity one `Logs`, one `Processes` and one Windows Services Sampler, in the Type `Layer 2 - Application Baseline`. The first two are empty. This gives you one `Logs` view and one `Processes` view for each Managed Entity, however many applications add to them.

You must add the items to monitor. A Layer 3 file or your own Sampler Includes add the log files and the processes. See [Writing Include Files for Distribution](./07-writing-include-files.md).

### Layer 2: Database Health

The [Database Health file](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.database-health.md) has a Baseline Type and an optional Extended Type for MySQL, MariaDB, Oracle Database, PostgreSQL, SQL Server, SAP ASE and IBM Db2. Start with the Baseline Type. Use the Extended Type only if the account has the permissions that it needs and you use the extra detail.

This file does not contain Managed Entities, passwords or Rules. You must:

* Create a Managed Entity for each database endpoint, because one Sampler cannot be attached twice to one Managed Entity.

* Set the connection variables in an Environment, and keep `DB_PASSWORD` as an encrypted or external password. Never put it in clear text.

* Write your own Rules, after you have measured the normal range. The file gives starting ideas, but it does not set thresholds. Follow the severity pattern in [Severities](../01-getting-started/03-severities.md).

### Layer 3: Geneos

The [Geneos file](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer3.geneos.md) monitors Geneos itself: the instances on a host, each component, the load of a Gateway, and Gateway information. It has Rules for the state of each instance and for Gateway load. The `health-gateway` and `health-agent` profiles set it up, and they are the easiest way to start.

The local template has an example hierarchy. Each Managed Entity that monitors a component needs five variables, which name the instance, the type, the executable and the log files. The `health-agent` profile sets them. Read the documentation before you set them yourself.

## Upgrading

Treat an upgrade as a change to the monitoring and follow your [promotion method](./09-promotion-and-pipelines.md). In each environment, in order:

1. Install the new version, with `geneos includes install`. It does not change the links.

1. Read the update notes for each file. Names of Types, Environments and variables can change between versions, and the notes list them. Your Gateway setups and local files do not change by themselves.

1. Check any Sampler or Rule that you replaced. It does not follow the new version.

1. Move the links with `geneos includes update`, and then check the Gateway.

1. If a link no longer finds its file, run `geneos includes fix`. It repairs only a reference that has exactly one matching replacement.

1. When no Gateway uses an old version, remove it with `geneos includes delete`. The command skips every version that a Gateway still uses.

To go back, move the links to the earlier version again. Do not remove the old version until the new one has run without problems.

## Related Chapters

* [Include Files](./02-include-files.md): how Include files work, priorities, locations and reloading.

* [Writing Include Files for Distribution](./07-writing-include-files.md): how to write files in the same style for your own teams.

* [Installing Geneos](../02-installation/06-installing.md) and [Profiles](../02-installation/08-profiles.md): how `geneos` sets up the files for a new installation.

* [Monitoring Layers](../04-planning/02-monitoring-layers.md): the layers that the file names show.

* [Version Management](./08-version-management.md): how to keep your local files in version control.
