# Geneos Best Practice Guide - Licensing

>[!NOTE]
>**Audience:** Geneos Administrators, who obtain and deploy the licence. System Administrators provide the server that the licence runs on. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

>[!IMPORTANT]
>**Plan for the licence files at the start of the project.** Getting the licence files is a step in the deployment process, and the steps after it depend on it. Decide where the Licence Daemon runs, ask ITRS Support for the files, and track the request until you have them. Do this in parallel with [host preparation](./02-host-preparation.md), and in time for the installation date. A Gateway that has no licence cannot do its work.

A production Geneos system needs a licence. Every Gateway gets its licences from a [Licence Daemon](../../reference/glossary.md#licence-daemon) (`licd`). The Licence Daemon reads a licence file that ITRS issues. This guide explains how to get that file, where to run the daemon, and what happens when the Gateway cannot reach the daemon. A [demo system](./01-demo-system.md) needs none of this.

## How Licensing Works

The Gateway asks the Licence Daemon for a licence for itself first. Then it asks for a licence for each item that it is configured to use. If the daemon refuses to give the Gateway its own licence, the Gateway does nothing. A Netprobe needs a licence for each server that it runs on. Its plug-ins can need a licence for each server or for each Sampler. These requests are dynamic, so the licensed items can change while the system runs.

The Licence Daemon listens on one port, 7041 by default. The port is secure or insecure, but not both. Set the location of the daemon for each Gateway with the `licdhost`, `licdport` and `licdsecure` settings. Only one Licence Daemon can run on a server.

## Getting the Licence File

ITRS Support issues the licence file for your contract. Request it through the [ITRS Support portal](https://support.itrsgroup.com/hc/en-us). Request it again when your contract changes, or when the licence is close to its expiry date.

ITRS issues the licence for one host. The file name is normally the host identifier, the output of the `hostid` command, as `HOSTID.lic`. Decide where the Licence Daemon runs before you request the licence. If the daemon moves to another server later, you need a new licence file.

The daemon reads a file named `geneos.lic` in its working directory. The `geneos` command renames the file when you import it.

## Where to Run the Licence Daemon

<a id="bp-lic-1"></a>
>[!TIP]
>**BP-LIC-1:** Run the Licence Daemon on the server of the standby Gateway or on a standalone server. Avoid running it on the server of the primary Gateway. Point both Gateways of a pair at the same daemon.

A Gateway can run without its Licence Daemon for a limited time, but it cannot do all tasks. The later sections explain the limits. The daemon SHOULD run on a stable server that stays reachable when a Gateway fails. Most systems run Gateways as a hot standby pair, a primary and a standby. For a pair, there are three places for the daemon:

| Where the daemon runs | When the server of the primary Gateway fails | Verdict |
| --------------------- | --------------------------------------- | ------- |
| On the server of the primary Gateway | The standby takes over, but the daemon fails with the primary. The standby uses its cached licence. The standby cannot accept a change that needs a new licence. | Avoid |
| On the server of the standby Gateway | The daemon stays up. The standby takes over with full licensing, including configuration changes. When the primary returns, both Gateways reconnect. | Good |
| On a standalone server | Nothing that happens to either Gateway affects the daemon. | Best |

A standalone server is common in larger systems. One daemon can serve several Gateways or several Geneos deployments. In a smaller system, the server of the standby Gateway is the usual choice. The daemon is then available in normal operation and during a failover. Both Gateways of a pair use the same licence, so the standby needs no licence of its own.

For each choice, treat the Licence Daemon as a small, critical part of the infrastructure. Do these tasks:

* **Own instance.** Run it as its own instance under the `geneos` account. Run it as an operating system service, so that it starts again with the server.

* **Secure port.** Use the secure port. Create the certificate of the daemon in the same way as for the other components. See [TLS Certificates](../03-security/01-tls-certificates.md).

* **Restricted access.** Allow only the Gateways to reach the port. See [Host Preparation](./02-host-preparation.md).

* **Licence backup.** Back up the licence file. Keep a copy off the server, with the record of the host that the licence is for.

## Deploying the Licence Daemon

Install the Licence Daemon package from your [software archives](./04-software-repository.md). Use the `geneos` command to create the instance with the licence file:

```bash
geneos deploy licd \
    --archive /mnt/geneos-releases \
    --import geneos.lic=/path/to/HOSTID.lic \
    --start
```

The `--import` option gives the file the name that the daemon expects. If you build a new server with `geneos init all`, the `--licence` option does the same. See [Installation of Core Components](./05-installing.md).

Then set the location of the daemon for each Gateway:

```bash
geneos set gateway NAME \
    licdhost=licd.example.com licdport=7041 licdsecure=true
```

Before you continue, make sure that the Gateway has its licence. In the Active Console, the licence information is in the `Licence Usage` Dataview of the Gateway.

## When the Licence Daemon Is Not Available

The Gateway keeps the licences that it received in a licence cache. The cache survives restarts of the Gateway and its Netprobes. The Gateway holds the cache in a `licenses.cache` file. <!-- CHECK: unverified --> While the Gateway cannot reach the daemon, it continues to monitor with the licences that it has. The Gateway and its Netprobes can restart. A short outage of the daemon does not cause harm.

The Gateway cannot do a task that needs a licence that it does not have. These changes fail or wait until the daemon is available again:

* **Netprobes.** Add a Netprobe, or change the host or port of a Netprobe.

* **Samplers.** Add a Sampler that uses a plug-in that does not already run on the Netprobe.

* **Gateway components.** Add a licensable Gateway component, such as Database Logging, that the setup did not use before.

* **Gateway name.** Change the name of the Gateway. This change stops the Gateway until it can reach the daemon again.

The Gateway can still accept new and changed rules, but it ignores new monitoring. If the licence expires while the Gateway cannot reach the daemon, all licences that the Gateway holds expire with it.

### The Grace Period

<a id="bp-lic-2"></a>
>[!TIP]
>**BP-LIC-2:** Monitor the licence connection, the days remaining and the grace period on every Gateway. Treat a loss of the Licence Daemon as an incident, and resolve it inside the grace period.

The grace period gives you time to repair or rebuild the server of the Licence Daemon. It is not a way to run without a daemon. Treat the first warning as an incident.

From Geneos 7.11.0, a Gateway that stays connected to a compatible Licence Daemon for 24 continuous hours qualifies for an emergency grace period. If the Gateway then loses contact with the daemon, it can receive temporary emergency grants for new licence requests. The grants last up to seven days of disconnection. The Active Console shows a warning while a Gateway is in the grace period. To qualify again, the Gateway MUST stay connected for 24 more continuous hours.

The supplied [Layer 0 Include file](../04-planning/01-monitoring-layers.md) already monitors these items. It raises an alert when a Gateway loses its licence connection, when fewer than 30 days remain on the licence, and when the grace period ends soon. Keep these rules.

## Renewing the Licence

When ITRS Support sends a new file, replace the old file while no change is in progress:

1. Import the new file: `geneos import licd NAME geneos.lic=/path/to/HOSTID.lic`

2. Restart the daemon: `geneos restart licd NAME`

The import does not restart the daemon. After the restart, the connected Gateways and Netprobes reconnect and send their requests again. The Gateways use their cache while the daemon restarts, so the restart is quick and safe. Renew the licence before the old licence expires. Renew it when no change to the monitoring is in progress.
