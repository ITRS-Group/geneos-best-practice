# Geneos Best Practice Guide - Host Preparation

>[!NOTE]
>**Audience:** System Administrators, including the teams who provide accounts and firewall rules. Geneos Administrators should use it to say what they need. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This guide describes the tasks that you must do on a host before you install Geneos components on it.

>[!IMPORTANT]
>**Request the licence files now.** The licence files must be ready before the deployment starts. Do the request while you prepare the hosts: decide which server runs the Licence Daemon, ask ITRS Support for the files, and track the request until you have them. Read [Licensing](./03-licensing.md) for the steps. The demo system needs no licence, but a production system does.

## User Accounts

Create a new user account for Geneos. Do all the steps in this guide as that user. As is normal for UNIX/Linux user accounts, create a group with a similar name.

Create this account on all systems that Geneos monitors. Use the same numeric IDs for the user and the group on every system.

This guide uses the account name `geneos` in directory listings and other examples.

If you deploy [Netprobes](../../reference/glossary.md#netprobe) on Windows systems, read the access requirements before you create a new account for the Windows Service. The Windows Service normally runs as `Local System`.

```bash
sudo useradd -m geneos
```

## Choosing the Geneos Directory

Geneos keeps all software, configuration and persistent files in one directory tree. This guide uses `/opt/itrs/geneos` in all examples. It is a typical location for a production server. In the examples, replace it with the directory that you choose.

The policies and standards of your organization influence the choice of location. These locations are common:

| Directory | Use |
| --- | --- |
| `/opt/itrs/geneos` | A typical production installation. The same parent directory, `/opt/itrs`, can also hold other ITRS products. |
| `/opt/geneos` | A shorter path that some organizations use for a Geneos-only server. |
| `/home/geneos` | A home directory of a dedicated service account. This is common when the service account has no write access to `/opt`. |
| `~/geneos` | A directory in the home directory of a user. Use it for a laboratory, such as the [demo system](./01-demo-system.md), and not for production. |

Create the directory as an administrator, and make the service account the owner. For example:

```bash
sudo mkdir -p /opt/itrs/geneos
sudo chown geneos:geneos /opt/itrs/geneos
```

Then run the `geneos` command as the service account. Give the directory as the last argument of `geneos init`. For an existing installation, set the environment variable `GENEOS_HOME`, or run `geneos config set geneos=/opt/itrs/geneos`.

A typical Geneos installation contains these directories. Create them in this order, or let the `geneos` command create them:

* **`packages`.** This directory holds the downloaded software.

* **Component directories.** Create one directory for each component type.

* **`tls`.** This directory holds the certificates if you use Secure Communications. This is the recommended practice.

The installation can start with the layout in [Figure 2](#figure-2):

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis', 'nodeSpacing': 20, 'rankSpacing': 40 } } }%%
flowchart LR
  home["/opt/itrs/geneos"] --> packages & gateway & netprobe & other[...] & tls
  packages --> pg[gateway] & pl(licd) & pn[netprobe] & pw[web]
  gateway --> gw[gateways] & gs[shared dirs]
  gw --> Gateway1 & Gateway2 & othergw[...]
  netprobe --> np[netprobes] & ns[sans] & nsh[shared dirs]
  np --> n1[Infra] & n2[App]
  tls --> geneos-chain.pem
```

<a id="figure-2"></a>**Figure 2.** A starting layout for the Geneos directory.

The rest of this guide describes the contents of each directory.

## Network Access

Assume that production servers have no outbound access to the Internet. Install software from archives on a shared drive or an internal web server. Make sure that the servers can reach the shared drive or web server that you use. See [Software Archives](./04-software-repository.md).

Geneos components communicate with Transmission Control Protocol and Internet Protocol (TCP/IP) (IPv4 only). By default, each component listens on a configured port. The table lists the default ports:

| Geneos Component | TCP Port | Description | Notes |
| ---------------- | -------- | ----------- | ----- |
| Gateway | 7038 | Default secure port | Required. Active Consoles, Web Servers and other clients connect to this port. |
| &nbsp; | 7039 | Default insecure port | Optional. Use it mainly while you migrate an installation to Transport Layer Security (TLS). Close it when the migration is complete. |
| Netprobe | 7036 | Default port | The Gateway connects to this port on a standard Netprobe. A [Self-Announcing Netprobe](../../reference/glossary.md#self-announcing-netprobe) connects to the Gateway, and can have no listening port. See the note below the table. |
| Licence Daemon | 7041 | Default port | Required. Every Gateway must reach this port, including a standby Gateway. See [Licensing](./03-licensing.md). |
| Web Server | 8443 | Default secure port | Required. Users connect to this port with a browser. |
| &nbsp; | 8080 | Default insecure port | Optional. Use the secure port where possible. |
| Active Console | 7040 | Default diagnostic port | Optional. This port is for diagnostics only. |

A Self-Announcing Netprobe needs a port number in the Gateway configuration to identify it. You can set it to not open a listening port. A [Floating Netprobe](../../reference/glossary.md#floating-netprobe) also connects to the Gateway, but the Gateway must already have an entry with the same name.

### Plan Ports for Several Netprobes

It is common for one endpoint to run more than one Netprobe. Each Netprobe needs its own listening port, so the default port 7036 is only enough for the first one. Plan the ports before you install, and record them. Use a Netprobe for each of these reasons:

* **Several Gateways.** A standard Netprobe connects to one Gateway. An endpoint that several Gateways monitor needs a Netprobe for each Gateway.

* **Different user accounts.** A Netprobe runs with the permissions of its operating system account. Run a separate Netprobe for each account that needs different access to files or processes.

* **Separate workloads.** Use a separate Netprobe to isolate a heavy or unstable sampler from the rest of the monitoring.

Choose one range of ports for Netprobes, and give each Netprobe on a host the next free port in the range. Open the range in the firewall. A Self-Announcing Netprobe with no listening port does not use a port from the range.

Open these ports, or the ports that you choose, in all server and network firewalls. Open them for access to the systems that host each component type.

>[!NOTE]
>If you plan to use Database Logging, make sure that your Gateways and the Active Consoles of all users have direct access to the database server. The [Active Console](../../reference/glossary.md#active-console) sends database queries directly to the database server, not through the Gateway.
