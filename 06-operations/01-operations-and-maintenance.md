# Geneos Best Practice Guide - Operations and Maintenance

>[!NOTE]
>**Audience:** Geneos Administrators. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

In this guide we are going to explore how to use the `geneos` command to manage your ITRS Geneos environment. 

## Getting Started

You should already have the `geneos` command installed, which you can check by simply trying to run it at the command line, like this:

```bash
$ geneos

  The  geneos  program will help you manage your Geneos environment.                                                          

  The program will help you initialise a new installation, migrate an
  old  geneos-utils  one, install and update software releases, add
  and remove instances, control processes and build template based
  configuration files for SANs and more.       

```

You should always try to have the latest version installed, which you can check with the `geneos version` command, like this:

```bash
$ geneos version
geneos version v1.31.0
```

To check the current release, visit the [cordial repo in GitHub](https://github.com/ITRS-Group/cordial/releases).

>[!NOTE]
>Future releases may include a command to check for later releases and even self-update, as long as you have access to GitHub from your server.

If `geneos` is not installed then please follow the instructions on [GitHub](https://github.com/ITRS-Group/cordial/tree/main/tools/geneos#quick-start) to download and install it.

>[!WARNING]
>Reminder: `geneos` will only perform operations as the user running it, so be careful using commands which elevate privileges like `sudo` and these will most likely not work as you expect.

## Common Command Usage

Like many modern command-line tools, the `geneos` command follows a common structure of subcommands with additional flags and arguments. It has two core command types:

1. `geneos COMMAND [flags|arguments...]`

    For example:
    ```bash
    geneos ls
    geneos restart gateway
    geneos ps 'LDN*'
    geneos logs gateway PT1 -f
    ```

2. `geneos SUBSYSTEM COMMAND [flags|arguments]`

    For example:
    ```bash
    geneos tls ls
    geneos config show
    ```

>[!NOTE]
>We follow the conventions for UNIX/Linux command documentation by enclosing optional arguments in square brackets, like this `command [ARG]`, alternatives are separated by a pipe symbol, like this `command THIS|THAT`, and multiple arguments are indicated by ellipsis, like this `command ARG...`. These can be combined like this `geneos example [flags] [TYPE] [NAME...] [PATH|URL...]`

>[!NOTE]
>You can get help for every command using either the `--help` / `-h` flag, for usage information, or use the `geneos help` command to get more in-depth documentation, for example `geneos help tls new`.

## Geneos Components and Instances

The `geneos` program works with a specific directory structure for the Geneos installation. In this guide we assume that the installation is already complete and you should not need to do anything special to use the `geneos` program. For more details on how to install the initial environment see the [Installation Guide](../02-installation/02-installing.md)

Geneos, the software product, is made up of a set of components. Each of these performs a different function in the Geneos architecture.

The `geneos` program distinguishes between a component type, referred to as `TYPE` in command documentation and examples, and an named instance of a component, referred to as `NAME` in documentation and examples.

Each `geneos` command can only operate on either all component types (the default) or exactly one specific type, and either all instances or a selection. This means that if you see an example in thie guide or the program documentation like `geneos ls [TYPE] [NAME...]` then this means you can refer to an optional component type and also an optional list of instance names.

Most commands will accept more than one instance name or a wildcard pattern, but because these are not file names you should wrap any patterns in quotes to stop your shell from trying to expand them, so instead of `geneos ls Example*` you should use `geneos ls "Example*"` - single or double quotes are generally interchangeable at this point but those with more shell experience will know this is not always the case.

If you don't supply a `TYPE` or at least one `NAME` then, in general, commands will work across all components or instances, respectively.

## Basic Commands

Let's start with some basic commands.

### `geneos list` (alias `geneos ls`)

To see which Geneos instances exist, including information about what component type they are and the version of release installed, use the `list` command (or the simpler, for UNIX/Linux users, alias `ls`):

```bash
$ geneos ls
Type      Name                 Host       Profile  Flags  Port  Version                     Home
gateway   test1                localhost  -        AT     7038  active_prod:7.11.2           /opt/geneos/gateway/gateways/test1
licd      perm                 localhost  -        PAT    7041  active_prod:7.11.2           /opt/geneos/licd/licds/perm
netprobe  localhost            localhost  -        PAT    7036  active_prod:7.11.2           /opt/geneos/netprobe/netprobes/localhost
san       hdci-ecr1adh01a      localhost  -        AT     7103  netprobe/active_prod:7.11.2  /opt/geneos/netprobe/sans/hdci-ecr1adh01a
```

>[!NOTE]
>You can also choose to have this information in CSV or JSON formats, for further processing. Use the `--help` or `-h` flag to any command to see the options available.

Here you can see columns for:

| Column | Descriptions |
|--------|--------------|
| `Type` | The component type |
| `Name` | The instance name |
| `Host` | The host the instance is configured on |
| `Profile` | The name of the profile that created the instance, or `-` if it was not created from a profile |
| `Flags` | Flags that show if the instance is `P`rotected, `A`uto-start, `D`isabled, `T`LS Enabled |
| `Port` | The TCP port the instance is configured to listen on |
| `Version` | The component package type, base name and underlying version. For the `san` type the `netprobe/` prefix tells you that the underlying release is a normal Netprobe |
| `Home` | The working (run time) directory |

### `geneos status` (alias `geneos ps`)

To see which Geneos instances are running use the `status` command (or, again, the simpler alias `ps`):

```bash
$ geneos ps
Type      Name                 Host       PID      Ports        User   Group  Starttime             Version                     Home
gateway   test1                localhost  1017     [7038]       peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/geneos/gateway/gateways/test1
licd      perm                 localhost  1014     [7041 7853]  peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/geneos/licd/licds/perm
netprobe  localhost            localhost  1016     [7036]       peter  peter  2023-11-15T11:31:06Z  active_prod:7.11.2           /opt/geneos/netprobe/netprobes/localhost
san       hdci-ecr1adh01a      localhost  1028     []           peter  peter  2023-11-15T11:31:06Z  netprobe/active_prod:7.11.2  /opt/geneos/netprobe/sans/hdci-ecr1adh01a
```

>[!NOTE]
>You can also choose to have this information in CSV or JSON formats, for further processing. Use the `--help` or `-h` flag to any command to see the options available.

The output looks similar to the `list` / `ls` command but with some important differences. Notably the `Ports` column contains the actual TCP ports the running process is listening on and these might not be the same as those that may be configured - knowing this can be important in some situations.

The first three - `Type`, `Name` and `Host` - and last two columns - `Version` and `Home` have the same meaning, but then we also have:

| Column | Descriptions |
|--------|--------------|
| `PID` | The PID (Process ID) of the running process |
| `Ports` | The actual TCP ports the process is listening on |
| `User` and `Group` | The User and Group of the user running the process |
| `Starttime` | The process start time |

Remember that you can also limit the results by giving additional arguments on the command line, for example:

```bash
geneos ps gateway
geneos ps "text*"
```

### `geneos start`, `geneos stop` and `geneos restart`

We can control each Geneos instance using the three sub-command `geneos start`, `geneos stop` and `geneos restart`. Each command does what the name suggests.

>[!WARNING]
>It's very important to now recall that if you do not specify a `TYPE` or a list of instance `NAMEs` then most commands will operate on all matching instances. This is especially important with these three commands and you can unintentionally impact Geneos components that you didn't expect.

While there are a variety of options to these commands, it is probably worth mentioning a couple:

* The `--log` / `-l` flag to `geneos start` and `geneos restart` will start watching the log files of all the instances that have been started and will continue to do so until you interrupt it using CTRL-C (which will not affect the running instances).

* The `--all` / `-a` flag to `geneos restart` tells the command to start all matching instances, even if they were already stopped. This is useful when you have a set of instances, e.g. all Netprobes, that you need to start but also stop any running instances first.

* The `--force` / `-F` flag tells the command to override protection labels - see below.

### `geneos protect`

To help avoid unintentional actions affecting more of your instances than you intended, you can label any of them as _protected_ with the `geneos protect` command. Any instance that is protected will not be affected by commands with side-effects, such as the ones above. Instead you have to explicitly force actions using the `--force` or `-F` flags for these instances.

Protecting an instance also prevents unintentional deletion and other similar actions.

As you may recall from the `geneos ls` command, the `Flags` column will show a `P` for each protected instance.

>[!NOTE]
>There is no `geneos unprotect` command and this is intentional. Instead there is an `--unprotect` or `-U` to this command to reverse it's affects.

### `geneos disable` and `geneos enable`

Another way to control how instances behave is through the `geneos disable` and `geneos enable` commands. The principal difference between `geneos protect` and `geneos disable` is that if you disable an instance then you cannot override this state per command with `--force`, unlike a protected instance.

Disabling an instance is useful when you want to perform maintenance or you want to create a manual backup copy of an instance and disable it as a placeholder.

Disabled instances show in the `geneos list` output with a `D` flag.

## Manage Instances

You can add new instances with the `geneos add` command, delete with the `geneos delete` command and more.

### `geneos add`

The `geneos add` command lets you add a new Geneos instance. You have to supply at least the component type and the name of the new instance, like this:

```bash
$ geneos add netprobe myProbe
certificate created for netprobe "myProbe" (expires 2024-11-24 00:00:00 +0000 UTC)
netprobe "myProbe" added, port 7114
```

### `geneos deploy`

The `geneos deploy` command combines `geneos add` and `geneos package install` in an intelligent way to allow you to implement a working Geneos component in a single command. This is especially useful for scripting and automation.

### `geneos set` and `geneos unset`

The instances you create and manage may, over time, need settings changed. Those settings that are not automatically managed by commands can be updated with these commands. You can change simple parameters, which are KEY=VALUE pairs and also more complex parameters like lists of environment variables and more. 

### `geneos delete`

A command that you will not use very often is the `geneos delete` command. 

### `geneos rebuild`

Certain Geneos components use configuration files; the Gateway and Self-Announcing / Floating [Netprobes](../01-overview/02-glossary.md#netprobe). When you create a new instance of these types they also have default configuration files created for them. These files are built from templates and have the details filled in depending on the instance configuration, for example the name and port numbers.

If you change any instance settings then you may need to rebuild the configuration files to reflect these changes.

### `geneos clean`

## Diagnostics

### `geneos logs`

Every Geneos component creates log files. You can view, search or track these logs using the `geneos logs` command. You can view logs for multiple instances and across multiple hosts, in any combination.

Like other commands, you can run `geneos logs` with no arguments and you will see the logs for all instances. By default you will be shown the last 10 lines per instance log file, with a heading telling you where the log lines are from. You can see less or more by using the `--lines N` or `-n N` flag, where N is the number of lines.

If you use the `--follow` or `-f` flag then the command will follow all the matching instances and output new lines until you interrupt the command using CTRL-C. This flag is just like the UNIX / Linux `tail` utility.

It's also possible to see the whole log file with the `--cat` or `-c` flag, to "grep" (search for matching lines) with the `--match STRING` or `-g STRING` flag, or the opposite and ignore lines with `--ignore STRING` or `-v STRING` flag.

### `geneos show` and `geneos command`

## Related Guides

* [Upgrades and Releases](./02-upgrades-and-releases.md) for the `geneos package` commands

* [TLS Certificates](../03-security/01-tls-certificates.md) for the `geneos tls` commands
