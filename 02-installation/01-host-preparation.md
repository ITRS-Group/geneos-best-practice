# Geneos Best Practice Guide - Host Preparation

>[!NOTE]
>**Audience:** System Administrators, including the teams who provide accounts and firewall rules. Geneos Administrators should use it to say what they need. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

This guide covers what must be in place on a host before Geneos components are installed on it.

## User Accounts

You should create a new user account for Geneos. All the steps in this guide should be performed as that user. As normal for UNIX/Linux user accounts there should also be a similarly named group.

This account should be available across all systems that Geneos will monitor with the same numeric IDs for the user and group.

We will use the account name `geneos` throughout this guide in directory listings etc.

If you are deploying [Netprobes](../01-overview/02-glossary.md#netprobe) on Windows systems then you should review the requirements for access before implementing any new account for the Windows Service which normally runs as `Local System`.

```bash
sudo useradd -m geneos
```

## Choosing the Geneos Directory

All the Geneos software, configuration and any persistent files are stored in a unified directory tree. The choice of this location will be influenced by you organization's policies and standards. Typical locations may be `/opt/itrs`, `/opt/geneos` or `/home/geneos`. We will use the last one throughout this guide.

The typical Geneos installation will contain a `packages` directory for the downloaded software, one directory for each component type and if you are using Secure Communications, as recommended, a `tls` directory. It may start with a layout like this:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart TB
  home["/home/geneos"] ---> packages & gateway & netprobe & other[...] & tls
  packages ---> pg[gateway] & pl(licd) & pn[netprobe] & pw[web]
  gateway ---> gw[gateways] & gs[shared dirs]
  gw ---> Gateway1 & Gateway2 & othergw[...]
  netprobe ---> np[netprobes] & ns[sans] & nsh[shared dirs]
  np ---> n1[Infra] & n2[App]
  tls ---> geneos-chain.pem
```

We will explore the contents of each directory throughout the rest of this guide.

## Network Access

Production servers are assumed not to have outbound access to the Internet. Software is installed from archives held on a shared drive or an internal web server, so make sure the servers can reach whichever you use. See [Software Archives](./03-software-repository.md).

Geneos components communicate using TCP/IP (IPv4 only). By default all components will listen on a configured port. The default ports are listed below:

| Geneos Component | TCP Port | Description             |
| ---------------- | -------- | ----------------------- |
| Gateway          | 7039     | Default insecure port   |
| &nbsp;           | 7038     | Default secure port     |
| Netprobe         | 7036     | Default port [^1]       |
| License Daemon   | 7041     | Default port            |
| Web Server       | 8080     | Default insecure port   |
| &nbsp;           | 8443     | Default secure port (?) |
| Active Console   | 7040     | Default diagnostic port |

[^1]: [Self-Announcing Netprobes](../01-overview/02-glossary.md#self-announcing-netprobe) require a port number to be configured for identity purposes in the Gateway, but can be set to not open a listening port.

These ports, or whichever you choose to use, should be opened for access through any server or network firewall to the systems that will host each component type.

>{!NOTE]
>If you plan to use Database Logging then you must also ensure that both your Gateways and all user's Active Consoles have direct access to the database server. Database queries from the [Active Console](../01-overview/02-glossary.md#active-console) are made directly and not via the Gateway.
