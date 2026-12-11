# Geneos Best Practice Guide - Software Archives

>[!NOTE]
>**Audience:** Geneos Administrators, who prepare and maintain the archives. System Administrators provide and secure the storage and web server. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

These guides assume that production servers cannot reach the Internet. Download every Geneos release, and the `geneos` program, on a system that has Internet access. Check the files, and make them available to the servers that need them. Do this before you start an installation or an upgrade. This guide describes how to prepare and maintain a local set of software archives.

## Using a Local Repository

<a id="bp-repo-1"></a>
>[!TIP]
>**BP-REPO-1:** Avoid letting a production server download software from the Internet. Stage, check and record every archive in a local repository before you need it, and install only from the repository.

A local repository keeps production servers off the Internet and makes each installation repeatable. You check each archive one time, and every server then installs the same checked file. The sections that follow describe where to keep the archives and how to prepare them.

## Choosing Where to Keep Archives

There are two common choices. Both work with `geneos` and with a manual installation:

* **A shared drive.** A file share, or a directory on a Network File System (NFS) or Server Message Block (SMB) server, mounted on the servers where you install software. This is the simplest option. The `geneos` command can search a directory for the archive that it needs.

* **An internal web server.** A plain file server on your internal network, with the archives under a fixed URL. Use it for servers that cannot mount a shared drive, for example servers in separate network zones or on Windows. The `geneos` command fetches an archive directly from its URL. Give the full address of each archive, not a directory. If the server needs credentials, use the `--header NAME=VALUE` option to send them.

If neither choice is possible, or a server is isolated, prepare a **local copy** in advance. Copy the archives that you need to the server before the change. Use your usual file transfer method or removable media. Then install from that directory. Prepare the copy before the change window opens, not during the window.

Use the choice that you can maintain. One known location is better than several locations that become different from each other.

## What to Keep

Keep these items in the repository for each version that you approve:

* **The `geneos` program.** Get it from the `cordial` release page. See [Getting the Tools](../01-getting-started/05-getting-the-tools.md).

* **Component archives.** Keep each Geneos component archive that you install: Gateway, [Netprobe](../../reference/glossary.md#netprobe) (see [Netprobe Packages with a Java Runtime](#netprobe-packages-with-a-java-runtime)), [Licence Daemon](../../reference/glossary.md#licence-daemon), Web Server and the other components that you use. Keep the version in use and the previous version, so that you can go back to it.

* **Checksums.** Record a checksum for every archive, and a note of where and when you downloaded it.

* **A copy of the signing bundle.** If you use the private CA of `geneos`, each new server must use the same certificate chain as the rest of your environment. To do this, the new server needs the signing bundle from your first installation. Export the bundle one time. Keep a secure copy outside the servers, for example in your secrets store. Deploy the bundle to each new server before you create the instances. Without the bundle, a new server creates its own root and signing certificates. The other components do not trust these certificates.

  ```bash
  geneos tls export --output signer.pem
  ```

  The bundle contains the signing private key. Protect it as you protect any private key. Do not keep it with the archives, unless you control access to that place. See [`geneos tls export`](../03-security/02-tls-certificates.md#geneos-tls-export) and [TLS Certificates](../03-security/02-tls-certificates.md).

* **Windows installer.** For Windows endpoints, keep the Windows installer package for the Netprobe. See [Installing Netprobes](./07-installing-endpoints.md).

Keep the files with their original names. The `geneos` command finds the component and version from the standard download file name, for example `geneos-netprobe-7.12.2-linux-x64.tar.gz`. If you rename a file, you can install it only from a named file. Use the `--override`/`-O` option to give the component and version. You cannot install a renamed file from a directory search.

## Netprobe Packages with a Java Runtime

From Geneos 7.13.0, ITRS publishes each standard and minimal Netprobe in two forms:

* **With a bundled Java runtime.** The file name has `-jre` in it, for example `geneos-netprobe-standard-jre-7.13.0-linux-x64.tar.gz`. The package contains a Java 21 runtime.

* **Without a Java runtime.** This is the form of earlier releases, for example `geneos-netprobe-standard-7.13.0-linux-x64.tar.gz`.

The `-jre` package exists so that you do not need to install and maintain a separate Java runtime on each host. The Collection Agent and the plug-ins that use Java need a Java runtime. The Netprobe looks for a runtime in this order: the `jre` directory next to the Netprobe executable, the directory that you set with `-java-home`, and then `JAVA_HOME`. A Netprobe from a `-jre` package therefore does not depend on the Java runtime of the host or of the user account.

By default, the `geneos` command chooses the form for you:

* For `netprobe`, it installs the package with a Java runtime.

* For `minimal`, it installs the package without a Java runtime.

* For other component types, and for releases before 7.13.0, there is only one form, and `geneos` ignores the choice.

To choose, use the `--jre` option of `geneos package install`, `geneos package update`, `geneos init` and `geneos deploy`. The values are `yes`, `no` and `auto` (the default). In a profile entry, use the `jre` key. For example, to install the form without a Java runtime:

```bash
geneos package install --jre=no netprobe
```

`geneos` installs a package with a Java runtime as version `7.13.0+jre`. It installs the plain package as `7.13.0`. You can install both forms of one release together. The command `geneos package update` keeps the form that you choose. If a script compares a version with `7.13.0`, change the script to allow for the `+jre` suffix.

<a id="bp-repo-2"></a>
>[!TIP]
>**BP-REPO-2:** Decide once whether your Netprobes use the bundled Java runtime, keep the matching archive form in the repository, and set `--jre` or the `jre` profile key to say so.

## Preparing the Archives

Do these steps on a workstation or a staging server that can reach the ITRS download site. Use an ITRS account that has access to the releases that you need.

1. Install the `geneos` program on that machine, or use a browser to download the archives from the ITRS download site.

2. Download the releases. With `geneos`, the `--download`/`-D` option downloads the archive, but does not install it, to the directory that you give. Run the command for each component type that you need:

    ```bash
    geneos package install --download \
        -u email@example.com -V 7.12 \
        gateway /srv/geneos/releases
    geneos package install --download \
        -u email@example.com -V 7.12 \
        netprobe /srv/geneos/releases
    ```

    If you omit the patch number, `geneos` downloads the latest patch release of that version.

    For a Netprobe, `geneos` downloads the package with a Java runtime by default. Add `--jre=no` to download the other form, or download both forms if you use both.

    You do not need to run this command on the same type of server as the target hosts. To download for a different type of server, use `--platform` (`-P`), `--os` (`-o`) and `--arch` (`-a`). Each option replaces the value that `geneos` takes from the machine that it runs on. These options work only with `--download`. The platform is a Linux platform ID such as `el8` or `el9`, or `none` for the generic release. The operating system is `linux` or `windows`. The architecture is `amd64` or `arm64`. For example, from a Linux workstation, download the Windows Netprobe:

    ```bash
    geneos package install --download -o windows \
        -u email@example.com netprobe /srv/geneos/releases
    ```

    From a Windows workstation, with `geneos.exe`, download the Linux Netprobe for Enterprise Linux 9:

    ```console
    > geneos.exe package install --download -o linux -P el9 -u email@example.com netprobe C:\geneos\releases
    ```

    To download the Gateway for Enterprise Linux 8 on a Linux 9 server, use `-P el8`. The usual limits apply. For example, you cannot select a version for `el8` before release 7.12. If you do not give a platform for an operating system that is not Linux, `geneos` uses no platform.

3. Check each archive and record its checksum:

    ```bash
    cd /srv/geneos/releases
    sha256sum geneos-*.tar.gz > SHA256SUMS
    ```

4. Copy the archives and the checksum file to your repository. Check them again on the receiving side.

5. Record what you added and when. Tell the people who install from the repository.

>[!NOTE]
>**Large downloads and timeouts.** The `geneos` command stops a download if the connection does not start, or if no data arrives, for 60 seconds. The limit is not a total time, so a slow download that keeps moving is not cut off. On a very slow or busy network, the limit can be too short. To raise it for one command, set `ITRS_DOWNLOAD_TIMEOUT` to a duration such as `5m`, for example `ITRS_DOWNLOAD_TIMEOUT=5m geneos package install ...`. To raise it for every command, run `geneos config set download.timeout=5m`.

## Using the Archives

Choose the method that matches the place where you keep the archives:

* **From a shared drive**, set `geneos` to use the mounted directory. It looks for a suitable archive by its standard name. If it does not find an archive, it does not download one:

    ```bash
    geneos deploy netprobe -D /opt/itrs/geneos --start -A /mnt/geneos-releases
    geneos package install -A /mnt/geneos-releases netprobe
    geneos init all -L geneos.lic -A /mnt/geneos-releases -l
    ```

* **From an internal web server**, give the address of the file:

    ```bash
    geneos package install \
        -A https://repo.example.com/geneos/geneos-netprobe-7.12.2-linux-x64.tar.gz
    ```

* **From a local copy**, give the directory that you copied to, as you do for a shared drive. If you give no directory, `geneos package install --local` looks in the `packages/downloads` directory under the Geneos installation.

* **With standard system tools**, use the same archives with the Red Hat Package Manager (RPM) package, the `tar.gz` or Windows installer steps in [Installing Netprobes](./07-installing-endpoints.md).

## Keeping the Archives Current

<a id="bp-repo-3"></a>
>[!TIP]
>**BP-REPO-3:** Check every archive against a recorded checksum when it enters the repository, keep the previous release for rollback, and install only the versions that you approve.

A checksum shows that an archive is complete and unchanged. The previous release lets you go back to it after a failed change. An approved list keeps the versions in use the same on all servers.

Add each new release to the repository when you approve it. Keep the checksum file up to date. Remove the versions that no server uses. Remove a version only after you confirm that no server needs to go back to it.

Update the `geneos` command when you update the rest of Geneos. Stage new versions of the `geneos` program as archives, in the same way. See [Upgrades and Releases](../06-operations/03-upgrades-and-releases.md).
