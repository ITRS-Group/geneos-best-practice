# Geneos Best Practice Guide - Installation of Core Components

>[!NOTE]
>**Audience:** Geneos Administrators, and System Administrators where they install the core components. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

## Introduction

The first installation of Geneos is quick and simple. The number of options, terms and concepts can seem large, but these guides keep the installation as simple as possible.

There are three typical installation scenarios. Find the scenario that fits your task:

* **Demo System.** Install a demo system on a single Linux server, virtual machine (VM) or Windows Subsystem for Linux 2 (WSL2) session, with no licence. Use it to learn. See [Demo System](./01-demo-system.md). If you have not used Geneos before, do this first.

* **Core Components.** The Gateways, the local Netprobes that they use, the [Licence Daemon](../../reference/glossary.md#licence-daemon) and the Web Dashboard server. These normally run on dedicated servers. This guide describes how to install them.

* **Monitored Endpoints.** Netprobes, Collection Agents and other components that you install on the systems that you want to monitor. See [Installing Endpoint Agents](./06-installing-endpoints.md).

## Planning and Preparation

After you try the demo system, plan the real installation. Decide these items first, because it is difficult to change some of them later. Use the table as a checklist:

| Decision | What to decide |
| -------- | -------------- |
| The servers | Where each core component runs, and the account, directory and ports on each server. See [Host Preparation](./02-host-preparation.md). |
| The licence | Where the Licence Daemon runs, and a licence file for that host. A Gateway cannot do useful work without a licence. See [Licensing](./03-licensing.md). |
| The names | Instance names, Gateway names and the site name. See [Naming Conventions](../04-planning/02-naming-conventions.md). |
| The software | The archives to install from. They must be on a server that the installation can reach. See [Preparing the Archives](./04-software-repository.md). |
| Trust | Who issues the certificates, and how. See [TLS Certificates](../03-security/01-tls-certificates.md). |
| The endpoints | Which servers get a Netprobe that you configure in advance, and which servers use Self-Announcing Netprobes. See [Installing Endpoint Agents](./06-installing-endpoints.md). |
| Repeatability | Whether you define the installation as a [profile](./07-profiles.md). If you build more than one server, define a profile. |

## Install the `geneos` Command

Install the `geneos` command on the server, as described in [Getting the Tools](../01-introduction/04-getting-the-tools.md). Assume that production servers have no Internet access. Stage the program in your [software archives](./04-software-repository.md) and copy it from there. Make sure that it runs:

```bash
$ geneos version
geneos version v1.31.0
```

The standard download is statically linked. If your user accounts come from a directory service, such as Lightweight Directory Access Protocol (LDAP) or Active Directory, it cannot load the shared libraries that you need. In that case, use one of the alternative downloads on the release page.

## Create the Initial Geneos Environment

The `all` [profile](./07-profiles.md) builds a typical single-server system with Transport Layer Security (TLS). The system has a Gateway, a Netprobe, a Licence Daemon and a Web Dashboard server. On a production server, use the release archives from your repository and your licence file:

```bash
geneos init all --licence geneos.lic \
    --archive /mnt/geneos-releases --site acme --log
```

If the server can reach the ITRS download site, `geneos` can download the releases:

```bash
geneos init all --licence geneos.lic \
    --username email@example.com --site acme --log
```

>[!NOTE]
>**Large downloads and timeouts.** A download stops if no data arrives for 60 seconds. To allow more time, set `ITRS_DOWNLOAD_TIMEOUT=5m` for the command. See [Preparing the Archives](./04-software-repository.md#preparing-the-archives) for more information.

You need the release archives for the Gateway, Netprobe, Licence Daemon and Web Server. If you want the Active Console for Linux, you need its archive also. Use `--site` with the name that you chose during planning. This command builds the Licence Daemon on the same server as the Gateway. This is suitable for a first system. For a hot standby pair, build the daemon on the server of the standby Gateway, or on a standalone server. See [Licensing](./03-licensing.md).

Check the result:

```bash
geneos list
geneos ps
```

## Start-up and Shutdown

Use `geneos start` and `geneos stop` to start and stop instances by type or name, for example `geneos start gateway`. Use `geneos restart` to stop and start them. Start the Licence Daemon first, then the Gateways, and then the Netprobes.

For a server that starts the components again without operator action, run the components as operating system services. [Installing Endpoint Agents](./06-installing-endpoints.md) describes how to do this for the Netprobe. For use of these commands every day, see [Operations and Maintenance](../06-operations/01-operations-and-maintenance.md).

## Related Guides

* [Host Preparation](./02-host-preparation.md): the accounts, directories and ports to prepare first.

* [Licensing](./03-licensing.md): where to run the Licence Daemon and how to renew the licence.

* [Profiles](./07-profiles.md): how to make the installation repeatable on more servers.

* [Getting the Tools](../01-introduction/04-getting-the-tools.md): how to download the `geneos` program without administrator privileges.

* [TLS Certificates](../03-security/01-tls-certificates.md): how to issue and trust the certificates for the components.

* [Operations and Maintenance](../06-operations/01-operations-and-maintenance.md): the daily use of the commands after installation.
