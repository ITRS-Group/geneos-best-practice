# Geneos Best Practice Guide - Profiles

>[!NOTE]
>**Audience:** Geneos Administrators who automate deployment. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

It is easy to install one component by hand. It is difficult to install the same components, with the same settings, on every new server, and mistakes occur. A *profile* in the `geneos` command is a named, predefined group of instances and their settings. A file holds the profile, and one command deploys it. A profile makes the installation of a Gateway the same each time.

<a id="bp-prof-1"></a>
>[!TIP]
>**BP-PROF-1:** Define each standard deployment as a profile in a profiles file under version control. Deploy with the profile, not by hand. Change the profile, not the individual servers.

## What a Profile Is

A profile is a block of YAML. It names the instances to create, for example a Gateway, a Netprobe and a Licence Daemon. It also holds their settings: ports, environment, Include files, certificates and the licensing of the Gateway. When you apply a profile, `geneos` creates the instances that do not exist and updates the instances that exist. The same profile can build a new server or update an old server to the same state.

A profile can also describe a Self-Announcing Netprobe. The Netprobe sends Managed Entities, Types, attributes and variables to the Gateway. `geneos` generates them from the components that you install on the host. The supplied Monitoring Health profiles work this way. See [Monitoring Health](../06-operations/03-self-monitoring.md).

The `geneos` command includes some supplied profiles, and you can add your own:

| Profile | What it builds |
| ------- | -------------- |
| `demo` | The laboratory system. See [Demo System](./01-demo-system.md). |
| `all` | A starting point for a real single-server system: a Gateway with the layer 0 to 2 Include files, a Netprobe, a Licence Daemon and a Web Dashboard server. |
| `health-agent` | A Self-Announcing Netprobe that reports the Geneos components on a host to a central Gateway. |
| `health-gateway` | The Gateway that receives these reports. |

Profiles do not inherit from each other. Copy the `all` profile as an example. Avoid using it as a base for other profiles.

## Where Profiles Live

The `geneos` command reads `~/.config/geneos/profiles.yaml` for the user, or `/etc/geneos/profiles.yaml` for the system. If neither file exists, it uses the built-in definitions. To use a file in another location, such as a repository checkout, give `--profiles PATH` on any command. The profile instance saves the path, so later rebuilds read the same file.

Keep your own profiles file in version control with the rest of your Geneos configuration. Keep it outside the standard user directory. Avoid putting clear-text passwords in it. The command help shows how to give secrets separately.

## Using a Profile

```bash
geneos profile list                  # see what is defined
geneos help profile all              # read about one
geneos deploy profile all            # create or update its instances
geneos start profile all             # start them
```

Use `geneos init` with a profile name for a new server. Use `geneos deploy profile` for a server that has a Geneos installation. A profile applies what you wrote and does not check that it is correct. A wrong port or a missing Include file path shows only when you examine the result. Read the generated configuration, and check `geneos ps`, before you use the result.

## Writing Your Own

A small profile has a name, a short description, and one entry for each component:

```yaml
profiles:
  application:
    _short: Application monitoring
    gateway:
      - name: application-gateway
        params:
          - gatewayname=Application Gateway
          - licdhost=licd.example.com
          - licdsecure=true
    netprobe:
      - name: application-probe
        params:
          - port=7105
```

Add the profile under the existing `profiles` key. Check it with `geneos --profiles PATH profile list`. You can set values when you apply the profile, for example from the host name, the site name or a command-line option. One profile then serves many servers. The [profiles reference](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/internal/component/profile/profile.md) describes every key and the expansion forms.

Follow these three rules to make profiles work correctly. Apply them when you write the profile, not after the first build:

* **Use a site name.** Gateway profiles refer to the [Include files](../05-configuration/02-include-files.md) under a name for your organization, the site. The same profile and the same paths then work on every server. Choose the site name one time and use it everywhere. See [Writing Include Files for Distribution](../05-configuration/06-writing-include-files.md).

* **Put the licensing in the profile.** Set the `licdhost`, `licdport` and `licdsecure` settings of the Gateway in the profile. Then the build does not give any Gateway the wrong license location. See [Licensing](./03-licensing.md).

* **Choose Transport Layer Security (TLS) one time.** A profile deploys with TLS unless you set otherwise. The profile records the choice, so a later rebuild keeps or restores it.

## Document Control

| Version | Date       | Author        | Notes           |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-12-09 | Peter Galbavy | Initial version |
