# Geneos Best Practice Guide - Monitoring Layers

>[!NOTE]
>**Audience:** Monitoring Engineers and Geneos Administrators planning what to monitor. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Monitoring Layers describe the scope and depth of monitoring in your organization. They go from the monitoring platform and infrastructure, through applications, to end-to-end services and business activity. Each layer focuses on a different aspect of the monitored systems and activities. The supplied [Include files](../../reference/glossary.md#include-file) cover Layers 0 to 3, with the main emphasis on Layers 1 and 2. Layers 4 and 5 are design guidance that you build for yourself.

>[!NOTE]
>**The city comparison.** In city terms, Layer 1 is the utilities. Layer 2 is the services that every building has, whatever its use, such as fire alarms, heating and lifts. Layer 3 is what is specific to one building, for example what a hospital ward needs compared with an office floor. Layer 4 follows something that crosses many buildings, such as a delivery from a warehouse to a front door.

## The Layers

Each layer builds on the layers below it. You can trust a layer only if the layers beneath it are healthy. [Figure 5](#figure-5) shows the layers.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "system-ui, -apple-system, Segoe UI, sans-serif", "fontSize": "14px"}}}%%
block-beta
  columns 1
  L5["Layer 5 - Business Activity: what the business is doing"]
  L4["Layer 4 - End-to-End: services across applications"]
  L3["Layer 3 - Applications: each application"]
  L2["Layer 2 - Application Baseline: logs, processes, databases"]
  L1["Layer 1 - Infrastructure: servers, network, storage"]
  L0["Layer 0 - Foundation: baseline Gateway configuration"]
  classDef top fill:#e5e7eb,stroke:#9ca3af,color:#111827
  classDef mid fill:#dbeafe,stroke:#60a5fa,color:#111827
  classDef base fill:#dcfce7,stroke:#4ade80,color:#111827
  class L5,L4,L3 top
  class L2 mid
  class L1,L0 base
```

<a id="figure-5"></a>**Figure 5.** The monitoring layers, from the foundation to business activity.

The green layers are the platform and the infrastructure. The blue layer is the baseline that every application shares. The grey layers are specific to the applications, services and business of your organization.

| Layer                    | Scope                                                             | Supplied Include Files                                                      |
| ------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0 - Foundation           | The Gateway itself: settings, self-monitoring, validation         | `itrs.layer0.foundation.xml`, `config.layer0.authentication.xml` (template) |
| 1 - Infrastructure       | Servers, network devices and storage                              | `itrs.layer1.server-health.xml`                                             |
| 2 - Application Baseline | What every application needs: logs, processes, databases          | `itrs.layer2.programs-and-logs.xml`, `itrs.layer2.database-health.xml`      |
| 3 - Applications         | Monitoring specific to one application                            | `itrs.layer3.geneos.xml` (for Geneos itself)                                |
| 4 - End-to-End           | A service as it crosses applications and infrastructure           | None                                                                        |
| 5 - Business Activity    | The business transactions and outcomes that the technology serves | None                                                                        |

Layer numbers are not file versions or Include file priorities.

## Using the Layers

The layers are a planning tool and a configuration structure. If you use them consistently, they give four benefits. Apply them in this order when you plan a new environment:

* **Monitor each thing once, at the lowest layer where it belongs.** CPU on a server is a Layer 1 matter, even if the application is the item that suffers. If you monitor the same thing again at a higher layer, one cause gives two alerts.

* **Find where a problem is.** If a Layer 3 check fails and Layers 0 to 2 are healthy, the problem is in the application. If a Layer 1 check fails, the higher-layer alerts on the same host are probably symptoms. Operators can look down the layers to find the cause. See [Severities](../01-getting-started/03-severities.md) for why one cause must not raise a `critical` at every layer.

* **Build upwards.** Configure Layers 0 to 2 in a new environment before you add the first application. Each new application then adds only its own Layer 3 content.

* **Divide the work.** The lower layers are standard and shared, so you can supply and maintain them centrally. The upper layers need knowledge of the application, service or business. Give their ownership to the people who have that knowledge.

### How the Layers Map to Configuration

The names of the supplied Include files show the layer. Use this list to find the file type that you must edit and the file type that you must leave alone:

* **Functional file.** A functional Include file, `itrs.layerN.NAME.xml`, is read-only, and an update replaces it. Do not edit it.

* **Site file.** A site file, `<site>-config.layerN.NAME.xml`, is created from a template and an update never overwrites it. It holds your own settings, Managed Entity Groups and overrides.

* **Types.** Types have matching names, for example `Layer 1 - Server Health` and `Layer 2 - Application Baseline`. Attach them to [Managed Entities](../../reference/glossary.md#managed-entity) or to the groups that contain them.

See [Include Files](../05-configuration/02-include-files.md) for how to apply the priorities. See the [Include file documentation](https://github.com/ITRS-Group/cordial/tree/main/pkg/includes/_docs) in the Cordial repository for details of each file.

The layers also match the [attributes](./04-entity-attributes.md). Layers 0 and 1 are infrastructure, so their entities have `CATEGORY=Infrastructure` and no `APPLICATION`. Layer 2 and above monitor a specific program or service, so always set `APPLICATION` on their entities. See [When to set APPLICATION](./04-entity-attributes.md#when-to-set-application).

## Layer 0 - Foundation

The Foundation Layer is the best practice baseline Gateway configuration. It differs from the product defaults. It does not monitor your estate. It makes the Gateway itself behave correctly and lets you observe it, so that you can trust everything above it.

The `itrs.layer0.foundation.xml` Include file provides these items:

* **Self-monitoring.** The file has Gateway self-monitoring. This includes the Entities, Licence, Severity Count and Severity Data Samplers, and a Gateway date and time Sampler.

* **Attribute validation.** An Attribute Validation sampler checks that every Managed Entity has the attributes that your policy requires. See [Enforcing the policy with Attribute Validation](./04-entity-attributes.md#enforcing-the-policy-with-attribute-validation).

* **Common settings.** The file has Rules for the data of the Gateway itself, common history periods, persistence settings and settings for [Self-Announcing Netprobes](../../reference/glossary.md#self-announcing-netprobe).

It defines no Managed Entities, Types or Environments. Add it to every Gateway, at the lowest priority, so that every other Include file and the main setup file can override it. Put your own site-wide foundation settings in `<site>-config.layer0.foundation.xml`.

Authentication is specific to each site, so ITRS supplies only a template, `config.layer0.authentication.xml`. Copy it once. An update never overwrites it. Review and replace the example users before you use it in production.

Read the details of these files:

* [ITRS Layer 0 Foundation](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer0.foundation.md): the settings, Samplers and Rules that the file supplies.

* [Layer 0 Authentication](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/config.layer0.authentication.md): how to use the authentication template.

## Layer 1 - Infrastructure

The Infrastructure Layer provides the core monitoring for the underlying infrastructure, including servers, network devices and storage systems. It checks that the foundational components of your IT environment work correctly. It is the same for every server, whatever runs on it, so apply it to every server.

The `itrs.layer1.server-health.xml` Include file provides one Type, `Layer 1 - Server Health`, with [Samplers](../../reference/glossary.md#sampler) for CPU, disk, hardware and network interfaces, and Rules for each of them. Variables in the `Layer 1 - Server Health Defaults` Environment set the sample intervals and the partitions that you expect to find. You can override them in your site file.

Entities in this layer normally have `CATEGORY=Infrastructure` and `COMPONENT=System`, and no `APPLICATION`.

Put other infrastructure, such as network devices and storage systems, in this layer. Keep it separate from application monitoring, so that an infrastructure problem is clearly an infrastructure problem.

Read the details of the file:

* [ITRS Layer 1 Server Health](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer1.server-health.md): the Samplers, Rules and variables that you can override.

## Layer 2 - Application Baseline

The Application Baseline Layer covers monitoring that technology types share, not monitoring specific to one application. It includes application logs and processes, and database services. It gives every application a minimum, consistent level of monitoring before you add anything specific to that application.

Two Include files are supplied. Use the first file as the base for every application. Use the second file only where you monitor databases:

* **Programs and logs.** The file `itrs.layer2.programs-and-logs.xml` provides one Type, `Layer 2 - Application Baseline`, with three Samplers: `Logs` (File Keyword Monitor), `Processes` and `Services` (Windows services). The `Logs` and `Processes` Samplers are empty by design. Layer 3 Include files and your own Include files add the log files and processes to watch. Each Managed Entity then has one `Logs` and one `Processes` Dataview.

* **Database health.** The file `itrs.layer2.database-health.xml` provides baseline and extended monitoring for a range of databases, including MySQL, MariaDB, Oracle, PostgreSQL and SQL Server. It supplies them as reusable Types, Samplers and connection variables. It does not contain a Managed Entity hierarchy, database credentials or Rules, because these depend on your site.

Entities in this layer normally have `CATEGORY=Application` and `COMPONENT=Baseline`. The supplied Include files cannot know the application of an entity. You must set `APPLICATION` in your own site configuration, on the Managed Entity Group that holds the entities of each application.

>[!NOTE]
>Extend the existing `Logs` and `Processes` Samplers to add new logs and processes. Do not attach more Samplers to the entity. Each entity then keeps one Dataview of each.

Read the details of these files:

* [ITRS Layer 2 Programs and Logs](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.programs-and-logs.md): the Samplers that you extend for each application.

* [ITRS Layer 2 Database Health](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.database-health.md): the supported databases and the connection variables.

## Layer 3 - Applications

The Applications Layer monitors individual applications. It captures the metrics, logs and events that are specific to each application. It shows whether an application performs correctly and efficiently. It also finds issues that the infrastructure and Application Baseline layers do not show.

Most of your own configuration is in this layer. Use this pattern for each application. The steps are in the order that you build them:

1. **Include file.** Create one Include file for the application (see the note below about grouping applications). The Gateways that need it can then share it, and you can version it and remove it cleanly.

1. **Types.** Add one or more Types that extend the Layer 2 baseline with the log files and processes of the application. Add any plugins that are specific to the technology.

1. **Rules.** Add Rules and thresholds for the application. Use the escalation patterns in [Rules](../05-configuration/06-rules.md).

1. **Groups.** Add Managed Entity Groups, under the `APPLICATION` value of the application. These groups set the [attributes](./04-entity-attributes.md) once for every entity of the application.

>[!IMPORTANT]
>One Include file for each application does not scale without planning. As the number of applications grows, the number of Include files can become too large to manage. You have more files to version, distribute, prioritize and keep consistent across your Gateways. Decide how to group applications early in the deployment of Geneos, so that you do not restructure later. Group related applications in one Include file, for example those of the same team, service or technology. In a few cases, one large Include file is correct. Fewer, larger Include files add their own complexity. More content changes together. One mistake has a bigger effect, and misconfiguration is more likely. Weigh these risks against the number of files. Apply your choice consistently, together with your priority scheme (see [BP-INC-2](../05-configuration/02-include-files.md#bp-inc-2) and [BP-INC-3](../05-configuration/02-include-files.md#bp-inc-3)).

The supplied `itrs.layer3.geneos.xml` is an example of this pattern, for Geneos itself. It has Types that monitor the Geneos installation on a host, each Geneos component, Gateway load and Gateway information. The Types build on the Layer 2 baseline. The file contains no Managed Entity hierarchy. A matching site template shows an example.

Read the details of the file:

* [ITRS Layer 3 Geneos](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer3.geneos.md): the Types that you can copy as an example for your own applications.

## Layer 4 - End-to-End

The End-to-End Layer follows a service as it crosses applications and infrastructure. It does not look at each part alone. Every component can be healthy and the service can still fail, for example when a message does not pass from one application to the next, or when the whole path takes too long. No supplied Include file covers this layer, because it depends on how your services are built.

Plan for these kinds of content:

* **Synthetic transactions.** Use synthetic or probe transactions that exercise the path from start to end. Measure whether the path works and how long it takes.

* **Hand-offs.** Add checks on the hand-offs between applications, such as message flows, queues, file transfers and connections.

* **Elapsed time.** Add checks on the elapsed time across the whole path, not only on each part.

Follow these design guidelines:

* **Start with the service.** Start with the service and the users that depend on it. Then identify the applications and infrastructure that the service needs. The Layer 1 to 3 monitoring of those parts must already exist.

* **Common attribute.** Give the entities of a service a common item, such as a `SERVICE` attribute. You can then group them in a View Path and find them with an XPath, although they belong to different applications.

* **Service severities.** Set severities that describe the service, not its parts. Avoid alerts that repeat the alerts of the lower layers. See [Severities](../01-getting-started/03-severities.md).

* **Response owner.** No single team owns a service, so agree who responds before you raise alerts.

## Layer 5 - Business Activity

The Business Activity Layer monitors what the business does, not only the technology under it. Examples are the volume of orders or trades, the completion of a settlement run, or the value of the transactions in an hour. A service can work fully and the business can still have a problem, for example when volumes fall sharply. No supplied Include file covers this layer.

Plan for these kinds of content:

* **Event rates.** Measure the counts and rates of business events. Compare them with the normal values for the time of day and the day of the week.

* **Completion.** Check that business processes, such as a batch or a settlement, complete by a deadline.

* **Values and outcomes.** Measure values and outcomes, such as the amounts, rejections or failures in a flow.

Follow these design guidelines:

* **Agreed thresholds.** Agree with the business what is normal and what is not. These thresholds describe the business. You cannot take them from the technology.

* **Active Times.** Use [Active Times](../../reference/glossary.md#active-time) so that Rules apply only when activity is expected, such as business operating hours. Include weekends and holidays, so that a quiet period is not reported as a failure.

* **Presentation.** Show the results to the people who use them, often in dashboards for [Viewers](../../reference/roles-and-responsibilities.md). Keep the severities meaningful. See [Severities](../01-getting-started/03-severities.md).

## Where to Start

Most organizations must begin with Layers 0 to 2 on every Gateway and host. These layers are shared and standard, and they give the widest coverage for the least effort. Add Layer 3 for the applications that matter most. Then add Layer 4 for the services that depend on them. Add Layer 5 where the business wants to see its own activity.

The Geneos Dynamic Netprobe Analysis (GDNA) tool in the Cordial repository uses the layers to describe monitoring coverage and to classify the plugins in use. This can show the gaps in your own estate. See the [GDNA documentation](https://github.com/ITRS-Group/cordial/blob/main/gdna/README.md).

## Related Chapters

* [Entity Attributes](./04-entity-attributes.md): the attributes that each layer sets on its entities.

* [Severities](../01-getting-started/03-severities.md): how to avoid a `critical` at every layer for one cause.

* [Include Files](../05-configuration/02-include-files.md): how to apply the Include files and their priorities.

* [Rules](../05-configuration/06-rules.md): the escalation patterns for Layer 3 thresholds.
