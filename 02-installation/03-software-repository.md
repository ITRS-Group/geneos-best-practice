# Geneos Best Practice Guide - Software Archives

>[!NOTE]
>**Audience:** Geneos Administrators, who prepare and maintain the archives. System Administrators provide and secure the storage and web server. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

These guides assume that production servers cannot reach the Internet. Every Geneos release, and the `geneos` program itself, therefore has to be downloaded somewhere that does have access, checked, and made available to the servers that need it before anyone starts an installation or an upgrade. This guide describes how to prepare and keep a local set of software archives.

<a id="bp-repo-1"></a>
>[!TIP]
>BP-REPO-1: Never rely on a production server downloading software from the Internet. Stage, check and record every archive in a local repository before it is needed, and install only from there.

## Choosing Where to Keep Archives

There are two common choices, and either works with `geneos` and with a manual installation.

* **A shared drive.** A file share, or a directory on an NFS or SMB server, mounted on the servers where software is installed. It is the simplest option, and the `geneos` command can search a whole directory for the archive it needs.

* **An internal web server.** A plain file server on your internal network, with the archives under a fixed URL. It suits servers that cannot mount a shared drive, for example those in separate network zones or on Windows. The `geneos` command fetches an archive from its URL directly, so each archive is given by its full address, not as a directory. If the server needs credentials, the `--header NAME=VALUE` option can pass them.

Where neither is possible, or a server is isolated, prepare a **local copy** in advance: copy the archives you will need to the server before the change, for example by your usual file transfer method or on removable media, and install from that directory. The copy has to be prepared before the change window opens, not during it.

Use the one you can maintain. A single, well-known location is better than several that drift apart.

## What to Keep

* The `geneos` program, from the cordial release page, for each version you have approved. See [Getting Started](../01-overview/03-getting-started.md).

* Each Geneos component archive that you install, for each version you have approved: Gateway, [Netprobe](../01-overview/02-glossary.md#netprobe), [Licence Daemon](../01-overview/02-glossary.md#licence-daemon), Web Server and the others you use. Keep both the version in use and the previous version, so that you can roll back.

* A checksum for every archive, and a note of where and when it was downloaded.

* For Windows endpoints, the Windows installer package for the Netprobe. See [Installing Endpoint Agents](./04-installing-endpoints.md).

Keep the files with their original names. The `geneos` command works out the component and version from the standard download file name, such as `geneos-netprobe-7.12.2-linux-x64.tar.gz`. If a file has to be renamed it can only be installed from a named file, with the `--override`/`-O` option giving the component and version, and not from a directory search.

## Preparing the Archives

Do this from a workstation or a staging server that can reach the ITRS download site, with an ITRS account that has access to the releases you need.

1. Install the `geneos` program on that machine, or download the archives from the ITRS download site using a browser.

2. Download the releases. With `geneos`, the `--download`/`-D` option downloads without installing, to the directory you give. Run it for each component type you need:

    ```bash
    geneos package install --download -u email@example.com -V 7.12 gateway /srv/geneos/releases
    geneos package install --download -u email@example.com -V 7.12 netprobe /srv/geneos/releases
    ```

    Omitting the patch number gets the latest patch release of that version.

3. Check each archive and record its checksum:

    ```bash
    cd /srv/geneos/releases
    sha256sum geneos-*.tar.gz > SHA256SUMS
    ```

4. Copy the archives and the checksum file to your repository, and have the receiving side check them again.

5. Record what was added and when, and tell the people who will install from it.

## Using the Archives

* **From a shared drive**, point `geneos` at the mounted directory. It looks for a suitable archive by its standard name and does not fall back to downloading if it does not find one:

    ```bash
    geneos deploy netprobe -D /opt/geneos --start -A /mnt/geneos-releases
    geneos package install -A /mnt/geneos-releases netprobe
    geneos init all -C -L geneos.lic -A /mnt/geneos-releases -l
    ```

* **From an internal web server**, give the address of the file itself:

    ```bash
    geneos package install -A https://repo.example.com/geneos/geneos-netprobe-7.12.2-linux-x64.tar.gz
    ```

* **From a local copy**, point at the directory you copied to, in the same way as a shared drive. With no directory given, `geneos package install --local` looks in the `packages/downloads` directory under the Geneos installation.

* **Without `geneos`**, use the same archives with the RPM, `tar.gz` or Windows installer steps in [Installing Endpoint Agents](./04-installing-endpoints.md).

## Keeping the Archives Current

Add each new release to the repository when you approve it, and keep the checksum file up to date. Remove versions that are no longer in use anywhere, but only after you have confirmed that no server needs to roll back to them.

<a id="bp-repo-2"></a>
>[!TIP]
>BP-REPO-2: Check every archive against a recorded checksum when it enters the repository, keep the previous release available for rollback, and install only the versions you have approved.

The `geneos` command, like the rest of Geneos, also needs updating over time. Treat new versions of the `geneos` program as archives to be staged in the same way. See [Upgrades and Releases](../06-operations/02-upgrades-and-releases.md).

## Document Control

| Version | Date       | Author        | Notes           |
| ------- | ---------- | ------------- | --------------- |
| 1.0     | 2026-12-07 | Peter Galbavy | Initial version |
