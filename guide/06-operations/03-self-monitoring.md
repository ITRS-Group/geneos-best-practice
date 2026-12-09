# Geneos Best Practice Guide - Monitoring Health

>[!NOTE]
>**Audience:** Geneos Administrators, with System Administrators who provide the servers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Monitoring Health (previously Monitor-Of-The-Monitors, or MOTM) monitors the health of the monitoring estate, starting with Geneos itself. A failure in the monitoring can do as much harm as the failure that it hides. A Gateway that has stopped raises no alert, and a Netprobe that is not connected shows no problem. This guide explains how to watch for these faults, using the supplied `health-gateway` and `health-agent` profiles and the `itrs.layer3.geneos.xml` Include file.

>[!NOTE]
>**The city comparison.** A smoke detector with an empty battery looks the same as a smoke detector with nothing to report. In both cases the control room hears nothing. For important buildings, staff check the sensors and treat a missing signal as an alarm.

The absence of monitoring is an event. Check that components are running and reachable at all times.

## Watch the Monitoring from Outside

<a id="bp-mh-1"></a>
>[!TIP]
>**BP-MH-1:** Monitor Geneos with a separate Health Gateway, on a different server from the Gateways that it watches. Use at least two independent Health Gateways, each with its own agents, and place them on different servers.

A Gateway cannot report its own failure. If the Gateway stops, or its server stops, no component of that Gateway is left to say so. A separate Gateway, with its own server and its own agents, is still working and can raise the alert.

The design has these parts:

* **Production Gateways.** The Gateways, Netprobes and other components that monitor your estate.

* **Health agents.** A [Self-Announcing Netprobe](../../reference/glossary.md#self-announcing-netprobe) on each Geneos server. The `health-agent` profile builds it from the Geneos instances that are installed on that server. It sends the status of each instance to a Health Gateway.

* **Health Gateways.** Gateways that receive the reports. The `health-gateway` profile builds one, with the supplied Include files for the layers 0 to 3.

* **A second, parallel Health Gateway.** A second Health Gateway has its own agents. A fault in one Health Gateway, or in its agents, does not stop all health monitoring.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  subgraph Prod["Production servers"]
    G["Gateways, Netprobes,<br/>Licence Daemon"]
    A1["Health agent A"]
    A2["Health agent B"]
  end
  subgraph H1["Health server 1"]
    HG1["Health Gateway 1"]
  end
  subgraph H2["Health server 2"]
    HG2["Health Gateway 2"]
  end
  A1 --> HG1
  A2 --> HG2
  HG1 <-.->|"monitor each other"| HG2
  G -.- A1
  G -.- A2
```

<!-- CHECK: two health agents on one server. The supplied health-agent profile names the agent after the host, so a second agent needs its own name, port and Gateway list. Confirm how to build the second agent from the profile. -->

Use these points when you plan the Health Gateways:

* **Different servers.** Put the Health Gateways on servers that the production Gateways do not use. Prefer different data centers or zones. A fault that stops the production servers must not stop the Health Gateways.

* **Light load.** A Health Gateway monitors a small number of items for each server, so a small server is usually enough. Size it for the number of Geneos components that it watches.

* **Separate alert path.** Send the alerts of a Health Gateway by a route that does not depend on the production Gateways. An alert that must pass through a failed Gateway is not sent.

* **Watch the watchers.** Make the Health Gateways monitor each other. Also add one check outside Geneos, for example a service check in another tool. This check raises an alert if both Health Gateways stop.

## Avoid Ignoring Inaccessible Agents

<a id="bp-mh-2"></a>
>[!TIP]
>**BP-MH-2:** Treat every Netprobe that is not connected as an alert. Avoid hiding it, snoozing it for a long time, or letting the Gateway forget it. Keep a list of the agents that you expect, and alert on any that are missing.

An agent that you cannot reach is not monitoring its server. If you ignore it, a whole server can be without monitoring for months and no one knows. Each missing agent is a gap in the coverage, and the gap is the most dangerous when it is quiet.

The foundation Include file, `itrs.layer0.foundation.xml`, has rules for this. Keep them and act on them:

* **Probes down.** The `probesDown` rule raises a warning when any Netprobe is down, and escalates after 30 samples. It has no rate test, so a falling count never hides a Netprobe that is still down.

* **Connection state.** The `connectionState` rule shows which Netprobe is affected. It is not `Up` for the Netprobe that has a problem.

* **Sampling status.** The `samplingStatus` rule raises an alert when a sampler reports a problem, because such a sampler does not collect reliable data.

* **Empty Netprobes.** The `managedEntityCount` rule raises an alert for a Netprobe or a sampler that has no Managed Entities. It monitors nothing, which is usually a configuration error.

A Self-Announcing Netprobe needs special care. The Gateway has no entry for it in advance, so it has no earlier record to show that the Netprobe is missing. The foundation Include file sets `disconnectedProbeTimeout` to 3600 seconds. <!-- CHECK: confirm that after this time the Gateway removes the disconnected probe and its alerts. --> After this time the Gateway can stop showing a Netprobe that has gone, and the problem disappears with it. Use these actions to keep the coverage:

* **Expect the agents.** Keep an inventory of the servers that must have an agent, such as your configuration database. Give the list to the Gateway as expected rows, so that a missing agent is an alert and not an absent row. The next section shows how.

* **Configure important servers in advance.** For a server that must always be monitored, use a standard Netprobe or a Floating Netprobe. The Gateway then has an entry for it and shows a problem when it is not connected. See [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md).

* **Avoid snoozes and suppression.** If you must snooze an alert for a Netprobe, set a short time and record the reason. The foundation Include file has a rule that warns about snoozes that last for more than a week.

* **Find servers with no agent.** A server that never had an agent is not in any list that the Gateway holds. The Geneos Dynamic Netprobe Analysis (GDNA) tool reads the licence data of the Licence Daemon and shows the servers with missing or incomplete coverage. See [Monitoring Coverage with GDNA](./04-gdna.md).

* **Find the cause.** An agent can be unreachable because of the server, the network, a firewall rule, an expired certificate or a stopped process. Check each of these causes. The Layer 3 [certificate](../03-security/01-tls-certificates.md) checks give warning before a certificate expires.

### Expect the Agents with Expect Rows

An Expect Rows setting tells a sampler which rows must be in a dataview. The Gateway adds an `Availability` column that shows `present` or `absent` for each expected row. A rule can then raise an alert for each row that is absent. Without it, a row that never arrives, or that disappears, gives no alert, because there is nothing to evaluate.

The Gateway shows its Netprobes in the `Netprobes` view of its own self-monitoring Managed Entity, `<Gateway name> Info`. The `Gateway-probeData` plug-in creates the view, with a row for each Netprobe. Use these steps to give it the list of Netprobes that you expect:

1. **Make a variable for the list.** Put a list of strings in the Operating Environment variables of your site file. Use the names of the Netprobes as the Gateway shows them. Keep one list for each Gateway, or for each group of Gateways:

    ```xml
    <environment name="Layer 0 - Foundation Local">
        <var name="EXPECTED_PROBES">
            <stringList>
                <string>app-server-01</string>
                <string>app-server-02</string>
                <string>db-server-01</string>
            </stringList>
        </var>
    </environment>
    ```

2. **Define a sampler for the view.** Name it `Netprobes`, because the view takes the name of your sampler. Use the same plug-in as the default sampler, and give the list to `expectRows`:

    ```xml
    <sampler name="Netprobes">
        <expectRows>
            <var ref="EXPECTED_PROBES"/>
        </expectRows>
        <plugin>
            <Gateway-probeData/>
        </plugin>
    </sampler>
    ```

3. **Override the default sampler.** In the Operating Environment, use a Gateway sampler override. This replaces the default Netprobes sampler with your sampler. Under `operatingEnvironment`, `selfMonitoring`, add a `gatewaySamplerOverride`. For `what`, choose `Netprobes`, and for `how`, choose your sampler:

    ```xml
    <gatewaySamplerOverride>
        <what>Netprobes</what>
        <how>
            <sampler ref="Netprobes"/>
        </how>
    </gatewaySamplerOverride>
    ```

    The sampler that you choose must use the same Gateway plug-in as the sampler that it replaces. The view has one row for each Netprobe that is connected, named after the Probe. An expected Netprobe that is not connected shows as an extra row with `Availability` set to `absent`. A Netprobe that is connected and expected shows `present`. The row for the Gateway itself, which is not in your list, has no value in `Availability`. This is the same method that the foundation Include file uses for its `Entities` sampler.

4. **Add a rule for the result.** Raise a severity when `Availability` is `absent`. Put the rule in your site file, next to the foundation rules.

>[!NOTE]
>The Layer 1 Include file uses the same method for disks. Set `EXPECTED_PARTITIONS` to the list of partitions that must always be present, and the Disk view then shows a row for each of them. Use this method for any view where a missing row is a problem, such as a log file, a process or a mount point.

If the Gateway cannot show the missing agents in this way, compare the list of expected servers with the Netprobes that are connected, outside the Gateway, and raise the alert from that check. For example, use a script that reads the inventory and the output of the `geneos` command or the REST output of the Gateway.

## Monitor the Gateway Process and the Server

<a id="bp-mh-3"></a>
>[!TIP]
>**BP-MH-3:** Monitor each Gateway as a process and as a server. Check the CPU and memory of the Gateway process, the CPU, memory, disk and network of the server, and the load statistics of the Gateway.

A Gateway that is running can still be unhealthy. A Gateway that uses too much CPU or memory, or that runs on a server with a full disk, does not process data in time. Its alerts are late or missing, and the pair or the system can fail without a warning.

Cover these areas:

* **The server.** Attach the `Layer 1 - Server Health` Type to the Managed Entity of each Geneos server. It samples CPU, memory, swap, disk and network, and has rules for them. The `health-agent` profile does this for you. See [Monitoring Layers](../04-planning/01-monitoring-layers.md).

* **The process.** The `health-agent` profile creates a Managed Entity for each Geneos component instance. It uses the Layer 2 `Processes` sampler, and the `processInstances` rule checks that the process runs, with the expected number of instances. These rules check that the process exists. They do not check its CPU or memory. <!-- CHECK: confirm the cpu and memory columns of the processes plug-in, and add the thresholds as rules in the site file. --> Add rules for the CPU and memory columns of the Gateway process to your site file.

* **The logs.** The `Layer 3 - Geneos Component` Type adds the log and the console log of each component to the Layer 2 `Logs` sampler. Errors and warnings in a Gateway log are often the first sign of a problem.

* **The Gateway load.** The `Layer 3 - Geneos Gateway Load` Type reads the Gateway statistics file. It shows the load by component, connection, rule, database logging and Gateway SQL. The `Data Freshness` rule shows when the statistics stop updating, and the Data Quality sampler shows the age of data. Start the Gateway with `-stats` so that the file exists. The `health-gateway` profile does this.

* **The latency of the data.** The `maxDataAge` rule raises an alert when the data that reaches the Gateway becomes old. Slow Netprobes and network delays cause this.

* **Open files and sockets.** The `Leaking Files and Sockets` rule shows steady growth in open files or sockets. A process that runs out of descriptors stops working.

>[!NOTE]
>The load samplers can use many resources on a very large Gateway. If the Gateway slows, increase the sample intervals of the load samplers.

## Watch the Health of the Gateway Itself

<a id="bp-mh-4"></a>
>[!TIP]
>**BP-MH-4:** Act on the Gateway self-monitoring alerts for the license, the hot standby pair, the database connection and the connections to other systems. Avoid removing or lowering them.

The Gateway reports on its own state in the foundation Include file. These items fail quietly and have a large effect:

* **Licence.** The `connected`, `licenceDaysRemaining` and `gracePeriodRemaining` rules warn before the license ends. If the Gateway loses its [Licence Daemon](../02-installation/03-licensing.md), it enters a grace period and later stops monitoring.

* **Hot standby.** A Gateway that is the secondary means that a failover happened. A pair that is not connected has no protection. See [Hot Standby Gateways](../05-configuration/08-hot-standby.md).

* **Database.** The `databaseConnectionStatus` rule and the `cacheFiles` rule show a logging database that is not available. Cache files accumulate on disk until the database returns.

* **Import and export.** The `connectionStatus` rule and the `conflictingProbes` rule show a broken link between Gateways, or a Netprobe that reaches a Gateway by two routes.

* **ITRS Analytics.** The connection and dropped message rules show data that does not reach ITRS Analytics.

* **Certificates and software.** The Layer 3 Instances Type reports certificates that are invalid or that expire in 30 or 7 days. It reports instances that do not use TLS, instances that run an old version, and a mixed version after an upgrade that was not completed.

## Install and Maintain the Health Monitoring

<a id="bp-mh-5"></a>
>[!TIP]
>**BP-MH-5:** Deploy the Health Gateways and agents with the supplied profiles, from a profiles file under version control. Rebuild the agent profile each time that you add or remove a Geneos instance on a server.

The `health-agent` profile builds its configuration from the components that are installed on the server. If you add a Gateway to a server and you do not rebuild the profile, the new Gateway has no monitoring, and nobody notices. A profile in version control makes the result the same on every server. See [Profiles](../02-installation/07-profiles.md).

Use the profiles in this way:

1. Build each Health Gateway on its own server, with the `health-gateway` profile:

    ```bash
    geneos init health-gateway /opt/itrs/geneos --site acme
    ```

2. Deploy a health agent on each server that has Geneos components. Give the Health Gateways to connect to:

    ```bash
    geneos deploy profile health-agent -g HEALTH1:7038
    ```

3. Rebuild the profile when the components on a server change:

    ```bash
    geneos rebuild profile health-agent
    ```

4. Check that every server reports. Compare the list of agents on the Health Gateway with your inventory, as BP-MH-2 describes.

The agent needs the `geneos` command on its server, because the Layer 3 samplers run it to list the instances, certificates and releases. Install it as [Getting the Tools](../01-introduction/03-getting-the-tools.md) describes.

## Related Guides

* [Monitoring Coverage with GDNA](./04-gdna.md): how to find the servers that Geneos does not monitor.

* [Monitoring Layers](../04-planning/01-monitoring-layers.md): the layers that the Health Gateway uses.

* [Profiles](../02-installation/07-profiles.md): how the supplied profiles work.

* [Hot Standby Gateways](../05-configuration/08-hot-standby.md): how to protect a Gateway from a server fault.

* [Licensing](../02-installation/03-licensing.md): where to run the Licence Daemon.

* [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md): how an agent joins a Gateway.

* [TLS Certificates](../03-security/01-tls-certificates.md): how to keep the certificates valid.

## Document Control

| Version | Date       | Author        | Notes         |
| ------- | ---------- | ------------- | ------------- |
| 0.2     | 2026-12-09 | Peter Galbavy | Rewritten with the Health profiles and the Layer 3 Include file |
