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

<a id="bp-at-1"></a>
>[!TIP]
>**BP-AT-1:** Use the supplied holiday calendars from the Cordial repository. Install them as a separate include set, add only the regional files that your Gateway needs, and refer to a named calendar in your own Active Times. Avoid writing your own copy of public holidays.

Nobody needs a routine alert on a public holiday or on a day when an exchange is closed. A calendar of these days is large and changes every year. ITRS Professional Services publishes holiday calendars for you to use. This saves you from collecting the dates, converting them and keeping them up to date.

The calendars are an optional archive, `geneos-holiday-includes-vYYYY.MM.DD.tar.gz`. They are separate from the standard ITRS Include files. The version is the date when the source data was fetched. Each calendar is an Active Time that holds full-day dates. It has the override setting, so that you can use it to switch off monitoring on those days.

### What the Archive Contains

The calendars cover public holidays and exchange closures for many financial centers. Each region has one Include file:

| Region | Include file |
| ------ | ------------ |
| Africa | `holidays.layer0.af.xml` |
| Asia, without India | `holidays.layer0.as.xml` |
| Europe and the United Kingdom | `holidays.layer0.eu.xml` |
| India | `holidays.layer0.in.xml` |
| North America, with Mexico | `holidays.layer0.na.xml` |
| Oceania | `holidays.layer0.oc.xml` |
| South America | `holidays.layer0.sa.xml` |

The names are regions and not country codes. The calendar names show the country, the place and the kind, for example `Holidays - UK England and Wales - Public` or `Holidays - DE Xetra and Frankfurt - Exchange`. In the Gateway Setup Editor (GSE), the calendars are in the **Layer 0 - Holidays** Active Time group, with a group for each country. Each calendar uses the time zone of its place. A calendar holds dates for the current year and for up to five years ahead, and it records the source of each date.

>[!IMPORTANT]
>ITRS Professional Services made the calendars with the help of AI tools. People have not validated them. Check each date, each place and each market against an official source before you rely on a calendar. The archive has a runbook that explains how the dates were collected and its limits.

### Install the Calendars

<a id="bp-at-2"></a>
>[!TIP]
>**BP-AT-2:** Check every holiday calendar before use. Copy any calendar that is disabled, or that you must change, to your own Include file under a different name. Never edit the supplied files.

The supplied files are read-only, and a later version replaces them. A copy that you own keeps your changes safe. The calendars that have Low-confidence source data are supplied disabled, because their dates are not certain. See [Use a Disabled or Changed Calendar](#use-a-disabled-or-changed-calendar).

Download the archive from the [Cordial releases](https://github.com/ITRS-Group/cordial/releases) page. <!-- CHECK: confirm that the holiday archive is a release asset on this page. --> Then install it with the `geneos` command on the Gateway host:

```bash
geneos includes install geneos-holiday-includes-v2026.12.02.tar.gz
```

The command puts the files in a version directory, `gateway/includes/holidays-v2026.12.02`, and creates a link for each region, such as `gateway/includes/holidays.layer0.eu.xml`. It does not add the files to a Gateway setup, and it does not enable any calendar. The standard `geneos includes install` command, without an archive, does not install the holiday calendars.

Use `--prefix holidays` to work with the holiday files only:

```bash
geneos includes list --prefix holidays
```

If you cannot use the `geneos` command, extract the archive and run the supplied script with the full path to the Include directory:

```bash
tar -xzf geneos-holiday-includes-v2026.12.02.tar.gz
cd geneos-includes-v2026.12.02
sh scripts/install-includes.sh /opt/itrs/geneos/gateway/includes
```

The script refuses to replace a version that is already installed. It creates only the links that are missing.

### Add the Regions to the Gateway

Add only the regional files that you need. Each Include file in a setup needs a unique priority. The holiday files define Active Times only, so they do not override other files. Use a path that is relative to the Gateway directory, so that you can move the installation:

```bash
geneos set gateway NAME \
    -i 10100:../../includes/holidays.layer0.eu.xml \
    -i 10110:../../includes/holidays.layer0.na.xml
```

<!-- CHECK: the priorities 10100 and 10110 are suggestions that follow the 10000 range of the other supplied Include files. Make sure that they do not clash with your own priorities. -->

If you use the GSE instead, add each file in the **Includes** section with the same priority and path. After this, the calendars appear under **Active Times**.

### Use the Calendars in Your Active Times

Refer to a named calendar from your own Active Time. Do not refer to the country group. A calendar is an override, so it switches your schedule off on the days that it holds. This example is a working week in London that excludes the public holidays of England and Wales:

```xml
<activeTime name="London monitoring hours">
    <scheduledPeriod>
        <startTime>08:00</startTime>
        <endTime>18:00</endTime>
        <days>
            <monday>true</monday>
            <tuesday>true</tuesday>
            <wednesday>true</wednesday>
            <thursday>true</thursday>
            <friday>true</friday>
        </days>
    </scheduledPeriod>
    <activeTime ref="Holidays - UK England and Wales - Public"/>
    <timezone><Europe>London</Europe></timezone>
</activeTime>
```

Use these rules:

* **Name your own schedule.** The calendars give only the days that are not active. They do not give working hours. Keep your own schedules for the hours, and add the calendars to them.

* **Choose public or exchange.** A public calendar and an exchange calendar can both apply to one place. If you refer to both, Geneos switches off monitoring for the dates of both. Choose only the exchange calendar if trading continues on a public holiday.

* **Think about the time zone.** An exchange calendar uses the time zone of its exchange. This can be different from the time zone of your office.

* **Use one schedule for each team.** Refer to the calendars from a few named Active Times, such as one for each region of support. Then use those Active Times in your Rules and Samplers. A change then happens in one place.

Calendar time zones need the Gateway to control the Active Times of its Samplers. The older Netprobe-side scheduling does not support them. If you use `itrs.layer0.foundation.xml`, the setting is already on. If not, set it in the `activeTimes` section of your Gateway setup. Add it to the section if you have one, and do not make a second section:

```xml
<activeTimes>
    <gatewayControlledProbeActiveTimes>true</gatewayControlledProbeActiveTimes>
</activeTimes>
```

>[!NOTE]
>**Samplers that read files.** The rule in [When NOT To Use Active Times](#when-not-to-use-active-times) still applies. Do not use a holiday calendar at the Sampler level for a Sampler that reads file contents.

### Use a Disabled or Changed Calendar

Every calendar with Low-confidence source data is supplied with `disabled="true"`. Referring to it does not switch it on. Use this method to make a copy that you have checked:

1. Read the source of the calendar in the regional document or in the comment in the XML file.

2. Copy the Active Time to your own Include file, such as `<site>-config.layer0.foundation.xml`, or to your main Gateway setup.

3. Check each date against the official source. Change the dates that are wrong, and add the days that your business observes.

4. Give the copy a name that is different from the supplied name, for example `Holidays - Local - Malaysia`, and enable it.

5. Refer to your copy by that name in your schedules. Leave the supplied calendar disabled.

Use the same method for a calendar that you must change, and for days that are special to your own organization. Put the days that apply to your own company, such as a shutdown or a site move, in a group with the name `Holidays`. Use one name pattern for all of them, for example `Holidays - Local - Company Shutdown`.

### Keep the Calendars Current

The calendars run out. A year without dates is not a statement that there are no holidays. Check the coverage regularly, and install a new snapshot when one is available:

* **Status view.** Each regional file has an optional Type, for example `Layer 0 - Holidays Status - Europe and UK`. Add it to a Managed Entity on the virtual probe of the Gateway. It shows the confidence of each calendar, when it was gathered, the last date that it holds, and whether it is active today. Its rules warn about a calendar that is close to its end, a calendar that has ended, and a calendar that nobody has refreshed for some time. Your own copies do not appear in the view.

* **Update.** Install the new archive, and then update the links. The update checks your Gateway setups before it changes a link:

    ```bash
    geneos includes install --update geneos-holiday-includes-v2027.01.15.tar.gz
    geneos includes update --prefix holidays
    ```

    <!-- CHECK: the version in the example is not a real release. Confirm that install --update and includes update are both needed, or one of them is enough. -->

* **Remind yourself.** Add an entry to the calendar of your team to check the holiday snapshot each quarter, and always before the end of the year.

The archive has regional documents with every calendar, its dates and its sources. It also has the runbook for the monthly refresh. The same files are in the [`pkg/holidays`](https://github.com/ITRS-Group/cordial/tree/main/pkg/holidays) directory of the Cordial repository.
