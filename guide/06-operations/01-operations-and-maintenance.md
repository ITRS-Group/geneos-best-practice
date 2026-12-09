# Geneos Best Practice Guide - Operations and Maintenance

>[!NOTE]
>**Audience:** Geneos Administrators. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This guide shows how to use the `geneos` command to manage your ITRS Geneos environment.

## Getting Started

The `geneos` command must be installed. To check, run it at the command line:

```bash
$ geneos

  The  geneos  program will help you manage your Geneos environment.                                                          

  The program will help you initialise a new installation, migrate an
  old  geneos-utils  one, install and update software releases, add
  and remove instances, control processes and build template based
  configuration files for SANs and more.       

```

Install the latest version. To check the version, run the `geneos version` command:

```bash
$ geneos version
geneos version v1.31.0
```

To find the current release, see the [cordial repository on GitHub](https://github.com/ITRS-Group/cordial/releases).

>[!NOTE]
>Future releases can include a command to check for later releases and to update itself. This needs access to GitHub from your server.

If the `geneos` command is not installed, follow the instructions on [GitHub](https://github.com/ITRS-Group/cordial/tree/main/tools/geneos#quick-start) to download and install it.

>[!WARNING]
>The `geneos` command only does operations as the user who runs it. Avoid commands that raise privileges, such as `sudo`. They usually do not give the result that you expect.

## Common Command Usage

The `geneos` command uses subcommands with flags and arguments, as many command-line tools do. It has two command types. Use the first for actions on instances. Use the second for a group of related commands.

1. **Command.** Use `geneos COMMAND [flags|arguments...]`.

    For example:
    ```bash
    geneos ls
    geneos restart gateway
    geneos ps 'LDN*'
    geneos logs gateway PT1 -f
    ```

2. **Subsystem command.** Use `geneos SUBSYSTEM COMMAND [flags|arguments]`.

    For example:
    ```bash
    geneos tls ls
    geneos config show
    ```

>[!NOTE]
>This guide uses the UNIX/Linux conventions for command documentation. Square brackets enclose optional arguments, for example `command [ARG]`. A pipe symbol separates alternatives, for example `command THIS|THAT`. An ellipsis shows multiple arguments, for example `command ARG...`. You can combine them, for example `geneos example [flags] [TYPE] [NAME...] [PATH|URL...]`.

>[!NOTE]
>To get usage information for a command, use the `--help` or `-h` flag. To get more detailed documentation, use the `geneos help` command, for example `geneos help tls new`.

## Geneos Components and Instances

The `geneos` program works with a specific directory structure for the Geneos installation. This guide assumes that the installation is complete. For details on how to install the first environment, see the [Installation of Core Components](../02-installation/05-installing.md) guide.

Geneos has a set of components. Each component does a different function in the Geneos architecture.

The `geneos` program distinguishes between a component type and a named instance of a component. Command documentation and examples call them `TYPE` and `NAME`.

Each `geneos` command operates on all component types (the default) or on exactly one type. It operates on all instances or on a selection. For example, `geneos ls [TYPE] [NAME...]` accepts an optional component type and an optional list of instance names.

Most commands accept more than one instance name or a wildcard pattern. A pattern is not a file name, so put quotes around it. The quotes stop the shell from expanding the pattern. Use `geneos ls "Example*"`, not `geneos ls Example*`. Single quotes and double quotes both work here.

If you do not give a `TYPE`, the command usually works on all component types. If you do not give a `NAME`, the command usually works on all instances.

## Basic Commands

These are the basic commands.

### `geneos list` (alias `geneos ls`)

To see which Geneos instances exist, use the `list` command or its alias `ls`. The output shows the component type and the installed release version of each instance:

```bash
$ geneos ls
Type      Name                 Host       Profile  Flags  Port  Version                     Home
gateway   test1                localhost  -        AT     7038  active_prod:7.11.2           /opt/itrs/geneos/gateway/gateways/test1
licd      perm                 localhost  -        PAT    7041  active_prod:7.11.2           /opt/itrs/geneos/licd/licds/perm
netprobe  localhost            localhost  -        PAT    7036  active_prod:7.11.2           /opt/itrs/geneos/netprobe/netprobes/localhost
san       hdci-ecr1adh01a      localhost  -        AT     7103  netprobe/active_prod:7.11.2  /opt/itrs/geneos/netprobe/sans/hdci-ecr1adh01a
```

>[!NOTE]
>You can get this information in CSV or JSON format for further processing. To see the options, use the `--help` or `-h` flag with the command.

The output has these columns:

| Column | Description |
|--------|--------------|
| `Type` | The component type |
| `Name` | The instance name |
| `Host` | The host the instance is configured on |
| `Profile` | The name of the profile that created the instance, or `-` if it was not created from a profile |
| `Flags` | Flags for the instance state: `P` for protected, `A` for auto-start, `D` for disabled and `T` for TLS enabled |
| `Port` | The Transmission Control Protocol (TCP) port the instance is configured to listen on |
| `Version` | The component package type, base name and underlying version. For the `san` type, the `netprobe/` prefix shows that the underlying release is a normal Netprobe |
| `Home` | The working (runtime) directory |

### `geneos status` (alias `geneos ps`)

To see which Geneos instances are running, use the `status` command or its alias `ps`:

```bash
$ geneos ps
Type      Name                 Host       PID      Ports        User   Group  Starttime             Version                     Home
gateway   test1                localhost  1017     [7038]       peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/itrs/geneos/gateway/gateways/test1
licd      perm                 localhost  1014     [7041 7853]  peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/itrs/geneos/licd/licds/perm
netprobe  localhost            localhost  1016     [7036]       peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/itrs/geneos/netprobe/netprobes/localhost
san       hdci-ecr1adh01a      localhost  1028     []           peter  peter  2023-11-15T11:31:06Z  netprobe/active_prod:7.11.2  /opt/itrs/geneos/netprobe/sans/hdci-ecr1adh01a
```

>[!NOTE]
>You can get this information in CSV or JSON format for further processing. To see the options, use the `--help` or `-h` flag with the command.

The output is similar to the output of the `list` command, but it has some differences. The `Ports` column shows the TCP ports that the running process listens on. These ports can be different from the configured ports.

The columns `Type`, `Name`, `Host`, `Version` and `Home` have the same meaning as in the `list` output. These columns are also in the output:

| Column | Description |
|--------|--------------|
| `PID` | The Process ID (PID) of the running process |
| `Ports` | The actual TCP ports the process is listening on |
| `User` and `Group` | The user and group that run the process |
| `Starttime` | The process start time |

To limit the results, add arguments to the command line, for example:

```bash
geneos ps gateway
geneos ps "text*"
```

### `geneos start`, `geneos stop` and `geneos restart`

To control each Geneos instance, use the subcommands `geneos start`, `geneos stop` and `geneos restart`. Each command does the action in its name.

>[!WARNING]
>If you do not give a `TYPE` or a list of instance `NAME` values, most commands operate on all matching instances. This is important for these three commands. You can change Geneos components that you did not intend to change.

These commands have many options. Learn these three options first.

* **Watch logs.** The `--log` or `-l` flag for `geneos start` and `geneos restart` shows the log files of all the started instances. It shows them until you press CTRL-C. CTRL-C does not affect the running instances.

* **Restart all.** The `--all` or `-a` flag for `geneos restart` starts all matching instances, even if they are stopped. This is useful for a set of instances, for example all Netprobes, when you must start them and also stop any running instances first.

* **Override protection.** The `--force` or `-F` flag overrides protection labels. See the next section.

### `geneos protect`

To avoid actions on more instances than you intend, label instances as _protected_ with the `geneos protect` command. Commands with side effects, such as the commands above, do not change a protected instance. To do an action on a protected instance, use the `--force` or `-F` flag.

A protected label also prevents unintentional deletion and similar actions.

In the output of the `geneos ls` command, the `Flags` column shows a `P` for each protected instance.

>[!NOTE]
>There is no `geneos unprotect` command. This is intentional. To reverse the effect of the `geneos protect` command, use its `--unprotect` or `-U` flag.

### `geneos disable` and `geneos enable`

The `geneos disable` and `geneos enable` commands also control how instances behave. A disabled instance is different from a protected instance. You cannot override the disabled state for a command with `--force`.

Disable an instance when you do maintenance. You can also disable an instance as a placeholder when you make a manual backup copy of it.

The `geneos list` output shows a `D` flag for disabled instances.

## Manage Instances

Use the `geneos add` command to add new instances. Use the `geneos delete` command to delete instances.

### `geneos add`

The `geneos add` command adds a new Geneos instance. You must give at least the component type and the name of the new instance:

```bash
$ geneos add netprobe myProbe
certificate created for netprobe "myProbe" (expires 2024-11-24 00:00:00 +0000 UTC)
netprobe "myProbe" added, port 7114
```

### `geneos deploy`

The `geneos deploy` command combines `geneos add` and `geneos package install`. It creates a working Geneos component with one command. This is useful for scripts and automation.

### `geneos set` and `geneos unset`

The settings of an instance can need changes over time. Use these commands to change the settings that other commands do not manage. You can change simple parameters, which are KEY=VALUE pairs. You can also change complex parameters, such as lists of environment variables.

### `geneos delete`

You use the `geneos delete` command only rarely.

### `geneos rebuild`

Some Geneos components use configuration files. These are the Gateway and the Self-Announcing and Floating [Netprobes](../../reference/glossary.md#netprobe). When you create a new instance of these types, the command also creates default configuration files. The command builds these files from templates. It adds details from the instance configuration, for example the name and the port numbers.

If you change instance settings, rebuild the configuration files to include the changes.

### `geneos clean`

## Diagnostics

### `geneos logs`

Every Geneos component creates log files. Use the `geneos logs` command to view, search or follow these logs. You can view logs for multiple instances and multiple hosts in any combination.

If you run `geneos logs` with no arguments, it shows the logs for all instances. By default, it shows the last 10 lines of each instance log file. A heading shows the source of the lines. To change the number of lines, use the `--lines N` or `-n N` flag, where N is the number of lines.

The `--follow` or `-f` flag follows all the matching instances. The command shows new lines until you press CTRL-C. This flag works like the UNIX/Linux `tail` utility.

To see the whole log file, use the `--cat` or `-c` flag. To search for matching lines, use the `--match STRING` or `-g STRING` flag. To ignore matching lines, use the `--ignore STRING` or `-v STRING` flag.

### `geneos show` and `geneos command`

## Related Guides

These guides give more detail on related commands.

* [Upgrades and Releases](./02-upgrades-and-releases.md): the `geneos package` commands to install and update releases.

* [TLS Certificates](../03-security/01-tls-certificates.md): the `geneos tls` commands to manage certificates.
