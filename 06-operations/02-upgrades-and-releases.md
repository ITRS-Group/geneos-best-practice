# Geneos Best Practice Guide - Upgrades and Releases

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators are consulted on host changes and outage windows. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

The `geneos` program features a range of commands to help manage the installed Geneos releases for each component type. These are all found in the `geneos package` sub-system.

As you have seen, each Geneos instance is of a specific component type. Each of these components is associated with a software release available on the ITRS Downloads site. To allow you to manage which version is used for which instance we use the concept of a symbolic "base version". In most cases you will see this listed as `active_prod`.

>[!NOTE]
>Note that installed packages are only related to their component types and not specific instances. You manage packages per component and the symbolic base version. Each instance then uses a specific base version, and commonly all share the same one, per component. All of the commands below only work with components and symbolic base versions, not instances.

## `geneos package list` (alias `geneos package ls`)

You can see what packages are installed using the `geneos package list` command. You can also limit this to a specific TYPE, which is especially useful if you have many installed versions.

```bash
$ geneos package ls gateway
Component  Host       Version          Links        Instances  LastModified          Path
gateway    localhost  7.11.2 (latest)  active_prod  1          2026-09-10T10:50:10Z  /opt/geneos/packages/gateway/7.11.2
gateway    localhost  7.10.0                        0          2026-05-28T08:08:15Z  /opt/geneos/packages/gateway/7.10.0
gateway    localhost  7.9.1            current      0          2026-05-06T11:02:15Z  /opt/geneos/packages/gateway/7.9.1
```

>[!NOTE]
>You can also choose to have this information in CSV or JSON formats, for further processing. Use the `--help` or `-h` flag to any command to see the options available.

In the output above you will see the following columns:

| Column | Descriptions |
|--------|--------------|
| `Component` | The component type |
| `Host` | The host for this installed release |
| `Version` | The underlying version, based on the directory name |
| `Links` | The symbolic base version name(s) linked to this release. Note the default `active_prod` but also the `current` base names |
| `Instances` | The number of instances using this release |
| `LastModified` | The modification time of the top-level directory for the release. This is a fair indication of when it was installed |
| `Path` | The installation path |

## `geneos package install`

Production servers are assumed not to have Internet access, so releases are normally installed from archives that have already been downloaded and checked, held on a shared drive or an internal web server. See [Software Archives](../02-installation/03-software-repository.md) for how to prepare these. Where a server can reach the ITRS download site, perhaps through a corporate web proxy, `geneos package install` can also download directly. You can read more about this in the `geneos` documentation by running [`geneos help package install`](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/docs/geneos_package_install.md).

To download ITRS software you must have a registered account and use these to access the releases. `geneos package install` can accept your user name with the `--username EMAIL` / `-u EMAIL` flag and will then prompt you for your password, or you can use the `geneos login` command to securely save your credentials in an encrypted file.


With no other arguments the command will download and install the latest available version of all supported components. This is normally too many, so you should specify the component type on the command line:

```bash
$ geneos package install netprobe -u email@example.com
Password:
geneos-netprobe-7.12.2-linux-x64.tar.gz 100% |███████████████████████████████████████████████████| (394/394 MB, 27 MB/s)         
installed "geneos-netprobe-7.12.2-linux-x64.tar.gz" to "/opt/geneos/packages/netprobe/7.12.2"
```

The `--update` / `-U` flag also lets you trigger an update of the symbolic base version, which will also stop instances and restart them as needed, unless they are protected. See the `geneos package update` command below for more.

>[!NOTE]
>To install from archives you have already downloaded, use `--archive`/`-A` with the directory (for example a mounted shared drive) or the address of the archive file, or `--local`/`-L` with a file, like this: 
>
> ```bash
> $ geneos package install -L /tmp/downloads/geneos-gateway-7.9.1-linux-x64.tar.gz 
> installed "geneos-gateway-7.9.1-linux-x64.tar.gz" to "/opt/geneos/packages/gateway/7.9.1"
> ```
> Conversely, the `--download` / `-D` flag tells the command to only download the release but not to install it, so you can put it in your software repository. You will find the release in the current directory, or in the directory you give.
>
> The `geneos package install` command has a number of other useful options, too many to mention in this guide. Please use the `geneos help COMMAND` or `--help`/`-h` flags to find out more.

## `geneos package update`

The `geneos package update` command lets you control when instances are updated, which installed releases to use and more.

A basic update can be run at the same time as installation, but the update command let's you control the versions of already installed components and releases.

Once you know the version and symbolic base name for the component you want, then it's as simple as:

```bash
$ geneos package update gateway -V 7.12.2 -b dev
```

>[!NOTE]
>Remember that all of the `geneos package` commands work on component types and symbolic versions and not on individual instances.

Any Gateway instance that uses the symbolic base `dev` will be stopped, the link updated and the same instances started. If any of the instances are protected then the command will stop and not update the link or stop any of the other matching instances. This is one of the uses for the protected label. If you are sure you want to update, then also supply the `--force`/`-F` flag:

```bash
$ geneos package update gateway -V 7.12.2 -b dev --force
```

>[!WARNING]
>The update will still stop even if the protected instances are not running. The protected label is not just to prevent the instance being stopped but also changed.

## `geneos package uninstall`

To remove old releases and to clean-up the downloaded release files you can use `geneos package uninstall`. Without any options the command removes releases that are not used by any enabled or running instance, along with the downloaded archives for the releases removed (use `--keep` / `-k` to keep the archives). The `geneos package uninstall` command will **not** remove the latest release for any component type. Releases in use by protected instances are only removed with `--force` / `-F`, and base links are only moved to the latest release, so that older releases can be removed, if you also give the `--update` / `-U` flag.

```bash
$ geneos package uninstall
removed "/opt/geneos/packages/downloads/geneos-gateway-7.9.1-linux-x64.tar.gz"
removed "/opt/geneos/packages/downloads/geneos-gateway-7.8.0-linux-x64.tar.gz"
netprobe "localhost" is marked protected and uses version 7.11.2, skipping
licd "perm" is marked protected and uses version 7.11.2, skipping
gateway "Demo Gateway" is marked protected and uses version 7.11.2, skipping
removed gateway release 7.9.1 from localhost:/opt/geneos/packages/gateway
removed gateway release 7.8.0 from localhost:/opt/geneos/packages/gateway
gateway "Demo Gateway@ubuntu" is marked protected and uses version 7.11.2, skipping
removed gateway release 7.9.1 from ubuntu:/opt/geneos/packages/gateway
removed gateway release 7.8.0 from ubuntu:/opt/geneos/packages/gateway
```
