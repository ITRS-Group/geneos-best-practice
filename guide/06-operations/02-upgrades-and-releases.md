# Geneos Best Practice Guide - Upgrades and Releases

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators are consulted on host changes and outage windows. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

The `geneos` command has a group of commands to manage the installed Geneos releases for each component type. All of them are in the `geneos package` subsystem.

Each Geneos instance has a specific component type. Each component type has a software release on the ITRS Downloads site. To control which version each instance uses, the `geneos` command uses a symbolic "base version". The default base version is `active_prod`.

>[!NOTE]
>Installed packages relate to component types, not to specific instances. You manage packages for each component type and symbolic base version. Each instance uses one base version. Usually all instances of a component type use the same base version. The commands below work only with component types and symbolic base versions, not with instances.

## `geneos package list` (alias `geneos package ls`)

To see the installed packages, use the `geneos package list` command. To limit the output to one TYPE, add the type. This is useful when many versions are installed.

```bash
$ geneos package ls gateway
Component  Host       Version          Links        Instances  LastModified          Path
gateway    localhost  7.11.2 (latest)  active_prod  1          2026-09-10T10:50:10Z  /opt/itrs/geneos/packages/gateway/7.11.2
gateway    localhost  7.10.0                        0          2026-05-28T08:08:15Z  /opt/itrs/geneos/packages/gateway/7.10.0
gateway    localhost  7.9.1            current      0          2026-05-06T11:02:15Z  /opt/itrs/geneos/packages/gateway/7.9.1
```

>[!NOTE]
>You can get this information in CSV or JSON format for further processing. To see the options, use the `--help` or `-h` flag with the command.

The output has these columns:

| Column | Description |
|--------|--------------|
| `Component` | The component type |
| `Host` | The host for this installed release |
| `Version` | The underlying version, based on the directory name |
| `Links` | The symbolic base version names linked to this release. The default is `active_prod`. The output can also show other names, such as `current` |
| `Instances` | The number of instances using this release |
| `LastModified` | The modification time of the top-level directory for the release. This shows approximately when the release was installed |
| `Path` | The installation path |

## `geneos package install`

Production servers usually have no Internet access. Install releases from archives that you downloaded and checked earlier. Keep the archives on a shared drive or an internal web server. To prepare the archives, see [Software Archives](../02-installation/04-software-repository.md). If a server can reach the ITRS download site, for example through a corporate web proxy, `geneos package install` can download the release directly. For more information, run [`geneos help package install`](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/docs/geneos_package_install.md).

To download ITRS software, you must have a registered account. Give your user name with the `--username EMAIL` or `-u EMAIL` flag. The command then asks for your password. Alternatively, use the `geneos login` command to save your credentials in an encrypted file.

With no other arguments, the command downloads and installs the latest version of all supported components. This is usually too many. Give the component type on the command line:

```bash
$ geneos package install netprobe -u email@example.com
Password:
geneos-netprobe-7.12.2-linux-x64.tar.gz 100% |███████████████████████████████████████████████████| (394/394 MB, 27 MB/s)         
installed "geneos-netprobe-7.12.2-linux-x64.tar.gz" to "/opt/itrs/geneos/packages/netprobe/7.12.2"
```

The `--update` or `-U` flag also updates the symbolic base version. The command then stops and restarts the instances that need it, unless they are protected. For more information, see the `geneos package update` command below.

>[!NOTE]
>To install from archives that you already downloaded, use `--archive` or `-A` with the directory, for example a mounted shared drive, or with the address of the archive file. Alternatively, use `--local` or `-L` with a file:
>
> ```bash
> $ geneos package install -L /tmp/downloads/geneos-gateway-7.9.1-linux-x64.tar.gz 
> installed "geneos-gateway-7.9.1-linux-x64.tar.gz" to "/opt/itrs/geneos/packages/gateway/7.9.1"
> ```
> The `--download` or `-D` flag downloads the release but does not install it. You can then put the release in your software repository. The release is in the current directory or in the directory that you give.
>
> The `geneos package install` command has other options that this guide does not describe. To see them, use `geneos help COMMAND` or the `--help` or `-h` flag.

## `geneos package update`

The `geneos package update` command controls when instances update and which installed releases they use.

You can do a basic update at the same time as the installation. The update command also controls the versions of components and releases that are already installed.

When you know the version and the symbolic base name for the component, run the command:

```bash
$ geneos package update gateway -V 7.12.2 -b dev
```

>[!NOTE]
>All `geneos package` commands work on component types and symbolic versions, not on individual instances.

The command stops each Gateway instance that uses the symbolic base `dev`, updates the link and starts the same instances. If any of the instances is protected, the command stops. It does not update the link, and it does not stop any of the other matching instances. This is one use of the protected label. To update when you are sure, add the `--force` or `-F` flag:

```bash
$ geneos package update gateway -V 7.12.2 -b dev --force
```

>[!WARNING]
>The update stops even if the protected instances are not running. The protected label prevents changes to the instance, as well as stops.

## `geneos package uninstall`

To remove old releases and to clean up the downloaded release files, use `geneos package uninstall`. Without options, the command removes the releases that no enabled or running instance uses. It also removes the downloaded archives for the removed releases. To keep the archives, use `--keep` or `-k`. The command does **not** remove the latest release for any component type. To remove releases that protected instances use, add `--force` or `-F`. To move base links to the latest release so that the command can remove older releases, add `--update` or `-U`.

```bash
$ geneos package uninstall
removed "/opt/itrs/geneos/packages/downloads/geneos-gateway-7.9.1-linux-x64.tar.gz"
removed "/opt/itrs/geneos/packages/downloads/geneos-gateway-7.8.0-linux-x64.tar.gz"
netprobe "localhost" is marked protected and uses version 7.11.2, skipping
licd "perm" is marked protected and uses version 7.11.2, skipping
gateway "Demo Gateway" is marked protected and uses version 7.11.2, skipping
removed gateway release 7.9.1 from localhost:/opt/itrs/geneos/packages/gateway
removed gateway release 7.8.0 from localhost:/opt/itrs/geneos/packages/gateway
gateway "Demo Gateway@ubuntu" is marked protected and uses version 7.11.2, skipping
removed gateway release 7.9.1 from ubuntu:/opt/itrs/geneos/packages/gateway
removed gateway release 7.8.0 from ubuntu:/opt/itrs/geneos/packages/gateway
```
