# Geneos Best Practice Guide - Demo System

>[!NOTE]
>**Audience:** Anyone evaluating Geneos, normally a Geneos Administrator. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

The most basic Geneos system - typically running on a Linux server or VM or even in a WSL session, consists of a Gateway, a [Netprobe](../01-overview/02-glossary.md#netprobe) to collect data and an [Active Console](../01-overview/02-glossary.md#active-console) to view the state of the system. You can install a "demo" system without a licence file and be up and running in minutes. For this you do not need to create a special user account or locate an installation directory - the default is to use your account and create a `geneos` directory in your home area.

First, download and install the `geneos` utility, like this:

```bash
install here
```

Next, use the `geneos` utility to download and install the basic Geneos components and run them.

>[!NOTE]
>You will need to have [registered for an account](https://www.itrsgroup.com/?register=1) to download the software packages. If you cannot access our download site directly then you can also download the required packages and install from a local directory instead. See the [documentation](https://github.com/ITRS-Group/cordial/blob/main/tools/geneos/docs/geneos_init.md) for more info for the `-A` option.

Then do this (and change the destination directory if you want to):

```bash
$ geneos init demo -M -u youremail@example.com
Geneos Directory (default "/home/geneos"): <RETURN>
Password: ********
```

This will create the Geneos directory structure, install template files, download and install packages and create a local certificate authority to sign certificates for each Geneos component you install. You will then see a Gateway, Netprobe and a Web Dashboard instance all running. The Gateway, which is where you will connect your Active Console to, listens on "secure" TCP port 7038 by default.

Make sure that this port is accessible from your desktop. This may involve a local host firewall (WSL should treat it as a local application port so no action is normally required) or having it opened for access by your networks team.

Finally, download and run the Active Console on your desktop. If you are running on Windows then you need to download the Windows ZIP file, extracts the contents and run the `ActiveConsole.exe` program.  Then so to Settings -> Connections and add a connection to the host running your Gateway:

(screenshot here)

>[!NOTE]
>A Geneos "demo" system doesn't require a licence file but is subject to a number of restrictions. You can [read more here](https://devdocs.itrsgroup.com/docs/geneos/current/Gateway_Reference_Guide/gateway_licensing.htm#DemoMode).
