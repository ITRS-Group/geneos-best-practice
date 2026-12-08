# Geneos Best Practice Guide - Installation of Core Components

>[!NOTE]
>**Audience:** Geneos Administrators, and System Administrators where they install the core components. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

## Introduction

The initial installation of Geneos can be quick and simple. Don't be discouraged by the volume of options, terminology and concepts. We have written these guides to make things as straight forward as possible.

There are a smaller number of typical installation scenarios:

* Demo System

  To experiment and learn about Geneos you can install a "demo" system on a single Linux server, VM or docker container. This will give you a Gateway, a [Netprobe](../01-overview/02-glossary.md#netprobe) and a Web Dashboard server. See [Demo System](./05-installing-demo.md).

  If you are running on Windows then you can also install a demo system using WSL2 and the [Active Console](../01-overview/02-glossary.md#active-console) to connect to it. You can also install the Active Console on Linux or MacOS and connect to a demo system.

* Core Components

  The Gateways, the local Netprobes they use, the [Licence Daemon](../01-overview/02-glossary.md#licence-daemon) and the Web Dashboard server, normally on dedicated servers. This guide covers installing these.

* Monitored Endpoints

  Netprobes, Collection Agents and other components that are installed on the systems you want to monitor. See [Installing Endpoint Agents](./04-installing-endpoints.md).

Before installing on a server, make sure it is ready; see [Host Preparation](./01-host-preparation.md) for user accounts, the installation directory and network access.

## Planning and Preparation

Once you have familiarized yourself with the basic functionality of Geneos through the demo system above, it's time to plan and install Geneos for real. For this you will need to plan where the various components will be installed, the connectivity between them and also have a valid licence file.

Checklist:

* Prepare system(s)

  * Prerequisites
  * User account
  * Install directory
  * Licencing

* Plan
  * Initial components
  * Naming (see [Naming Conventions](../04-planning/02-naming-conventions.md))
  * Netprobes
    * Normal
    * SANs
  * Network Access
  * Shared Configuration
  * Authentication
  * Secure Communications / Certificates

* Download `geneos`
  * Install
  * Initialise
  * Deploy

* Desktop Access
  * Active Console

## Download and Install `geneos`

Production servers are assumed to have no Internet access. Download the program on a connected machine, add it to your [software archives](./03-software-repository.md) and copy it from there; the commands below show the download step. Download the latest version of the [`geneos`](https://github.com/ITRS-Group/cordial/tree/main/tools/geneos) utility from the [`cordial`](https://github.com/ITRS-Group/cordial) repo:

```bash
cd /tmp
wget https://github.com/ITRS-Group/cordial/releases/latest/download/geneos
chmod +x geneos
sudo mv geneos /usr/local/bin/
hash -r
```

or, if your system doesn't have `wget`

```bash
cd /tmp
curl -OL https://github.com/ITRS-Group/cordial/releases/latest/download/geneos
chmod +x geneos
sudo mv geneos /usr/local/bin/
hash -r
```

The `hash -r` will discard the path search cache to ensure that `geneos` will be found when you try to run; This assumes you have `/usr/local/bin` in your `PATH`.

You can test by checking the version:

```bash
$ geneos version
geneos version v1.31.0
```

The version at the link above will work for most users but is statically linked so cannot load shared libraries required if your user accounts are in a directory such as LDAP or AD. In this case please see the release for alternative binary downloads.

## Create The Initial Geneos Environment

You can set-up a typical basic Geneos environment like this:

1. From a directory or shared drive containing the release archives, with a license file `geneos.lic`. This is the normal method for production servers, which are assumed not to have Internet access. See [Software Archives](./03-software-repository.md) for how to prepare the archives:

    ```bash
    geneos init all -C -L geneos.lic -A /mnt/geneos-releases -l
    ```

2. Where the server can reach the ITRS download site, `geneos` can download the releases itself:

    ```bash
    geneos init all -C -L geneos.lic -u email@example.com -l
    ```

For the `geneos init all` command you will need to download the following releases archives:

* Gateway
* Netprobe
* Licence Daemon
* Web Server
* (optional) Active Console 2 for Linux

## Start-up and Shutdown

## Related Guides

* [Host Preparation](./01-host-preparation.md)

* [Getting Started](../01-overview/03-getting-started.md) for downloading the `geneos` program without administrator privileges

* [TLS Certificates](../03-security/01-tls-certificates.md)

* [Operations and Maintenance](../06-operations/01-operations-and-maintenance.md)
