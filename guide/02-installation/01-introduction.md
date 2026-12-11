# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Geneos Administrators, with System Administrators who prepare the servers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This section explains how to install Geneos so that you can repeat the installation on every server. It starts with a demo system that you can build in minutes. It ends with profiles that make a production installation repeatable.

The first installation of Geneos is quick and simple. The number of options, terms and concepts can seem large, but these chapters keep the installation as simple as possible.

## The Installation Scenarios

There are three typical installation scenarios. Find the scenario that fits your task:

* **Demo System.** Install a demo system on a single Linux server, virtual machine (VM) or Windows Subsystem for Linux 2 (WSL2) session, with no licence. Use it to learn. See [Demo System](./02-demo-system.md). If you have not used Geneos before, do this first.

* **Core Components.** The Gateways, the local Netprobes that they use, the [Licence Daemon](../../reference/glossary.md#licence-daemon) and the Web Dashboard server. These normally run on dedicated servers. See [Installation of Core Components](./06-installing.md).

* **Monitored Endpoints.** Netprobes, Collection Agents and other components that you install on the systems that you want to monitor. See [Installing Netprobes](./07-installing-endpoints.md).

## The Order of Work

>[!IMPORTANT]
>**Request the licence files early.** Every production Geneos system needs licence files from ITRS, and ITRS Support issues each file for one host. Start the request before you do anything else in a production project. See [Licensing](./04-licensing.md).

Read the chapters in this order. Each chapter uses the results of the chapters before it:

1. **Try the demo system.** Build a single-server system with no licence, to learn how the parts fit together. See [Demo System](./02-demo-system.md).

1. **Prepare the hosts.** Decide the accounts, the directories and the network access for each server. See [Host Preparation](./03-host-preparation.md).

1. **Get the licence.** Decide where the Licence Daemon runs and obtain the licence files. See [Licensing](./04-licensing.md).

1. **Keep the software.** Put the release archives on a server that the installation can reach. See [Software Archives](./05-software-repository.md).

1. **Install the core components.** Install the `geneos` command, create the initial environment and start the components. See [Installation of Core Components](./06-installing.md).

1. **Install the Netprobes.** Add the Netprobes, the endpoint agents, on the systems that you monitor. See [Installing Netprobes](./07-installing-endpoints.md).

1. **Make it repeatable.** Describe the installation as a profile, so that you can build the next server in the same way. See [Profiles](./08-profiles.md).

Decide who issues the certificates before you install the core components. The chapter [TLS Certificates](../03-security/02-tls-certificates.md) in the Security section explains the choices.
