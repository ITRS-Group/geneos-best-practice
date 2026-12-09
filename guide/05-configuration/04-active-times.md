# Geneos Best Practice Guide - Active Times

>[!NOTE]
>**Audience:** Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Active Times let you control your monitoring across the working day and over longer periods. Use them to help "monitor by exception" and to reduce noise. Few people need events during maintenance periods or at weekends. They need only that their systems are online and working at the start of the day.

>[!NOTE]
>**The city comparison.** The heating of a building must run during working hours. A cold office at three in the morning on a Sunday is not an emergency, but a fire alarm is relevant at every hour. Active Times let you set the same kind of rule for each part of your monitoring.

## When NOT To Use Active Times

Avoid Active Times in this case:

* **File-content based [Samplers](../../reference/glossary.md#sampler).** File-content based Samplers (for example FKM, Statetracker, FIX Analyser 2 and Message Tracker) must not have Active Times at the Sampler level. Where possible, apply Active Times to plugin-specific settings. When a Sampler is outside its Active Time, Geneos does not turn it off. It suspends the Sampler, which means that Geneos skips each sample. The Sampler does not advance the read position in a file. When the Sampler is active again, it reads the file from the previous position. This almost always causes the Sampler to process activity that it must not process.

    For some plugins, such as Statetracker, the only Active Time is at the Sampler level. In these cases, focus on the Rules that changes in the data trigger.

## Active Time Variables

Abstract configuration

Set a default

## Holiday Calendars

Create and maintain a holiday calendar for each country or region where you monitor actively. You can then include the calendars in other Active Times, so that you do not trigger alerts when nobody needs them. Give each holiday calendar a name that shows clearly to other Geneos administrators what it is. Use one naming pattern for all calendars. These examples show two patterns that you can choose from:

* **Name first.** `UK Holidays` and `JP Holidays`.

* **Holidays first.** `Holidays - France` and `Holidays - Malaysia`.

Put all holiday calendar Active Times in their own group with the name `Holidays`.

A holiday Active Time normally contains only specific Dates with the Override checkbox selected.

Create a calendar entry for yourself or your team in the calendar application of your organization. Use it to update the holiday Active Times each quarter or each year.

**Create standard calendar includes**
