# Geneos Best Practice Guide - Monitoring Coverage with GDNA

>[!NOTE]
>**Audience:** Geneos Administrators, with System Administrators who provide the server and the network access. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

[Monitoring Health](./03-self-monitoring.md) checks that the Geneos components work. It cannot show you a server that has no monitoring at all. The Geneos Dynamic Netprobe Analysis (GDNA) tool fills this gap. It reports which servers are monitored, how much, and which servers are not. This guide explains what GDNA does, what it needs, and how to install it.

>[!NOTE]
>**The city comparison.** A city checks that each smoke detector works. It must also check that every building has a smoke detector. GDNA is the survey of buildings. Monitoring Health is the test of the detectors.

## What GDNA Is For

<a id="bp-gdna-1"></a>
>[!TIP]
>**BP-GDNA-1:** Run GDNA against every Licence Daemon in your estate, and review the missing coverage at a regular time. Give one person the task to close each gap.

A gap in coverage is a server that Geneos does not watch, or watches only a little. It is silent, so nobody sees it until a failure that Geneos could have caught goes unnoticed. A regular review of the gaps turns a silent risk into a list of tasks.

GDNA does these things:

* **Measures coverage.** It shows which plug-ins run on each server, and compares them with a coverage policy.

* **Finds the gaps.** The Missing Coverage view lists the servers that do not meet the policy.

* **Shows the estate.** It lists the Gateways, the servers, the plug-ins, the operating systems and the versions of the Gateways and Netprobes.

* **Reports.** It publishes dashboards and Dataviews on a Gateway, and it can send a spreadsheet by email on a schedule.

* **Supports groups.** You can group Gateways, servers and plug-ins, for example by region or by line of business, and see the coverage of each group.

GDNA measures coverage from the licence data of the Licence Daemon. The Licence Daemon records which plug-ins are in use and where, even when your licence allows an unlimited number. GDNA needs no software on the monitored servers.

>[!NOTE]
>GDNA shows that a plug-in runs on a server. It does not show that the thresholds and the alerts are right. Use it to find the servers with no monitoring, and use your own review for the quality of the monitoring.

## How GDNA Works

GDNA is a program, `gdna`, that collects live data from one or more Licence Daemons, changes it, and saves it in a SQLite database. It then makes reports from the database. This is an extract, transform and load pipeline. The data goes to a Netprobe, and from there to a Gateway, where the dashboards and the Dataviews show it.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  L["Licence Daemons"]
  G["gdna program<br/>SQLite database"]
  N["Netprobe<br/>(API plug-in)"]
  GW["Gateway"]
  W["Web Dashboard Server<br/>or Active Console"]
  E["Email<br/>(spreadsheet)"]
  L -->|"7041"| G
  G --> N --> GW --> W
  G -.->|"SMTP"| E
```

The unit of coverage is the **server**, and not the Netprobe. A server has a host ID. For a Windows server, GDNA uses the MAC address of the main network interface. One server often has several Netprobes, with different access rights or for different Gateways. GDNA joins them, so that you see how well the server is monitored in total, even across many Gateways.

### Coverage Layers

GDNA uses the monitoring layers of this guide. It uses Layers 1 to 3 and the plug-ins in the licence data:

| Layer | Plug-ins |
| ----- | -------- |
| Layer 1 | `cpu`, `disk`, `hardware`, `network` |
| Layer 1 Optional | `deviceio`, `ipc`, `top`, `unix-users`, `winapps`, `win-cluster`, `win-services`, `wmi`, `wts-licenses`, `wts-processes`, `wts-sessions`, `wts-summary` |
| Layer 2 | `fkm`, `processes` |
| Layer 3 | All other plug-ins |

These plug-ins are close to the ones that the supplied [Layer 1](../04-planning/01-monitoring-layers.md#layer-1---infrastructure) and [Layer 2](../04-planning/01-monitoring-layers.md#layer-2---application-baseline) Include files use, with one difference that the note below describes. A server that has the Layer 1 and Layer 2 Types attached has full coverage in these layers. You can change the lists of plug-ins, but the supplied dashboards then show wrong or incomplete data. A plug-in must not be in more than one list.

>[!NOTE]
>**The `win-services` plug-in.** At the time of writing, the best practice Layer 2 Include file, `itrs.layer2.programs-and-logs.xml`, includes the Windows Services Sampler, which uses the `win-services` plug-in. GDNA does not count `win-services` as Layer 2. It lists the plug-in under Layer 1 Optional. A Windows server can therefore have the full best practice baseline and still show a gap in the Layer 2 coverage of GDNA. This is likely to change in a future version of GDNA. Until then, take this difference into account when you read the coverage of Windows servers.

### Dashboards and Views

GDNA supplies three dashboards:

* **Monitoring Coverage.** An overview of the Gateways, the servers that they monitor, and the use of plug-ins in the three layers.

* **Plugin Utilization.** For each plug-in, the number of instances and the number of servers that run it.

* **Version Summary.** The versions of the servers, the Netprobes and the Gateways. This needs Geneos release 7 or later.

The Gateway also shows Dataviews with more detail. The most useful is **Missing Coverage**, which lists the servers with incomplete coverage. The optional Gateway Overview and Gateway Detail views show the servers of each Gateway. See [REPORTS.md](https://github.com/ITRS-Group/cordial/blob/main/gdna/REPORTS.md) for the full list of reports.

### Filters and Groups

You can limit and arrange the data with filters. They apply in this order: includes, excludes, groupings and allocations. Includes and excludes work on Gateways, servers, plug-ins, host IDs and Licence Daemon sources. Groupings work on Gateways, servers and plug-ins. Use a pattern, such as `*PROD*`, or a name. Keep the filter file with your other configuration. The `gdna` program has commands to add and remove filters, and the Include file gives matching commands in the Active Console. See [FILTERS.md](https://github.com/ITRS-Group/cordial/blob/main/gdna/FILTERS.md).

### Email Reports

GDNA can send an email with a summary and a spreadsheet of the report data. Set the schedule and the mail server in the configuration. By default, the spreadsheet scrambles the server names, the host IDs and some other data, to protect sensitive identifiers. Change this only if the readers of the email may see this data.

## Prerequisites

<a id="bp-gdna-2"></a>
>[!TIP]
>**BP-GDNA-2:** Prepare the Licence Daemon before you install GDNA. Start it with the detailed report option, and, for release 7.8.0 or later, give it the public key of GDNA.

Without the detailed report, the Licence Daemon gives GDNA no data. Without the key, a Licence Daemon of release 7.8.0 or later refuses its requests. Both are easy to set and hard to find when they are missing.

Check these items before you start:

| Need | Detail |
| ---- | ------ |
| Access to the Licence Daemon | GDNA must reach the port of each Licence Daemon, normally `7041`, over HTTP or HTTPS. Ask for a firewall change if needed. |
| Detailed reports | The Licence Daemon must run with `-report detail`. This applies to releases after 5.7.0. |
| A key pair | For Licence Daemon release 7.8.0 or later, GDNA must authenticate with a private key. The Licence Daemon holds the matching public key. |
| Release 7.0.0 or later | Use a Licence Daemon of release 7.0.0 or later for the operating system and Netprobe versions. Use Gateways of release 7.0.0 or later for more data about the Gateways. |
| A Gateway and a Netprobe | GDNA publishes to a Netprobe that has the API plug-in, and so to a Gateway. The Docker image has its own. For a standalone installation, you need a Gateway, and licenses for one `api` Sampler and one `process` Sampler. |
| A place to show the dashboards | A Web Dashboard Server connected to the Gateway, or an Active Console of a recent release. |
| The `geneos` command | The instructions use it to manage the components. |
| Docker | For the Docker method, `docker-ce` on a Linux server, and an account for the ITRS Docker registry. The tested release is `docker-ce` 29.2.1 on amd64. |

If the GDNA server can read the Licence Daemon reporting directory, for example by a file share, GDNA can read the summary files instead. A Licence Daemon after release 6.7.0 writes them every six hours.

### Prepare the Licence Daemon

Do these steps on the Licence Daemon server. The restart does not affect your Gateways, because they keep their licence tokens while the daemon is away.

1. **Check the options.** Look for `-report detail` in the options of the Licence Daemon:

    ```bash
    geneos show licd | grep options
    ```

2. **Add the option if it is missing.** Then restart the daemon:

    ```bash
    geneos set licd options+="-report detail"
    geneos restart licd
    ```

3. **Create a key pair for GDNA.** For release 7.8.0 or later, create an RSA private key. Keep it secret. One key can serve many GDNA installations. Save it with the default name, `gdna-private-key.pem`, in the `geneos` directory of your user configuration directory, which is `~/.config/geneos`:

    ```bash
    mkdir -p ~/.config/geneos
    geneos tls create -K -k rsa -D - > ~/.config/geneos/gdna-private-key.pem
    chmod 600 ~/.config/geneos/gdna-private-key.pem
    ```

4. **Extract the public key.** Do this where the private key is. The `gdna pubkey` command looks for the key in the `licd-private-key` setting of the GDNA configuration. If the setting is empty, it uses the default file, `~/.config/geneos/gdna-private-key.pem`:

    ```bash
    gdna pubkey -o gdna.pub
    ```

    If GDNA is already installed, and its key is in a different place, set the path in the `gdna.licd-private-key` setting of its configuration file. The command then uses that key. The path can start with `~/`:

    ```yaml
    gdna:
      licd-private-key: ~/keys/gdna-private-key.pem
    ```

5. **Give the public key to the Licence Daemon.** Copy `gdna.pub` to the Licence Daemon server. Then run these commands. Use single quotes on the second command, so that the shell does not expand the variable:

    ```bash
    geneos import licd gdna.pub
    geneos set licd options+=' -jwt-public-key ${config:home}/gdna.pub'
    geneos restart licd
    ```

Repeat the steps for each Licence Daemon that GDNA must read.

## Install GDNA

<a id="bp-gdna-3"></a>
>[!TIP]
>**BP-GDNA-3:** Run GDNA on a server that is not one of the production Gateway servers, and connect it to the Health Gateway. Install it with Docker if you can. Test each step by hand before you run it as a service.

GDNA is a monitoring tool for the estate, like the Health Gateway. If it runs with the production Gateways, a fault in them can stop the coverage reports too. Docker gives a self-contained installation, with its own Gateway, Netprobe and Web Server, that is easy to start and to upgrade.

### With Docker

The Docker image holds `gdna`, a Netprobe, a Gateway and a Web Dashboard Server.

1. **Create the compose file.** Start with the template in [INSTALL.md](https://github.com/ITRS-Group/cordial/blob/main/gdna/INSTALL.md). Set at least the host name of the Licence Daemon, and the path of the private key. Add the other Licence Daemons to the list of sources:

    ```yaml
    configs:
      gdna.yaml:
        content: |
          gdna:
            licd-sources:
              - "https://LICDHOST:7041"
            licd-private-key: /run/secrets/private-key.pem
            licd-skip-verify: true
          db:
            file: ~/gdna/gdna.sqlite
    ```

2. **Log in to the ITRS registry.**

    ```bash
    docker login docker.itrsgroup.com -u username@example.com
    ```

3. **Run it in the foreground the first time.** Read the output for errors, such as a refused connection to a Licence Daemon:

    ```bash
    docker compose up
    ```

4. **Run it in the background** when it works:

    ```bash
    docker compose up -d
    ```

The Web Dashboard Server listens on port `8443`. The dashboards are at `https://HOSTNAME:8443/?fullscreen#WebDashboard:Monitoring%20Coverage`, and the same address with `Plugin%20Utilization` or `Version%20Summary`.

>[!WARNING]
>The Gateway in the container has no authentication, except a read-only account for the dashboards with a fixed password. Every other connection has full access. Do not publish the Gateway port, `8100`, unless you need it, and then restrict the network access to it. Change the account password first. Also use `licd-skip-verify` only while the Licence Daemon uses certificates that GDNA cannot verify.

To change the configuration, edit the compose file and run `docker compose up -d --force-recreate`.

### Without Docker

Use this method when Docker is not available. You use your own Gateway, Netprobe and dashboards.

1. **Get the files.** Download the Cordial release archive. You need `bin/gdna`, the example configuration `gdna.example.yaml`, the dashboard files `gdna/*.adb`, and the Gateway Include file `gdna.include.xml`. Copy `gdna` to a directory in the path of the user:

    ```bash
    tar xf cordial-VERSION.tar.gz
    cp cordial-VERSION/bin/gdna ${HOME}/bin/
    ```

2. **Add a Netprobe.** The Include file expects a secure Netprobe named `gdna` on the Gateway server, on port `8101`:

    ```bash
    geneos add netprobe GDNA --port 8101 --start
    ```

3. **Add the Include file to the Gateway.** The file defines a Probe and a Managed Entity, so it is a local file for this Gateway. Copy it to the Include directory of the Gateway, and add it with a unique priority. See [Include Files](../05-configuration/02-include-files.md#choosing-priorities):

    ```bash
    cp gdna.include.xml /opt/itrs/geneos/gateway/includes/
    geneos set gateway NAME -i 300:../../includes/gdna.include.xml
    ```

    <!-- CHECK: the INSTALL.md of GDNA copies the file with geneos import to a shared directory. Confirm the target directory and the priority 300 for your installation. -->

    Validate and save the setup, and check that the file loads without a clash.

4. **Set the program path.** The Include file runs `gdna` from the Gateway with a variable, `GDNA_PATH`. If `gdna` is not in the path of the Gateway user, set the variable in the Operating Environment of the Gateway.

5. **Write the configuration.** Put `gdna.yaml` in the configuration directory of the user, `~/.config/geneos`, or in the working directory. Use the private key from the previous section:

    ```yaml
    gdna:
      licd-sources:
        - "https://LICDHOST:7041"
      licd-skip-verify: true
      licd-private-key: ~/.config/geneos/gdna-private-key.pem
    ```

6. **Test each step.** Run each command, with the log on the screen, and fix any error before the next one. The first run tries a secure and an insecure connection to a Licence Daemon on `localhost`, and one of them always fails. This is normal until you set the source.

    ```bash
    gdna fetch -l -
    gdna report -l -
    gdna email -l -
    ```

    The `fetch` command reads the licence data. The `report` command publishes the Dataviews, which you must see in the `GDNA` Managed Entity. Use the `email` command only if you set up email.

7. **Run it in the background.** The `--on-start` option runs a first cycle at once:

    ```bash
    gdna start --daemon --on-start
    ```

    The program writes a PID file, so the other commands can find it: `gdna status`, `gdna reload`, `gdna restart` and `gdna stop`. To start it when the server starts, use a `systemd` unit or this entry in `cron`:

    ```text
    @reboot (cd /path/to/gdna/working/directory; gdna start --daemon --on-start)
    ```

8. **Load the dashboards.** Import the `.adb` files into your Active Console, with **File** and **Import**. Use a recent Active Console, because the file format changes. The dashboards filter on the Managed Entity attribute `DASHBOARD`, with the default value `PROD`. If your Gateway uses a different value, for example for a second GDNA, change the value in the dashboards first. See the next section.

### Change the Dashboard Attribute

Use the `geneos adb edit` command to change the value of `DASHBOARD` in the dashboard files. It works on the files, so you can repeat it in a script when a new version of the dashboards arrives:

```bash
mkdir -p dev-dashboards
geneos adb edit --attribute replace:DASHBOARD=DEV --output dev-dashboards \
    monitoring-coverage-PROD.adb \
    plugin-utilization-PROD.adb \
    versions-summary-PROD.adb
```

The command writes the changed files to the output directory, and reports how many links and paths it changed. Add `--verbose` to see each change. Without `--output`, it renames each original file with a timestamp, and writes the changed file in its place. It keeps the Gateway, Probe, Managed Entity and Type names, and the startup data. Import the changed files, and look at each dashboard before you use it. Then export or load them into the Web Dashboard Server.

As an alternative, use **Tools** and **Refactor Paths** in the Active Console, with a replacement of the `DASHBOARD` attribute in the path editor. The [GDNA documentation](https://github.com/ITRS-Group/cordial/blob/main/gdna/README.md#dashboard-configuration) has the steps. Export the changed dashboards for the Web Dashboard Server.

The default schedule collects and reports every 15 minutes. The `GDNA Process` Dataview checks that the `gdna` process runs. If it stops, the dashboards show `DISCONNECTED`, so that nobody reads old data as if it were current.

## Using GDNA Well

* **Put it on the Health Gateway.** Connect GDNA to the Health Gateway, as [Monitoring Health](./03-self-monitoring.md) describes, so that it does not depend on the Gateways that it reports on.

* **Alert on its own health.** Raise an alert when the `GDNA Process` Dataview shows no process, and when the licence data is old. A coverage report that has stopped looks like a report with no gaps.

* **Set a coverage policy.** Decide what coverage each class of server must have, and use the layers to say it. The default policy needs the Layer 1 plug-ins on every server, and Layer 2 where an application runs.

* **Use groups.** Group the servers and the Gateways by region, line of business or owner. Give each owner the Missing Coverage list for their group.

* **Review on a schedule.** Look at the missing coverage each week or each month, depending on how fast your estate changes, and record the gaps that you close.

* **Keep the key safe.** The private key lets a program read the licence reports of your Licence Daemons. Store it with the permissions of a secret, and give the public key only to the Licence Daemons.

## Related Guides

* [Monitoring Health](./03-self-monitoring.md): how to monitor the Geneos components themselves.

* [Monitoring Layers](../04-planning/01-monitoring-layers.md): the layers that GDNA uses for its coverage policy.

* [Licensing](../02-installation/03-licensing.md): where to run the Licence Daemon that GDNA reads.

* [GDNA in the Cordial repository](https://github.com/ITRS-Group/cordial/tree/main/gdna): the complete installation guide, the reports and the filters.

## Document Control

| Version | Date       | Author        | Notes         |
| ------- | ---------- | ------------- | ------------- |
| 0.1     | 2026-12-09 | Peter Galbavy | First draft   |
