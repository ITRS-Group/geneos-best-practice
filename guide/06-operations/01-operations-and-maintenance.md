# Geneos Best Practice Guide - Operations and Maintenance

>[!NOTE]
>**Audience:** Geneos Administrators. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This guide shows how to use the `geneos` command to manage your ITRS Geneos environment.

## Getting Started

Install the `geneos` command. To check that it is installed, run it at the command line:

```bash
$ geneos
The `geneos` program will help you manage your Geneos environment.

The program will help you initialise a new installation, migrate an old
`geneos-utils` one, install and update software releases, add and remove
instances, control processes and build template based configuration files
for SANs and more.
...
Usage:
  geneos [command]

Examples:

geneos init demo -u email@example.com -l
geneos ps
geneos restart

Subsystems
  adb         ADB File Operations
  aes         AES256 Key File Operations
  config      Configure Command Behaviour
  host        Remote Host Operations
  ...
```

With no arguments, the command shows its help. This works before you have a Geneos installation. The text explains how to name instances (`[TYPE]:NAME[@HOST]`) and how to use wildcards. It also explains the exit status. The exit status is `0` if everything succeeded and non-zero if at least one item failed. Scripts can therefore test it. The groups of commands in the output are Control Instances, Inspect Instances, Manage Instances, Configure Instances and the Component Types. The sections below describe the most important commands.

If you run an instance command, such as `geneos ls`, before an installation exists, the command stops with this message and shows what to do:

```bash
$ geneos ls
Error: No existing Geneos environment found.

You can do one of the following:

• For a new environment, run one of the `geneos init` commands. For more
  details use `geneos help init`

• To adopt an existing environment, which you currently manage using scripts
  like `gatewayctl` and `netprobectl`, use

# Replace "/opt/itrs/geneos" with the actual location of the Geneos
installation. geneos config set geneos=/opt/itrs/geneos

You may also consider using `geneos migrate -X` to replace those script with
symbolic links to the this program.

• Another option, for advanced use cases is to set the `GENEOS_HOME` (or the
  older, legacy `ITRS_HOME`) environment variables, either once or in your
  `${HOME}/.profile` or `${HOME}/.bash_profile`:

# Replace "/opt/itrs/geneos" with the actual location of the Geneos
installation. export GENEOS_HOME=/opt/itrs/geneos
```

You can start a new installation with `geneos init`, adopt an existing one with `geneos config set geneos=/opt/itrs/geneos`, or set the `GENEOS_HOME` environment variable. See [Installation of Core Components](../02-installation/05-installing.md).

Install the latest version. To check the version, run the `geneos version` command:

```bash
$ geneos version
geneos version v1.31.0
```

To find the current release, see the [cordial repository on GitHub](https://github.com/ITRS-Group/cordial/releases).

>[!NOTE]
>A later release can include a command that checks for newer releases and updates itself. This needs access to GitHub from your server.

If the `geneos` command is not installed, follow the instructions on [GitHub](https://github.com/ITRS-Group/cordial/tree/main/tools/geneos#quick-start) to download and install it.

>[!WARNING]
>The `geneos` command only does operations as the user who runs it. Avoid commands that raise privileges, such as `sudo`. They usually do not give the result that you expect. Files that the command makes as `root` belong to `root`, and the Geneos user then cannot change them. By default, the command refuses to run as `root`.

Very rarely, an advanced task needs `root`. In that case, add the global `--allow-root` flag to that one command, for example `sudo geneos --allow-root COMMAND`. The flag applies only to that command. Check the owner of the files that the command made, and correct it if needed. Avoid the global setting `geneos config set allow-root=true`. It applies to every user of that configuration file, and it is not suitable for the shared `/etc/geneos/geneos.json`. Run the command as the Geneos user, whenever you can.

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

Geneos has a set of components. Each component has a different function in the Geneos architecture.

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
Type      Name         Host       Profile  Flags  Port  Version                      Home
gateway   Prod_GW1     localhost  -        APRT   7038  active_prod:7.12.1           /opt/itrs/geneos/gateway/gateways/Prod_GW1
licd      licd01       localhost  -        APT    7041  active_prod:7.10.0           /opt/itrs/geneos/licd/licds/licd01
netprobe  host01_7036  localhost  -        ART    7036  netprobe/active_prod:7.12.1  /opt/itrs/geneos/netprobe/netprobes/host01_7036
san       san01        localhost  -        ART    7100  netprobe/active_prod:7.12.1  /opt/itrs/geneos/netprobe/sans/san01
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
| `Flags` | Flags for the instance state: `A` for auto-start, `D` for disabled, `P` for protected, `R` for running and `T` for TLS enabled. The command always shows the flags in this order |
| `Port` | The Transmission Control Protocol (TCP) port the instance is configured to listen on |
| `Version` | The component package type, base name and underlying version. For the `san` type, the `netprobe/` prefix shows that the underlying release is a normal Netprobe |
| `Home` | The working (runtime) directory |

### `geneos status` (alias `geneos ps`)

To see which Geneos instances are running, use the `status` command or its alias `ps`:

```bash
$ geneos ps
Type      Name         Host       PID    Ports  User    Group   Starttime                  Version                      Home
gateway   Prod_GW1     localhost  23734  7038   geneos  geneos  2026-12-09T15:15:49+11:00  active_prod=7.12.1           /opt/itrs/geneos/gateway/gateways/Prod_GW1
netprobe  host01_7036  localhost  23736  7036   geneos  geneos  2026-12-09T15:15:49+11:00  netprobe/active_prod=7.12.1  /opt/itrs/geneos/netprobe/netprobes/host01_7036
san       san01        localhost  23730  NONE   geneos  geneos  2026-12-09T15:15:49+11:00  netprobe/active_prod=7.12.1  /opt/itrs/geneos/netprobe/sans/san01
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
geneos ps "host*"
```

### `geneos start`, `geneos stop` and `geneos restart`

To control each Geneos instance, use the subcommands `geneos start`, `geneos stop` and `geneos restart`. Each command does the action in its name.

>[!WARNING]
>If you do not give a `TYPE` or a list of instance `NAME` values, most commands operate on all matching instances. This is important for these three commands. You can change Geneos components that you did not intend to change.

These commands have many options. Learn these three options first.

* **Watch logs.** The `--log` or `-l` flag for `geneos start` and `geneos restart` shows the log files of all the started instances. It shows them until you press CTRL-C. CTRL-C does not affect the running instances.

* **Restart all.** The `--all` or `-a` flag for `geneos restart` starts all matching instances, even if they are stopped. Use it for a set of instances, for example all Netprobes, when you must stop the running instances first and then start all of them.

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

>[!TIP]
>Add the `--dry-run` or `-n` flag to a command that changes instances. The command then lists the instances that it selected, and it does not act on them. Check the list, then run the command again without the flag.

A command that matches more instances than you expect is the most common cause of a mistake. The dry run shows the selection before it has an effect. A dry run does not apply the per-instance checks, such as protection, so a protected instance can be in the list.

<a id="bp-ops-1"></a>
>[!TIP]
>**BP-OPS-1:** Protect every production instance with `geneos protect`, and use `--dry-run` before any command that matches more than one instance.

A protected instance is safe from a pattern that is too wide. The dry run lets you see the pattern before it acts. Together they stop most accidental changes. An override with `--force` or `--protected` is then a deliberate act.

### `geneos add`

The `geneos add` command adds a new Geneos instance. You must give at least the component type and the name of the new instance. Choose the name with the rules in [Naming Conventions](../04-planning/02-naming-conventions.md):

```bash
$ geneos add netprobe host01_7036
netprobe "host01_7036" new certificate and private key created
# Certificate
#
#   Subject: CN=geneos netprobe host01_7036
#    Issuer: CN=geneos signing certificate (server1)
#   Expires: 2027-12-09T04:08:43Z
...
netprobe "host01_7036" added, port 7036
```

The command makes a certificate for the instance. It does not make one if you supply a certificate bundle with `--certs-bundle` or `-c`, or if you used `--insecure` when you created the installation. To start the instance as soon as it exists, add `--start` or `-S`. Adding an instance that already exists is an error. To create an instance on a server that has no Geneos installation, use `geneos deploy` or `geneos init`.

### `geneos deploy`

The `geneos deploy` command combines `geneos add` and `geneos package install`. It makes the directory structure if it is not there, installs the software for the component type, and adds the instance. It then starts the instance if you ask it to. This is useful for scripts and automation. If you do not give a name, the instance name is the host name of the server.

### `geneos set` and `geneos unset`

The settings of an instance can need changes over time. Use these commands to change the settings that other commands do not manage. You can change simple parameters, which are `NAME=VALUE` pairs. You can also change structured parameters, such as environment variables, Include files and Gateway connections:

```bash
geneos set gateway Prod_GW1 --protected port=7045
geneos set gateway Prod_GW1 --protected -i 150:/path/to/local.xml
geneos set netprobe host01_7036 -e TZ=Europe/London
geneos set san san01 -g gateway1.example.com:7039 -a ENVIRONMENT=Production
geneos unset netprobe host01_7036 -k port
```

Follow these rules:

* **Protected instances need `--protected`.** `geneos set` does not change a protected instance unless you add `--protected`. The command says so: `instance is protected, use --protected to act on it`.

* **Use `unset` to remove a value.** Setting a basic parameter to an empty string can remove it, but avoid relying on this. `unset` needs one `--key` or `-k` flag for each simple parameter. For an Include file, use `-i PRIORITY`. For a Gateway connection, use `-g NAME`.

* **Rebuild and reload if you need the change now.** The command rebuilds the configuration file for you, depending on the `config.rebuild` setting of the instance. Add `--rebuild` or `-r` to rebuild and reload after the change, even if the result is the same. Add `--force` or `-F` to rebuild an instance whose setting is `initial`.

* **Protect secrets.** Use `--secure` or `-s` for a parameter and `--secureenv` or `-E` for an environment variable. The command stores the value encoded with an AES key file. See [Authentication and Security](../03-security/02-authentication-and-security.md).

* **Check the case.** The names of simple parameters are not case-sensitive, so `port` and `PORT` are the same. The names of structured parameters, such as environment variables and attributes, are case-sensitive.

### `geneos delete`

You use the `geneos delete` command only rarely. It removes the whole instance directory, without a backup. A partial deletion cannot be undone.

```bash
geneos delete -n netprobe host01_7036    # dry run first
geneos delete netprobe host01_7036
```

Know these rules:

* **No arguments does nothing.** To match every instance, you must give the word `all`.

* **Protected instances stay.** `geneos delete` refuses to delete them. Remove the protection with `geneos protect -U`, or add `--force` or `-F`.

* **Running instances stay.** Add `--stop` or `-S` to stop them first.

Take a backup first if you might need the instance again. See [Hot Standby](../05-configuration/09-hot-standby.md) for `geneos backup`.

### `geneos rebuild`

Some Geneos components use configuration files. These are the Gateway and the Self-Announcing and Floating [Netprobes](../../reference/glossary.md#netprobe). When you create a new instance of these types, the command also creates default configuration files. The command builds these files from templates. It adds details from the instance configuration, for example the name and the port numbers.

If you change instance settings, rebuild the configuration files to include the changes. The `config.rebuild` setting of each instance controls this. It has three values:

* `never`: the command never rebuilds the instance.

* `initial`: the command builds the file once. This is the default for Gateways. Use `--force` to rebuild it again.

* `always`: the command rebuilds the file each time. This is the default for Self-Announcing Netprobes, Floating Netprobes and profiles.

To change the setting, use `geneos set gateway Prod_GW1 --protected config.rebuild=always`. To make a running instance read its changed file, add `--reload` or `-r`.

### `geneos clean` and `geneos reset`

Use `geneos clean` to remove old files from the working directory of an instance, such as old logs and backup copies of configuration files. The instance keeps running. The file patterns for each component type are in the `geneos.json` file, as `[TYPE].clean`.

Use `geneos reset` to bring the working directory to a near-default state. It stops running instances and removes the files that are in the `purge` list as well. It leaves the instances stopped, unless you add `--restart` or `-R`. To match all instances, you must give the word `all`. A protected instance that is running needs `--force`.

>[!WARNING]
>`geneos clean --full` no longer works. Use `geneos reset`. A reset removes more than a clean does, so use `--dry-run` first.

## Diagnostics

### `geneos logs`

Every Geneos component creates log files. Use the `geneos logs` command to view, search or follow these logs. You can view logs for multiple instances and multiple hosts in any combination.

If you run `geneos logs` with no arguments, it shows the logs for all instances. By default, it shows the last 10 lines of each instance log file. A heading shows the source of the lines. To change the number of lines, use the `--lines N` or `-n N` flag, where N is the number of lines.

The `--follow` or `-f` flag follows all the matching instances. The command shows new lines until you press CTRL-C. This flag works like the UNIX/Linux `tail` utility.

To see the whole log file, use the `--cat` or `-c` flag. To search for matching lines, use the `--match STRING` or `-g STRING` flag. To ignore matching lines, use the `--ignore STRING` or `-v STRING` flag.

### `geneos show` and `geneos command`

Use `geneos show` to see how an instance is configured. By default, it writes a JSON array with one object for each instance. The `instance` object has the name, host, type and state. The `configuration` object has the settings that you can change with `geneos set`. The name of each key is the parameter name that `geneos set` uses.

```bash
geneos show netprobe host01_7036
geneos show gateway Prod_GW1 --raw      # values before expansion
```

These options are the most useful:

* **`--raw` or `-r`.** Show the values before the command expands them, for example `${site}`. Encrypted values are never shown in clear text.

* **`--setup` or `-s`.** For Gateways and for Self-Announcing and Floating Netprobes, show the Geneos configuration file.

* **`--merge` or `-m`.** For a Gateway, show the merged configuration. This uses the `-dump-xml` option of the Gateway, and it can fail if a remote Include file is not reachable.

* **`--validate` or `-V`.** For a Gateway, ask the Gateway to validate its configuration. You cannot use this with `--merge`. See [Gateway Configuration Version Management](../05-configuration/07-version-management.md) for how to use it in a hook.

Use `geneos command` to see the command line, the working directory and the environment that `geneos start` uses for an instance. It hides the values that look like secrets. Use it when an instance does not start, or to find out which environment variables the instance has. Add `--json` or `-j` for output that a script can read.

## Related Guides

These guides give more detail on related commands.

* [Upgrades and Releases](./02-upgrades-and-releases.md): the `geneos package` commands to install and update releases.

* [TLS Certificates](../03-security/01-tls-certificates.md): the `geneos tls` commands to manage certificates.
