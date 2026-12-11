# Geneos Best Practice Guide - Introduction

>[!NOTE]
>**Audience:** Everyone. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This guide shows how we recommend that you install, configure, operate and maintain Geneos. The ITRS Professional Services team wrote most of it. The team has many decades of combined experience in this work.

## What Best Practice Means Here

Best practice is a set of recommendations, and not the only method. In our experience, it is the approach that causes the fewest problems. This is true when an estate grows from a few servers to many thousands, and when the people who maintain it change. Use these objectives to judge each recommendation. The objectives are to:

* make the Geneos configuration consistent, so that a new colleague can understand it;

* keep each change small, so that upgrades and new monitoring do not become projects;

* make the data trustworthy, so that someone acts when Geneos raises an alert; and

* use the features of the product before you make local solutions.

If more than one valid approach exists, we explain the trade-offs and give a recommendation. If the correct answer depends on your circumstances, we state the circumstances. Each piece of advice has a level that shows how strong it is. Always follow a MUST. Use the other two levels as shown:

* MUST is for actions that cause real harm if you do not do them. Do not skip them.

* SHOULD is for the recommended way. Use it unless you have a reason to choose a different approach.

* CAN is for good options. Choose them when they fit your situation.

## How the Guide Is Organized

The guide follows the life of a Geneos installation. Read it in order the first time.

>[!IMPORTANT]
>**Request the licence files early.** Every production Geneos system needs licence files from ITRS, and ITRS Support issues each file for one host. The deployment cannot start until you have the files. At the start of the project, decide which server runs the Licence Daemon, ask ITRS Support for the files, and put the request in the project plan. Read [Licensing](../02-installation/04-licensing.md) for the steps.

| Section | What it covers |
| ------- | -------------- |
| [Getting Started](./02-geneos-in-brief.md) | Geneos in brief, the meaning of severities, a summary of best practice, and where to get the tools |
| [Installation](../02-installation/01-introduction.md) | Preparing hosts, installing the core components and the Netprobes |
| [Security](../03-security/01-introduction.md) | Transport Layer Security (TLS) certificates, who can do what, and the security of the Netprobes |
| [Planning](../04-planning/01-introduction.md) | Deciding what to monitor and how to name and describe it |
| [Configuration](../05-configuration/01-introduction.md) | Building the Gateway configuration from reusable parts |
| [Operations](../06-operations/01-introduction.md) | Running, upgrading and checking the health of Geneos |

Each section starts with an Introduction chapter. It says who the section is for, what the chapters cover and in what order to read them.

The guide gives the explanation and the advice. The [Reference](../../reference/README.md) contains the detail. This detail includes the responsibilities of each role, each term in the glossary and the complete list of best practice statements. You do not need the Reference to follow the guide. The guide links to the Reference where it helps.

## Best Practice Statements

Each guide shows its most important recommendations as numbered statements in a call-out. This is an example:

<a id="bp-about-1"></a>
>[!TIP]
>**BP-ABOUT-1:** Use the recommendations in this guide as your defaults, and record the reason each time you choose a different approach.

Each statement has a fixed identifier. You can use the identifier in your own standards and reviews. The [Best Practice Index](../../reference/best-practices.md) lists the statements from the guides, with the roles involved, in one place. Use it as a checklist to review an existing installation. The statement above is about how to use the guide, so it is not in the index.

## Who Does What

The guides are for five roles. A role describes what a person does, not the job title. In a small organization, one person can have all of the roles. Find your role or roles in this list. Then read the Audience label at the top of each guide:

* The **System Administrator** maintains the hosts, network and accounts that Geneos runs on.

* The **Geneos Administrator** runs the Geneos platform. This includes installation, upgrades, security and distribution of configuration.

* The **Monitoring Engineer** decides what to monitor and how to monitor it. The Monitoring Engineer makes those changes in the Gateway configuration.

* The **Operator** uses the user interfaces every day and does tasks based on what the interfaces show.

* The **Viewer** has read-only access, usually to dashboards. Viewers rarely need these guides.

Each guide begins with a statement of who it is for. The [Roles and Responsibilities](../../reference/roles-and-responsibilities.md) reference has the full responsibility matrix. It also shows where responsibilities overlap or differ between organizations.

## Scope of These Guides

These guides are for the people who manage the Geneos environment. They focus on the Gateway, the Netprobe and their configuration. The ITRS documentation explains how to use the [Active Console](../../reference/glossary.md#active-console), for the people who look at the environment.

>[!NOTE]
>Previous versions of these guides were published as DOC and PDF files. They are in the [Archived Guides](../../archived-guides/README.md) area. The current guides are live documents. We update them when Geneos changes and when we learn more about how to use it.
