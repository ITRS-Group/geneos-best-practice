# Geneos Best Practice Guidelines - Monitoring Layers

>[!NOTE]
>**Audience:** Monitoring Engineers and Geneos Administrators planning what to monitor. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Monitoring Layers describe the scope and depth of monitoring in your organization, from the monitoring platform and infrastructure through applications to end-to-end services and business activity. Each layer focuses on a different aspect of the systems and activities being monitored. The supplied [Include files](../01-overview/02-glossary.md#include-file) cover Layers 0 to 3, with the main emphasis on Layers 1 and 2. Layers 4 and 5 are design guidance that you build for yourself.

>[!NOTE]
>**The city comparison.** In city terms, Layer 1 is the utilities and Layer 2 is the services every building is expected to have whatever it is used for, such as fire alarms, heating and lifts. Layer 3 is what is specific to a particular building, for example what a hospital ward needs compared with an office floor. Layer 4 follows something that crosses many buildings, such as a delivery getting from a warehouse to a front door.

## The Layers

Each layer builds on the ones below it, and a layer can only be trusted if the layers beneath it are healthy:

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

The green layers are the platform and the infrastructure, the blue layer is the baseline that every application shares, and the grey layers are specific to your organization's applications, services and business.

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

The layers are a planning tool as much as a configuration structure. Used consistently, they give you four things.

* **Monitor each thing once, at the lowest layer where it belongs.** CPU on a server is a Layer 1 matter, even if it is the application that suffers. Monitoring the same thing again at a higher layer means two alerts for one cause.

* **Work out where a problem is.** If a Layer 3 check fails and Layers 0 to 2 are healthy, the problem is in the application. If a Layer 1 check is failing, the higher-layer alerts on the same host are probably symptoms. Operators can use this to look down the layers to find the cause. See [Severities](./04-severities.md) for why a single cause should not raise a `critical` at every layer.

* **Build upwards.** A new environment should have Layers 0 to 2 in place before the first application is added, and each new application then adds only its own Layer 3 content.

* **Divide the work.** The lower layers are standard and shared, so they can be supplied and maintained centrally. The upper layers need knowledge of the application, service or business, and are best owned with the people who have that knowledge.

### How the Layers Map to Configuration

The supplied Include files follow a naming convention that makes the layer clear:

* A functional Include file, `itrs.layerN.NAME.xml`, is read-only and is replaced when you update. Do not edit it.

* A site file, `<site>-config.layerN.NAME.xml`, is created from a template, is never overwritten, and holds your own settings, Managed Entity Groups and overrides.

* Types are named to match, for example `Layer 1 - Server Health` and `Layer 2 - Application Baseline`, and are attached to [Managed Entities](../01-overview/02-glossary.md#managed-entity) or to the groups that contain them.

See [Include Files](../05-configuration/02-include-files.md) for how to apply the priorities, and the [Include file documentation](https://github.com/ITRS-Group/cordial/tree/main/pkg/includes/_docs) in the Cordial repository for each file.

The layers also fit the [attributes](./03-entity-attributes.md). Layers 0 and 1 are infrastructure, so their entities have `CATEGORY=Infrastructure` and no `APPLICATION`. Layer 2 and above monitor a specific program or service and should always have `APPLICATION` set. See [When to set APPLICATION](./03-entity-attributes.md#when-to-set-application).

## Layer 0 - Foundation

The Foundation Layer is the baseline Gateway configuration, different from the product defaults, that is considered best practice. It does not monitor your estate. It makes the Gateway itself well-behaved and observable, so that everything above it can be trusted.

The `itrs.layer0.foundation.xml` Include file provides:

* Gateway self-monitoring, including the Entities, Licence, Severity Count and Severity Data samplers, and a Gateway date and time sampler.

* An Attribute Validation sampler, which checks that every Managed Entity has the attributes that your policy requires. See [Enforcing the policy with Attribute Validation](./03-entity-attributes.md#enforcing-the-policy-with-attribute-validation).

* Rules for the Gateway's own data, common history periods, persistence settings and settings for [Self-Announcing Netprobes](../01-overview/02-glossary.md#self-announcing-netprobe).

It defines no Managed Entities, Types or Environments. Add it to every Gateway, at the lowest priority, so that every other Include file and the main setup file can override it. Your own site-wide foundation settings belong in `<site>-config.layer0.foundation.xml`.

Authentication is specific to each site, so it is supplied only as a template, `config.layer0.authentication.xml`, which is copied once and never overwritten. Review and replace the example users before you use it in production.

* Details: [ITRS Layer 0 Foundation](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer0.foundation.md) and [Layer 0 Authentication](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/config.layer0.authentication.md)

## Layer 1 - Infrastructure

The Infrastructure Layer provides the core monitoring for the underlying infrastructure, including servers, network devices, and storage systems. It ensures that the foundational components of your IT environment are functioning correctly. It is the same for every server whatever runs on it, so it is a good candidate to apply to everything.

The `itrs.layer1.server-health.xml` Include file provides one Type, `Layer 1 - Server Health`, with [Samplers](../01-overview/02-glossary.md#sampler) for CPU, disk, hardware and network interfaces, and Rules for each of them. The sample intervals, and the partitions that you expect to find, are set with variables in the `Layer 1 - Server Health Defaults` Environment, which you can override in your site file.

Entities in this layer normally have `CATEGORY=Infrastructure` and `COMPONENT=System`, and no `APPLICATION`.

Other infrastructure, such as network devices and storage systems, belongs in this layer. Keep it separate from application monitoring, so that an infrastructure problem is seen as one.

* Details: [ITRS Layer 1 Server Health](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer1.server-health.md)

## Layer 2 - Application Baseline

The Application Baseline Layer covers monitoring shared across technology types, rather than monitoring specific to one application. These include application logs and processes, as well as database services. It gives every application a minimum, consistent level of monitoring before anything specific to that application is added.

Two Include files are supplied:

* `itrs.layer2.programs-and-logs.xml` provides one Type, `Layer 2 - Application Baseline`, with three Samplers: `Logs` (File Keyword Monitor), `Processes` and `Services` (Windows services). The `Logs` and `Processes` samplers are deliberately empty. Layer 3 Include files and your own Include files add the log files and processes to watch, so that each Managed Entity has one `Logs` and one `Processes` Dataview.

* `itrs.layer2.database-health.xml` provides baseline and extended monitoring for a range of databases, including MySQL, MariaDB, Oracle, PostgreSQL and SQL Server, as reusable Types, Samplers and connection variables. It does not contain a Managed Entity hierarchy, database credentials or Rules, because these depend on your site.

Entities in this layer normally have `CATEGORY=Application` and `COMPONENT=Baseline`. The supplied Include files cannot know which application an entity belongs to, so you must set `APPLICATION` in your own site configuration, on the Managed Entity Group that holds the entities of each application.

>[!NOTE]
>Add new logs and processes to the existing `Logs` and `Processes` Samplers by extending them, not by attaching more Samplers to the entity, so that each entity keeps one Dataview of each.

* Details: [ITRS Layer 2 Programs and Logs](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.programs-and-logs.md) and [ITRS Layer 2 Database Health](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer2.database-health.md)

## Layer 3 - Applications

The Applications Layer focuses on monitoring individual applications, capturing metrics, logs, and events specific to each one. It helps ensure they are performing correctly and efficiently, and identify issues that may not be apparent in the infrastructure or Application Baseline layers.

This layer is where most of your own configuration is. A good pattern for each application is:

1. One Include file for the application (but see the note below about grouping applications), so that it can be shared by the Gateways that need it, versioned and removed cleanly.

1. A Type, or Types, that extend the Layer 2 baseline with the application's own log files and processes, and add any plugins that are specific to the technology.

1. Rules and thresholds that suit the application, using the escalation patterns in [Rules](../05-configuration/05-rules.md).

1. Managed Entity Groups, under the application's `APPLICATION` value, that set the [attributes](./03-entity-attributes.md) once for every entity of the application.

>[!IMPORTANT]
>One Include file per application does not scale without planning. As the number of applications grows, the number of Include files can become unmanageable, with more files to version, distribute, prioritize and keep consistent across your Gateways. Decide how to group applications as early in the deployment of Geneos as you can, so that you do not have to restructure later. Group related applications in one Include file, for example those that belong to the same team, service or technology. In limited cases, one large Include file may be right. Every step towards fewer, larger Include files brings its own complexity, such as more content that changes together, a bigger effect from a single mistake and more opportunity for misconfiguration, so weigh these against the number of files. Whatever you choose, apply it consistently, along with your priority scheme (see [BP-INC-2](../05-configuration/02-include-files.md#bp-inc-2) and [BP-INC-3](../05-configuration/02-include-files.md#bp-inc-3)).

The supplied `itrs.layer3.geneos.xml` is an example of this pattern, for Geneos itself. It has Types to monitor the Geneos installation on a host, each Geneos component, Gateway load and Gateway information, built on the Layer 2 baseline. It contains no Managed Entity hierarchy, and a matching site template shows an example.

* Details: [ITRS Layer 3 Geneos](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/itrs.layer3.geneos.md)

## Layer 4 - End-to-End

The End-to-End Layer follows a service as it crosses applications and infrastructure, rather than looking at each piece alone. Every component can be healthy and the service still fail, for example when a message is not passed from one application to the next, or when the whole path takes too long. No supplied Include file covers this layer, because it depends on how your services are built.

Typical content includes:

* Synthetic or probe transactions that exercise the path from the start to the end, and measure whether it works and how long it takes.

* Checks on the hand-offs between applications, such as message flows, queues, file transfers and connections.

* Checks on the elapsed time across the whole path, not only on each part.

Design guidelines:

* Start with the service and who depends on it, then identify the applications and infrastructure that it needs. The Layer 1 to 3 monitoring of those parts should already exist.

* Give the entities of a service something in common, such as a `SERVICE` attribute, so that they can be grouped together in a View Path and found with an XPath, even though they belong to different applications.

* Set severities to describe the service, not its parts, and avoid repeating alerts that the lower layers already give. See [Severities](./04-severities.md).

* Because a service is not owned by one team, agree who responds before you raise alerts.

## Layer 5 - Business Activity

The Business Activity Layer monitors what the business is doing, rather than only the technology underneath it, such as the volume of orders or trades, the completion of a settlement run, or the value of the transactions in an hour. A service can be fully working and the business still be in trouble, for example when volumes fall away sharply. No supplied Include file covers this layer.

Typical content includes:

* Counts and rates of business events, compared with what is normal for the time of day and the day of the week.

* Completion of business processes, such as a batch or a settlement, by a deadline.

* Values and outcomes, such as the amounts, rejections or failures in a flow.

Design guidelines:

* Agree with the business what is normal and what is not. These thresholds are about the business, and cannot be taken from the technology.

* Use [Active Times](../01-overview/02-glossary.md#active-time) so that rules apply only when activity is expected, such as trading hours, and take account of weekends and holidays so that a quiet period is not reported as a failure.

* Present the results to the people who use them, often in dashboards for [Viewers](../01-overview/01-roles-and-responsibilities.md), and keep the severities meaningful. See [Severities](./04-severities.md).

## Where to Start

Most organizations should begin with Layers 0 to 2 on every Gateway and host, because they are shared and standard, and give the best coverage for the least effort. Add Layer 3 for the applications that matter most, then Layer 4 for the services that depend on them, and Layer 5 where the business wants visibility of its own activity.

The GDNA tool in the Cordial repository uses the layers to describe monitoring coverage and to classify the plugins in use, which can show where your own estate has gaps. See the [GDNA documentation](https://github.com/ITRS-Group/cordial/blob/main/gdna/README.md).

## Related Guides

* [Entity Attributes](./03-entity-attributes.md)

* [Severities](./04-severities.md)

* [Include Files](../05-configuration/02-include-files.md)

* [Rules](../05-configuration/05-rules.md)
