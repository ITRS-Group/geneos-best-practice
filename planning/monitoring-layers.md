# Geneos Best Practice Guidelines - Monitoring Layers

>[!NOTE]
>**Audience:** Monitoring Engineers and Geneos Administrators planning what to monitor. See [Roles and Responsibilities](../overview/roles-and-responsibilities.md).

Monitoring Layers describe the scope and depth of monitoring in your organization, from the monitoring platform and infrastructure through applications to end-to-end services and business activity. Each layer focuses on a different aspect of the systems and activities being monitored. These Good Practice guidelines concentrate on Layers 1 and 2 and introduce Layer 0 for the Geneos platform itself.

>[!NOTE]
>**The city comparison.** In city terms, Layer 1 is the utilities and Layer 2 is the services every building is expected to have whatever it is used for, such as fire alarms, heating and lifts. Layer 3 is what is specific to a particular building, for example what a hospital ward needs compared with an office floor. Layer 4 follows something that crosses many buildings, such as a delivery getting from a warehouse to a front door.

Each layer builds on the ones below it:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart BT
  L0["Layer 0 - Foundation<br/>baseline configuration"] --> L1["Layer 1 - Infrastructure<br/>servers, network, storage"]
  L1 --> L2["Layer 2 - Application Baseline<br/>logs, processes, databases"]
  L2 --> L3["Layer 3 - Applications<br/>each application"]
  L3 --> L4["Layer 4 - End-to-End<br/>services across applications"]
  L4 --> L5["Layer 5 - Business Activity<br/>what the business is doing"]
```

* Layer 0 - Foundation

  The Foundation Layer includes baseline configuration, different from product defaults, that are considered best practice.

* Layer 1 - Infrastructure

  The Infrastructure Layer provides the core monitoring for the underlying infrastructure, including servers, network devices, and storage systems. It ensures that the foundational components of your IT environment are functioning correctly.

  [Include files](../overview/glossary.md#include-file) available:

  * `itrs.layer1.server-health.xml` - CPU, disk, hardware and network interfaces on servers.

* Layer 2 - Application Baseline

  The Application Baseline Layer covers monitoring shared across technology types, rather than monitoring specific to one application. These include application logs and processes, as well as database services.

  Include File available:

  * `itrs.layer2.programs-and-logs.xml`

  Additional includes, for example database monitoring, can be added to this layer.

* Layer 3 - Applications

  The Applications Layer focuses on monitoring individual applications, capturing metrics, logs, and events specific to each one. It helps ensure they are performing correctly and efficiently, and identify issues that may not be apparent in the infrastructure or Application Baseline layers.

* Layer 4 - End-to-End

* Layer 5 - Business Activity

