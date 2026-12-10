# Geneos Best Practice Guide - Hot Standby Gateways

>[!NOTE]
>**Audience:** Geneos Administrators, with System Administrators who prepare the servers and the firewalls. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A Gateway is the center of a Geneos system. If it stops, the monitoring stops. A hot standby pair gives you a second Gateway that takes over when the first one fails. This guide explains how a pair works, which ports it needs, how to set it up with the `geneos` command, and how to connect the endpoints. It also describes a pool of Gateways, which is a better choice for some large systems.

## How a Hot Standby Pair Works

<a id="bp-hs-1"></a>
>[!TIP]
>**BP-HS-1:** Run the two Gateways of a pair on two different servers, and let every Gateway and every monitored endpoint reach both of them. Make sure that both Gateways can reach the same Licence Daemon.

A hot standby pair has two Gateways that run at the same time. One is the active Gateway and the other waits. The pair shares one setup. If the active Gateway fails, the other Gateway becomes active and the monitoring continues. If you put both Gateways on one server, one server fault stops both. Two servers give you the protection that you want.

The setup of a Gateway has a hot standby section. It names the primary Gateway and the secondary Gateway, with a host name and a port for each. Each Gateway reads this section to learn its own role and the address of its partner. Because the pair shares one setup, this section is the same on both servers.

[Figure 14](#figure-14) shows the connections of a hot standby pair and the ports that they use:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  subgraph Pair["Hot standby pair"]
    P["Primary Gateway"]
    S["Secondary Gateway"]
  end
  L["Licence Daemon"]
  E["Monitored endpoints"]
  U["Active Consoles and<br/>Web Servers"]
  P <-->|"Gateway port"| S
  P -->|"7041"| L
  S -->|"7041"| L
  P -->|"7036"| E
  S -->|"7036"| E
  U -->|"7038"| P
  U -->|"7038"| S
```

<a id="figure-14"></a>**Figure 14.** The connections and ports of a hot standby pair.

### Ports to Open

Plan the firewall rules for both Gateways. The default ports are in [Host Preparation](../02-installation/02-host-preparation.md#network-access). Use this table to see which connections a pair adds:

| Connection | Default Port | Notes |
| ---------- | ------------ | ----- |
| Primary to secondary, and secondary to primary | The Gateway port, `7038` | <!-- CHECK: confirm that the pair uses the listening port of each Gateway, and that it follows the secure or insecure setting. --> Allow both directions. Each Gateway connects to the other. |
| Each Gateway to the Licence Daemon | `7041` | Required for both Gateways. The standby must get its licences, also when the primary has failed. See [Licensing](../02-installation/03-licensing.md). |
| Each Gateway to each standard Netprobe | `7036`, or the port of each Netprobe | Both Gateways connect to each Netprobe. Open the port from both Gateways. |
| Floating and Self-Announcing Netprobes to each Gateway | `7038` | The Netprobe opens the connection. Open the port to both Gateways. |
| Users to each Gateway | `7038` | Active Consoles and Web Servers must reach the Gateway that is active. Open the port to both Gateways. |

If you allow the insecure port, `7039`, during a migration to TLS, open it in the same way. Close it when the migration is complete.

## Include Files and Synchronization

<a id="bp-hs-2"></a>
>[!TIP]
>**BP-HS-2:** Let only one Gateway pair synchronize shared Include files. Edit the files on that pair only. Set all other Gateways to reload their Include files automatically.

Two Gateways that both write the same file can overwrite each other. The result is a setup that nobody expects. The rule of one writer avoids this problem.

A Gateway can also collect shared Include files from a URL on a web server, with no synchronization between the pair. See [Include Files from a URL](./02-include-files.md#include-files-from-a-url).

The hot standby section has a `syncFiles` group. It tells the primary Gateway which files to copy to the secondary Gateway:

* **Include files.** Copy the Include files that the setup uses, and optionally the Include files that are disabled.

* **External files.** Copy other files that the setup refers to, such as scripts or lookup files. Give a path on the primary and, if it is different, a path on the secondary. Set how often the Gateway checks these files.

Use these rules:

* **One writer.** Edit the shared Include files on one Gateway only. That Gateway must be the only one that synchronizes them. The exception is a Gateway that gets its files from a version control system or from a URL. See [Gateway Configuration Version Management](./07-version-management.md).

* **Reload automatically.** Set each shared Include file to reload automatically. A Gateway then uses a change in the file without a restart. See [Include Files](./02-include-files.md).

* **Keep local files local.** A local Include file belongs to one Gateway. Avoid synchronizing it to a Gateway with a different role.

If you have several pairs, choose one pair as the place where you make changes. The other pairs get the changed files from a shared location, from a URL or from version control. They reload the files when the files change. This way you edit each file in one place only.

## Use the Same Directory on Both Servers

<a id="bp-hs-3"></a>
>[!TIP]
>**BP-HS-3:** Install both Gateways of a pair in the same Geneos directory (`GENEOS_HOME`), for example `/opt/itrs/geneos`, with the same operating system account. Give the directory on the `geneos init` command line, and avoid a different directory on the standby server.

The setup and the Include files can contain paths in the Geneos directory. If the directory is the same on both servers, the paths are the same, and the standby is identical to the primary. A different directory means that you must find and repair every path that refers to the old directory. A missed path is a fault that you find only during a failover. The `geneos` command can ask you for the directory if you do not give it, so state the directory on the command. This keeps the answer the same each time.

## Set Up the Standby Gateway

<a id="bp-hs-4"></a>
>[!TIP]
>**BP-HS-4:** Configure the primary Gateway fully, including its hot standby section. Then use `geneos backup` to make a complete copy and `geneos restore` or `geneos init --restore` to build the standby from it. Avoid copying the files by hand.

A standby that is not the same as its primary can fail in a way that you find only during a real fault. A backup copies the setup, the Include files and the hot standby section together, and the restore changes the paths for the new server. A manual copy can miss a file, a link or a path. The hot standby section is the most important part. If it is missing or different, the pair does not work.

Before you start, make sure that the standby server meets these conditions:

* **Same layout.** The standby server uses the same Geneos directory (the `GENEOS_HOME` directory), `/opt/itrs/geneos` in this guide, and the same operating system account as the primary server. See BP-HS-3. See [Host Preparation](../02-installation/02-host-preparation.md).

* **Ports open.** The firewall rules in the table above are in place.

* **The `geneos` command.** The `geneos` command is installed. See [Getting the Tools](../01-introduction/04-getting-the-tools.md).

* **Releases available.** The standby server can reach your [software archives](../02-installation/04-software-repository.md).

The standby must trust the same certificates as the primary. Read the warning below before you restore.

>[!WARNING]
>Do not let `geneos init` create its own local root and signing certificates on the standby server. A new signing chain does not match the chain that signed the primary Gateway, the Netprobes and the other components. The connections to and from the standby are then not validated, and they fail. Restore the signing bundle of the primary at the same time as the Gateway. Do this unless the standby server already has Geneos instances with a matching signing bundle.

Follow these steps:

1. **Finish the primary Gateway.** Set up the primary Gateway and test it. In the setup, enable hot standby. Give the host name and port of both Gateways. Set the `syncFiles` options as in the section above.

2. **Export the signing bundle.** Run this command on the server that holds the signing certificate and private key. This is normally the primary server:

    ```bash
    geneos tls export --output signing-bundle.pem
    ```

    The bundle contains a private key. Protect it as you protect the backup. Skip this step and the matching restore option only if the standby server already has Geneos instances with the same signing bundle.

3. **Make the backup.** Run the command on the primary server. Replace `NAME` with the name of the Gateway instance:

    ```bash
    geneos backup gateway NAME --shared --aes --size 0 \
        --output /tmp/gateway-NAME.tar.gz
    ```

    The `--shared` option adds the Include files. The `--aes` option adds the AES key file. The standby needs the same key to read the encrypted values in the setup. The `--size 0` option removes the file size limit, because the command skips files larger than 2 MiB by default.

4. **Copy the files.** Copy the backup and the signing bundle to the standby server with a method that protects them, such as `scp`. The archive contains your AES key, and the bundle contains a private key. Delete both files from both servers when you finish.

5. **Restore on the standby server.** If the standby server has no Geneos installation, use `geneos init`. Give the same site name as the primary and the signing bundle:

    ```bash
    geneos init --site acme --restore /tmp/gateway-NAME.tar.gz \
        --signing-bundle /tmp/signing-bundle.pem \
        -A /mnt/geneos-releases /opt/itrs/geneos
    ```

    The last argument is the Geneos directory. Use the same directory as the primary server, as BP-HS-3 says. If you do not give it, `geneos` can ask you for it. Always give the directory. The command installs the releases that the restored Gateway needs from your archive.

    If the standby server already has an installation with a matching signing bundle, use `geneos restore` instead:

    ```bash
    geneos restore gateway NAME --shared /tmp/gateway-NAME.tar.gz
    ```

    The `geneos restore` command does not install software. Install the Gateway release first, from the same archive that you use for the primary. If you are not sure that it is installed, use `geneos package ls gateway` to check. Then install it with `geneos package install`:

    ```bash
    geneos package install -A /mnt/geneos-releases gateway
    ```

    If the server can reach the ITRS download site, `geneos` can download the release:

    ```bash
    geneos package install gateway --username email@example.com
    ```

    Use the same release version on both servers, so that the pair behaves in the same way.

6. **Check the certificates.** The backup does not contain the instance certificates, because each server needs its own certificate for its own host name. With the signing bundle in place, the standby gets certificates from the same signer as the primary. If a restore created a local signing chain by mistake, import the bundle with `geneos tls import --force --file signing-bundle.pem`, and then run `geneos tls renew --force`. See [TLS Certificates](../03-security/01-tls-certificates.md).

7. **Start the standby Gateway and check it.** Start it and read the log:

    ```bash
    geneos start gateway NAME
    geneos logs -f gateway NAME
    ```

    The log shows the role of the Gateway and the connection to its partner. Check that the primary Gateway shows the standby as connected.

8. **Test a failover.** Stop the primary Gateway and check that the standby becomes active. Check that the endpoints connect to it. Then start the primary Gateway again and check that the pair is complete.

>[!NOTE]
>The restore does not change the contents of `gateway.setup.xml`. If you restore into a different Geneos directory, use `geneos includes fix --dry-run` to find Include paths that refer to the old directory. Using the same directory on both servers avoids this step.

Repeat this procedure each time that you build a new standby, for example after a server replacement. Keep the primary setup in version control, as [Gateway Configuration Version Management](./07-version-management.md) describes, so that you can rebuild either server from a known state.

## Connect the Endpoints

<a id="bp-hs-5"></a>
>[!TIP]
>**BP-HS-5:** List both Gateways of the pair in the configuration of every Floating and Self-Announcing Netprobe. The Netprobe finds the active Gateway itself.

A standard Netprobe waits for a Gateway to connect to it. A Floating or Self-Announcing Netprobe is different. It opens the connection, so it must know where to connect. If the Netprobe knows only the primary Gateway, it cannot find the standby after a failover, and the endpoint stops reporting until you change it.

When a Netprobe has both Gateways in its list, it tries them and connects to the Gateway that is active. After a failover, the Netprobe connects to the new active Gateway without help from you.

This command deploys a Self-Announcing Netprobe with both Gateways:

```bash
geneos deploy san -D /opt/itrs/geneos --start \
    -A /mnt/geneos-releases \
    -g GW1:7038 -g GW2:7038
```

For a standard Netprobe, add both Gateways to the list of trusted Gateways on the endpoint instead. See [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md).

## Use a Pool of Gateways for Many Self-Announcing Netprobes

<a id="bp-hs-6"></a>
>[!TIP]
>**BP-HS-6:** If your system has a large number of Self-Announcing Netprobes, consider a pool of active Gateways in place of hot standby pairs. Give every Gateway in the pool the same setup from version control, and place the Gateways in different data centers or zones.

A hot standby pair has one idle Gateway. The idle Gateway does no work. When the load is large, all the Netprobes still connect to one active Gateway. A pool spreads the Netprobes over many Gateways that are all active.

In a pool, you build every Gateway from the same setup. You keep that setup in version control and deploy it to all Gateways. See [Gateway Configuration Version Management](./07-version-management.md). Each Netprobe connects to one Gateway of the pool, and the pool shares the load. A fault in one Gateway affects only the Netprobes that use it, and those Netprobes can move to another Gateway.

You do not need a hot standby section in a pool. The other Gateways take the load of a failed Gateway. This protection works only if the Gateways do not share a fault. Put them in different data centers, zones or racks, so that one fault cannot stop the whole pool.

Use these points when you plan a pool:

* **Spare capacity.** Size the pool so that it can lose one Gateway, or one zone, and still carry the load.

* **A way to choose a Gateway.** A Netprobe must be told which Gateways it can use. A configuration server can answer this question for each Netprobe and spread the load evenly. The `san-config` program in the cordial repository does this for Self-Announcing Netprobes. It also skips Gateways that do not respond.

* **One setup.** Avoid editing a Gateway in the pool directly. Change the version-controlled setup and deploy it to every Gateway. This keeps the Gateways the same.

* **No shared state.** Each Gateway of a pool keeps its own state. For example, an acknowledgement on one Gateway is not visible on another. Tell your operators which Gateways a Netprobe uses, or use a central view such as a Gateway Hub or a dashboard.

* **Standard Netprobes.** A standard Netprobe is tied to the Gateway that you configure. A pool suits Self-Announcing Netprobes best. Keep hot standby pairs for the Gateways that monitor standard Netprobes.

Use the table to choose between the two designs:

| Question | Hot standby pair | Pool of Gateways |
| -------- | ---------------- | ---------------- |
| Best for | Standard and Floating Netprobes, and a small estate | Many Self-Announcing Netprobes |
| Gateways in use | One active, one waiting | All active |
| Setup | One setup, synchronized by the pair | The same setup on every Gateway, from version control |
| After a failure | The standby takes over the same data | The Netprobes of the failed Gateway move to other Gateways |
| Hot standby section | Required | Not used |

<!-- CHECK: floating Netprobes in a pool. A Floating Netprobe needs a matching entry on the Gateway. Confirm that the shared setup must hold every entry, and how floating tokens in the Licence Daemon are counted across the pool. -->

## Related Guides

* [Host Preparation](../02-installation/02-host-preparation.md): the ports and the directory layout for both servers.

* [Licensing](../02-installation/03-licensing.md): where to run the Licence Daemon for a pair.

* [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md): how an endpoint joins a Gateway.

* [Include Files](./02-include-files.md): the Include files that the pair shares.

* [Gateway Configuration Version Management](./07-version-management.md): how to keep the setup in version control.

* [TLS Certificates](../03-security/01-tls-certificates.md): how to issue the certificate for the standby Gateway.
