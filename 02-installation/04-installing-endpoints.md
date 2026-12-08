# Geneos Best Practice Guide - Installing Endpoint Agents

>[!NOTE]
>**Audience:** System Administrators, and Geneos Administrators who configure what the agents report. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Endpoint agents are the components that you install on the systems that you want to monitor. They include [Netprobes](../01-overview/02-glossary.md#netprobe) and Collection Agents. They run on Linux, on Windows and on other platforms. This guide describes the Netprobe, because almost every endpoint needs one.

>[!NOTE]
>**The city comparison.** The way that you introduce an endpoint to the Gateway is important. If you configure a server in advance, by name, the Gateway knows about it. If its Netprobe stops reporting, the Gateway shows this and you can raise an alert. A [Self-Announcing Netprobe](../01-overview/02-glossary.md#self-announcing-netprobe) appears when it first connects. The Gateway has no record of it before that time, so the Gateway cannot tell you that one is missing. Configure servers in advance if they must always be monitored. Use Self-Announcing Netprobes where machines are numerous, are temporary, or are managed by other teams.

## Choosing How to Install

You can install a Netprobe in more than one way. Choose the method that follows your organization's standards for installing and running software.

| Method | Platform | Use when |
| ------ | -------- | -------- |
| `geneos` command | Linux | You want a repeatable deployment with one command. You can also deploy to remote servers over SSH. |
| RPM or `tar.gz` package, run as a `systemd` service | Linux | Your organization requires that standard operating system tools install software. Or the Netprobe must follow existing service and file-layout standards. |
| Windows installer, run as a Windows service | Windows | Always, for Windows servers. |

Most organizations install most endpoints with the second or third method and follow the product documentation. This guide describes the correct practice for these methods. The `geneos` command is the quickest method on Linux. Many Geneos Administrators use it for the servers that they manage directly. It has its own section.

<a id="bp-endp-1"></a>
>[!TIP]
>BP-ENDP-1: Run every Netprobe as an operating system service, under a dedicated account that has no extra privileges. The service then starts when the server starts and restarts after a failure.

## Before You Start

The System Administrator must prepare these items before the installation starts. The teams that own networks, certificates and security can help.

* A supported operating system version and architecture. The Geneos Compatibility Matrix lists the supported versions.

* The Netprobe package for the approved Geneos version. Get it from your local software archives. See [Software Archives](./03-software-repository.md). Production servers cannot download it. Use the standard package. Use the smaller minimal package only if you do not need the Collection Agent and its plugins.

* Administrative access to the server. On Linux, this is root through `sudo`. On Windows, this is a local Administrator account.

* A service account. On Linux, use a dedicated account that cannot log in. On Windows, use the account that the service runs as. The default account is `Local System`.

* An approved TCP port for each Netprobe. The default port is `7036`. Add firewall rules that allow this port from your Gateways. If you use a Gateway pair, allow both the primary and the standby Gateway.

* A TLS certificate and private key for the host. Your certificate authority issues them, or you create them. See [TLS Certificates](../03-security/01-tls-certificates.md).

* On hosts that run database monitoring, the database client libraries.

* Java, if a plugin on the host needs it.

The host needs these minimum resources: a multi-core CPU, 4 GB of memory and a 100 Mbps network connection. It also needs 1 GB of disk space for the standard package (500 MB for the minimal package), plus space for logs.

### Access for the Monitoring Configuration

The Netprobe can read and run only the files and programs that its service account can read and run. The access that the account needs depends on what the Monitoring Engineer plans to monitor on the host. Agree this access with the operating system and security teams before the Netprobe goes into use. These are typical examples:

* Read access to each log file that the Netprobe monitors. On Linux, only root can read some system logs by default. Give the service account access in a way that continues after log rotation. For example, apply an ACL in the rotation configuration.

* Execute access to the scripts that Toolkit [samplers](../01-overview/02-glossary.md#sampler) run, and to the application commands that these scripts call.

* Access to Java processes, if you use `jstat`. The `jstat` tool reports only on Java processes that the same user owns. If the applications run under another account, decide how `jstat` runs against them.

* Read access to the database alert log, on database hosts. The database administrator normally creates the database monitoring user and its permissions separately.

* Elevated access, for some plugins. For example, the Hardware plugin needs root access for some vendor metrics. Without it, the plugin shows `NA`. The `X-` network plugins need specific network capabilities. They do not need root access.

<a id="bp-endp-2"></a>
>[!TIP]
>BP-ENDP-2: Before installation, agree the access that the Netprobe service account needs for the Samplers that will run on the host. Give the account that access and no more.

## Using `geneos` on Linux

You can use the `geneos` command to deploy a Netprobe on a Linux endpoint that you manage directly. With one command, `geneos` does these tasks:

* Creates the Geneos directory structure.

* Installs the Netprobe from your software archives.

* Creates a certificate that your Geneos certificate authority signs.

* Adds the instance.

* Starts the instance.

```bash
geneos deploy netprobe -D /opt/geneos --start -A /mnt/geneos-releases
```

By default, `geneos` names the instance after the host. The next example deploys a Self-Announcing Netprobe. It connects to two Gateways. It sets an attribute and a Type for the entities that it creates:

```bash
geneos deploy san -D /opt/geneos --start -A /mnt/geneos-releases -g GW1:7038 -g GW2:7038 -a ENVIRONMENT=PROD -t "Infrastructure Defaults"
```

The `--archive` (`-A`) option gives the location of the package. It can be a directory or a file from your software archives. It can also be the address of a package on an internal web server.

To manage many servers from one place, add them as remote hosts with `geneos host add`. The same commands then work on the remote servers over SSH. You do not install `geneos` on the remote servers. This method is good for single-command deployment and for consistent upgrades. See [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md).

### Starting and Stopping with `geneos`

`geneos` starts each Netprobe as the user that runs `geneos`. It does not install the Netprobe as an operating system service. You manage all the instances in the environment with the same few commands:

```bash
geneos start
geneos stop
geneos restart
geneos ps
```

Each command applies to every instance in the environment, unless you give a component type or instance names. `geneos start` does not start an instance that is already running, or an instance that you disabled. Use `geneos disable` for a planned stop that must last, because `geneos stop` alone does not prevent a later `geneos start` from starting the instance again.

`geneos` does not start instances when the server starts. It also does not restart an instance that stops after a failure. Choose how your environment does these tasks.

**Production: a `systemd` unit file that runs `geneos`.** Create one unit file for the whole environment. It starts the instances when the server starts, and stops them in order when the server shuts down. The same unit file works for any environment that `geneos` manages, including the Gateways, [Licence Daemon](../01-overview/02-glossary.md#licence-daemon) and Web Dashboard on a dedicated core server. The System Administrator must install it once. Replace `geneos` in `User` and `Group` with the role account that owns the environment, and check the path to the `geneos` program:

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

Save the file as `/etc/systemd/system/geneos.service`. Then run `sudo systemctl enable --now geneos.service`. After this, `sudo systemctl stop geneos.service` stops the environment, and a server shutdown does the same.

This unit file does not restart a single Netprobe that stops after a failure, because `systemd` does not supervise the instances individually. If you need automatic restart, use the `systemd` unit file in [Installing on Linux Without `geneos`](#installing-on-linux-without-geneos) instead, or add a scheduled `geneos start` as described below.

**Non-production: `cron`.** If the role account has a crontab, you do not need the System Administrator to install a `systemd` unit file. Add this line to the crontab of the role account:

```text
@reboot /usr/local/bin/geneos start
```

This starts the instances when the server starts. Use the full path to the `geneos` program, because `cron` runs with a minimal `PATH`. To also restart an instance that stopped, add a line that runs `geneos start` at an interval:

```text
*/10 * * * * /usr/local/bin/geneos start
```

Because `geneos start` ignores running and disabled instances, this is safe to repeat. The `cron` method has limits: it does not stop the instances in order when the server shuts down, and it starts them again after any stop that you did not disable. Do not use it where you need a controlled shutdown.

You can use the same method for other regular tasks. For example, run `geneos clean` from `cron` to remove old files from the instance working directories.

>[!NOTE]
>`geneos` is an option, not a requirement. If your organization does not use it, or if it is not permitted on an endpoint, use standard tools. The next sections describe how.

## Installing on Linux Without `geneos`

ITRS supplies the Linux Netprobe as an RPM package and as a `tar.gz` package. Both packages contain the same Netprobe. Use the RPM package if your standards permit it. The operating system package database then records the installed version. Use the `tar.gz` package if your organization does not permit third-party RPM packages.

ITRS supplies one generic package for 64-bit Linux. From Geneos 7.11.2, this package also covers RHEL 8. Do not rename a package to make it fit a different release.

Use a consistent layout. It makes upgrades and rollback simpler:

* Install each version in its own directory, for example `/opt/itrs/geneos/<VERSION>/netprobe`. Run the Netprobe through a fixed link, for example `/opt/itrs/netprobe-current`. Change the link at each upgrade.

* Make root the owner of the program files. Make them read-only for all other users. Only the working directory and the log directory must be writable by the service account.

* Keep the configuration files and certificates in a separate directory, for example `/etc/geneos/netprobe`. The service account must be able to read this directory, but not change it.

* Use one working directory and one log file for each Netprobe. Name them with the port number. Then you can run several Netprobes on one host without conflicts.

<a id="bp-endp-3"></a>
>[!TIP]
>BP-ENDP-3: Install each Netprobe version in its own directory. Run the Netprobe through a fixed path that you change at upgrade. Then a rollback needs only one change.

Make sure that every shared library that the Netprobe needs is installed. To check, run `ldd` on the Netprobe program. The command must not show `not found` for any library. On RHEL 8, Netprobe versions before 7.12.1 also need the `libnsl` package to be installed.

### Create the Service Account and Directories

Create a dedicated service account that cannot log in. Make root the owner of the configuration directory. Make the service account the owner of the working directory and the log directory:

```bash
getent group geneos || sudo groupadd --system geneos
id geneos || sudo useradd --system --gid geneos --home-dir /var/lib/geneos \
    --no-create-home --shell /sbin/nologin geneos
sudo install -d -o geneos -g geneos -m 0750 /var/lib/geneos /var/log/geneos
sudo install -d -o root -g geneos -m 0750 /etc/geneos /etc/geneos/netprobe /etc/geneos/netprobe/certs
```

Copy the TLS certificate and the private key to `/etc/geneos/netprobe/certs`. Make root the owner. Give the service account read access, for example mode `0640` with the group `geneos`.

### Create the Environment File

The Netprobe reads most of its settings from environment variables. Put the settings that all Netprobes on the host share in one file, `/etc/geneos/netprobe/netprobe.env`. Make root the owner of the file, with the group `geneos` and mode `0640`:

```text
# Gateways that can connect: the primary and the standby (host names or IP addresses)
TRUSTED_GATEWAY_HOSTS=<GATEWAY_PRIMARY>,<GATEWAY_STANDBY>
# Minimum TLS version (the Netprobe default is lower)
MIN_TLS_VERSION=1.2
```

To set a variable for one Netprobe only, for example the database client libraries, use a file named `/etc/geneos/netprobe/netprobe_<PORT>.env`.

### Create the systemd Unit File

ITRS does not supply a `systemd` unit file. The `tar.gz` package does not contain one, and the ITRS installation documentation does not describe one. Create the unit file yourself. Use the example below as the starting point.

One template unit file serves every Netprobe on the host. The port number is the instance name. For example, `netprobe@7036.service` runs the Netprobe on port 7036. Save the file as `/etc/systemd/system/netprobe@.service`, with root as the owner and mode `0644`:

```ini
[Unit]
Description=Geneos Netprobe on port %i
Wants=network-online.target
After=network-online.target

[Service]
Type=simple
User=geneos
Group=geneos
StateDirectory=geneos/netprobe_%i
WorkingDirectory=/var/lib/geneos/netprobe_%i
Environment=LD_LIBRARY_PATH=/opt/itrs/netprobe-current/lib64
Environment=LOG_FILENAME=/var/log/geneos/netprobe_%i.log
EnvironmentFile=/etc/geneos/netprobe/netprobe.env
EnvironmentFile=-/etc/geneos/netprobe/netprobe_%i.env
ExecStartPre=/usr/bin/sleep 30
ExecStart=/opt/itrs/netprobe-current/netprobe.linux_64 -secure-port %i \
    -ssl-certificate /etc/geneos/netprobe/certs/netprobe.pem \
    -ssl-certificate-key /etc/geneos/netprobe/certs/netprobe.key
Restart=on-failure
RestartSec=10
TimeoutStartSec=60
TimeoutStopSec=30
KillMode=mixed
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
```

Each setting does this:

| Setting | Effect |
| ------- | ------ |
| `User`, `Group` | Runs the Netprobe as the service account. |
| `StateDirectory`, `WorkingDirectory` | Gives each instance its own working directory. `systemd` creates it with the correct owner. |
| `LD_LIBRARY_PATH` | Points to the libraries that are supplied with the Netprobe. |
| `LOG_FILENAME` | Sets the log file for each port. The Netprobe reads the location of its log file from this variable. It has no command-line option for it. |
| `EnvironmentFile` | Loads the shared settings and, if the file exists, the settings for one Netprobe. Values in these files replace the `Environment` lines. The `-` before the second path makes that file optional. |
| `ExecStartPre=/usr/bin/sleep 30` | Delays each start by 30 seconds, including an automatic restart. Remove it if you do not need the delay. |
| `-secure-port %i` | Uses the instance name as the port. The Netprobe accepts only TLS connections on this port. |
| `Restart=on-failure`, `RestartSec=10` | Restarts the Netprobe 10 seconds after an unexpected exit. It does not restart the Netprobe after `systemctl stop`. |
| `TimeoutStartSec=60` | Allows for the 30-second start delay. |
| `TimeoutStopSec=30`, `KillMode=mixed` | On a stop, sends the `SIGTERM` signal to the Netprobe. Then `systemd` stops any process that remains in the service, for example a Toolkit script. A stop never takes more than 30 seconds. |
| `LimitNOFILE=65535` | Increases the open-file limit. A Netprobe with many Samplers needs more open files than the default limit permits. |

With `Type=simple`, `systemd` reports the service as started when the process starts. It does not wait for the port. Always check that the port is open and that the Netprobe writes to its log file.

Enable and start the Netprobe, then check it:

```bash
sudo systemctl daemon-reload
sudo systemd-analyze verify netprobe@7036.service
sudo systemctl enable --now netprobe@7036.service
systemctl status netprobe@7036.service --no-pager
sudo ss -lntp 'sport = :7036'
sudo tail -n 50 /var/log/geneos/netprobe_7036.log
```

If a host must run without TLS as an agreed exception, use `-port %i` instead of `-secure-port %i`, and remove the two certificate options. Record the exception.

If you use the `X-` plugins, such as X-Ping or X-Traffic, give the service the two network capabilities that they need. Use a drop-in file. Do not run the Netprobe as root. Test this before production:

```ini
# /etc/systemd/system/netprobe@.service.d/capabilities.conf
[Service]
AmbientCapabilities=CAP_NET_RAW CAP_NET_ADMIN
```

## Installing on Windows

Use the ITRS Windows installer (the `setup.zip` package) for a new installation. Use the plain ZIP package only to upgrade an existing installation. Extract the installer. Check its digital signature before you run it.

Keep the certificate files and the log files outside the installation folder. For example, use `C:\ProgramData\Geneos\Netprobe_<PORT>`. Give access to the certificate folder only to `Local System` and the local Administrators group.

Run the installer silently. This gives a repeatable installation. The installer options include these items:

* The installation directory.

* The service name.

* The port.

* Secure mode.

* The minimum TLS version.

* The certificate file and the key file.

Name the service and the folder with the port number, for example `GeneosNetprobe_7036`. Then you can install several Netprobes on one server. Before you run the installer, make sure that every certificate path is correct. If a file is missing, the installer fails and gives no error message. Decide with the Geneos Administrator if Netprobe commands need a password.

After the installation, do these tasks:

* Set the Netprobe variables. The Netprobe keeps its settings in the registry. Use `na_setenv.exe` to set variables such as the log file, the trusted Gateways and the log size. Use `na_getenv.exe` to check them.

* Set the service to start with a delayed automatic start. Set recovery actions that restart the service after a failure.

* Set the service logon account. By default, the service runs as `Local System`. If your policy requires a domain account, use that account. From Windows Server 2019, the account must be a member of the local Administrators group. Without this membership, the Netprobe cannot start and run its plugins. Give the account modify access to the log folder and read access to the certificate folder.

* Add a firewall rule. The rule must allow the port from the Gateways only.

The Netprobe can fail to start with error `0xc0000005` in `MSVCP140.dll`. This error occurs when another component on the host needs a newer Visual C++ runtime than the runtime that is bundled with the Netprobe. To correct this error, do these steps:

1. Stop the service.

2. Rename `msvcp140.dll` in the Netprobe folder.

3. Make sure that the current Visual C++ 2015-2022 Redistributable (x64) is installed.

4. Start the service.

Do these steps again after each upgrade or reinstallation.

## Securing the Connection

A Netprobe must accept connections only from your Gateways. The connections must be encrypted.

* Run the Netprobe in secure mode with a TLS certificate and key. Set the minimum TLS version to 1.2 or later. The default minimum version of the Netprobe is lower.

* Set `TRUSTED_GATEWAY_HOSTS` to the list of Gateways that can connect. Include both Gateways of a Gateway pair. You can set this variable only on the Netprobe host. You cannot set it from the Gateway.

* Allow the Netprobe port through the host firewall and the network firewalls from these Gateways only.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  subgraph Gateways
    P["Primary Gateway"]
    S["Standby Gateway"]
  end
  FW{{"Firewall: allow the<br/>Netprobe port from<br/>these Gateways only"}}
  subgraph Endpoint
    NP["Netprobe<br/>TLS 1.2 or later,<br/>TRUSTED_GATEWAY_HOSTS"]
  end
  P -->|TLS, port 7036| FW
  S -->|TLS, port 7036| FW
  FW --> NP
```

If a host must run without TLS as an agreed exception, record the exception.

<a id="bp-endp-4"></a>
>[!TIP]
>BP-ENDP-4: Run each Netprobe in secure mode with TLS 1.2 or later. Accept connections only from your Gateways. Use a firewall rule and the trusted Gateway list of the Netprobe.

## Logs and Memory

The Netprobe rolls over its own log file. When the log file reaches `MAX_LOG_FILE_SIZE_MB` (10 MB by default), the Netprobe renames it with the suffix `.old`. It then starts a new log file. Choose one method to keep the log history. Do not use both methods.

* **Netprobe archive script.** The `LOG_ARCHIVE_SCRIPT` variable gives the name of a script. After each rollover, the Netprobe runs the script and gives it the name of the `.old` file. The script can add a timestamp, compress the file and delete old archives.

* **`logrotate`.** Set `MAX_LOG_FILE_SIZE_MB` to its maximum value, so that the Netprobe does not roll over its log file. Use the `copytruncate` option. After the first rotation, check the size of the active log file. It must be small. If it returns to its previous size, the Netprobe is not appending to the file. In this case, `copytruncate` is not suitable. Use the Netprobe archive script.

Make sure that the file system has enough space for the retention period that you choose, for example 30 days of compressed logs.

<a id="bp-endp-5"></a>
>[!TIP]
>BP-ENDP-5: Choose one method to keep the logs of each Netprobe: the Netprobe rollover with an archive script, or an external tool such as `logrotate`. Do not use both.

The Netprobe protects itself against memory growth. By default, it restarts when its memory reaches twice the amount that it used at start-up. You can add a hard limit with the `MAX_MEM_SIZE` variable.

You can also make the operating system enforce a memory limit. On Linux, use the `systemd` settings `MemoryHigh` and `MemoryMax` (cgroup v2), or `MemoryLimit` (cgroup v1). Set the values from measured memory use. Do not guess them. Windows has no equivalent service setting. On Windows, monitor the memory use of the Netprobe instead.

A Linux installation with this layout looks like this. Root owns the program files and the configuration files. Only the working directory and the log directory are writable by the service account:

```text
/opt/itrs
├── geneos
│   ├── 7.11.2
│   │   └── netprobe                  program files, owned by root
│   └── 7.12.2
│       └── netprobe
├── netprobe-current ->  /opt/itrs/geneos/7.12.2/netprobe
└── packages                          previous packages, kept for rollback

/etc/geneos/netprobe                  configuration, readable by the service account
├── netprobe.env                      settings shared by all Netprobes on the host
├── netprobe_7036.env                 settings for one Netprobe (optional)
├── archive_log.sh                    log archive script (optional)
└── certs
    ├── netprobe.pem
    └── netprobe.key

/etc/systemd/system/netprobe@.service one template unit for every Netprobe

/var/lib/geneos/netprobe_7036         working directory, one for each port
/var/log/geneos/netprobe_7036.log     log file, one for each port
```

## Verifying the Installation

Before you release the endpoint for use, make sure that these statements are correct:

* The service is running and listening on the correct port. The service starts when the server starts.

* Both Gateways can connect. To check, run `openssl s_client -connect HOST:PORT` from each Gateway host. The [Active Console](../01-overview/02-glossary.md#active-console) shows the Netprobe as connected, and the Samplers return data.

* Automatic restart operates correctly. Force the Netprobe process to stop, and make sure that the service starts it again without help.

* No Sampler reports a permission error.

* The Netprobe writes to its log file. The name of the log file includes the port number. The log retention method operates correctly.

* On Linux with SELinux in enforcing mode, the audit log shows no denials for the Netprobe.

<a id="bp-endp-6"></a>
>[!TIP]
>BP-ENDP-6: Test that each Netprobe restarts automatically after a failure. Record how you installed each endpoint, so that you can upgrade and support it later.

For each endpoint, record this information:

* The environment and the host name.

* The operating system and the Netprobe version.

* The installation method and the package file name.

* The service name and the port.

* The minimum TLS version and the certificate expiry date.

* The installation path, the working directory, and the log path.

* The log retention method.

* The service account.

* The Gateway addresses.

* Any memory limit.

* Any agreed deviation from this guide.

Keep the record with your change records.

## Upgrading and Rolling Back

Do each upgrade in an approved change window. Upgrade one host first. Make sure that monitoring operates correctly before you upgrade the other hosts.

Before an upgrade, record the installed version. Make a backup of the configuration. Include the service definition and, on Windows, the registry key. Keep the previous package, so that it is available for a rollback.

* **Linux.** Install the new version in a new directory next to the old version. Check it. Stop the service. Change the link to the new directory. Start the service. To roll back, change the link to the old directory.

* **Windows.** Run the new installer with the same options as the original installation. Check the settings, and set again any setting that the installer did not keep. To roll back, restore the backed-up folder and the registry key.

If you manage the Netprobe with `geneos`, see [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md) for the equivalent commands.

## Further Reading

The ITRS Geneos documentation has the full details for each platform:

* [Quickstart: Linux and other platforms](https://docs.itrsgroup.com/docs/geneos/7.12.0/collection/netprobe/installation/quickstart-linux-and-other-platforms/index.html)

* [Quickstart: Windows](https://docs.itrsgroup.com/docs/geneos/7.12.0/collection/netprobe/installation/quickstart-windows/index.html)

* [Netprobe variables](https://docs.itrsgroup.com/docs/geneos/7.12.0/collection/netprobe/configuration/netprobe-variables/index.html)

* [Netprobe memory protection settings](https://docs.itrsgroup.com/docs/geneos/7.12.0/collection/netprobe/configuration/netprobe-memory-protection-settings/index.html)

* [Secure communications](https://docs.itrsgroup.com/docs/geneos/7.12.0/security/secure-communications/ssl_ug/index.html)

* [Restrict Gateway hosts](https://docs.itrsgroup.com/docs/geneos/7.12.0/security/access-controls/restrict-gateway-hosts/index.html)

* [Plugins that require root access](https://docs.itrsgroup.com/docs/geneos/7.12.0/security/access-controls/plug-ins-that-require-root-access/index.html)

## Document Control

This guide is based on the *Netprobe Deployment Recommendation* (version 1.2, November 2026), a document by Chinmay Patil, ITRS Professional Services. Chinmay's document is the source of the installation recommendations, settings and checks described here, which have been rewritten and extended for this guide.

| Version | Date       | Author        | Notes |
| ------- | ---------- | ------------- | ----- |
| 1.0     | 2026-12-07 | Peter Galbavy | Initial version, based on a document by Chinmay Patil. Added the `geneos` deployment option, role guidance and best practice statements. |
