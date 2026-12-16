# Geneos Best Practice Guide - Installing Netprobes

>[!NOTE]
>**Audience:** System Administrators, and Geneos Administrators who configure what the agents report. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A Netprobe is an endpoint agent: the component that you install on a system that you want to monitor. It runs on Linux, on Windows and on other platforms, and almost every monitored system needs one. See [Netprobes](../../reference/glossary.md#netprobe). In some cases, you install a standalone Collection Agent on a host. The Collection Agent sends its data to a Netprobe on another host. The File Agent is a special endpoint agent. It sends log files efficiently to a Netprobe, for example for Fix Analyser 2. This guide does not cover the File Agent. This chapter describes the Netprobe.

## How an Endpoint Joins the Gateway

A Netprobe joins a Gateway in one of three ways. The choice decides which side opens the connection, what the Gateway must know in advance, and whether the Gateway can report a missing endpoint.

| Type | Which side connects | What the Gateway has in advance | If the Netprobe stops |
| ---- | ------------------- | ------------------------------- | --------------------- |
| Standard Netprobe | The Gateway connects to the Netprobe. | An entry with the host name and port of the server. | The Gateway shows the problem, and you can raise an alert. |
| [Floating Netprobe](../../reference/glossary.md#floating-netprobe) | The Netprobe connects to the Gateway. | An entry with the name of the Netprobe, and no connection details. | The Gateway shows the problem, and you can raise an alert. |
| [Self-Announcing Netprobe](../../reference/glossary.md#self-announcing-netprobe) | The Netprobe connects to the Gateway. | Nothing. The Netprobe sends its own details. | The Gateway has no earlier record, so it cannot tell you that the Netprobe is missing. |

Use a standard Netprobe when the Gateway can open connections to the server. This is the normal choice, and the Gateway knows about every server from the start.

Use a Floating Netprobe when the Gateway cannot connect to the endpoint, but the endpoint can connect to the Gateway. A firewall rule or a network zone often causes this. The Netprobe sends its name to the Gateway when it starts. The Gateway must already have an entry with the same name. Each Floating Netprobe matches one Gateway entry. The name is case sensitive and must be unique. The Gateway rejects an unknown name, and a name that is already connected. This also lets a Netprobe follow an application that moves between servers.

Each Floating Netprobe needs a floating token in the Licence Daemon. For a hot standby pair, list both Gateways in the setup file of the Netprobe.

Use a Self-Announcing Netprobe where machines are numerous, are temporary or belong to other teams. The Gateway needs no entry for each machine, so the number of endpoints can grow and shrink without a change to the Gateway.

A Floating Netprobe matches one Gateway entry. A Self-Announcing Netprobe needs no entry. If a server must always be monitored, configure it in advance as a standard Netprobe or a Floating Netprobe.

## Choosing How to Install

<a id="bp-endp-1"></a>
>[!TIP]
>**BP-ENDP-1:** Run every Netprobe as an operating system service, under a dedicated account that has no extra privileges. The service then starts when the server starts and restarts after a failure.

A service starts the Netprobe without help from a person. A dedicated account limits what the Netprobe can read and change on the host.

You can install a Netprobe in more than one way. Choose the method that meets your organization's standards for software installation and operation.

| Method | Platform | Use when |
| ------ | -------- | -------- |
| `geneos` command | Linux | You want a repeatable deployment with one command. You can also deploy to remote servers over Secure Shell (SSH). |
| RPM Package Manager (RPM) or `tar.gz` package, run as a `systemd` service | Linux | Your organization requires standard operating system tools to install software, or the Netprobe must follow existing service and file-layout standards. |
| Windows installer, run as a Windows service | Windows | Always, for Windows servers. |

Most organizations install most endpoints with the second or third method and follow the product documentation. This guide describes the recommended practice for these methods. The `geneos` command is the quickest method on Linux. Many Geneos Administrators use it for the servers that they manage directly. This guide has a separate section for it.

## Before You Start

The System Administrator prepares these items before the installation starts. The teams that own networks, certificates and security can help.

* **Operating system.** Use a supported version and architecture. The Geneos Compatibility Matrix lists the supported versions.

* **Package.** Get the Netprobe package for the approved Geneos version. Use your local software archives. See [Software Archives](./05-software-repository.md). Production servers cannot download it. Use the standard package. Use the smaller minimal package only if you do not need the Collection Agent and its plugins. From Geneos 7.13.0, you can also choose a package with a bundled Java runtime. See [Choose the Package](#choose-the-package).

* **Administrative access.** You need administrative access to the server. On Linux, this is root through `sudo`. On Windows, this is a local Administrator account.

* **Service account.** Create a service account. On Linux, use a dedicated account that cannot log in. On Windows, use the account that the service runs as. The default account is `Local System`.

* **Port and firewall.** Get an approved Transmission Control Protocol (TCP) port for each Netprobe. The default port is `7036`. Add firewall rules that allow this port from your Gateways. If you use a Gateway pair, allow the primary Gateway and the standby Gateway.

* **Certificate.** Get a Transport Layer Security (TLS) certificate and a private key for the host. Your certificate authority issues them, or you create them. See [TLS Certificates](../03-security/02-tls-certificates.md).

* **Database libraries.** On hosts that run database monitoring, install the database client libraries.

* **Java.** Install Java, if a plugin on the host needs it.

The host needs these minimum resources: a multi-core Central Processing Unit (CPU), 4 GB of memory and a 100 Mbps network connection. It also needs 1 GB of disk space for the standard package (500 MB for the minimal package), plus space for logs.

### Access for the Monitoring Configuration

<a id="bp-endp-2"></a>
>[!TIP]
>**BP-ENDP-2:** Before installation, agree the access that the Netprobe service account needs for the Samplers that will run on the host. Give the account that access and no more.

The Netprobe can read and run only the files and programs that its service account can read and run. The access that the account needs depends on what the Monitoring Engineer plans to monitor on the host. Before you start to use the Netprobe, agree this access with the operating system and security teams. These are examples:

* **Log files.** Give read access to each log file that the Netprobe monitors. On Linux, by default only root can read some system logs. Give the service account access in a way that continues after log rotation. For example, apply an Access Control List (ACL) in the rotation configuration.

* **Scripts.** Give execute access to the scripts that Toolkit [samplers](../../reference/glossary.md#sampler) run, and to the application commands that these scripts call.

* **Java processes.** Give access to Java processes, if you use `jstat`. The `jstat` tool reports only on Java processes that the same user owns. If the applications run under another account, decide how `jstat` connects to them.

* **Database alert log.** On database hosts, give read access to the database alert log. The database administrator normally creates the database monitoring user and its permissions separately.

* **Elevated access.** Some plugins need elevated access. For example, the Hardware plugin needs root access for some vendor metrics. Without it, the plugin shows `NA`. The `X-` network plugins need specific network capabilities. They do not need root access.

## Installing on Linux with the `geneos` Command

You can use the `geneos` command to deploy a Netprobe on a Linux endpoint that you manage directly. One `geneos` command does these tasks:

* Creates the Geneos directory structure.

* Installs the Netprobe from your software archives.

* Creates a certificate that your Geneos certificate authority signs.

* Adds the instance.

* Starts the instance.

```bash
geneos deploy netprobe -D /opt/itrs/geneos --start -A /mnt/geneos-releases
```

By default, `geneos` names the instance after the host. The next example deploys a Self-Announcing Netprobe. The Netprobe connects to two Gateways. The command sets an attribute and a Type for the entities that the Netprobe creates:

```bash
geneos deploy san -D /opt/itrs/geneos --start \
    -A /mnt/geneos-releases \
    -g GW1:7038 -g GW2:7038 \
    -a ENVIRONMENT=PROD -t "Infrastructure Defaults"
```

The `--archive` (`-A`) option gives the location of the package. The location can be a directory or a file from your software archives. It can also be the address of a package on an internal web server.

To manage many servers from one place, add them as remote hosts with `geneos host add`. The same commands then work on the remote servers over SSH. You do not install `geneos` on the remote servers. This method gives single-command deployment and consistent upgrades. See [Upgrades and Releases](../06-operations/03-upgrades-and-releases.md).

### Starting and Stopping the Endpoint

`geneos` starts each Netprobe as the user that runs `geneos`. It does not install the Netprobe as an operating system service. To start and stop the instances of an account, and to start them when the server starts, use the methods in [Start-up and Shutdown](./06-installing.md#start-up-and-shutdown): the `geneos` command, a `systemd` unit file, or `cron` for a non-production server. These methods work for an endpoint in the same way as for a core server, because `geneos start` and `geneos stop` apply to all the instances of the account.

If you run Netprobes under more than one account on one host, each account has its own `geneos` environment. Use one unit file for each account, as [Start-up and Shutdown](./06-installing.md#one-unit-file-for-each-account) shows. If you want the system to restart a single Netprobe after a failure, or to name each service after its port, use the `systemd` unit file in [Installing on Linux with Standard System Tools](#installing-on-linux-with-standard-system-tools).

## Installing on Linux with Standard System Tools

<a id="bp-endp-3"></a>
>[!TIP]
>**BP-ENDP-3:** Install each Netprobe version in its own directory. Run the Netprobe through a fixed path that you change at upgrade. Then a rollback needs only one change.

Each version stays in its own directory, so an upgrade does not overwrite the previous version. To roll back, change the fixed path to the previous directory.

>[!NOTE]
>This section describes installation with standard system tools, such as the RPM or `tar.gz` package and `systemd`. If you installed the Netprobe with the method in the previous section, go to [Securing the Connection](#securing-the-connection).

ITRS supplies the Linux Netprobe as an RPM package and as a `tar.gz` package. Both packages contain the same Netprobe. With an RPM package, the operating system package database records the installed version.

In the command blocks of this section, a command that only shows or checks something is optional. An optional command starts with `# ` and follows a line that starts with `# Optional:`. It does nothing until you remove the `# `. The other commands are necessary.

### Choose the Package

The commands in this section use Geneos 7.13.0. Replace `<VERSION>` with the version that you approved. A package name has this form: `geneos-netprobe-<TYPE>[-jre]-<VERSION>[-<PLATFORM>]-linux-x64.<rpm or tar.gz>`. You make three choices:

* **Type.** The `standard` package has the Collection Agent and its plugins. The `minimal` package is smaller and does not have them.

* **Java runtime.** From Geneos 7.13.0, each package is also available with `-jre` in the name, for example `geneos-netprobe-standard-jre-7.13.0-linux-x64.rpm`. This package has a Java 21 runtime (Eclipse Temurin) in the `jre` directory of the Netprobe. The Netprobe finds the runtime there. The package is about 160 MB larger. Use it if the host has no Java and a plugin needs Java. The `-jre` RPM conflicts with the plain RPM of the same version. Install only one of them on a host.

* **Platform.** The generic package, for example `geneos-netprobe-standard-7.13.0-linux-x64.rpm`, runs on RHEL 8, 9 and 10. The download portal also has builds with `-el9-` or `-el10-` after the version, for example `geneos-netprobe-standard-7.13.0-el9-linux-x64.rpm`. On RHEL 9 and RHEL 10, use the build for your release. These builds needed no extra library in a test on a basic installation. The generic package needs an extra library on RHEL 9. See [Check the Libraries and the Version](#check-the-libraries-and-the-version).

  For RHEL 8, use the generic package from Geneos 7.11.2. Before that release, ITRS supplied a separate RHEL 8 package (`-el8-`). The last one is 7.11.1. Do not rename a package to make it fit a different release.

For ARM (`aarch64`) servers, ITRS supplies the RHEL 9 and RHEL 10 builds as `tar.gz` packages only.

Use the RPM package if your standards permit it. Use the `tar.gz` package if your distribution does not use RPM, or if your organization does not permit third-party RPM packages. Do the steps for one method: RPM or `tar.gz`. The steps after the two methods are the same for both.

### Plan the Layout

Use a consistent layout for both methods. It makes upgrades and rollback simpler:

* **Versions.** Install each version in its own directory, for example `/opt/itrs/geneos/<VERSION>/netprobe`. Run the Netprobe through a fixed link, for example `/opt/itrs/netprobe-current`. Change the link at each upgrade.

* **Ownership.** Make root the owner of the program files. Make the files read-only for all other users. Only the working directory and the log directory must be writable by the service account.

* **Configuration.** Keep the configuration files and certificates in a separate directory, for example `/etc/geneos/netprobe`. The service account must be able to read this directory, but not change it.

* **Working files.** Use one working directory and one log file for each Netprobe. Name them with the port number. Then you can run several Netprobes on one host without conflicts.

### Install from RPM

The RPM package installs each version into its own directory, `/opt/itrs/geneos/<VERSION>/netprobe`. The ITRS documentation also describes a local `yum` repository. You can use it if you have one.

#### Get and Check the RPM Package

Copy the package to the server. Keep it for a rollback. The ITRS RPM packages have no signature. The `rpm -K` command can report only that the digests are correct (`digests OK`). It does not show where the package came from. Compare the SHA-256 value of the file with the value that you recorded when you downloaded it. Or follow your software validation policy:

```bash
sudo install -d -m 0755 /opt/itrs/rpms
sudo cp geneos-netprobe-standard-<VERSION>-linux-x64.rpm /opt/itrs/rpms/
cd /opt/itrs/rpms
rpm -K geneos-netprobe-standard-<VERSION>-linux-x64.rpm
# Optional: show the package details and the path of the Netprobe program
# rpm -qip geneos-netprobe-standard-<VERSION>-linux-x64.rpm
# rpm -qlp geneos-netprobe-standard-<VERSION>-linux-x64.rpm | grep 'netprobe.linux_64$'
```

#### Install the Package

Install the package and set the fixed link. If the package uses a different directory, find it with the optional `rpm -ql` command. Use that directory in the link. To install a `-jre` package or an `-el9-` or `-el10-` build, use its file name in the same commands:

```bash
sudo dnf install -y /opt/itrs/rpms/geneos-netprobe-standard-<VERSION>-linux-x64.rpm
sudo ln -sfn /opt/itrs/geneos/<VERSION>/netprobe /opt/itrs/netprobe-current
# Optional: show the installed package, its directory and the link
# rpm -qa 'geneos-netprobe*'
# rpm -ql $(rpm -qa 'geneos-netprobe*') | grep 'netprobe.linux_64$'
# ls -l /opt/itrs/netprobe-current/netprobe.linux_64
```

#### Install in Another Directory

An RPM installs into `/opt/itrs/geneos/<VERSION>` by default. You can change this directory with the `rpm` command. The `dnf` command has no option for this. The prefix of the package is the directory of the version, so give the full path with the version:

```bash
sudo rpm -ivh --prefix=/srv/itrs/geneos/<VERSION> \
    /opt/itrs/rpms/geneos-netprobe-standard-<VERSION>-linux-x64.rpm
sudo ln -sfn /srv/itrs/geneos/<VERSION>/netprobe /opt/itrs/netprobe-current
# Optional: show the directory that the package used
# rpm -ql geneos-netprobe | grep 'netprobe.linux_64$'
```

The optional command shows the directory that the package used. To check that a package can move, run `rpm -qp --queryformat '%{PREFIXES}\n' <FILE>`. The command shows the default directory if the package can move. It shows `(none)` if the package cannot move.

Use the new directory in the link. Give the `--prefix` option for each version that you install. Do not change the files of the package by hand, because `rpm` then reports them as modified. The fixed link `/opt/itrs/netprobe-current` is not part of the package. You can put it in any directory, but the unit file must use the same path. Another method is to mount a file system at `/opt/itrs/geneos`.

#### Keep More Than One Version

The `standard` RPM of every version has the same package name, `geneos-netprobe`. The package manager treats a new version in these ways:

* **`dnf install` or `dnf upgrade`.** A different version replaces the installed version. The command also removes the directory of the old version. Only one version remains.

* **`rpm -ivh`.** A different version is added to the installed version. Each version stays in its own directory. To remove a version that you do not need, use `rpm -e`. To list the installed versions, use `rpm -qa 'geneos-netprobe*'`.

* **The `-jre` package.** This is a different package, `geneos-netprobe-standard-jre`. You can install it with a plain package of another version, for example `-jre` 7.13.0 with plain 7.12.2. It conflicts with the plain package of the same version. In this case, `dnf install` stops and suggests `--allowerasing`. This option removes the plain package and installs the `-jre` package. Use it only when you want to change the form of the same version. See [Upgrading and Rolling Back an RPM Installation](#upgrading-and-rolling-back-an-rpm-installation).

Each Netprobe runs one version. You can keep two versions at the same time, for example to move many Netprobes one by one. Install the second version with `rpm -ivh`. Use a separate link for each group of Netprobes, for example `/opt/itrs/netprobe-current` and `/opt/itrs/netprobe-next`. For the Netprobes that use the second link, use a drop-in file that changes `ExecStart`.

### Install from tar.gz

With the `tar.gz` package, you create the directory of the version and set the ownership yourself. The package database does not record the installation. Record the version and the method, as [Verifying the Installation](#verifying-the-installation) describes.

#### Get and Check the tar.gz Package

The operating system cannot check a signature of a `tar.gz` package. Compare its SHA-256 value with the value that you recorded when you downloaded it:

```bash
sudo install -d -m 0755 /opt/itrs/packages
sudo cp geneos-netprobe-standard-<VERSION>-linux-x64.tar.gz /opt/itrs/packages/
cd /opt/itrs/packages
sha256sum geneos-netprobe-standard-<VERSION>-linux-x64.tar.gz
# Optional: list the first files of the package
# tar -tzf geneos-netprobe-standard-<VERSION>-linux-x64.tar.gz | head -20
```

#### Unpack the Package

Unpack each version into its own directory. Do not unpack over an older version. This does not remove the old files, and it leaves nothing for a rollback. The option `--no-same-owner` makes root the owner of the files. Then make the files read-only for other users, set the SELinux labels and set the link. The `restorecon` command is in the `policycoreutils` package. On a host without SELinux, omit that command:

```bash
sudo install -d -m 0755 /opt/itrs/geneos/<VERSION>
sudo tar -xzf /opt/itrs/packages/geneos-netprobe-standard-<VERSION>-linux-x64.tar.gz \
    -C /opt/itrs/geneos/<VERSION> --no-same-owner
sudo chown -R root:root /opt/itrs/geneos/<VERSION>
sudo chmod -R go-w /opt/itrs/geneos/<VERSION>
sudo restorecon -R /opt/itrs/geneos/<VERSION>
sudo ln -sfn /opt/itrs/geneos/<VERSION>/netprobe /opt/itrs/netprobe-current
# Optional: show the directory that has the Netprobe program
# sudo find /opt/itrs/geneos/<VERSION> -name netprobe.linux_64 -type f
```

The Netprobe program is normally in `/opt/itrs/geneos/<VERSION>/netprobe`. If the package uses a different directory, find it with the optional `find` command. Use that directory in the link. Keep the package in `/opt/itrs/packages` until you accept the next upgrade.

### Check the Libraries and the Version

Do this check after you install the Netprobe with either method. The Netprobe needs shared libraries. The first command must show nothing. If it shows `not found`, install the missing library with `dnf`. The optional commands show the version and the options of this build:

```bash
LD_LIBRARY_PATH=/opt/itrs/netprobe-current/lib64 \
    ldd /opt/itrs/netprobe-current/netprobe.linux_64 | grep 'not found'
# Optional: show the version and the options of this build
# LD_LIBRARY_PATH=/opt/itrs/netprobe-current/lib64 \
#     /opt/itrs/netprobe-current/netprobe.linux_64 -version
# LD_LIBRARY_PATH=/opt/itrs/netprobe-current/lib64 \
#     /opt/itrs/netprobe-current/netprobe.linux_64 -help
```

The ITRS documentation lists these libraries for RHEL 9 and RHEL 10: `openssl-libs`, `libxcrypt`, `glibc` and `zlib`. Normally, these are already installed. A test with Geneos 7.13.0 on basic installations gave these results:

* **RHEL 9 and RHEL 10, `-el9-` and `-el10-` builds.** No library was missing.

* **RHEL 9, generic package.** The library `libcrypt.so.1` was missing, and `ldd` showed `not found`. The `libxcrypt-compat` package has this library. Install it with `dnf`.

* **RHEL 8, generic package.** No library was missing.

The dedicated RHEL 8 package for 7.11.1 and earlier needs the `libnsl` package. A generic package before 7.12.1 also needs it. From 7.12.1, the package includes the library.

### Create the Service Account and Directories

Create a dedicated service account that cannot log in. Make root the owner of the configuration directory. Make the service account the owner of the working directory and the log directory:

```bash
getent group geneos || sudo groupadd --system geneos
id geneos || sudo useradd --system --gid geneos --home-dir /var/lib/geneos \
    --no-create-home --shell /sbin/nologin geneos
sudo install -d -o geneos -g geneos -m 0750 /var/lib/geneos /var/log/geneos
sudo install -d -o root -g geneos -m 0750 \
    /etc/geneos /etc/geneos/netprobe /etc/geneos/netprobe/certs
```

Copy the TLS certificate and the private key to `/etc/geneos/netprobe/certs`. Make root the owner. Give the service account read access, for example mode `0640` with the group `geneos`.

### Create the Environment File

The Netprobe reads most of its settings from environment variables. Put the settings that all Netprobes on the host share in one file, `/etc/geneos/netprobe/netprobe.env`. Make root the owner of the file. Set the group to `geneos` and the mode to `0640`:

```ini
# Gateways that can connect: the primary and the standby (host names or IP addresses)
TRUSTED_GATEWAY_HOSTS=<GATEWAY_PRIMARY>,<GATEWAY_STANDBY>
# Minimum TLS version (the Netprobe default is lower)
MIN_TLS_VERSION=1.2
```

To set a variable for one Netprobe only, for example the database client libraries, use a file named `/etc/geneos/netprobe/netprobe_<PORT>.env`.

### Create the systemd Unit File

ITRS does not supply a `systemd` unit file. The `tar.gz` package does not contain one, and the ITRS installation documentation does not describe one. Create the unit file yourself. Use the example below as a starting point.

One template unit file serves every Netprobe on the host. The port number is the instance name. For example, `netprobe@7036.service` runs the Netprobe on port 7036. Save the file as `/etc/systemd/system/netprobe@.service`. Make root the owner and set the mode to `0644`:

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

With `Type=simple`, `systemd` reports the service as started when the process starts. It does not wait for the port. Check that the port is open and that the Netprobe writes to its log file.

>[!NOTE]
>This unit file does not send the Netprobe logs to `systemd`. The Netprobe writes them directly to the file that `LOG_FILENAME` names. The `journalctl` command shows only the start and stop events of the service. Read the log file directly, for example with `tail -f`.

Enable and start the Netprobe. Then check it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now netprobe@7036.service
# Optional: check the unit file, the service, the port and the log. See Verifying the Installation
# sudo systemd-analyze verify netprobe@7036.service
# systemctl status netprobe@7036.service --no-pager
# sudo ss -lntp 'sport = :7036'
# sudo tail -n 50 /var/log/geneos/netprobe_7036.log
```

The option `-secure-port` is available from Geneos 7.12. For earlier releases, use `-port %i -secure`. This older form also works in later releases. Do not use `-secure` and `-secure-port` together. To see the options of your build, use `-help`. See also the [Netprobe command-line options](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/netprobe-command-line-options/index.html).

If a host must run without TLS as an agreed exception, use `-port %i` instead of `-secure-port %i`. Remove the two certificate options. Record the exception.

If you use the `X-` plugins, such as X-Ping or X-Traffic, give the service the two network capabilities that they need. Use a drop-in file. Do not run the Netprobe as root. Test this before you use it in production:

```ini
# /etc/systemd/system/netprobe@.service.d/capabilities.conf
[Service]
AmbientCapabilities=CAP_NET_RAW CAP_NET_ADMIN
```

## Installing on Windows

Use the ITRS Windows installer (the `setup.zip` package) for a new installation. Use the plain ZIP package only to upgrade an existing installation. Extract the installer. Check its digital signature before you run it.

Keep the certificate files and the log files outside the installation folder. For example, use `C:\ProgramData\Geneos\Netprobe_<PORT>`. Give access to the certificate folder only to `Local System` and the local Administrators group.

For a repeatable installation, run the installer silently. The installer options include these items:

| Option | What it sets |
| ------ | ------------ |
| Installation directory | The folder that holds the Netprobe files. |
| Service name | The name of the Windows service. |
| Port | The port on which the Netprobe listens. |
| Secure mode | Makes the Netprobe accept only TLS connections. |
| Minimum TLS version | The lowest TLS version that the Netprobe accepts. |
| Certificate and key | The paths of the certificate file and the private key file. |

Name the service and the folder with the port number, for example `GeneosNetprobe_7036`. Then you can install several Netprobes on one server. Before you run the installer, check that every certificate path is correct. If a file is missing, the installer fails and gives no error message. Decide with the Geneos Administrator whether Netprobe commands need a password.

After the installation, do these tasks:

* **Netprobe variables.** Set the variables of the Netprobe. The Netprobe keeps its settings in the registry. Use `na_setenv.exe` to set variables such as the log file, the trusted Gateways and the log size. Use `na_getenv.exe` to check them.

* **Start and recovery.** Set the service to start with a delayed automatic start. Set recovery actions that restart the service after a failure.

* **Logon account.** Set the service logon account. By default, the service runs as `Local System`. If your policy requires a domain account, use that account. From Windows Server 2019, the account must be a member of the local Administrators group. Without this membership, the Netprobe cannot start and run its plugins. Give the account modify access to the log folder. Give it read access to the certificate folder.

* **Firewall.** Add a firewall rule that allows the port from the Gateways only.

The Netprobe can fail to start with error `0xc0000005` in `MSVCP140.dll`. This error occurs when another component on the host needs a newer Visual C++ runtime than the runtime in the Netprobe package. To correct this error, do these steps:

1. Stop the service.

2. Rename `msvcp140.dll` in the Netprobe folder.

3. Install the current Visual C++ 2015-2022 Redistributable (x64).

4. Start the service.

Do these steps again after each upgrade or reinstallation.

## Securing the Connection

<a id="bp-endp-4"></a>
>[!TIP]
>**BP-ENDP-4:** Run each Netprobe in secure mode with TLS 1.2 or later. Accept connections only from your Gateways. Use a firewall rule and the trusted Gateway list of the Netprobe.

An unencrypted connection can expose the monitoring data. A connection from an unknown host can reach a Netprobe that has no restriction. Use these settings:

* **Secure mode.** Run the Netprobe in secure mode with a TLS certificate and key. Set the minimum TLS version to 1.2 or later. The default minimum version of the Netprobe is lower.

* **Trusted Gateways.** Set `TRUSTED_GATEWAY_HOSTS` to the list of Gateways that can connect. Include both Gateways of a Gateway pair. You can set this variable only on the Netprobe host. You cannot set it from the Gateway.

* **Firewall.** Allow the Netprobe port through the host firewall and the network firewalls from these Gateways only.

[Figure 3](#figure-3) shows the path of a connection from the Gateways to a Netprobe:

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

<a id="figure-3"></a>**Figure 3.** Connections from the Gateways to a Netprobe through the firewall.

If a host must run without TLS as an agreed exception, record the exception.

## Logs and Memory

<a id="bp-endp-5"></a>
>[!TIP]
>**BP-ENDP-5:** Choose one method to keep the logs of each Netprobe: the Netprobe rollover with an archive script, or an external tool such as `logrotate`. Avoid using both.

The Netprobe rolls over its own log file. When the log file reaches `MAX_LOG_FILE_SIZE_MB` (10 MB by default), the Netprobe renames it with the suffix `.old`. It then starts a new log file. Two methods that act on the same log file can conflict.

* **Netprobe archive script.** The `LOG_ARCHIVE_SCRIPT` variable gives the name of a script. After each rollover, the Netprobe runs the script and gives it the name of the `.old` file. The script can add a timestamp, compress the file and delete old archives.

* **`logrotate`.** Set `MAX_LOG_FILE_SIZE_MB` to its maximum value, so that the Netprobe does not roll over its log file. Use the `copytruncate` option. After the first rotation, check the size of the active log file. It must be small. If the size returns to its previous value, the Netprobe is not appending to the file. In this case, `copytruncate` is not suitable, so use the Netprobe archive script.

Check that the file system has enough space for the retention period that you choose, for example 30 days of compressed logs.

The Netprobe protects itself against memory growth. By default, it restarts when its memory reaches twice the amount that it used at startup. You can add a hard limit with the `MAX_MEM_SIZE` variable.

You can also make the operating system enforce a memory limit. On Linux, use the `systemd` settings `MemoryHigh` and `MemoryMax` (cgroup v2), or `MemoryLimit` (cgroup v1). Set the values from measured memory use. Avoid guessing them. Windows has no equivalent service setting. On Windows, monitor the memory use of the Netprobe instead.

This is an example of a Linux installation layout. Root owns the program files and the configuration files. Only the working directory and the log directory are writable by the service account:

```text
/opt/itrs
├── geneos
│   ├── 7.12.2
│   │   └── netprobe                  program files, owned by root
│   └── 7.13.0
│       └── netprobe
├── netprobe-current ->  /opt/itrs/geneos/7.13.0/netprobe
├── rpms                              previous RPM packages, kept for rollback (RPM)
└── packages                          previous tar.gz packages, kept for rollback (tar.gz)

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

<a id="bp-endp-6"></a>
>[!TIP]
>**BP-ENDP-6:** Test that each Netprobe restarts automatically after a failure. Record how you installed each endpoint, so that you can upgrade and support it later.

A test before release finds faults while you can still correct them. The record helps the people who upgrade and support the endpoint later.

Do these checks in order before you release the endpoint for use:

* **Service state.** Check that the service is running, that it listens on the correct port and that it starts when the server starts. On Linux, `systemctl status` shows `active (running)` and `enabled`, and `sudo ss -lntp 'sport = :PORT'` shows the Netprobe on the port. On Windows, check the state and the start type of the service.

* **Gateway connections.** From each Gateway host, run `openssl s_client -connect HOST:PORT`. The command must complete the TLS handshake. Then open the [Active Console](../../reference/glossary.md#active-console). It must show the Netprobe as connected to both Gateways, and the Samplers must return data.

* **Automatic restart.** Force the Netprobe process to stop. Wait for the restart delay. The service must start the Netprobe again without help. Avoid `systemctl stop` for this test, because a planned stop does not restart the service.

* **Sampler permissions.** Open each Sampler dataview in the Active Console. No Sampler must report a permission error.

* **Log file.** Check the log directory. The Netprobe must write to a log file whose name includes the port number. After a rollover, check that the log retention method keeps or removes the old files as you planned.

* **SELinux.** On Linux with Security-Enhanced Linux (SELinux) in enforcing mode, search the audit log for denials. The log must show no denials for the Netprobe.

For each endpoint, record this information in a table like this one:

| Item | What to record |
| ---- | -------------- |
| Location | The environment and the host name. |
| Software | The operating system and the Netprobe version. |
| Installation method | The method that you used and the package file name. |
| Service | The service name and the port. |
| Security | The minimum TLS version and the certificate expiry date. |
| Paths | The installation path, the working directory and the log path. |
| Log retention | The log retention method. |
| Service account | The name of the account that runs the service. |
| Gateways | The Gateway addresses. |
| Memory limit | Any memory limit that you set. |
| Deviations | Any agreed deviation from this guide. |

Keep the record with your change records.

## Upgrading and Rolling Back

Do each upgrade in an approved change window. Upgrade one host first. Check that monitoring operates correctly before you upgrade the other hosts.

Before an upgrade, do these tasks. Record the installed version. Make a backup of the configuration. Include the service definition and, on Windows, the registry key. Keep the previous package for a rollback. Then follow the steps for your platform:

* **Linux.** Install the new version in a new directory next to the old version. Check it. Stop the service. Change the link to the new directory. Start the service. To roll back, change the link to the old directory. The next two sections give the commands.

* **Windows.** Run the new installer with the same options as the original installation. Check the settings. Set again any setting that the installer did not keep. To roll back, restore the backed-up folder and the registry key.

### Upgrading and Rolling Back an RPM Installation

Record the state and back up the configuration and the unit file. Stop all the Netprobes, upgrade the package and set the link. Keep the previous RPM in `/opt/itrs/rpms`:

```bash
rpm -qa 'geneos-netprobe*' | tee /tmp/netprobe-before.txt
readlink -f /opt/itrs/netprobe-current | tee -a /tmp/netprobe-before.txt
sudo tar -czf /root/netprobe-config-$(date +%Y%m%d%H%M%S).tgz \
    /etc/geneos/netprobe /etc/systemd/system/netprobe@*
sudo cp geneos-netprobe-standard-<NEW_VERSION>-linux-x64.rpm /opt/itrs/rpms/
sudo systemctl stop 'netprobe@*.service'
sudo dnf upgrade -y /opt/itrs/rpms/geneos-netprobe-standard-<NEW_VERSION>-linux-x64.rpm
sudo ln -sfn /opt/itrs/geneos/<NEW_VERSION>/netprobe /opt/itrs/netprobe-current
# Optional: show the directory that the new package used
# rpm -ql $(rpm -qa 'geneos-netprobe*') | grep 'netprobe.linux_64$'
sudo systemctl start netprobe@7036.service
```

Start every other instance in the same way. Then do the checks in [Verifying the Installation](#verifying-the-installation).

The `dnf upgrade` command removes the directory of the old version. Until you set the link again, `/opt/itrs/netprobe-current` points to a directory that does not exist. You cannot roll back with a link change, because the old directory is gone. To roll back, use `dnf downgrade` with the RPM that you kept. Then set the link to the previous version. This also works from a generic package to the dedicated RHEL 8 package of 7.11.1.

An upgrade does not keep changes in the Java runtime of an older `-jre` version, for example an imported certificate. Make these changes again in the new version.

To keep the old directory, install the new version with `rpm -ivh` instead of `dnf upgrade`. Then set the link. Both versions stay installed, and you can roll back with only a link change. After you accept the upgrade, remove the old version with `rpm -e`. To roll back after `dnf upgrade`, do these steps:

```bash
sudo systemctl stop 'netprobe@*.service'
sudo dnf downgrade -y /opt/itrs/rpms/geneos-netprobe-standard-<PREVIOUS_VERSION>-linux-x64.rpm
sudo ln -sfn /opt/itrs/geneos/<PREVIOUS_VERSION>/netprobe /opt/itrs/netprobe-current
sudo systemctl start netprobe@7036.service
```

If you changed the configuration files during the upgrade, restore them from the backup. Run `sudo systemctl daemon-reload` before you start the service.

A package with a Java runtime and a package without one are different packages. The `dnf upgrade` command cannot change from one form to the other, and `rpm -Uvh` stops with a conflict if the version is the same. To change the form, use one of these methods:

* **Change the form and the version.** Install the new package with `dnf install`. The two packages are installed side by side, because they have different versions. Set the link to the new version. When you accept the change, remove the old package with `dnf remove`.

* **Change the form of the same version.** Stop the Netprobes. Install the new package with `dnf install --allowerasing`. The command removes the old package and installs the new package in the same directory. Then start the Netprobes.

### Upgrading and Rolling Back a `tar.gz` Installation

Unpack and check the new version while the current Netprobe runs. The outage then covers only the stop, the link change and the start:

```bash
readlink -f /opt/itrs/netprobe-current | tee /tmp/netprobe-before.txt
sudo cp geneos-netprobe-standard-<NEW_VERSION>-linux-x64.tar.gz /opt/itrs/packages/
sha256sum /opt/itrs/packages/geneos-netprobe-standard-<NEW_VERSION>-linux-x64.tar.gz
sudo install -d -m 0755 /opt/itrs/geneos/<NEW_VERSION>
sudo tar -xzf /opt/itrs/packages/geneos-netprobe-standard-<NEW_VERSION>-linux-x64.tar.gz \
    -C /opt/itrs/geneos/<NEW_VERSION> --no-same-owner
sudo chown -R root:root /opt/itrs/geneos/<NEW_VERSION>
sudo chmod -R go-w /opt/itrs/geneos/<NEW_VERSION>
sudo restorecon -R /opt/itrs/geneos/<NEW_VERSION>
LD_LIBRARY_PATH=/opt/itrs/geneos/<NEW_VERSION>/netprobe/lib64 \
    ldd /opt/itrs/geneos/<NEW_VERSION>/netprobe/netprobe.linux_64 | grep 'not found'
```

In this layout, the configuration, the certificates, the working directories and the logs are outside the installation directory. Do not copy them. If someone added local files to the old installation directory, copy these files to the new directory. Then switch to the new version:

```bash
sudo systemctl stop 'netprobe@*.service'
sudo ln -sfn /opt/itrs/geneos/<NEW_VERSION>/netprobe /opt/itrs/netprobe-current
sudo systemctl start netprobe@7036.service
```

To roll back, set the link to the previous directory. The file `/tmp/netprobe-before.txt` has its name. Do not remove the previous directory and package until you accept the upgrade. Before you remove a directory, use `readlink -f /opt/itrs/netprobe-current` to check that the link does not point to it.

```bash
sudo systemctl stop 'netprobe@*.service'
sudo ln -sfn /opt/itrs/geneos/<PREVIOUS_VERSION>/netprobe /opt/itrs/netprobe-current
sudo systemctl start netprobe@7036.service
```

If you manage the Netprobe with the `geneos` command, see [Upgrades and Releases](../06-operations/03-upgrades-and-releases.md) for the equivalent commands.

## See Also

The ITRS Geneos documentation has the full details for each platform. Use these pages for the options that this guide does not describe:

* [Quickstart: Linux and other platforms](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/installation/quickstart-linux-and-other-platforms/index.html): the installation steps for Linux and other platforms.

* [Quickstart: Windows](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/installation/quickstart-windows/index.html): the installation steps for Windows.

* [Netprobe variables](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/netprobe-variables/index.html): the full list of variables that you can set.

* [Netprobe memory protection settings](https://docs.itrsgroup.com/docs/geneos/current/collection/netprobe/configuration/netprobe-memory-protection-settings/index.html): the settings that limit memory growth.

* [Secure communications](https://docs.itrsgroup.com/docs/geneos/current/security/secure-communications/ssl_ug/index.html): how to set up TLS for Geneos components.

* [Restrict Gateway hosts](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/restrict-gateway-hosts/index.html): how to limit the Gateways that can connect.

* [Plugins that require root access](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/plug-ins-that-require-root-access/index.html): which plugins need elevated access.

## Source

This guide is based on the *Netprobe Deployment Recommendation* (version 1.2, November 2026), a document by Chinmay Patil, ITRS Professional Services. Chinmay's document is the source of the installation recommendations, settings and checks in this guide. This guide rewrites and extends them.
