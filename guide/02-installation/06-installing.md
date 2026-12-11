# Geneos Best Practice Guide - Installation of Core Components

>[!NOTE]
>**Audience:** Geneos Administrators, and System Administrators where they install the core components. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This chapter explains how to install the core components: the Gateways, the Licence Daemon and the Web Dashboard server. The [Introduction](./01-introduction.md) of this section describes the installation scenarios and the order of the chapters.

## Planning and Preparation

After you try the demo system, plan the real installation. Decide these items first, because it is difficult to change some of them later. Use the table as a checklist:

| Decision | What to decide |
| -------- | -------------- |
| The servers | Where each core component runs, and the account, directory and ports on each server. See [Host Preparation](./03-host-preparation.md). |
| The licence | Where the Licence Daemon runs, and a licence file for that host. A Gateway cannot do useful work without a licence. See [Licensing](./04-licensing.md). |
| The names | Instance names, Gateway names and the site name. See [Naming Conventions](../04-planning/03-naming-conventions.md). |
| The software | The archives to install from. They must be on a server that the installation can reach. See [Preparing the Archives](./05-software-repository.md). |
| Trust | Who issues the certificates, and how. See [TLS Certificates](../03-security/02-tls-certificates.md). |
| The endpoints | Which servers get a Netprobe that you configure in advance, and which servers use Self-Announcing Netprobes. See [Installing Netprobes](./07-installing-endpoints.md). |
| Repeatability | Whether you define the installation as a [profile](./08-profiles.md). If you build more than one server, define a profile. |

## Install the `geneos` Command

Install the `geneos` command on the server, as described in [Getting the Tools](../01-getting-started/04-getting-the-tools.md). Assume that production servers have no Internet access. Stage the program in your [software archives](./05-software-repository.md) and copy it from there. Make sure that it runs:

```bash
$ geneos version
geneos version v1.31.0
```

The standard download is statically linked. If your user accounts come from a directory service, such as Lightweight Directory Access Protocol (LDAP) or Active Directory, it cannot load the shared libraries that you need. In that case, use one of the alternative downloads on the release page.

## Create the Initial Geneos Environment

The `all` [profile](./08-profiles.md) builds a typical single-server system with Transport Layer Security (TLS). The system has a Gateway, a Netprobe, a Licence Daemon and a Web Dashboard server. On a production server, use the release archives from your repository and your licence file:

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
>**Large downloads and timeouts.** A download stops if no data arrives for 60 seconds. To allow more time, set `ITRS_DOWNLOAD_TIMEOUT=5m` for the command. See [Preparing the Archives](./05-software-repository.md#preparing-the-archives) for more information.

You need the release archives for the Gateway, Netprobe, Licence Daemon and Web Server. If you want the Active Console for Linux, you need its archive also. Use `--site` with the name that you chose during planning. This command builds the Licence Daemon on the same server as the Gateway. This is suitable for a first system. For a hot standby pair, build the daemon on the server of the standby Gateway, or on a standalone server. See [Licensing](./04-licensing.md).

Check the result:

```bash
geneos list
geneos ps
```

## Start-up and Shutdown

Use `geneos start` and `geneos stop` to start and stop instances by type or name, for example `geneos start gateway`. Use `geneos restart` to stop and start them. Start the Licence Daemon first, then the Gateways, and then the Netprobes. For use of these commands every day, see [Operations and Maintenance](../06-operations/02-operations-and-maintenance.md).

`geneos` starts each instance as the user that runs `geneos`. It does not install the instances as operating system services. The methods below apply to a core server and to an endpoint in the same way.

### Starting and Stopping with the `geneos` Command

Use these commands to manage all the instances in the environment:

```bash
geneos start
geneos stop
geneos restart
geneos ps
```

Each command applies to every instance in the environment, unless you give a component type or instance names. `geneos start` does not start an instance that is already running, or an instance that you disabled. To keep an instance stopped, use `geneos disable`. A `geneos stop` alone does not prevent a later `geneos start` from starting the instance again.

`geneos` does not start instances when the server starts. It also does not restart an instance that stops after a failure. Choose how your environment does these tasks.

### Production: Run geneos from a systemd Unit File

Create one unit file for the environment of one account. The unit file starts the instances when the server starts. It stops them in order when the server shuts down. The same unit file works for any environment that `geneos` manages. This includes the Gateways, [Licence Daemon](../../reference/glossary.md#licence-daemon) and Web Dashboard on a dedicated core server, and the Netprobes on an endpoint. The System Administrator installs the unit file once. In `User` and `Group`, replace `geneos` with the role account that owns the environment. Check the path to the `geneos` program:

```ini
[Unit]
Description=Geneos environment (managed with the geneos command)
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
User=geneos
Group=geneos
ExecStart=/usr/local/bin/geneos start
ExecStop=/usr/local/bin/geneos stop
TimeoutStartSec=120
TimeoutStopSec=120

[Install]
WantedBy=multi-user.target
```

Save the file as `/etc/systemd/system/geneos.service`. Then run `sudo systemctl enable --now geneos.service`. After this, `sudo systemctl stop geneos.service` stops the environment. A server shutdown also stops the environment.

>[!NOTE]
>In the default configuration, the Netprobe does not send its logs to `systemd`. It writes them directly to a log file on disk. The `journalctl` command does not show them. Use `geneos logs` to view them, for example `geneos logs netprobe -f` to follow the logs as they grow. See [Operations and Maintenance](../06-operations/02-operations-and-maintenance.md).

This unit file does not restart a single Netprobe that stops after a failure, because `systemd` does not supervise the instances individually. If you need automatic restart, use the `systemd` unit file in [Installing on Linux with Standard System Tools](./07-installing-endpoints.md#installing-on-linux-with-standard-system-tools). You can also add a scheduled `geneos start`, as the next section describes.

### One Unit File for Each Account

If one host runs Geneos components under more than one account, each account has its own `geneos` environment. Use one template unit file for all of them. The instance name of the unit is the account name. Save the file as `/etc/systemd/system/geneos@.service`:

```ini
[Unit]
Description=Geneos environment of the account %i
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
User=%i
Group=%i
ExecStart=/usr/local/bin/geneos start
ExecStop=/usr/local/bin/geneos stop
TimeoutStartSec=120
TimeoutStopSec=120

[Install]
WantedBy=multi-user.target
```

Then enable one unit for each account, for example `sudo systemctl enable --now geneos@geneos.service geneos@netprobe2.service`. Each unit runs `geneos` as its own account, so each unit starts and stops only the instances of that account. The `Group` setting assumes that each account has a group of the same name. Change it if your accounts use another group.

This method is simple, but `systemd` does not supervise each instance. If you want `systemd` to restart each Netprobe, use the template unit file in [Installing on Linux with Standard System Tools](./07-installing-endpoints.md#installing-on-linux-with-standard-system-tools). That file names each service after its port number, for example `netprobe@7036.service`.

### Non-production: Run geneos from cron

If the role account has a crontab, the System Administrator does not need to install a `systemd` unit file. Add this line to the crontab of the role account:

```cron
@reboot /usr/local/bin/geneos start
```

This line starts the instances when the server starts. Use the full path to the `geneos` program, because `cron` runs with a minimal `PATH`. To restart an instance that stopped, add a line that runs `geneos start` at an interval:

```cron
*/10 * * * * /usr/local/bin/geneos start
```

`geneos start` ignores running and disabled instances, so you can repeat it safely. The `cron` method has these limits:

* It does not stop the instances in order when the server shuts down.

* It starts the instances again after any stop that you did not disable.

Avoid `cron` where you need a controlled shutdown.

You can use `cron` for other regular tasks. For example, run `geneos clean` from `cron` to remove old files from the instance working directories.

## Related Chapters

* [Host Preparation](./03-host-preparation.md): the accounts, directories and ports to prepare first.

* [Licensing](./04-licensing.md): where to run the Licence Daemon and how to renew the licence.

* [Profiles](./08-profiles.md): how to make the installation repeatable on more servers.

* [Getting the Tools](../01-getting-started/04-getting-the-tools.md): how to download the `geneos` program without administrator privileges.

* [TLS Certificates](../03-security/02-tls-certificates.md): how to issue and trust the certificates for the components.

* [Operations and Maintenance](../06-operations/02-operations-and-maintenance.md): the daily use of the commands after installation.
