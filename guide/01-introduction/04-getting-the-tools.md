# Geneos Best Practice Guide - Getting the Tools

>[!NOTE]
>**Audience:** Geneos Administrators and System Administrators. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

You get a licence for Geneos from ITRS. `cordial` is a separate toolkit. The ITRS Professional Services team wrote it and released it as open source. It helps you run Geneos. These guides use it in all sections. This page explains what it is and how to get it.

<a id="bp-start-1"></a>
>[!TIP]
>**BP-START-1:** Use the `geneos` command in the `cordial` archive to manage Geneos components on traditional Linux server environments.

Your installation can use other tools, such as `gatewayctl` or `netprobectl`. In this case, change the instructions to suit your tools. Each topic in the guide also explains the aim of the task. You can then reach the same aim with another method if you do not use `cordial`.

## What `cordial` Provides

You use the `geneos` command most. It installs, configures, starts, stops and secures Geneos components. It works on the local server or on remote servers. The rest of the toolkit has programs to send Dataview reports by email and to connect alerts to service desks.

`cordial` also contains the ITRS-supplied Include files. These are ready-made Gateway configuration files that are based on the practices in the guides. It also contains the documentation that describes them. The `geneos` command has the Include files built in. You do not need to download them separately.

## Where to Find Things

Each file, command or document that the guides mention comes from one of these places.

| What | Where |
| ---- | ----- |
| The Geneos product, and its release notes | [ITRS Downloads](https://resources.itrsgroup.com/downloads) |
| Official Geneos documentation | [docs.itrsgroup.com](https://docs.itrsgroup.com/docs/geneos/current/index.html) |
| `cordial` releases, including the `geneos` command | [ITRS Downloads](https://resources.itrsgroup.com/download/latest/Cordial+-+Geneos+Utilities) or [GitHub Releases](https://github.com/ITRS-Group/cordial/releases) |
| `cordial` source and tool documentation | [github.com/ITRS-Group/cordial](https://github.com/ITRS-Group/cordial) |
| The supplied Include files and their documentation | Built into `geneos`, and described in [pkg/includes/_docs](https://github.com/ITRS-Group/cordial/tree/main/pkg/includes/_docs) on GitHub |
| Help for any `geneos` command | `geneos help` and `geneos COMMAND --help` on the command line |

After you install `geneos`, use `geneos includes install` to install the Include files on a Gateway host. The guide on [Include Files](../05-configuration/02-include-files.md) explains how to use them.

## Permissions and Access

Before you start, make sure that you have the correct level of privilege for each of these items. If you do not, ask a colleague in the applicable team for help:

* [ ] **Software delivery.** Production servers have no Internet access, so download the releases on another system. Then make them available from a shared drive or an internal web server. See [Software Archives](../02-installation/04-software-repository.md).

* [ ] **ITRS account.** You need an account to download software. [Register for an account](https://www.itrsgroup.com/?register=1) if you do not have one.

* [ ] **Command line access.** You need a shell on the Linux system where you install the Geneos Gateways.

* [ ] **File permissions.** You need permission to create new directories and files on that system.

* [ ] **Open ports.** You need a way to open selected Transmission Control Protocol (TCP) ports on the servers where you install Geneos components.

* [ ] **Windows access.** You need administrator access, including the right to install software, on each Windows system that needs a Netprobe.

Each Geneos component has its own prerequisites. The technical reference guides list them.

## Download `cordial` and the `geneos` Command

### From the ITRS Download Site

You can download the complete `cordial` archive from <https://resources.itrsgroup.com>, in the Utilities section. The direct link to the latest release is <https://resources.itrsgroup.com/download/latest/Cordial+-+Geneos+Utilities>.

1. Download the archive.

2. Extract the `geneos` binary from the archive.

3. Put the `geneos` binary in a directory that is in your `PATH`. You can also create a new directory and add it to your `PATH`.

```bash
tar xf cordial-<version>.tar.gz
mkdir -p ${HOME}/bin && cd ${HOME}/bin
cp ../cordial-<version>/bin/geneos .
```

>[!NOTE]
>The files in the `tar.gz` archive carry their own permissions. You do not need to run `chmod +x geneos` after you copy the file to your `bin` directory.

### From GitHub

>[!NOTE]
>Use this section on a workstation or staging server with Internet access. For production servers, download the `geneos` program on such a system. Then make it available from your [software archives](../02-installation/04-software-repository.md).

If you have direct access to GitHub, you can download the latest release of the `cordial` archive from <https://github.com/ITRS-Group/cordial/releases/latest>. You can also download only the `geneos` binary. The latest standalone Linux binary is at <https://github.com/ITRS-Group/cordial/releases/latest/download/geneos>.

To install it in the `bin` directory of your user, run these commands:

```bash
mkdir ${HOME}/bin && cd ${HOME}/bin
curl -OL https://github.com/ITRS-Group/cordial/releases/latest/download/geneos
chmod +x geneos
```

>[!NOTE]
>
>* You can put the binary in a system directory, such as `/usr/local/bin`, if you have administrator privileges.
>
>* If the destination directory did not exist when you logged in, you might need to read your shell dot files again.
>
>* If the download location contains a *directory* with the name `geneos`, for example an existing installation, the `curl` command fails.
>
>* On some Linux distributions, use `wget` instead of `curl -OL` to do the same task.
>
>* This tool is separate from the Geneos product release. ITRS Professional Services developed it to help you manage Geneos.

Run `geneos` at the command line. The standard help text shows, as in this example:

```bash
$ geneos

  The  geneos  program will help you manage your Geneos environment.

  ...

  Use "geneos [command] --help" for more information about a command.
```

If the help text does not show, check these items in this order:

* **The downloaded file.** Make sure that the download is complete and that the file is the `geneos` binary, not an error page.

* **The file permissions.** Make sure that the file is executable, for example with `ls -l geneos`.

* **The `PATH`.** Make sure that the download directory is in your execution `PATH`, for example with `echo $PATH`.
