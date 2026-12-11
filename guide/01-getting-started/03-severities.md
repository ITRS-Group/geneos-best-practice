# Geneos Best Practice Guide - Severities

>[!NOTE]
>**Audience:** Everyone who works with Geneos. Monitoring Engineers and Geneos Administrators define the severity policy. Operators work with the results. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

>[!IMPORTANT]
>Severity is the most important idea in Geneos monitoring. You must understand this chapter to get good results from Geneos. The chapters on planning, configuration and operations refer back to it. Read it before you go on.

Severity is the signal that Operators act on. Any Dataview cell can have a severity, and [Rules](../05-configuration/05-rules.md) set it. Operators see it, Actions and notifications act on it, and it rolls up to the [Managed Entity](../../reference/glossary.md#managed-entity). Other data items, such as a Dataview or a Managed Entity, can also have a severity of their own, but this is rare. They usually take their severity from the items below them. See [Why Operators Stop Seeing Severities](#why-operators-stop-seeing-severities). If a severity has different meanings on different Gateways, in different Include files or for different teams, Operators lose trust in it. Notifications become noise, and teams raise incidents for the wrong things.

Geneos monitors by exception. Operators react when the monitoring raises an exception. They treat all exceptions of the same severity in the same way. This works only if the severities have the same meaning everywhere.

This guide recommends one meaning for each severity. Your organization can choose different meanings. This is a local policy decision. Write down the meanings that you choose and apply them in the same way everywhere.

## Severity Levels

<a id="bp-sev-1"></a>
>[!TIP]
>**BP-SEV-1:** Define one meaning and one expected response for each severity across your whole estate, write it down, and apply it identically in every Include file.

A shared meaning for each severity lets Operators respond in the same way on every Gateway. The table shows the recommended meanings.

| Severity    | Value | Meaning                                                              | Expected response                               |
| ----------- | ----- | -------------------------------------------------------------------- | ----------------------------------------------- |
| `ok`        | 1     | Checked, and within expected bounds                                  | None                                            |
| `warning`   | 2     | Degraded, or heading for a failure, but not yet affecting service    | Look at it in normal working hours. No incident |
| `critical`  | 3     | An actual failure, or a loss of service that is about to occur       | Act now; raise an incident                      |
| `undefined` | 0     | Not judged, either by mistake or by choice (see [below](#the-undefined-severity)) | Depends on which; see [below](#the-undefined-severity) |

The value is the number that Rules use for the severity. Rules treat a severity as an integer, so a comparison such as `severity > ok` works. A higher number is a worse severity, except for `undefined`, which has the value 0 and means that nobody judged the item.

<!-- CHECK: Database Logging stores severities with different numbers from Rules. Confirm the Database Logging values before this chapter mentions them. -->

`undefined` is the starting state of every cell, before any Rule sets a severity.

These four are the only severity levels in Geneos. No other value is valid, and you cannot add, remove or rename a level. You choose what each level means in your organization, but you cannot change the levels.

### Critical and Warning

<a id="bp-sev-2"></a>
>[!TIP]
>**BP-SEV-2:** Set `critical` only for a condition that the person who receives it can act on and must act on. Use `warning` for anything that is useful to know but does not need immediate action.

If Operators routinely ignore one `critical` item, they learn to ignore all `critical` items. If nobody must act on a condition, avoid setting it to `critical`. If nobody ever looks at a condition, decide if it needs a severity.

## Why Operators Stop Seeing Severities

<a id="bp-sev-3"></a>
>[!TIP]
>**BP-SEV-3:** Aim for an all green or grey view in normal operations. Treat every `critical` or `warning` that nobody actions as a defect to fix, tune, remove or snooze, and not as normal.

What a screen usually shows changes how Operators respond to it. Two separate problems occur when `critical` and `warning` items stay in place and nobody acts on them.

* **Desensitization.** When Operators see the same `critical` day after day and nothing happens, they learn that red is normal. The lesson does not stay with that one item. They start to treat all red, and then all amber, as background. They respond more slowly and with less care, even to the items that matter. A count of warnings that is never zero has the same effect.

* **Hidden new issues.** An Operator cannot easily see a new `critical` on a view that already has many. The view does not change in a clear way. The Event Ticker is already busy. Nothing shows that this item is different. The old, ignored items hide the new, important problem. This happens even when the Operator is careful.

Severity also propagates. A Dataview, a Managed Entity and every item above them, up to the Gateway, take the highest severity of the items that they contain. One ignored `critical` therefore keeps every item above it red. Those items cannot show a new event below them.

Both effects build up slowly. They are not visible until an Operator misses an important issue. They are not normal. They show that the monitoring does not work as intended.

The aim is a view that is _all green or grey in normal operations_. On this view, any `warning` or `critical` is new, shows that something changed, and needs a decision. Treat any `critical` or `warning` that nobody actions as a defect. Use one of these methods to resolve it:

1. **Fix the cause**, if the problem is real and you can fix it.

1. **Fix the Rule**, if the threshold, delay or target is wrong, so that the item goes red only for conditions that need action.

1. **Remove the severity** with the Rule, or leave the cell `undefined`, if nobody ever acts on the item. See [Undefined](#the-undefined-severity).

1. **Snooze it**, if the condition is real and Operators must ignore it for a period, or until a change occurs.

### Snooze

<a id="bp-sev-4"></a>
>[!TIP]
>**BP-SEV-4:** Use snooze, with a time limit or a condition chosen to match the reason, for anything that Operators must ignore for a period or until a change occurs. Record why and who snoozed it, and review snoozes regularly so that nobody uses them to hide problems.

Use snooze for an item that Operators must ignore, for a period or until a change occurs. A snoozed item does not distract Operators, so the view can return to green or grey. The item is not hidden forever. A snooze condition decides when the item comes back. Choose the condition that matches the reason for the snooze:

| Situation                                                      | Snooze until                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| One-off planned work or a short, known outage                  | A time period, or a date and time                                               |
| A known fault that is being repaired                           | The severity changes, so that a recovery or a worsening returns to the attention of the Operator |
| A cell that shows a stuck or constant value that is understood | The value changes (cells only)                                                  |

The snooze commands can combine conditions. The item is unsnoozed when the first condition is true. See the [Snooze](../../reference/glossary.md#snooze) glossary entry for the official documentation.

You must know the effects of snooze. A snoozed item does not propagate its severity to its parents. The Event Ticker does not report its severity changes, and Actions and alerts do not run, so a snoozed `critical` does not raise an incident. A snooze is therefore a decision to accept a risk, and the monitoring does not warn you while it lasts. Use these rules to snooze safely:

* **Snooze the smallest item.** Snooze a cell, not the Dataview or the Managed Entity that contains it. A snooze on a Managed Entity also hides every new problem below it.

* **Always give an end.** Choose a time, or a date and time, that matches the work. Avoid a manual snooze, which lasts until someone unsnoozes the item, because people forget it. When you snooze until the severity changes, add a time limit.

* **Give a reason.** Write a comment that says why, who and when. Add a ticket number and the expected end. Set `requireSnoozeComments` on the Gateway, so that a snooze and an unsnooze cannot run without a comment. The Gateway logs the comments, and it can publish them to the database.

* **Review the snoozes.** The snooze information of an item shows the time, the user, the comments and the options. Look at the snoozed items at each shift hand-over. Unsnooze an item when the reason has gone.

* **Limit who can snooze.** Give the `execute` permission on the snooze commands only to the roles that must have it. See [Authentication](../03-security/03-authentication.md).

ITRS provides settings to report the severity changes that automatically unsnooze an item, and to force Actions to run on snoozed items. Your administrators decide whether to use these settings.

<!-- CHECK: confirm with the ITRS product owner whether a snooze survives a Gateway restart in all cases, and whether the snooze effects on Actions, alerts and the Event Ticker apply to every item type. The ITRS documentation of the snooze commands does not state these effects. -->
A severity-based snooze can behave in an unexpected way if the severity changes to `undefined`, because the item does not return to the attention of the Operator as you expect. Add a time limit to a severity condition when the item can become `undefined`.

For a regular, planned window, such as a nightly batch or weekly maintenance, use [Active Times](../../reference/glossary.md#active-time) in the Rule. Avoid snoozing by hand each time.

## The Undefined Severity

<a id="bp-sev-5"></a>
>[!TIP]
>**BP-SEV-5:** Decide for each Dataview whether positive confirmation is needed. Set `ok` where it is, leave cells `undefined` where only exceptions matter, and monitor explicitly for checks that could fail silently so that `undefined` does not hide a failure.

`undefined` has two meanings. The difference is important.

1. **Not judged, by mistake.** No Rule has set a severity, so nobody has decided if the value is good or bad. This is a gap in the monitoring, for example a new cell that no Rule covers, or a Rule that does not match. Find and fix these gaps.

1. **Not judged, by choice.** The cell is `undefined` on purpose, so that the view does not fill with green. For many cells, such as each row of a long list of disks or processes, only the exceptions matter. The information is that a cell is not `warning` or `critical`. The positive confirmation of `ok` is optional and depends on the context.

Both meanings leave the cell without a color, so they are easy to confuse. Use these rules to keep them apart:

* **Set `ok`.** Set `ok` explicitly where the positive confirmation has value. This applies to anything that can fail silently, such as a heartbeat, a connection, the completion of a job or a count that must not drop to zero. It also applies to anything that an Operator must see as checked.

* **Leave `undefined`.** Leave a cell `undefined` where only the exceptions matter and a large number of `ok` cells would hide the cells that are not `ok`.

* **Check for silence.** Avoid letting `undefined` hide a check that stopped working. Where silence is a failure, monitor for it explicitly, for example with a Rule on the status of the Sampler or on the age of the data. A broken check then shows as a real `warning` or `critical`, not as an absence.

* **Record the choice.** Record which Dataviews leave cells `undefined` on purpose, for example in the documentation of the Include file that contains the Rules. The next engineer then does not mistake it for a gap.

Both `undefined` and `ok` rank below `warning` and `critical`, so neither raises the severity that rolls up to the Managed Entity.

## Escalation

<a id="bp-sev-6"></a>
>[!TIP]
>**BP-SEV-6:** Escalate in steps with delays, from `warning` to `critical`, for conditions that can clear on their own. Go straight to `critical` only for conditions that are a failure when first seen.

A single bad value is often not a problem. For example, a Netprobe reconnects, a cache is busy for a short time, or a queue spikes and drains. A `critical` on the first bad sample teaches Operators to expect false alarms. Move through the severities in steps. Then `warning` means "this is wrong" and `critical` means "this stayed wrong, or is wrong in a way that cannot wait". The [escalating rule](../05-configuration/05-rules.md#the-escalating-rule) does this.

Some conditions are a failure when first seen, such as a process that must always run. Set these straight to `critical`.

## Severity and Priority

<a id="bp-sev-7"></a>
>[!TIP]
>**BP-SEV-7:** Keep severity independent of business priority, and use attributes or Annotations to carry how important the entity is.

Severity describes the state of the monitored item. It does not describe how important the item is to the business. A `critical` on a test server is still a `critical`, but it must not get the same response as a `critical` on a production trading system. Avoid raising or lowering the severity to show this. Carry the importance in the entity, for example in the `ENVIRONMENT` and `CATEGORY` [attributes](../04-planning/04-entity-attributes.md), the `INCIDENT` and `SLA` attributes, or an [Annotation](../../reference/glossary.md#annotation). The notification and incident rules then use the importance together with the severity.

### Severity and ITIL

<a id="bp-sev-8"></a>
>[!TIP]
>**BP-SEV-8:** Avoid mapping Geneos severities directly to Information Technology Infrastructure Library (ITIL) priorities. Pass the severity and the entity's attributes to your IT Service Management (ITSM) tool and let it derive impact, urgency and priority.

Geneos severities do not map directly to ITIL priorities. ITIL, and most ITSM tools that follow it, calculate the priority of an incident from two separate inputs: its _impact_ on the business and its _urgency_. They usually use a matrix that gives priorities such as P1 to P4. Geneos has no such matrix. Its severity is a single measure of the state of one monitored item. It does not show the impact of that state on the business or how fast you must resolve the problem.

The severity model of Geneos does not follow ITIL. For this reason, the guidance in this guide does not depend on any one service management framework. It makes each severity consistent and actionable.

Avoid making `critical` mean P1, or `warning` mean P3. A one-to-one mapping loses information, and it overstates or understates the priority of many incidents. Instead, follow these steps:

1. **Send the severity.** Send the severity to your ITSM tool as one input, together with the entity's [attributes](../04-planning/04-entity-attributes.md) and any [Annotations](../../reference/glossary.md#annotation).

1. **Derive impact.** Use the attributes to derive impact. For example, `ENVIRONMENT`, `CATEGORY`, `APPLICATION` and `SLA` show what is affected and how much it matters. `INCIDENT` shows whether to raise a ticket.

1. **Derive urgency.** Derive urgency from what you know of the condition, such as how long it is `critical`, or from the `SLA`.

1. **Let the ITSM tool decide.** Let the ITSM tool apply its own impact and urgency matrix to calculate the priority.

Each system then does its own task. Geneos reports the state, and the ITSM tool decides the priority.

## Related Chapters

* [Rules](../05-configuration/05-rules.md): how to set severities, delays and escalation in a Rule.

* [Monitoring Layers](../04-planning/02-monitoring-layers.md): how to avoid a `critical` at every layer for one cause.

* [Operations and Maintenance](../06-operations/02-operations-and-maintenance.md): how to work with severities every day.

* [Entity Attributes](../04-planning/04-entity-attributes.md): the attributes that carry importance and incident information.

* [Glossary](../../reference/glossary.md#severity): the official definition of each severity.
