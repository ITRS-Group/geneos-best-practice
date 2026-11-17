# Geneos Best Practice Guidelines - Monitoring Layers

Monitoring Layers describe the scope and depth of monitoring in your organisation, from the monitoring platform and infrastructure through applications to end-to-end services and business activity. Each layer focuses on a different aspect of the systems and activities being monitored. These Good Practice guidelines concentrate on Layers 1 and 2 and introduce Layer 0 for the Geneos platform itself.

* Layer 0 - Foundation

  The Foundation Layer includes baseline configuration, different from product defaults, that are considered best practice.

* Layer 1 - Infrastructure

  The Infrastructure Layer provides the core monitoring for the underlying infrastructure, including servers, network devices, and storage systems. It ensures that the foundational components of your IT environment are functioning correctly.

  Include files available:

  * `itrs.layer1.server-health.xml` - CPU, disk, hardware and network interfaces on servers.

* Layer 2 - Core Technologies

  The Core Technologies Layer covers monitoring shared across technology types, rather than monitoring specific to one application. These include application logs and processes, as well as database services.

  Include file available:

  * `itrs.layer2.programs-and-logs.xml`

  Additional includes, for example database monitoring, can be added to this layer.

* Layer 3 - Applications

  The Applications Layer focuses on monitoring individual applications, capturing metrics, logs, and events specific to each one. It helps ensure they are performing correctly and efficiently, and identify issues that may not be apparent in the infrastructure or core technologies layers.

* Layer 4 - End-to-End

* Layer 5 - Business Activity

