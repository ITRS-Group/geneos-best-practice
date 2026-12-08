# Geneos Best Practice - Planning - Severities

>[!NOTE]
>**Audience:** Monitoring Engineers, and Geneos Administrators who define the severity policy. Operators work with the results. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Severity is the signal that Operators act on. Every Dataview cell has one, [Rules](../05-configuration/05-rules.md) set it, and it is what Operators see, what Actions and notifications act on, and what rolls up to the [Managed Entity](../01-overview/02-glossary.md#managed-entity). If a severity means different things on different Gateways, in different Include files or to different teams, Operators lose trust in it, notifications become noise and incidents are raised for the wrong things.

Geneos is used to monitor by exception: Operators react when monitoring raises an exception, and all exceptions of the same severity should be treated in the same way. That only works if the severities mean the same everywhere.

This guide recommends one meaning for each severity. Your organization may choose different meanings, which is a local policy decision, but whatever you choose should be written down and applied the same way everywhere.

## The Severities

| Severity    | Meaning                                                              | Expected response                               |
| ----------- | -------------------------------------------------------------------- | ----------------------------------------------- |
| `ok`        | Checked, and within expected bounds                                  | None                                            |
| `warning`   | Degraded, or heading for a failure, but not yet affecting service    | Look at it in normal working hours; no incident |
| `critical`  | An actual failure, or a loss of service that is about to happen      | Act now; raise an incident                      |
| `undefined` | Not judged, either by mistake or by choice (see [below](#undefined)) | Depends on which; see [below](#undefined)       |

`undefined` is the starting state of every cell, before any Rule has set a severity.

<a id="bp-sev-1"></a>
>[!TIP]
>BP-SEV-1: Define one meaning and one expected response for each severity across your whole estate, write it down, and apply it identically in every Include file.

<a id="bp-sev-2"></a>
>[!TIP]
>BP-SEV-2: Only set `critical` for a condition that the person who receives it can and must act on. Use `warning` for anything that is worth knowing but does not need immediate action.

A `critical` that is routinely ignored teaches Operators to ignore all of them. If nobody is expected to act on a condition, it should not be `critical`, and if nobody is ever going to look at it, consider whether it needs a severity at all.

## Why Operators Stop Seeing Severities

Operators are people, and the way they respond to a screen is shaped by what it usually shows. Two separate things go wrong when `critical` and `warning` items are left in place without anyone acting on them.

* **Desensitization.** When Operators see the same `critical` day after day and nothing happens, they learn that red is normal. The lesson does not stay with that one item. They start to treat all red, and then all amber, as background, and respond more slowly and less seriously, including to the items that matter. A count of warnings that is never zero has the same effect.

* **Hidden new issues.** Even a conscientious Operator cannot easily see a new `critical` on a view that already has many. The view does not change in a way that stands out, the Event Ticker is already busy, and nothing says that this one is different. The new, important problem is hidden by the old, ignored ones, and this happens without anyone stopping paying attention.

Severity also propagates. A Dataview, a Managed Entity and every item above them, all the way up to the Gateway, takes the highest severity of what it contains. One ignored `critical` therefore keeps every item above it red, and stops those items from showing anything new that happens beneath them.

Both effects build up slowly and are not visible until an important issue is missed. They are not a fact of life to put up with, but a sign that the monitoring is not working as intended.

The aim is a view that is _all green or grey in normal operations_, where any `warning` or `critical` is new, means that something has changed, and needs a decision. Treat any `critical` or `warning` that is not being actioned as a defect, and deal with it in one of these ways:

1. **Fix the cause**, if the problem is real and can be fixed.

1. **Fix the Rule**, if the threshold, delay or target is wrong, so that it only goes red for conditions that need action.

1. **Remove the severity** with the Rule, or leave the cell `undefined`, if nobody is ever going to act on it. See [Undefined](#undefined).

1. **Snooze it**, if the condition is real and must be ignored for a period, or until something changes.

<a id="bp-sev-3"></a>
>[!TIP]
>BP-SEV-3: Aim for an all green or grey view in normal operations. Treat every `critical` or `warning` that is not being actioned as a defect to fix, tune, remove or snooze, never as normal.

### Snooze

Snooze is for something that really must be ignored, either for a period or until something changes. A snoozed item is out of the way, so the view can go back to green or grey, but it is not hidden forever. A snooze condition decides when it comes back, and you should choose the condition that matches the reason for the snooze:

| Situation                                                      | Snooze until                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| One-off planned work or a short, known outage                  | A time period, or a date and time                                               |
| A known fault that is being repaired                           | The severity changes, so that a recovery or a worsening comes back to attention |
| A cell that shows a stuck or constant value that is understood | The value changes (cells only)                                                  |

The snooze commands can combine conditions, and the item is unsnoozed when the first one is met. See the [Snooze](../01-overview/02-glossary.md#snooze) glossary entry for the official documentation.

Snooze has effects that you must know about. Snoozing an item stops its severity propagating to its parents, stops the Event Ticker reporting its severity changes and prevents Actions and alerts from running, so a snoozed `critical` will not raise an incident. These are the reasons that a snooze should have a limit and an owner, and should be looked at again. ITRS provides settings to report the severity changes that automatically unsnooze an item, and to force Actions on snoozed items, and your administrators should decide whether to use them.

A severity-based snooze may not behave as expected if the severity changes to `undefined`, because the item does not return to attention in the way that you expect. Prefer a time limit in addition to a severity condition when the item can become `undefined`.

For a regular, planned window, such as a nightly batch or weekly maintenance, use [Active Times](../01-overview/02-glossary.md#active-time) in the Rule rather than snoozing by hand each time.

<a id="bp-sev-4"></a>
>[!TIP]
>BP-SEV-4: Use snooze, with a time limit or a condition chosen to match the reason, for anything that must be ignored for a period or until something changes. Record why and who snoozed it, and review snoozes regularly so that they are not used to hide problems.

## Undefined

`undefined` has two meanings, and the difference matters.

1. **Not judged, by mistake.** No Rule has set a severity, so nobody has decided whether the value is good or bad. This is a gap in the monitoring, for example a new cell that no Rule covers, or a Rule that does not match. It should be found and fixed.

1. **Not judged, by choice.** The cell is deliberately left `undefined` so that the view is not filled with green. For many cells, such as each row of a long list of disks or processes, only the exceptions matter: the fact that a cell is not `warning` or `critical` is the information. The positive confirmation of `ok` is optional and depends on the context.

Both leave the cell without a color, which is why they are easy to confuse. To keep them apart:

* Set `ok` explicitly where the positive confirmation has value. This is typically for anything that can fail silently, such as a heartbeat, a connection, the completion of a job or a count that must not drop to zero, and for anything that an Operator needs to see is actually being checked.

* Leave a cell `undefined` where only the exceptions matter, and the sheer number of `ok` cells would hide the ones that are not.

* Never let `undefined` hide a check that has stopped working. Where silence would be a failure, monitor for that explicitly, for example with a Rule on the sampler's own status or on how old the data is, so that a broken check shows as a real `warning` or `critical`, not as an absence.

* Record which Dataviews are intended to leave cells `undefined`, for example in the documentation of the Include file that contains the Rules, so that the next engineer does not take it for a gap.

Both `undefined` and `ok` rank below `warning` and `critical`, so neither raises the severity that rolls up to the Managed Entity.

<a id="bp-sev-5"></a>
>[!TIP]
>BP-SEV-5: Decide for each Dataview whether positive confirmation is needed. Set `ok` where it is, leave cells `undefined` where only exceptions matter, and monitor explicitly for checks that could fail silently so that `undefined` never hides a failure.

## Escalation

A single bad value is often not a problem: a Netprobe reconnects, a cache is busy for a moment, or a queue spikes and drains. Raising `critical` on the first bad sample trains Operators to expect false alarms. Move through the severities in steps, so that `warning` means "this is wrong" and `critical` means "this has stayed wrong, or is wrong in a way that cannot wait". The [escalating rule](../05-configuration/05-rules.md#the-escalating-rule) does this.

Some conditions are a failure the moment they are seen, such as a process that must always be running, and should go straight to `critical`.

<a id="bp-sev-6"></a>
>[!TIP]
>BP-SEV-6: Escalate in steps with delays, from `warning` to `critical`, for conditions that can clear on their own, and go straight to `critical` only for conditions that are a failure when first seen.

## Severity and Priority

Severity describes the state of the monitored item. It does not describe how important the item is to the business. A `critical` on a test server is still a `critical`, but it should not get the same response as one on a production trading system. Do not inflate or reduce the severity to express this. Carry the importance in the entity, for example in the `ENVIRONMENT` and `CATEGORY` [attributes](03-entity-attributes.md), the `INCIDENT` and `SLA` attributes, or an [Annotation](../01-overview/02-glossary.md#annotation), and let the notification and incident rules use it together with the severity.

<a id="bp-sev-7"></a>
>[!TIP]
>BP-SEV-7: Keep severity independent of business priority, and use attributes or Annotations to carry how important the entity is.

### Severity and ITIL

Geneos severities do not map directly to ITIL priorities. ITIL (and most IT service management ("ITSM") tools that follow it) calculates the priority of an incident from two separate inputs, its _impact_ on the business and its _urgency_, usually through a matrix that gives priorities such as P1 to P4. Geneos has no such matrix. Its severity is a single measure of the state of one monitored item, and says nothing about the impact of that state on the business or how quickly it needs to be resolved.

This is because Geneos is a mature product that has been used in global financial services for many years, and its severity model was not designed around ITIL. For the same reason the guidance in this guide, which is about making each severity mean something consistent and actionable, is deliberately independent of any one service management framework.

So, do not try to make `critical` mean P1, or `warning` mean P3. A one-to-one mapping loses information, and will either over-state or under-state the priority of many incidents. Instead:

1. Send the severity to your ITSM tool as one input, together with the entity's [attributes](03-entity-attributes.md) and any [Annotations](../01-overview/02-glossary.md#annotation).

1. Use the attributes to derive impact. For example, `ENVIRONMENT`, `CATEGORY`, `APPLICATION` and `SLA` say what is affected and how much it matters, and `INCIDENT` says whether a ticket should be raised at all.

1. Derive urgency from what you know of the condition, such as how long it has been `critical`, or from the `SLA`.

1. Let the ITSM tool apply its own impact and urgency matrix to calculate the priority.

This keeps each system doing what it is good at, with Geneos reporting the state and the ITSM tool deciding the priority.

<a id="bp-sev-8"></a>
>[!TIP]
>BP-SEV-8: Do not map Geneos severities directly to ITIL priorities. Pass the severity and the entity's attributes to your ITSM tool and let it derive impact, urgency and priority.

## Related Guides

* [Rules](../05-configuration/05-rules.md)

* [Entity Attributes](./03-entity-attributes.md)

* [Glossary](../01-overview/02-glossary.md#severity)
