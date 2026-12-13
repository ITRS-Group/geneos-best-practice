# Upcoming Changes

This page lists the work planned for the next releases of this guide, so that you know where it stands. It is a working list. An item can change, or move to a later release, when we learn more.

> [!NOTE]
> The guide has one version number for all its chapters. The page [Document Control](document-control.md) records what changed in each released version.

## Planned Changes

| Item | Chapter | Type | Priority | Status | Issue |
|------|---------|------|----------|--------|-------|
| ITRS Analytics: connections, gathering statistics before you publish live data, and monitoring the connections | Part 6: Operations | New | High | Planned | [#3](https://github.com/ITRS-Group/geneos-best-practice/issues/3) |
| Commands: how to define and use internal and external Commands, with the security effects, authentication and permissions | Part 5: Configuration | New | High | Planned | [#4](https://github.com/ITRS-Group/geneos-best-practice/issues/4) |
| Gateway Sharing: send selected data to another Gateway for aggregation (Layer 4 and Layer 5) | Part 5: Configuration | New | High | Planned | [#5](https://github.com/ITRS-Group/geneos-best-practice/issues/5) |
| Advanced Rules: history periods and dynamic thresholds (with ITRS Analytics) | Part 5: Configuration, Rules | Update | High | Planned | [#6](https://github.com/ITRS-Group/geneos-best-practice/issues/6) |
| Alerting: how to use the alerting system well, and the differences between Rules and Actions and Alerts and Effects | Part 5: Configuration | New | Medium | Planned | [#7](https://github.com/ITRS-Group/geneos-best-practice/issues/7) |
| Collection Agent: the settings and the self-monitoring | Part 2: Installation, and Part 6: Operations | New | Medium | Planned | [#8](https://github.com/ITRS-Group/geneos-best-practice/issues/8) |
| Dynamic Entities: how to map the data of the Collection Agent | Part 5: Configuration | New | Medium | Planned | [#9](https://github.com/ITRS-Group/geneos-best-practice/issues/9) |
| Knowledge Base Articles and Annotations | Part 5: Configuration | New | Medium | Planned | [#10](https://github.com/ITRS-Group/geneos-best-practice/issues/10) |
| Dashboards: Active Console and Web Dashboard building, refactoring and templates (the scope is not agreed) | To be decided | New | Medium | Planned | [#11](https://github.com/ITRS-Group/geneos-best-practice/issues/11) |
| Database Logging: best practices (ITRS Analytics replaces most of the uses) | Part 6: Operations | New | Low | Planned | [#12](https://github.com/ITRS-Group/geneos-best-practice/issues/12) |
| Snoozing: how to suppress severities for a time without hiding real issues | Part 6: Operations, and Part 1: Severities | New | High | Planned | [#13](https://github.com/ITRS-Group/geneos-best-practice/issues/13) |
| Throttles and alert noise control: escalation, repeat intervals and alert hierarchies | Part 5: Configuration (with Alerting) | New | To be set | Planned | [#14](https://github.com/ITRS-Group/geneos-best-practice/issues/14) |
| Layer 4 (dashboards, end-to-end flows) and Layer 5 (analytics): rewrite the generic text | Part 4: Planning, Monitoring Layers | Update | To be set | Planned | [#15](https://github.com/ITRS-Group/geneos-best-practice/issues/15) |
| Use of the `undefined` severity in the source Dataviews of dashboards | Part 1: Severities | Update | To be set | Planned | [#16](https://github.com/ITRS-Group/geneos-best-practice/issues/16) |
| Self-Announcing and Floating Netprobes at scale: names, Types and cleanup | Part 2: Installation, and Part 6: Operations | New | To be set | Planned | [#17](https://github.com/ITRS-Group/geneos-best-practice/issues/17) |
| Samplers and plug-ins: Toolkit scripts, Gateway-SQL, FKM and Process | Part 5: Configuration | New | To be set | Planned | [#18](https://github.com/ITRS-Group/geneos-best-practice/issues/18) |
| Performance and sizing: Gateways, Netprobes, Dataviews and cells, and how to find overload | Part 6: Operations | New | To be set | Planned | [#19](https://github.com/ITRS-Group/geneos-best-practice/issues/19) |
| ITSM integration (for example ServiceNow): ticket and event design | Part 6: Operations | New | To be set | Planned | [#20](https://github.com/ITRS-Group/geneos-best-practice/issues/20) |
| Backup and disaster recovery: the Licence Daemon, Gateway configuration and keys, with Hot Standby | Part 6: Operations | New | To be set | Planned | [#21](https://github.com/ITRS-Group/geneos-best-practice/issues/21) |
| Examples: typical Active Times schedules and a Managed Entity group hierarchy with attributes | Part 5: Configuration | Update | To be set | Planned | [#22](https://github.com/ITRS-Group/geneos-best-practice/issues/22) |
| Containers and cloud: Netprobes and Gateways in Docker and Kubernetes | Part 2: Installation | New | To be set | Planned | [#23](https://github.com/ITRS-Group/geneos-best-practice/issues/23) |
| TLS: import corporate signing certificates and CAs, and Java `cacerts` handling | Part 3: Security, TLS Certificates | Update | To be set | Planned | [#24](https://github.com/ITRS-Group/geneos-best-practice/issues/24) |
| A suggested reading order for each role (training and onboarding path) | Part 1: Getting Started | New | To be set | Planned | [#25](https://github.com/ITRS-Group/geneos-best-practice/issues/25) |

The Type is **New** for a new chapter or section, and **Update** for a change to text that exists. The Priority is **High**, **Medium** or **Low**. The Chapter is where the text is likely to go. The Issue is the GitHub issue that tracks the item. The issue has the Type, the Priority and the Status as labels, and a comment with links to the official documentation.

When a change is in a published version, we remove it from this list. The Document Control page records the change in the history of that version.

## Status Key

| Status | Meaning |
|--------|---------|
| Planned | The work is agreed, and it has not started. The Status can give the likely release or date. |
| In progress | Someone is writing or changing it now. |
| In review | The text is written and is being reviewed. |

## Suggest a Change

If you find that something is missing, wrong or out of date, please [raise an issue](https://github.com/ITRS-Group/geneos-best-practice/issues) in the repository. Please tell us which chapter and section you mean. Thank you.
