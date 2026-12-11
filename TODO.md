# Upcoming Changes

This page lists the work planned for the next releases of this guide, so that you know where it stands. It is a working list. An item can change, or move to a later release, when we learn more.

> [!NOTE]
> The guide has one version number for all its chapters. The page [Document Control](document-control.md) records what changed in each released version.

## Planned Changes

| Item | Chapter | Type | Priority | Status |
|------|---------|------|----------|--------|
| ITRS Analytics: connections, gathering statistics before you publish live data, and monitoring the connections | Part 6: Operations | New | High | Planned |
| Commands: how to define and use internal and external Commands, with the security effects, authentication and permissions | Part 5: Configuration | New | High | Planned |
| Gateway Sharing: send selected data to another Gateway for aggregation (Layer 4 and Layer 5) | Part 5: Configuration | New | High | Planned |
| Advanced Rules: history periods and dynamic thresholds (with ITRS Analytics) | Part 5: Configuration, Rules | Update | High | Planned |
| Alerting: how to use the alerting system well, and the differences between Rules and Actions and Alerts and Effects | Part 5: Configuration | New | Medium | Planned |
| Collection Agent: the settings and the self-monitoring | Part 2: Installation, and Part 6: Operations | New | Medium | Planned |
| Dynamic Entities: how to map the data of the Collection Agent | Part 5: Configuration | New | Medium | Planned |
| Knowledge Base Articles and Annotations | Part 5: Configuration | New | Medium | Planned |
| Dashboards: Active Console and Web Dashboard building, refactoring and templates (the scope is not agreed) | To be decided | New | Medium | Planned |
| Database Logging: best practices (ITRS Analytics replaces most of the uses) | Part 6: Operations | New | Low | Planned |
| Snoozing: how to suppress severities for a time without hiding real issues | Part 6: Operations, and Part 4: Planning, Severities | New | To be set | Planned |
| Throttles and alert noise control: escalation, repeat intervals and alert hierarchies | Part 5: Configuration (with Alerting) | New | To be set | Planned |
| Layer 4 (dashboards, end-to-end flows) and Layer 5 (analytics): rewrite the generic text | Part 4: Planning, Monitoring Layers | Update | To be set | Planned |
| Use of the `undefined` severity in the source Dataviews of dashboards | Part 4: Planning, Severities | Update | To be set | Planned |
| Self-Announcing and Floating Netprobes at scale: names, Types and cleanup | Part 2: Installation, and Part 6: Operations | New | To be set | Planned |
| Samplers and plug-ins: Toolkit scripts, Gateway-SQL, FKM and Process | Part 5: Configuration | New | To be set | Planned |
| Performance and sizing: Gateways, Netprobes, Dataviews and cells, and how to find overload | Part 6: Operations | New | To be set | Planned |
| ITSM integration (for example ServiceNow): ticket and event design | Part 6: Operations | New | To be set | Planned |
| Backup and disaster recovery: the Licence Daemon, Gateway configuration and keys, with Hot Standby | Part 6: Operations | New | To be set | Planned |
| Examples: typical Active Times schedules and a Managed Entity group hierarchy with attributes | Part 5: Configuration | Update | To be set | Planned |
| Containers and cloud: Netprobes and Gateways in Docker and Kubernetes | Part 2: Installation | New | To be set | Planned |
| TLS: import corporate signing certificates and CAs, and Java `cacerts` handling | Part 3: Security, TLS Certificates | Update | To be set | Planned |
| A suggested reading order for each role (training and onboarding path) | Part 1: Getting Started | New | To be set | Planned |

The Type is **New** for a new chapter or section, and **Update** for a change to text that exists. The Priority is **High**, **Medium** or **Low**. The Chapter is where the text is likely to go.

When a change is in a published version, we remove it from this list. The Document Control page records the change in the history of that version.

## Status Key

| Status | Meaning |
|--------|---------|
| Planned | The work is agreed, and it has not started. The Status can give the likely release or date. |
| In progress | Someone is writing or changing it now. |
| In review | The text is written and is being reviewed. |

## Suggest a Change

If you find that something is missing, wrong or out of date, please [raise an issue](https://github.com/ITRS-Group/geneos-best-practice/issues) in the repository. Please tell us which chapter and section you mean. Thank you.
