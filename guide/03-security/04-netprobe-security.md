# Geneos Best Practice Guide - Netprobe Security

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators, who own the monitored hosts, are consulted. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A Netprobe runs on the monitored host. It can run commands there for users who connect through the Gateway. This is the other place, besides the Gateway, where a mistake can give a person more access than you intend. The settings are in three layers: the Gateway permissions, the password on the Netprobe, and the Netprobe setup.

>[!IMPORTANT]
>This chapter does not replace the ITRS documentation. The ITRS documentation is the authority on each setting, and it changes with each release. Read the pages in [See Also](#see-also) for the details and the current options, and use this chapter to decide which controls to use and why.

## Commands and Passwords

<a id="bp-nsec-1"></a>
>[!TIP]
>**BP-NSEC-1:** Set a password for commands on each Netprobe, and avoid the `-nopassword` option except in a demo or a laboratory.

A command that a user runs on a Netprobe has the privileges of the account that runs the Netprobe. A password on the Netprobe is a second check, in addition to the permission on the Gateway. A user who has permission to run the command must also know the password. If a Netprobe has no password, its commands are disabled.

These facts explain how the password works:

* **What the password is.** The Netprobe stores it in an encoded, one-way form. You create the encoded value with `gateway -pw PASSWORD`, and a user types the plain text when a command asks for it.

* **Who sets it.** The Geneos Administrator chooses the password policy. The System Administrator who owns the host controls what the Netprobe account can do there, so agree the policy with that person. On a Netprobe, set the `ENCODED_PASSWORD` environment variable before the Netprobe starts. The Gateway can also send the password to a Netprobe that allows this. A Self-Announcing Netprobe must have its password set on the Netprobe.

* **Where the Gateway password differs.** A user command can ask for the Gateway command password or for the Netprobe password. Decide which password each command needs.

* **Defaults.** On Linux, the start script has no default password, so commands do not run until you set one. On Windows, a service that you install with the default options has the password `killer`. The installer stores it in the registry as `ENCODED_PASSWORD`. Change it during the installation.

Choose where the password is stored so that your policy holds. If you set it only on the Netprobe, through `ENCODED_PASSWORD`, nobody can change it from the Gateway. This suits a host that a different team owns.

If you do not set `ALLOW_ENCODED_PASSWORD_DOWNLOAD`, the Gateway can usually set the Netprobe password. The ITRS documentation does not state the default in one place. The Gateway documentation for some releases says that the Gateway can set the password only when the variable is set. Set the variable explicitly on each Netprobe, so that your policy does not depend on the release. Set it to false to allow only `ENCODED_PASSWORD` on the Netprobe.

See [Set passwords on Netprobe commands](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/set-passwords-on-netprobe-commands/index.html) and the ITRS support article [Why do I get an invalid password error when running an action on the Netprobe?](https://docs.itrsgroup.com/docs/faq/zendesk/articles/115004022485-Geneos-Netprobe-Why-do-I-get-an-invalid-password-error-when-running-an-action-on-the-Netprobe).

### When to Use `-nopassword`

The `-nopassword` option of the Netprobe, the `/nopassword` option of the Windows installer, and a `NOPASSWORD` registry key set to `true` on Windows, all allow commands to run with no password. ITRS does not recommend this for security reasons. Use it only in these cases:

* **A demo or laboratory.** The system holds no real data, and nobody outside the team can reach it.

* **A decision that you record.** Your organization has decided that the Gateway permissions give enough control. The Netprobe accepts connections only from your Gateways, in secure mode, and the account that runs it has no privileges that matter. A person has written down the decision and the reason.

Avoid it on any host where the Netprobe account has wide access, and on any host that holds real data and that you cannot show is isolated.

## Plugin and Command Whitelists

A Netprobe can also limit its own actions. The setup file can list the plugins that the Netprobe may use. It can also list the shell commands that Samplers and user commands may run, as regular expressions. A plugin or command that is not on the list does not run. Use these lists on hosts where the account has wide access, or where another team owns the host.

Check the Toolkit plugin first. Its settings can write a script to the host. This can bypass the command list unless you secure that setting on the Gateway. See the [Netprobe whitelist](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/netprobe-whitelist/index.html) documentation.

## Other Netprobe Controls

* **Secure mode and trusted Gateways.** Accept only Transport Layer Security (TLS) connections, and only from your Gateways. See [Installing Netprobes](../02-installation/07-installing-endpoints.md).

* **Command permissions.** The Gateway setup has permissions for each Netprobe, `RMSGET`, `RMSPUT` and `RMSEXEC`, which are all off by default. Enable only the permissions that you need.

* **Account privileges.** Run the Netprobe under an account that has no extra privileges. Give the account access only to the data that its Samplers read.

## Related Chapters

* [Authentication](./03-authentication.md): who can log in to a Gateway and what each person can do.

* [TLS Certificates](./02-tls-certificates.md): the certificates that secure the connections.

* [Installing Netprobes](../02-installation/07-installing-endpoints.md): the Netprobe service account, secure mode and trusted Gateways.

## See Also

The pages of the ITRS Geneos documentation that describe the Netprobe controls. They are the primary source for this chapter:

* [Security](https://docs.itrsgroup.com/docs/geneos/current/security/index.html): the start of the security documentation, which covers access controls and secure communications.

* [Access Controls](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/index.html): the access control pages, including the three pages below.

* [Set passwords on Netprobe commands](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/set-passwords-on-netprobe-commands/index.html): the password for commands on a Netprobe.

* [Netprobe whitelist](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/netprobe-whitelist/index.html): the lists of plugins and commands that a Netprobe may run.

* [Restrict Gateway hosts](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/restrict-gateway-hosts/index.html): how to limit the Gateways that can connect to a Netprobe.

* [Plugins that require root access](https://docs.itrsgroup.com/docs/geneos/current/security/access-controls/plug-ins-that-require-root-access/index.html): which plugins need elevated access.

* [Secure communications](https://docs.itrsgroup.com/docs/geneos/current/security/secure-communications/ssl_ug/index.html): how to set up TLS for Geneos components.
