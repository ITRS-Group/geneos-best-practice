# Geneos Best Practice Guide - Include Files

>[!NOTE]
>**Audience:** Monitoring Engineers, who own the content of Include files, and Geneos Administrators, who distribute them to Gateways. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

<a id="bp-inc-1"></a>
>[!TIP]
>**BP-INC-1:** Use Include files to partition Gateway configurations into manageable, reusable, and synchronizable components across multiple Gateways.

Use Include files in all but the most trivial Geneos set-ups. An Include file divides a Gateway configuration into parts. Each part has a priority, and the Gateway can merge the parts. You can share these parts and synchronize them across multiple Gateways. This saves time in the long term. It also keeps the configurations consistent and easier to maintain.

>[!NOTE]
>**The city comparison.** Building regulations are a good comparison. Every building follows the same shared rules, so each architect does not have to work them out again. Local variations are recorded next to the shared rules. Include files do the same job for Gateway configuration.

This page describes best practices for Geneos Include files. It explains how to use them, how to structure them and how to share them across multiple Gateways.

## How Include Files Work

This page does not repeat the Geneos documentation. It gives a short description of the key features of Include files, especially the process that merges configurations.

### Priorities

<a id="bp-inc-2"></a>
>[!TIP]
>**BP-INC-2:** Use a consistent priority scheme across all Gateways, and use the same priority for the same Include file on all Gateways. This makes the configurations easier to manage and maintain.

A consistent priority scheme gives the same merge result on every Gateway. Every Include file and the main setup file must have a unique priority value. A lower number is a higher priority. The value must be an integer from 1 to 2,147,483,647, and 1 is the highest priority. The setting at the top of the `includes` section is the priority of the main setup file. It is 1 by default, and you can change it. Use values below 65,534 if you want to set them with the `geneos` command. Each Include file that you add must have its own value. The priority value can be different on different Gateways, but this is not common and ITRS advises against it. You can put the priority in the file name, but you must still set the value in the configuration.

```
Main `gateway.setup.xml`, priority 1 (highest)
- 📄 Include file `include-example1.200.xml`, priority 200
- 📄 Include file `include-example2.300.xml`, priority 300
```

### Grouping Applications

<a id="bp-inc-3"></a>
>[!TIP]
>**BP-INC-3:** Decide as early as possible how applications are grouped into Include files. Group related applications in one Include file to keep the number of files manageable. Consider the added complexity and the risk of misconfiguration before you use a few large Include files.

Plan how to divide the configuration between Include files before you have many of them. A separate Include file for each application is simple at first. As the number of applications grows, the number of Include files can become too large to manage. Group related applications in one Include file, for example those that belong to the same team, service or technology. In a few cases, one large Include file is correct. Larger Include files bring more complexity, a bigger effect from a single mistake and more opportunity for misconfiguration. See [Layer 3 - Applications](../04-planning/01-monitoring-layers.md#layer-3---applications).

### Merging and Validating

The Gateway first merges the main setup file and all the enabled Include files, based on priority. Then it loads, validates and applies the resulting configuration. The order of this process is important. Some configuration items can have the same name, for example [samplers](../../reference/glossary.md#sampler), but be in different files and in a different folder hierarchy. These items cause errors about conflicting names during validation. The merge process does not check that items are valid. It only merges the files based on priority.

### Merging at the Configuration Item Level

The merge process also works at the level of configuration item folders. For example, a _Managed Entity Group_ can be defined in two Include files, or in one Include file and the main setup file. The resulting configuration is the sum of the two settings. The Gateway resolves conflicting parts based on priority. If one definition has attributes `A` and `B` and the other has `B` and `C`, the resulting group has attributes `A`, `B` and `C`. If both define attribute `B` with different values, the Gateway uses the value from the Include file with the higher priority. For example:

```
Main `gateway.setup.xml`, priority 1 (highest)
- 📁 Example Group: Attributes: A=1, B=2
  - 🟦 Entity: Attributes: C=3

Include file `include.xml`, priority 2
- 📁 Example Group: Attributes: B=3, D=4
```

After the merge, the resulting `Entity` has attributes `A=1, B=2, C=3, D=4`. `B` keeps the value from the higher priority main setup file. `D` comes from the lower priority Include file. `C` comes from the entity itself.

You can also build a [Managed Entity Group](../../reference/glossary.md#managed-entity-group) hierarchy that mirrors your attributes from many Include files. Each file repeats the group path from the top. It uses group names that exactly match the attribute values, and it adds only its own groups and entities. See [Aligning the group hierarchy with the View Path](../04-planning/03-entity-attributes.md#aligning-the-group-hierarchy-with-the-view-path).

This does not apply to configuration items that are not groups or folders, for example Samplers and Rules. The Gateway does not merge these items. If two files define an item with the same name in the same place in the hierarchy, the Gateway uses the higher priority definition and ignores the lower priority definition completely. To change one setting of such an item, copy the whole item to the file with the higher priority and then change it. If the same name appears in a different place, for example in a different Sampler group, the validation reports a conflicting name.

This feature helps you to create a read-only base configuration in one Include file. You can then override specific settings in another Include file that has a higher priority. If you do not understand the merge process, it can cause unexpected results. This guide uses this feature later.

### Merging Is Not Inheritance

The merge of Include files, and the merge of the content of configuration groups described above, is not the same as inheritance in the configuration. Merging happens first. Then the configuration items in a hierarchy of groups inherit settings from their parent groups. Inheritance is a separate process. Do not confuse it with merging.

## Categories of Include Files

<a id="bp-inc-5"></a>
>[!TIP]
>**BP-INC-5:** Keep the five categories of Include file separate. Avoid editing a functional Include file. Put your own settings in a shared configuration file, or in a local configuration file for one Gateway.

If one file holds both the supplied monitoring and your own changes, you cannot upgrade it without losing your changes. Separate files let you replace the supplied monitoring with a newer version and keep your own settings.

There are five categories of Include file. The main Gateway setup file, which loads the Include files, does not belong to any of them:

| Category | What it holds | Who can edit it | The Cordial example |
| -------- | ------------- | --------------- | ------------------- |
| Functional | Types, Samplers, Rules, commands and default values for one monitoring function. | Nobody. It is read-only, versioned and replaced by an upgrade. | `itrs.layer1.server-health.xml` |
| Shared configuration | The settings of your organization for many Gateways: groups, attributes, Types that you add, and changed variables. | The Monitoring Engineers. It is editable and under version control. | `acme-config.layer1.server-health.xml` |
| Local configuration | Settings for one Gateway or one Gateway server. | The owner of that Gateway. | The main setup file and its local Include files. |
| Template | An example or a starting point. You copy it and then change the copy. | Nobody edits the original. | `config.layer1.server-health.xml` in the archive |
| Metadata | Information about your estate that another system generates, such as a list of servers from a Configuration Management Database (CMDB). | Nobody edits it. A program writes it. | A file that a script or a configuration server generates |

### Functional

A functional Include file gives specific monitoring functionality, and you can share it across many Gateways. It gives consistent monitoring across your estate. Use these rules:

* **Read-only.** Make the file read-only, so that a user cannot change it by mistake. An upgrade replaces it.

* **Self-contained.** The file defines the defaults of its own variables, as far as the function allows. A user needs only to attach its Type to Managed Entities. See [Writing Include Files for Distribution](./06-writing-include-files.md).

* **One function.** The file holds one unit of function, such as the health of a server or the Geneos components. See [Monitoring Layers](../04-planning/01-monitoring-layers.md).

* **A clear name.** The supplied names follow the pattern `SOURCE.layerN.NAME.xml`, for example `itrs.layer2.programs-and-logs.xml`. The source is `itrs`, and the layer shows the layer of monitoring. Use your own source name for your own functional files, for example `acme.layer3.trading.xml`.

The optional holiday calendars are also a read-only, versioned source of Include files, with the source name `holidays`. See [Active Times](./04-active-times.md#holiday-calendars).

### Shared Configuration

A shared configuration file holds your organization's choices for the functional files. For each functional file, there is normally one shared configuration file that has the matching name. It holds the Managed Entity Groups that get the Types, the attributes of those groups, and the changed variables in a `Local` Environment. These files are editable and reloadable, so a change is easy. They must be under version control and have one editing point. See [Gateway Configuration Version Management](./07-version-management.md).

The supplied name is `<site>-config.layerN.NAME.xml`, for example `acme-config.layer1.server-health.xml`. The `-config` part shows that this is a site file and not a functional file.

### Local Configuration

A local configuration file belongs to one Gateway. It holds settings that are only true for that Gateway, such as its Probes and Managed Entities. Keep authentication and other access settings in separate files from the monitoring settings, so that you can protect them with different permissions. The `geneos` command also generates a local file, `instance.setup.xml`. It holds the Gateway name, the listening ports and the Gateway variables. Do not edit it. The command writes it again when you change the instance.

### Templates

A template is an example or a starting point for new monitoring. You copy it and change the copy. The original stays as it is. The Cordial archive has a template, `config.*.xml`, for each functional file. The installation copies it once to your site directory with the site name, and never overwrites it afterwards. The template for the authentication settings is the only file for that function. There is no read-only authentication file, because authentication is specific to each site.

| Template | What it gives you |
| -------- | ----------------- |
| `config.layer0.authentication.xml` | Authentication on, two roles, and example users. Replace the example users before use. |
| `config.layer0.foundation.xml` | An empty file for your own foundation settings. |
| `config.layer1.server-health.xml` | A Managed Entity Group with its attributes and Type, and an empty `Layer 1 - Server Health Local` Environment. |
| `config.layer2.programs-and-logs.xml` | A Managed Entity Group for the Application Baseline, and an empty `Local` Environment. |
| `config.layer2.database-health.xml` | An empty file for your own database connections. |
| `config.layer3.geneos.xml` | An example hierarchy of Managed Entities for Geneos, the variables of each component, and override Environments. |

### Metadata

A metadata file gives information about the structure of your estate, so that the configuration follows the real systems. A program or a script generates it, for example from a CMDB or a list of servers. It can be a local file that is reloaded, or a file that the Gateway fetches from a URL. Nobody edits it by hand, because the next run replaces the change. Put it at a priority that fits its content. For example, a generated hierarchy of groups merges with the groups that your shared files define. See [Entity Attributes](../04-planning/03-entity-attributes.md).

## Where Include Files Live

<a id="bp-inc-6"></a>
>[!TIP]
>**BP-INC-6:** Refer to shared Include files through a stable link and a relative path, so that you can move the installation and upgrade a version without a change to any Gateway setup.

A Gateway setup that names a version directory must change each time that you upgrade. A setup that names a link does not change. The link points to the current version, and the upgrade moves the link. A relative path keeps the setup valid when you move the installation or build a copy on another server.

The `geneos` command and the Cordial archive give this layout for the site `acme`:

```text
/opt/itrs/geneos/gateway/
├── includes/
│   ├── itrs.layer1.server-health.xml -> itrs-v2.0.0/itrs.layer1.server-health.xml
│   ├── itrs.layer3.geneos.xml -> itrs-v2.0.0/itrs.layer3.geneos.xml
│   ├── itrs-v2.0.0/
│   │   └── itrs.layer1.server-health.xml ...
│   ├── holidays.layer0.eu.xml -> holidays-v2026.12.02/holidays.layer0.eu.xml
│   └── acme-config/
│       ├── acme-config.layer0.authentication.xml
│       └── acme-config.layer1.server-health.xml
└── gateways/
    └── prod-gw1/
        ├── gateway.setup.xml
        └── instance.setup.xml
```

The setup of a Gateway in `gateways/prod-gw1` refers to a file as `../../includes/itrs.layer1.server-health.xml`. This is relative to the directory of the Gateway.

Use these commands for the lifecycle of the files:

```bash
geneos includes install                  # install the files in the geneos program
geneos includes list --gateway           # see which Gateways use which files, by priority
geneos includes update                   # move the links to the new version
geneos includes delete                   # remove versions that no Gateway uses
geneos includes fix --dry-run            # find broken references that have one replacement
```

* **Install.** `geneos includes install` puts a version of the functional files in a version directory, makes the links, and copies the templates once. It does not add a file to a Gateway or enable any monitoring.

* **Update.** `geneos includes update` moves the links to a new version. It first checks that no Gateway uses a link that has no replacement in the new version. If one does, nothing changes. You can go back to an earlier version with `--version`.

* **Delete.** `geneos includes delete` removes only versions that no Gateway refers to.

* **Fix.** `geneos includes fix` repairs a broken reference that has exactly one replacement with the same name. Use `--dry-run` first.

Test an upgrade on a Gateway that does not monitor production, and read the update notes. A new version of a functional file can add or rename items, and your site files can refer to the old names. See [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md).

A location can also be a URL. The Gateway then fetches the file from a web server. A URL suits a metadata file or a file that you distribute from a central server. See [Include Files from a URL](#include-files-from-a-url).

## Choosing Priorities

BP-INC-2 asks for one priority scheme for all Gateways. Remember that a lower number wins. The most specific file must have the lowest number, and the supplied functional files must have the highest. Then each of your files can override the file that it extends.

This scheme follows the numbers that the supplied profiles use:

| Priority | Content | Example |
| -------- | ------- | ------- |
| 1 | The main setup file | `gateway.setup.xml` |
| 2 to 99 | Authentication and access settings | `acme-config.layer0.authentication.xml` at 2 |
| 100 to 199 | Files that `geneos` generates | `instance.setup.xml` at 150 |
| 200 to 499 | Local files for one Gateway | Entities of this Gateway |
| 500 to 999 | Shared configuration files, one for each layer | 500 for Layer 0, 510 for Layer 1, 520 for Layer 2, 530 for Layer 3 |
| 1000 to 9999 | Reserved | |
| 10000 and above | Functional files, one for each layer | 10000 for Layer 0, 10010 for Layer 1, 10020 for Layer 2, 10030 for Layer 3 |

Use these rules:

* **Pair the files.** Give a functional file and its shared configuration file numbers that follow the layer: 10010 and 510 for Layer 1. The shared file has the lower number, so it overrides the functional file.

* **Leave gaps.** Use steps of 10, so that you can add a file between two files without renumbering.

* **Use the same numbers on all Gateways.** A file keeps its number everywhere. A different number on a different Gateway gives a different result for the same file.

* **Do not use the same number twice.** The priority is unique for each Gateway, across all Include files and groups.

* **Put your own functional files in the same range.** Give a Layer 3 application file a number above 10030, such as 10100, and its shared file a number in the range from 500 to 999.

A short example of the `includes` section for a Gateway:

```xml
<includes>
    <priority>1</priority>
    <include>
        <priority>2</priority>
        <required>true</required>
        <location>../../includes/acme-config/acme-config.layer0.authentication.xml</location>
    </include>
    <include>
        <priority>150</priority>
        <required>false</required>
        <location>instance.setup.xml</location>
    </include>
    <includeGroup name="ITRS Layer 1 - Server Health">
        <include>
            <priority>510</priority>
            <required>true</required>
            <location>../../includes/acme-config/acme-config.layer1.server-health.xml</location>
        </include>
        <include>
            <priority>10010</priority>
            <required>true</required>
            <location>../../includes/itrs.layer1.server-health.xml</location>
        </include>
    </includeGroup>
</includes>
```

Use an Include group to keep the files of one function together in the GSE. A group has no effect on the merge. Only the priority of each file does.

## Reloading and Required Files

<a id="bp-inc-7"></a>
>[!TIP]
>**BP-INC-7:** Set shared Include files to reload automatically, and in production give the reload an Active Time. Mark an Include file as required unless the Gateway can run without it.

A Gateway that reads an Include file only at start-up needs a restart for each change. Automatic reload applies a change without a restart. An Active Time makes the change happen in a window that you control, and not during the business operating hours.

* **Reload interval.** Set the interval, in seconds, in the `reloading` section of `includes`, or on one Include file. The Gateway checks the file after each interval, and it reloads the setup if the file changed. Set `applyToIncludes` to true if the setting must apply to the Include files and not only to the main setup file. A setting on one Include file overrides the general setting.

* **Active Time.** Give the reload an Active Time, so that the Gateway reloads only in the window. A change then waits for the window.

* **Manual reload.** A `SIGUSR1` signal makes the Gateway reload its setup at once. Use it when a change must apply now.

* **Required files.** If a required file cannot be read, the Gateway does not apply the setup. If a file that is not required cannot be read, the Gateway writes errors to its log and continues without the file. Make functional and shared files required, because a Gateway without them has no monitoring and no warning. Use "not required" only for a file that may not exist, such as a file that another process generates.

```xml
<includes>
    <priority>1</priority>
    <reloading>
        <reloadInterval>300</reloadInterval>
        <activeTime ref="Gateway - Reload Window"/>
        <applyToIncludes>true</applyToIncludes>
    </reloading>
    <!-- includes -->
</includes>
```

>[!NOTE]
>**Review before reload.** A Gateway that reloads automatically uses a change as soon as the file changes. Keep the shared files under version control, review each change before it reaches the shared location, and use a validation hook. See [Gateway Configuration Version Management](./07-version-management.md).

## Include Files from a URL

<a id="bp-inc-9"></a>
>[!TIP]
>**BP-INC-9:** To let Gateways collect shared Include files from a central web server, use HTTPS with certificate verification and authentication, keep the main setup file local, and test the failure cases before you depend on it.

A Gateway can read an Include file from a web server and not from its file system. The location of the file is then a *remote* location: the complete URL, with the protocol and, if needed, the port. For example: `https://config.example.internal:8443/setups/itrs.layer2.programs-and-logs.xml`. A publishing step puts each released file on the server, and each Gateway collects it. No agent or file copy runs on the Gateway server.

This method moves the distribution from a push to a pull. [Choose Between a URL and a Push](#choose-between-a-url-and-a-push) compares them.

### How Remote Include Files Work

* **Read-only.** The Gateway downloads the file and never writes it. The Gateway Setup Editor (GSE) shows it as read-only. It loads the file through the Gateway, so the Gateway must be connected. A remote file has no path on the Gateway server.

* **Where the URL goes.** Put the URL in the location of an Include file in the `includes` section of the main setup file. Only the main setup file can have an `includes` section. An Include file cannot include another file. The priority works as for a local file, and each priority must be unique (see [BP-INC-2](#bp-inc-2)).

* **The `remote` section.** Set the transfer options in the `remote` section of an Include file, or of an Include group. All files in a group, and in its nested groups, use the settings of the group, unless the file has its own settings.

| Setting | Meaning |
| ------- | ------- |
| Timeout | The time, in seconds, that the Gateway waits for the transfer to end. The default is 0, which means no time-out. Set a value. |
| Credentials | A user name and a password. The password can be in plain text, or encrypted (`std` or `stdAES`). Use an encrypted password. |
| Authentication | Basic and GSS-Negotiate (Kerberos) are both on by default. Select one. Kerberos needs the options `-kerberos-principal` and `-kerberos-keytab` on the Gateway command line, and it works on Linux only. |
| Certificate verification | *None*, *Against authority*, or *Against authority and hostname*. Use the last one. It needs a file of CA certificates in PEM format. The default path on Linux is `/etc/pki/tls/certs/ca-bundle.crt`. Other Linux distributions use other paths. |
| Proxy | The host, the port (80 for HTTP and 443 for HTTPS by default) and the type: HTTP, HTTP 1.0, SOCKS 4, SOCKS 4A, SOCKS 5 or SOCKS 5 Hostname. The authentication choices are the same as for the server. |

The Gateway uses the cURL library for the transfer. The Gateway package includes its own copy in its `lib64` directory, so you install no library on the Gateway server.

### Caching and an Unavailable Server

The Gateway keeps a copy of each remote file in its cache. If it cannot use the file at the URL, it uses the cached copy.

* **Location.** The cache is always the `cache` directory in the working directory of the Gateway. No option moves it. Keep the working directory on storage that survives a restart, or a Gateway that starts with an empty directory has no copy to use.

* **Content.** The cache holds the setup files that the Gateway used before it stopped. The `-skip-cache` option makes the Gateway load its setup from the files on disk, and not from the cache.

* **A restart while the server is down.** The Gateway starts with the cached copy. It writes errors to its log, for example `Remote Include download error: "URL" - Failed to connect` and `Unable to retrieve include file from "URL". Checking cache for previous version.` The Gateway starts although the log has errors, so a Gateway that runs an old copy shows no other sign.

* **A first start with a required file.** If the cache is empty and the file is required, which is the default, the Gateway does not start. The log has `Could not load setup: Unable to use cached setup for URL` and `Setup validation failed - unable to start Gateway`. The `validate-setup` hook does not run.

* **A first start with a file that is not required.** The Gateway starts without the file and writes the same errors, so none of the monitoring in that file runs. The Gateway collects the file at the first reload interval after the server comes back.

* **A file that cannot be read.** If the Gateway downloads a file that is not well-formed XML, it writes the same `Unable to retrieve include file ... Checking cache for previous version` error, uses the cached copy and keeps running. The Gateway does not check everything in a file that is well-formed XML. A file with an element that the schema does not have loaded with no message. Check the files before you publish them.

* **Old content.** When the Gateway uses the cache, it runs a version that can be old. Alert on the log lines above, and report the version that each Gateway runs. See [BP-VER-2](./07-version-management.md#bp-ver-2).

* **A cache that is not valid.** The FAQ [Could not load remote setup for gateway](https://docs.itrsgroup.com/docs/faq/geneos/115004030689-geneos-how-to-fix-could-not-load-remote-setup-for-gateway-error-when-opening-gateway-setup-editor/index.html) gives this fix: stop the Gateway, delete the `cache` directory in its working directory, and start it again. Use it only if you must. It removes the copy that the Gateway uses when the server is down.

### Reloading a Remote File

A Gateway does not reload its setup unless it has a reason to. There are three ways to make it read a changed remote file:

* **A reload interval.** Set `reloadInterval`, in seconds, in the `reloading` section of `includes`. Set `applyToIncludes` to true, or the interval applies to the main setup file only. An Active Time limits the reload to a window. See [BP-INC-7](#bp-inc-7).

  At each interval, the Gateway sends an HTTP `HEAD` request for each remote file. It downloads the file only if the `Last-Modified` header shows a change. The Gateway then merges the file, runs the hooks and applies the setup. A file with a new date is found. A file that changes but keeps its date is not found. A web server that sends no `Last-Modified` header is never found to have a change, also when the size or the `ETag` header changes. Use a web server that sets `Last-Modified` from the date of the file, and publish each release as a file with a new date.

  The Gateway reloads only a file that is *newer*. We tested a file with an older date than the one that the Gateway holds, and the Gateway did not load it. A rollback must therefore give the old content a new modification time. See [Roll Back a Release](./08-promotion-and-pipelines.md#roll-back-a-release).

  If the reload has an Active Time, the Gateway waits for the window. In our tests, a change that arrived outside the window loaded when the window opened. See [Choose the Reload Settings](./08-promotion-and-pipelines.md#choose-the-reload-settings).

  If the server cannot be reached at an interval, the Gateway writes nothing to its log and keeps the setup that it runs. Monitor the server, because the Gateway log does not show the failure.

* **A command.** The `/GATEWAY:reloadSetup` command (the target XPath is `/geneos/gateway/directory`) reloads all files, or the file or the group that you name. The REST API has the same command. Check the result in the `Gateway-includesData` plug-in. A publishing step can run the command, so that Gateways do not wait for the interval. <!-- CHECK: test /GATEWAY:reloadSetup with a remote file, and confirm that it downloads the file again as the signal does -->

* **A signal.** A `SIGUSR1` signal makes the Gateway reload its setup files at once. It downloads each remote file again, also when its date has not changed. It ignores Active Times.

If a reload cannot use a downloaded file, the Gateway keeps the setup that it runs. See "A file that cannot be read" above.

### The Main Setup File from a URL

The Gateway documentation describes remote files as Include files only. The main setup file cannot come from a URL. If the `-setup` option has a URL, the Gateway writes `Setup filename specified on the command line is invalid` and starts with the file `gateway.setup.xml` in its working directory, which can be a different setup. The `geneos` command refuses to start a Gateway whose setup is a URL, with the error `file does not exist`.

Keep the main setup file on the Gateway server. Put in it the Gateway identity, the Probes, the operating environment, and the `includes` section with the URLs. The Gateway then starts without a web server. The main file is also the one place that sets the URLs, the credentials and the priorities.

### Version Management and Hooks

* **Keep Git as the source.** The web server holds a released commit of the repository, not a branch that people can change. A publishing step copies the released files to the server. See [BP-VER-1](./07-version-management.md#bp-ver-1).

* **Hooks.** The `validate-setup` hook runs at start-up, when a user saves a setup, at a rollback, on a validation signal and at each reload of a remote file. The hook receives the merged setup with the new content. For a reload at an interval, `_VALIDATE_TYPE` is `Automatic Reload`, and for a `SIGUSR1` signal it is `SIGUSR1`. The `post-setup-apply` hook runs after the Gateway applies the reload, with `_COMMENT` set to `Triggered by reload interval` or `Triggered by USR1 signal`. A `validate-setup` hook that exits with a non-zero code stops the reload, and the Gateway keeps the setup that it runs. A hook that reports an issue with the severity `Error` does not stop it: the Gateway applies the setup. Use `Critical`, or a non-zero exit code, to stop a reload. Also validate each file before the publishing step publishes it, because the first check of the Gateway is after the file is on the server. Do not use the `post-setup-apply` hook as the only record of the version that runs. Report the version in another way.

* **Hot standby.** Each Gateway of a pair collects the files itself. Both must reach the server, and both must run the same version. Publish the new version, reload the standby Gateway first, check it, and then reload the primary Gateway. See [Hot Standby Gateways](./09-hot-standby.md#include-files-and-synchronization).

### Choose Between a URL and a Push

| Question | Include files from a URL | Files pushed to each Gateway server |
| -------- | ------------------------ | ----------------------------------- |
| How does a change arrive? | The Gateway collects it at an interval, on a command or on a signal. | A pipeline copies the files, and then reloads or restarts the Gateway. |
| What must be reachable? | The web server, from every Gateway. Also the CA certificates and the credentials. | Every Gateway server, from the pipeline (SSH, an agent, or the remote support of the `geneos` command). |
| What if the central system is down? | The Gateway uses the cached copy. A first start with no cache can fail. | The files are on the disk of the Gateway. Nothing depends on the pipeline when the Gateway runs. |
| Who can change what runs? | Anyone who can write to the web server. Protect the server as you protect production. | Anyone who can write to the Gateway directory. |
| How do you see the version? | One place shows what is published. Read what each Gateway runs from each Gateway. | The version on each disk is a file and a commit hash. |
| Gateway hooks | They run on each reload of a remote file. | They run on the files on disk. <!-- CHECK: the reload case of a pushed file is not confirmed --> |

Use a URL when many Gateways must collect the same shared files, a pipeline cannot reach the Gateway servers, and you have a protected web server that is always available. Use a push when the hooks of the Gateway must check the files on disk, or when a Gateway must start with no central service.

### Recommendations for a URL

* **Protect the web server.** Give it the same controls as production: HTTPS, access control, a log of changes, and write access for the publishing account only.

* **Verify the server.** Set the certificate verification to *Against authority and hostname*, and install the CA certificates of your organization on each Gateway server.

* **Authenticate each Gateway.** Use an encrypted password or Kerberos. Never put a credential in the URL.

* **Set the time-out and the reload.** Set a time-out, a reload interval with `applyToIncludes`, and an Active Time in production. Check that the web server sends a `Last-Modified` header, because the interval reload uses it to find a change.

* **Mark files as required with care.** Make an Include file required only if the Gateway cannot run without it. Decide this for each file, and test it.

* **Keep the cache.** Keep the working directory of the Gateway, with its `cache` directory, on storage that survives a restart.

* **Publish versions that do not change.** Use a path with the version in it, for example `/releases/1.4.0/`, and change the URL in the main setup file to move to a new version. Or publish to one path, and use the reload to control when the change arrives. Use the same method on all Gateways.

* **Alert on drift.** The Gateway log shows a failed transfer at a restart, but not at a reload interval. Monitor the web server, alert on the errors `Unable to retrieve include file` in the Gateway log, and alert on a Gateway that runs a different version from the published version.

* **Test the failures in a test environment.** Test a server that is down at start-up and during a reload, a certificate that is not valid, a wrong password, a file that is not well-formed, a changed file, and a roll-back.

## Protecting Include Files

<a id="bp-inc-8"></a>
>[!TIP]
>**BP-INC-8:** Protect the functional and shared Include files from change. Use file system permissions, and give most users only view access to them in the Gateway authentication settings.

An Include file that a user can edit in the GSE is no longer the file that you distributed. The Gateway permissions in the authentication section control who can view and who can apply each file. The file system permissions control the direct edits that the Gateway permissions do not see.

* **Setup permissions.** A role has a setup permission with the path of a file, or the main file. The access is `none`, `view`, `apply` or `forceApply`. Use `view` for functional and shared files, and `apply` only for the roles that own them. The path must be written in the same way as the location in the `includes` section. A relative location needs a relative path.

* **Section permissions.** Enable these in the authentication settings if a role must edit only some sections, such as Rules. The GSE shows the other sections as read-only.

* **File system permissions.** Make functional files read-only for the account of the Gateway, and owned by the account that installs them. The Gateway permissions work only when a file is requested through the Gateway. They do not stop a direct edit on the server.

* **The authentication file.** Keep authentication in its own file, with the lowest numbers. Use a role that the users who edit other files cannot use to change it. Use the same Advanced Encryption Standard (AES) key file on all Gateways that share it. The Cordial authentication template explains the roles that it supplies.

* **Avoid locking yourself out.** If no user has permission to edit the setup, the Gateway reports a critical issue and you cannot apply a setup. Test a change to the permissions with an administrator who is logged in.

Read the details in the [Gateway Authentication Technical Reference](https://docs.itrsgroup.com/docs/geneos/6.7.0/security/access-controls/geneos_authentication_tr/index.html) and in the FAQ [How to configure user permissions for modifying include files only](https://docs.itrsgroup.com/docs/faq/geneos/115004022125-geneos-authentication-how-to-configure-user-permissions-for-modifying-include-files-only/index.html). See also [Authentication and Security](../03-security/02-authentication-and-security.md).

## Using Include Files Well

These rules help the Include files in a large estate:

* **Probes and Managed Entities belong to one Gateway.** Put Probes and Managed Entities only in the main setup file, in a local Include file, or in a generated file. Shared files hold groups, attributes and Types. A Managed Entity name must be unique in the whole setup, so a Managed Entity in a shared file is a conflict on every other Gateway. Virtual Probes are an exception, but the same name rules still apply.

* **Use the built-in features.** Use the self-monitoring of the Gateway where you can. Configure it in the main setup file or a local file. See [Monitoring Health](../06-operations/03-self-monitoring.md).

* **Name for XPaths and variables.** Use meaningful and consistent names for the items that appear in [XPaths](../../reference/glossary.md#xpath) or in the environment variables of Actions and Effects, for example Probes, Samplers and Types. See [Naming Conventions](../04-planning/02-naming-conventions.md).

* **Put variables in Environments.** Use variables for the key settings only. See [Variables and Environments](./03-variables-and-environments.md).

* **Design for overrides or for variables.** Choose one way for each setting. A setting that users change through a variable does not also need a copy of the Sampler. A setting that users change by copying the item does not also need a variable.

* **Use matching groups.** Use the same group names in every file, so that the Gateway merges them. Base them on the hierarchy of your attributes. Use the merge rules to build empty group hierarchies, such as Entities, that your shared files fill.

* **Use Sampler Includes to share a Sampler.** The supplied Layer 3 files add their logs and processes to the `Logs` and `Processes` Samplers of Layer 2 with Sampler Includes. Each Managed Entity then has one `Logs` view and one `Processes` view, however many applications add to them.

* **Fix the priority of Rules.** Each Rule has a priority number. When two Rules set the same property of the same item, the Rule with the lower number wins. The supplied Rules use different numbers in different files, for example 1 in the foundation file, 5 and 1005 in Layer 1 and 10000 in Layers 2 and 3. Choose the priority of your own Rule on purpose, so that it is lower than the Rule that you want to override. Keep the numbers in one scheme.

* **Comment the setup.** Explain the settings, especially in a template. Put a comment as the first item inside the element that it describes, so that the GSE shows it.

* **Do not leave content disabled.** A disabled item in a shared file is an item that nobody reads. Delete it, or keep it in version control.

* **Export data consistently.** Each functional file that publishes data creates data sets with consistent names. The supplied files export, for example, a `Layer 1 - Server Health` data set. Do not publish Samplers that only gather data for a dashboard view.

* **One place to edit and one place to synchronize.** Edit each shared file on one Gateway only, and synchronize it from that Gateway only, unless the synchronization is by version control or by a URL. See [Hot Standby Gateways](./09-hot-standby.md#include-files-and-synchronization).

* **Split a Gateway for a reason.** You can divide the setup of one Gateway into several files for access control, so that a user without permission cannot change a file. You can also divide it to make a large setup easier to manage. A file for access control must be small and clear in its purpose.

## What the Supplied Files Contain

The supplied functional files cover Layers 0 to 3. Read the documentation of each file before you use it:

| File | Layer | What it supplies |
| ---- | ----- | ---------------- |
| `itrs.layer0.foundation.xml` | 0 | The self-monitoring of the Gateway, rules for its data, history periods, persistence, settings for Self-Announcing Netprobes, and Attribute Validation. Add it to every Gateway. See [Monitoring Health](../06-operations/03-self-monitoring.md). |
| `itrs.layer1.server-health.xml` | 1 | CPU, disk, hardware and network Samplers and Rules, in one Type. |
| `itrs.layer2.programs-and-logs.xml` | 2 | Empty `Logs`, `Processes` and Windows Services Samplers for other files to extend. |
| `itrs.layer2.database-health.xml` | 2 | SQL toolkit Types and connections for MySQL, MariaDB, Oracle, PostgreSQL, SQL Server, SAP ASE and IBM Db2. It has no Rules. |
| `itrs.layer3.geneos.xml` | 3 | Types, Samplers, Rules and commands for Geneos instances, components and Gateway load. |

The [documentation of each file](https://github.com/ITRS-Group/cordial/tree/main/pkg/includes/_docs) is in the Cordial repository. Each file has a version, `v2.0.0` at the start, that is independent of the version of the `geneos` command.

## Related Guides

* [Writing Include Files for Distribution](./06-writing-include-files.md): how to structure a file that other teams use.

* [Variables and Environments](./03-variables-and-environments.md): how variables and Environments work in the files.

* [Gateway Configuration Version Management](./07-version-management.md): how to keep the files in version control.

* [Hot Standby Gateways](./09-hot-standby.md): how a pair shares and synchronizes Include files.

* [Monitoring Layers](../04-planning/01-monitoring-layers.md): the layers that the file names show.
