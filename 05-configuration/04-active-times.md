# Geneos Best Practice Guide - Active Times

>[!NOTE]
>**Audience:** Monitoring Engineers. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Active Times allow you control your monitoring across the working day and over wider periods. You can use them to help "monitor by exception" and to reduce noise. Not many people are interested in events during maintenance periods or at weekends, just as long as their systems are back online and functioning for the start of the day.

>[!NOTE]
>**The city comparison.** A building’s heating is expected to run during working hours, so a cold office at three in the morning on a Sunday is not an emergency, while a fire alarm is relevant at every hour. Active Times let you say the same about each part of your monitoring.

## When NOT To Use Active Times

* File-content based [samplers](../01-overview/02-glossary.md#sampler)

    File-content based samplers (such as FKM, Statetracker, FIX Analyser 2 and Message Tracker) should not have Active Times applied at the Sampler level. Where possible Active Times should be applied to plugin-specific settings. When a Sampler is outside it's Active Time is is not turned-off but instead it is suspended - effectively each sampler is skipped - so none of the work of advancing the read position in a file is done. When the sampler is reactivated the file is read from the previous location, and will almost certainly result in activity being processed that shouldn't be.

    For some plugins, like Statetracker, there is no Active Time other than at the Sampler level. In these cases you should focus more on any Rules that are triggered by changes in the data.

## Active Time Variables

Abstract configuration

Set a default

## Holiday Calendars

You should create and maintain holiday calendars for each country or region where you have active monitoring. These can then be incorporated into other Active Times to ensure that you do not trigger alerts when it is unlikely that you would need them. A holiday calendar should be named in a way that makes it clear to other Geneos managers what they are. Typical, unrelated, examples would be:

* `UK Holidays`
* `JP Holidays`

Or, 

* `Holidays - France`
* `Holidays - Malaysia`

It is probably a good idea to put all holiday calendar Active Times in their own group with the name `Holidays`.

A holiday Active Time should normally only contain specific Dates with the Override checkbox selected.

Create yourself (or your team) a calendar entry in your wider organization's chosen Calendar application to update the holiday Active Times once each quarter or annually.

**Create standard calendar includes**
