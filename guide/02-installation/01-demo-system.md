# Geneos Best Practice Guide - Demo System

>[!NOTE]
>**Audience:** Anyone new to Geneos, and Geneos Administrators and Monitoring Engineers who want a safe place to try changes. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

The fastest way to learn Geneos is to run it. This guide shows how to build a small, separate system on one Linux server, virtual machine or Windows WSL2 session. The build takes a few minutes. It needs no license file and does not affect any other system. Use the demo system as a laboratory. In it you can see what the guides describe, and you can test changes before you make them in a real system.

<a id="bp-demo-1"></a>
>[!TIP]
>**BP-DEMO-1:** Keep a separate demo system. Test every new configuration and every upgrade there before you make the change in production.

## What You Get

The `demo` [profile](./07-profiles.md) in the `geneos` command creates these items. Look for each item when the build ends:

* **Gateway.** A Gateway named `Demo Gateway`. The Gateway starts in the Geneos demo mode, which needs no license.

* **Netprobe.** A [Netprobe](../../reference/glossary.md#netprobe) on the same host. The Netprobe collects data about that host.

* **Web Dashboard.** A Web Dashboard server, to show the data in a browser.

* **Certificates.** A private Certificate Authority (CA) and a certificate for each component. These certificates give the laboratory secure connections from the start, as a real system needs. See [TLS Certificates](../03-security/01-tls-certificates.md).

The Gateway has the ITRS-supplied [Include files](../../reference/glossary.md#include-file) for layers 0 to 3. You can see the layered configuration work on live data. [Monitoring Layers](../04-planning/01-monitoring-layers.md) describes the layers. Connect to the Gateway with the [Active Console](../../reference/glossary.md#active-console) or a web browser.

## What You Need

Make sure that you have these items before you build the system:

* **A host.** A 64-bit x86 Linux server, virtual machine (VM) or Windows Subsystem for Linux 2 (WSL2) session with a few gigabytes of free disk space and normal user access. You do not need `root`, a special account or a specific directory. The default directory is `geneos` in your home directory.

* **The `geneos` program.** Install it first. See [Getting the Tools](../01-introduction/03-getting-the-tools.md).

* **Software source.** Use an [ITRS account](https://www.itrsgroup.com/?register=1) if the host can reach the ITRS download site. If it cannot, use release archives that you downloaded before. See [Preparing the Archives](./04-software-repository.md).

* **Active Console.** Install it on your desktop from the ITRS download site. A Windows ZIP file and versions for Linux and macOS are available.

* **Network access.** Make sure that your desktop can reach the secure port of the Gateway, 7038, and the port of the Web Dashboard, 8443. A WSL2 session normally needs no change. A server or VM can need a firewall rule. See [Host Preparation](./02-host-preparation.md).

## Build It

>[!NOTE]
>**Large downloads and timeouts.** Step 2 downloads the packages from the ITRS site. A download stops if no data arrives for 60 seconds. To allow more time, set `ITRS_DOWNLOAD_TIMEOUT=5m` for the command. See [Preparing the Archives](./04-software-repository.md#preparing-the-archives) for more information.

1. Install the `geneos` program. See [Getting the Tools](../01-introduction/03-getting-the-tools.md).

2. Create the demo system. With an ITRS account, `geneos` downloads the packages that it needs and asks for your password:

    ```bash
    geneos init demo --username youremail@example.com
    ```

    If you have the release archives in a directory, use them instead. The command then uses only that directory. If an archive is missing, the command fails and does not download it:

    ```bash
    geneos init demo --archive /path/to/releases
    ```

    You can give an installation directory as the last argument, for example `/opt/itrs/geneos`. The directory MUST be an absolute path. The `--minimal` option uses the smaller Netprobe package, which is enough for a laboratory. Add `--site NAME` to set a [site name](../05-configuration/06-writing-include-files.md) now. Without this option, the site name is `local`. Use the name that you plan to use in production.

3. Check which components exist and which components run:

    ```bash
    geneos list
    geneos ps
    ```

    The command starts the components, but a start can fail. If a component does not run, start it with `geneos start`. Follow the logs with `geneos logs -f`.

## Connect to It

Open the Active Console, go to *Settings* and *Connections*, and add a connection to the host that runs the Gateway. Use port 7038. The Gateway shows a Managed Entity for the host. Under it, Dataviews show CPU, memory, disks, network and processes.

The private CA that `geneos` made created the certificates. Your desktop does not know this CA. The Active Console can show a warning about an unknown CA. This warning is normal in a laboratory, and you can accept it for this connection. <!-- CHECK: unverified --> The certificate of the CA is in the `tls` directory of the installation. In production, make sure that your own CA is trusted. See [TLS Certificates](../03-security/01-tls-certificates.md).

You can also open the Web Dashboard in a browser, at port 8443 of the same host. If you build with `--insecure`, the ports are 7039 and 8080, and `geneos` makes no certificates. Use `--insecure` only for a test that you delete after use.

## Things to Try

A laboratory is useful only when you use it. These suggestions are in the order that you need them:

* **Walk the layers.** Expand the State Tree and find the Dataviews that come from each layer. Then open the Gateway Setup Editor and find the Include file for each Dataview. See how the `CATEGORY` and `COMPONENT` attributes on the Managed Entity decide what the Gateway applies. See [Entity Attributes](../04-planning/03-entity-attributes.md).

* **Break something.** Stop a monitored process, or fill a test file system. Watch the severity change and move up the State Tree. See [Severities](../04-planning/04-severities.md).

* **Change the configuration.** Add a Managed Entity or an attribute in the setup, and see what changes. Write your own Include file and add it. See [Include Files](../05-configuration/02-include-files.md).

* **Add a second Netprobe.** Use `geneos add netprobe NAME`, then add the Netprobe in the Gateway setup. A demo Gateway accepts only two Netprobes, and it must use the Gateway name `Demo Gateway`.

* **Try the commands.** Do these tasks with no risk: stop, restart and examine components, replace certificates with `geneos tls`, and upgrade a component. See [Operations and Maintenance](../06-operations/01-operations-and-maintenance.md).

## Limits of the Demo

Demo mode is for learning. Avoid using it to monitor a real estate. The Gateway accepts only two Netprobes, and you cannot rename it. Some features are restricted. If you connect a third Netprobe, the Gateway can refuse it. To connect the third Netprobe, first disconnect the second Netprobe. The [Gateway licensing](https://docs.itrsgroup.com/docs/geneos/current/administration/gateway_licensing/index.html) documentation lists the restrictions for your version.

When you need more, build a real system with a license. See [Licensing](./03-licensing.md).

## Starting Again

You can delete a laboratory easily. Stop the components, and delete the installation directory:

```bash
geneos stop
rm -rf ~/geneos
```

<!-- CHECK: unverified -->

If you chose a different directory, delete that directory.

The installation directory is not the only location that `geneos init` writes to. Your user configuration directory, `~/.config/geneos`, holds the `geneos` configuration. This configuration records the location of the installation. The directory also holds the certificate and key files that `init` created. If you keep this directory, the next `geneos init demo` finds the old settings. It can reuse the old CA. To start with no old settings, delete this directory also:

```bash
rm -rf ~/.config/geneos
```

Then run `geneos init demo` again.

If the same account manages other Geneos installations, do not delete the configuration directory. The deletion breaks those installations also. A demo installation is the same as any other installation. After you delete a real installation in this way, you cannot recover it.

## Document Control

| Version | Date       | Author        | Notes           |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-12-09 | Peter Galbavy | Initial version |
