# Geneos Best Practice Guide - Getting Started

>[!NOTE]
>**Audience:** Geneos Administrators and System Administrators. See [Roles and Responsibilities](./01-roles-and-responsibilities.md).

Geneos consists of a set of components that work together to provide comprehensive monitoring and management capabilities for your IT infrastructure. The main components include the [Active Console](./02-glossary.md#active-console), Gateways, and [Netprobes](./02-glossary.md#netprobe). To manage these components, especially in traditional Linux server environments, use the `geneos` command provided in the `cordial` archive.

<a id="bp-start-1"></a>
>[!TIP]
>BP-START-1: Use the `geneos` command provided in the `cordial` archive to manage Geneos components on traditional Linux server environments.

To get started with Geneos we will first show you how to install the `geneos` command from the `cordial` archive and then use it to install the various Geneos components on your system. If you already have a running installation you may have other tools provided for your Geneos environment. You will have to adapt the instructions accordingly.

>[!NOTE]
>If you use existing commands such as `gatewayctl` or `netprobectl`, these can be migrated to use the `geneos` command instead. See **LINK** for more information.

## Monitoring as a City

>[!NOTE]
>**The city comparison.** If you are new to monitoring, it can help to think of your IT estate as a city. The comparison is used occasionally in these guides where it makes something clearer, and not otherwise.
>
>The infrastructure, meaning servers, networks and storage, is like the city's utilities: water, power and roads. Little attention is paid to them while they work, and everything else depends on them when they do not. The monitoring agents are like the sensors fitted in buildings, such as thermostats, smoke detectors and meters. Each one is simple and measures one thing, but together they tell you what is happening across the city. The Gateway is like the control room that collects the readings, decides which of them are abnormal and raises the alarm.
>
>Buildings differ in how closely they are watched. A hospital or a large office is fitted with sensors when it is built, they are wired to the control room and a sensor that stops reporting is treated as a problem in itself. Homes are different. They are numerous, they come and go, and nobody surveys each one in advance, so when one is occupied it registers itself and starts reporting. In Geneos terms, the first group are servers with Netprobes installed and configured in advance, and the second group, such as desktop PCs, are monitored using [Self-Announcing Netprobes](./02-glossary.md#self-announcing-netprobe).

The arrows below show which component opens each connection:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  UI["Active Console and<br/>Web Dashboard<br/>(Operators and Viewers)"] -->|connects to| GW["Gateway<br/>(the control room)"]
  GW -->|connects to| NP1["Netprobe<br/>(sensors on a server)"]
  GW -->|connects to| NP2["Netprobe<br/>(sensors on another server)"]
  SAN["Self-Announcing Netprobe<br/>(for example on a desktop)"] -->|connects to| GW
```

## Permissions and Access

You will need the appropriate level of privileges, or be able call on the help of colleagues in the appropriate teams to assist, including:

- [ ] A way to get ITRS software onto each server. Production servers are assumed to have no Internet access, so releases are downloaded elsewhere and made available from a shared drive or an internal web server; see [Software Archives](../02-installation/03-software-repository.md)
- [ ] Registered for an ITRS account to download software - go [here](https://www.itrsgroup.com/?register=1)
- [ ] Command line access to the Linux system where Geneos Gateways will be installed
- [ ] Permissions to create new directories and files
- [ ] Can ensure selected TCP ports are open for access on servers where Geneos components are installed
- [ ] Administrative access to any Windows systems where Netprobes are needed, including rights to install software

The various Geneos components all have their own prerequisites and these are listed in the respective technical reference guides.

## Download `cordial` and the `geneos` utility

### From ITRS Download Site

You can download the complete `cordial` archive from our download site at <https://resources.itrsgroup.com> under the Utilties section. The direct link to the latest release is <https://resources.itrsgroup.com/download/latest/Cordial+-+Geneos+Utilities>.

Once you have downloaded the archive, extract the `geneos` binary and place it in a directory that is in your `PATH` or create a new directory and add it to your `PATH`.

```bash
tar xf cordial-<version>.tar.gz
mkdir -p ${HOME}/bin && cd ${HOME}/bin
cp ../cordial-<version>/bin/geneos .
```

>[!NOTE]
>Because the files in the `tar.gz` archive carry their own poermissions, you do not need to run `chmod +x geneos` after copying it to your `bin` directory.

### From GitHub

>[!NOTE]
>This section is for a workstation or staging server with Internet access. For production servers, download the `geneos` program here and then make it available from your [software archives](../02-installation/03-software-repository.md).

If you have direct access to GitHub you can also download the latest release of either the `cordial` archive, like above, from <https://github.com/ITRS-Group/cordial/releases/latest> or you can download just the `geneos` binary; the latest standalone Linux binary can always be downloaded from <https://github.com/ITRS-Group/cordial/releases/latest/download/geneos>.

To install it in your user's `bin` directory, do the following:

```bash
mkdir ${HOME}/bin && cd ${HOME}/bin
curl -OL https://github.com/ITRS-Group/cordial/releases/latest/download/geneos
chmod +x geneos
```

<https://resources.itrsgroup.com/download/latest/Cordial+-+Geneos+Utilities>

>[!NOTE]
>
> * You can instead place the binary in a system directory such as `/usr/local/bin`, if you have administrator privileges.
> * You may also need to re-read your shell dot files if the destination directory did not exist when you logged in.
> * If you download in a location that already contains a *directory* called `geneos` - such as an existing installation - then the `curl` command will fail.
> * On some Linux distributions you may need to replace `curl -OL` with `wget` to do the same thing.
> * Remember, this is **NOT** the Geneos product release but a tool developed by ITRS Professional Services to help you manage Geneos.

You can run `geneos` at the command line and you should see the standard help text, like below. If you don't see this then please check the downloaded file, it's permissions and if the directory you downloaded to is in your execution `PATH`.

```bash
$ geneos

  The  geneos  program will help you manage your Geneos environment.

  ...

  Use "geneos [command] --help" for more information about a command.
```

