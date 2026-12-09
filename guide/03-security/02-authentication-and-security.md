# Geneos Best Practice Guide - Authentication and Security

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators, such as Identity and Access Management (IAM) teams, are consulted. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

This guide explains who can log in to a Gateway and what each person can do. It starts with a system that has no authentication, such as a demo. It then moves in steps to Single Sign-On (SSO) and Role-Based Access Control (RBAC). It ends with the security of the Netprobe, which is the other place where Geneos runs commands for users. For certificates and encrypted connections, see [TLS Certificates](./01-tls-certificates.md).

## Choosing How Users Log In

A Gateway can use one of five levels of authentication. The levels range from none to SSO. Use a higher level when the system moves from a laboratory to production.

| Level | Who can log in | Use for |
| ----- | -------------- | ------- |
| No authentication | Anyone who can connect. Every user has full administrator access. | A private laboratory only. |
| Demo template | Authentication is on, but one generic user gives every connecting user administrator access. | A demo system. |
| Generic user for testing | One generic definition covers all users, with the access that you give it. | Test systems. |
| Local users and groups | Named users that the Gateway holds, with a password each. | Small systems, and the break-glass account. |
| Single Sign-On | Named users that an identity provider authenticates. | Production. |

### Authentication Off

A Gateway that has no `authentication` section does not ask users to log in. Every user who connects has full administrator access to all features. A Gateway that the `geneos` command creates starts this way, unless you add an authentication file.

### The Demo System

A demo system is not a system without authentication. The `demo` profile of the `geneos` command adds the Layer 0 authentication template to the Gateway, together with the other include files. See [Demo System](../02-installation/01-demo-system.md). The template turns authentication on (`authenticateUsers`) and defines a catch-all `generic` user. This user has the `Administrators` role property and can log in with system authentication. A generic user connects with the system login name of the user, for example a Windows user account. Every user that the system authenticates therefore has full administrator access.

This is convenient in a laboratory, because nobody has to set up an account. It is not safe for any other use. The `all` and `health-gateway` profiles add the same template, so they also start with the catch-all administrator.

>[!WARNING]
>Avoid connecting a Gateway that has the catch-all `generic` administrator user to a network that you do not control. Anyone who can reach the Gateway port can then administer it.



### A Generic User for Testing

A generic user is one definition of a user that covers every person who has no definition of their own. The setting is `genericUser`, and a Gateway can have only one. People still log in with their own system login name, such as a Windows account name. The audit log and the system log record that name and the address that the person connects from.

A generic user needs at least one login method. Enable `allowPasswordAuth` or `allowSystemAuth`. Otherwise the Gateway reports that the user cannot log in. A user who matches only the generic definition can view data. That user cannot open the Gateway Setup Editor (GSE) until you define that user.

Use a generic user in test systems, where many people must log in with no administration. Give it the lowest access that the test needs. Avoid giving it the `Administrators` role property, as the demo template does, in any system that holds real data.

## Production Authentication

<a id="bp-auth-1"></a>
>[!TIP]
>**BP-AUTH-1:** Turn authentication on in every production Gateway, and replace or remove the catch-all `generic` administrator user before the Gateway starts to monitor production. Give each person a named user, or use Single Sign-On.

A catch-all administrator means that no one is accountable for a change, because everyone has full access. Named users give an audit trail, and they let you give each person only the access that the person needs.

Start from the template `config.layer0.authentication.xml`. It has one `Administrators` role, one `ReadOnly` role, two user groups, and example users that are all disabled. The `geneos` command installs it once for your site and never overwrites it. See [Layer 0 Authentication](https://github.com/ITRS-Group/cordial/blob/main/pkg/includes/_docs/config.layer0.authentication.md) in the Cordial documentation. To use the template, do these steps:

1. Replace the example users with your own, or remove them.

2. Remove the catch-all `generic` user, or restrict its role.

3. Test that the administrators can still log in before you rely on the file.

4. Keep the authentication settings in their own include file, with a low priority number, such as 1. Users who can edit the main setup file then cannot override the authentication settings. See [Include Files](../05-configuration/02-include-files.md).

Restrict the file permissions of the authentication file, because it can contain user and password settings. If the Gateways use an Advanced Encryption Standard (AES) key file for encrypted passwords, use the same key file on every Gateway that shares the file.

### Local Users and Groups

A local user is a user that the Gateway holds, with a password in the setup. Store the password in the encoded form, which uses the AES key file of the Gateway. Avoid storing it in plain text. Put users in user groups, and give each group a role property. Avoid giving permissions to each user. This keeps the number of rules small, and a new person needs only a group.

A local user suits a small system, a service account and the break-glass account. It does not suit a large organization. Each person needs a separate password, and the process of your organization for people who join or leave does not reach it.

## Single Sign-On

<a id="bp-auth-2"></a>
>[!TIP]
>**BP-AUTH-2:** Use Single Sign-On for named users in production, where your organization has an identity provider. Grant access through roles, and not to individual users.

Single Sign-On lets the identity system of your organization decide who a person is. The Gateway then trusts the token from the identity provider. A person who leaves loses access when the identity system disables the account. No change on the Gateway is necessary.

There are two ways to provide SSO:

| Option | What it is | Choose it when |
| ------ | ---------- | -------------- |
| SSO Agent | A separate Java program, supplied by ITRS, that authenticates users against a directory, such as Windows Active Directory or Oracle Unified Directory. | You use Geneos without ITRS Analytics. |
| Identity management in ITRS Analytics | The IAM service that is part of ITRS Analytics. | You already run ITRS Analytics, and want one identity service for both. |

For either option, switch on SSO on each Gateway with the public key of the identity provider. The Gateway setup has a Single Sign On section under Authentication. Add the public key in the `jwt` > `publicKey` setting. The Gateway uses the key to check the signature of the token. The token is a JSON Web Token (JWT) that the Active Console or the Web Dashboard sends from the SSO Agent or ITRS Analytics. The public key is the only setting that SSO login needs. The Active Console and the Web Dashboard then send users to the login page of the identity provider.

The Gateway needs the address (URL) of the SSO Agent only when it must ask the SSO Agent for information. Examples are a command that runs with the REST Command API as an SSO user, and a list of the users that have a role property. For that, the Gateway must also authenticate itself to the SSO Agent. The list of the users that have a role property needs both the URL and a public key.

The `geneos` command can install and manage an `sso-agent` instance. See the `geneos` documentation for the `sso-agent` component.

### More Than One Public Key

The `publicKey` setting accepts more than one key. The Gateway accepts a token if at least one of the keys can verify it. This helps in these cases:

* **Migration.** Add the key of the new identity provider, such as ITRS Analytics, next to the key of the SSO Agent. Move users in stages. Remove the old key when nobody uses it.

* **Key rotation.** An identity provider can have an active key and older passive keys. Add both keys, so that tokens signed before the rotation stay valid.

The ITRS documentation describes more than one key from Geneos 7.9.0. The 7.8.0 documentation describes a single key. Check that every Gateway runs a release that accepts more than one key before you use this feature.

A key is either a PEM block with the `BEGIN PUBLIC KEY` and `END PUBLIC KEY` lines, or one line of bare base64 key data.

Two points need care:

* **Data permissions.** Data permissions are off by default, so every user who can connect can see data. If you set `enableDataPermissions` to true (Authentication > Advanced), a user can connect and view Dataviews only if a role or user grants the `view` data permission. This applies to every user, including SSO users. Plan the roles before you switch it on.

* **Key changes.** A change to the public key on the Gateway drops every SSO connection. Plan the change, and do it in a quiet period. When you migrate or rotate keys, add a key and keep the old key. The ITRS documentation says that keeping both keys allows key rotation without dropped sessions.

### Mapping Directory Groups to Roles

With the SSO Agent, the default mapping is from a directory group, such as an Active Directory (AD) group, to a role property of the same name. The match is case-sensitive. A user who is in the AD group `GeneosOperators` gets the role property `GeneosOperators`. The Gateway then gives the user the roles that hold this role property.

Two points follow from the default mapping:

* **Name the groups to match.** Create the role property on the Gateway with the exact name of the directory group, including the capital letters. A property that differs only in case does not match, and the user gets no access from it.

* **Keep the default.** The SSO Agent configuration can change the mapping, but this is rarely done. A changed mapping is a hidden rule that the next person must find. Change it only if your directory cannot hold groups with suitable names.

With the identity management service in ITRS Analytics, which uses Keycloak, the mapping works in the same way. A role in the service maps directly to a role property of the same name on the Gateway. Use the same rules: match the name exactly, including the case, and keep the default mapping.

<!-- CHECK: the mapping for the identity management service comes from the ITRS product owner and is not in the ITRS reference. Confirm it in the ITRS Analytics documentation. -->

### The Break-Glass Account

<a id="bp-auth-3"></a>
>[!TIP]
>**BP-AUTH-3:** If your policy allows it, keep one local administrator account for emergencies, even when you use Single Sign-On. Protect its password, monitor its use, and test it regularly.

If the identity provider is not available, nobody can log in with SSO, and nobody can correct the problem on the Gateway. A local administrator with a password does not depend on the identity provider, so it gives access in this case. It is called a break-glass account.

Treat it as a controlled exception:

* **Storage.** Generate a long, random password, and keep it in a vault that records who reads it.

* **Use.** Allow it only for an emergency. Record each use, and change the password after it.

* **Monitoring.** Raise an alert when the account logs in, so that each use is visible.

* **Testing.** Test the account on a schedule. An account that you never test may not work when you need it.

Some organizations do not allow local accounts. In this case, plan how to recover access without one. The Gateway blocks a setup change that leaves no user with permission to edit the setup. This check does not run at start-up or when you reload include files. If a mistake locks everyone out, you must edit the XML files by hand. Know where these files are, and who may edit them.

### When a User Cannot Log In

Most login failures come from small mistakes in the user definition. Do these steps in order:

1. **Read the Gateway log.** A failed login shows as an `Unknown user` error with the exact user name and domain.

2. **Compare the name.** Check the spelling of the user name and the domain against the user definition. Add the user, and give it a role, if the definition is missing.

3. **Check case.** User names are case sensitive by default. Switch on *Case insensitive usernames* in the Advanced tab of Authentication, or type the exact case.

4. **Check the permissions.** The role must allow setup access to every file that the Gateway uses. A warning about insufficient permissions is normal when you first set up authentication.

5. **Reset the connection.** Close the Gateway Setup Editor. In the Gateways view of the Active Console, right-click the Gateway and choose *Reset Connection*. Then open the Gateway Setup Editor again.

See the ITRS support article [No longer able to access the Gateway after authentication changes](https://docs.itrsgroup.com/docs/faq/zendesk/articles/4404650461073-Geneos-No-longer-able-to-access-the-gateway-after-authentication-changes).

## Roles and Access Control

<a id="bp-auth-4"></a>
>[!TIP]
>**BP-AUTH-4:** Define one role for each Geneos role in your organization. Give each role the least access that it needs, and give the role to people through user groups and role properties.

Roles keep the rules short and easy to review. A role is a set of permissions. A user group carries a role property, and a role with the same property applies to every user in the group. Set the merge of the permissions of several roles to `highest`. This gives the user the sum of the permissions. The other setting, `lowest`, is deprecated.

A permission is one of four types:

| Type | What it controls | Levels |
| ---- | ---------------- | ------ |
| `command` | Which commands a user can run, on which targets. | `none`, `view`, `execute` |
| `setup` | Which setup files a user can edit, and whether the user can lock them. | `none`, `view`, `apply`, `forceApply` |
| `data` | Which data a user can see. It takes effect only when `enableDataPermissions` is on. | `none`, `view` |
| `sections` | Which sections of the setup a user can edit. It takes effect only when `enableSectionPermissions` is on. | Selected or all except selected |

A user with no permissions can only view monitoring data. Permissions pass down to child items unless you override them. The next table shows a starting point for the Geneos roles in these guides. Adapt it to your organization.

| Geneos role | Role in the Gateway | Access |
| ----------- | ------------------- | ------ |
| Geneos Administrator | `Administrators` | Full access, from the `Administrators` role property. Keep the number of people small. |
| Monitoring Engineer | A role for configuration | `apply` on the setup files that hold the monitoring configuration. `none` on the authentication file. Commands as needed. |
| Operator | A role for operations | `execute` on the commands that Operators need, such as snooze and acknowledge. `view` or `none` on the setup. |
| Viewer | `ReadOnly` | `none` on all commands and all setup files, as in the template. Data view only. |

System Administrators do not need a Gateway role, because they work on the host and not in the Gateway.

Give access to the authentication file only to the Geneos Administrators. Otherwise, a Monitoring Engineer who can edit it can give more access to themselves.

### Read-Only Service Accounts

<a id="bp-auth-5"></a>
>[!TIP]
>**BP-AUTH-5:** For each program that connects to a Gateway without a person, make a separate local read-only user that does not use SSO. Give each user its own long, random password. Never share one account between programs.

Some programs read monitoring data and have no person to log in through the identity provider. Three are common:

1. **REST Command API snapshots.** Programs such as `dv2email` and the `geneos snapshot` command fetch Dataviews through the REST Commands API.

1. **Web Dashboard connections.** The Web Dashboard server connects to each Gateway to read data. It can use other authentication schemes, but a read-only local user is simpler to maintain.

1. **Gateway Sharing.** A Gateway that imports data from another Gateway must authenticate to it. A certificate fingerprint can do this, but a role account with an encoded password is often easier to set up and to rotate.

A separate account for each program gives you these benefits:

* **You can revoke one without the others.** If a password leaks, disable that user. The other programs continue to work.

* **You can see who did what.** The Gateway log shows the user name of each connection. A shared account hides which program connected.

* **You can limit each account.** Each user has only the access that its program needs, which is read-only access to data.

* **A failure of SSO does not stop them.** These accounts do not depend on the identity provider. Monitoring data continues to flow, and so do alerts that depend on it, when the identity provider is down.

Follow these steps:

1. **Use the read-only group and role.** Put the accounts in the `ReadOnly` user group of the authentication template, and give them the `ReadOnly` role property. The template role has no command access and no setup access. Data permissions are off by default, so the user can view data. If you switch on `enableDataPermissions`, give the `ReadOnly` role the `view` data permission for the data that the programs need. See [Roles and Access Control](#roles-and-access-control). The template has a disabled `GWSharing` example for the third account.

1. **Name each account for its program.** For example `GWSharing`, `Snapshot` and `WebDashboard`. Use the rules in [Naming Conventions](../04-planning/02-naming-conventions.md). Avoid a name that shows a person.

1. **Make a random password for each account.** Use a program, and do not type one. Make it at least 24 random characters. For example:

   ```bash
   openssl rand -base64 24
   ```

1. **Put the password in a vault.** The program that connects needs the clear password. Keep it in a vault, and give the program its own copy through a secret store or an environment variable. Do not put it in a script or a file under version control.

1. **Put the encoded password in the Gateway.** Encode the password with the AES key file of the Gateway, so that the setup file does not hold it in clear text. Read the password from the standard input, and remove the new line from it, because the command does not remove spaces:

   ```bash
   printf '%s' "$PASSWORD" | geneos aes encode -k /path/to/gateway.aes -s -
   +encs+A3E568A9DCCF1594A6745E49D4A4604E
   ```

   Use the same key file on every Gateway that shares the authentication file (see [Production Authentication](#production-authentication)).

1. **Add the users to the authentication file.**

   ```xml
   <userGroup name="ReadOnly">
       <roleProperties>
           <roleProperty>ReadOnly</roleProperty>
       </roleProperties>
       <user name="Snapshot">
           <fullName>REST Snapshot Account</fullName>
           <password>
               <encodedPassword>+encs+...</encodedPassword>
           </password>
           <allowLogin>true</allowLogin>
           <roleProperties>
               <roleProperty>ReadOnly</roleProperty>
           </roleProperties>
       </user>
       <!-- Repeat for WebDashboard and GWSharing, each with its own password -->
   </userGroup>
   ```

1. **Give the password to the program.** For `geneos snapshot`, use the `--username` and `--password` options, or the `ITRS_SNAPSHOT_USERNAME` and `ITRS_SNAPSHOT_PASSWORD` environment variables. The password can be an encoded `${enc:...}` value. For the Web Dashboard and for Gateway Sharing, enter the user name and the password in the connection settings.

1. **Rotate the passwords.** Change each password on a schedule and when a person who knew it leaves. Change the Gateway and the program at the same time, and test the connection after it.

>[!NOTE]
>The Gateway stores the password in the encoded form, but it is not a hash. Anyone who has the AES key file and the setup file can decode it. Restrict the permissions of both files.

<!-- CHECK: confirm which permission the REST Commands API snapshot needs for a user with the supplied ReadOnly role, which has no command access. If it needs a command permission, give it to the Snapshot user only. -->
<!-- CHECK: confirm the connection settings for Gateway Sharing and the Web Dashboard that take a user name and password, and whether Gateway Sharing needs a command or data permission for the sharing user. -->

## Authentication Entries and Alerts

Users and roles in the authentication section do two jobs. They decide who can log in, and they give Alerts and Effects the people to notify. A user or a role can have an `information` entry with a type, such as Email, and a value. An Alert distribution list can use these entries. An Effect, such as an email, then goes to a user or to every address of a role. The `_ASSIGNEE_EMAIL` variable holds the email address of the user to whom an item is assigned. It comes from the definition of that user.

For this reason, define users even where authentication is off. A Gateway that does not ask anyone to log in can still hold the users and roles that an Alert uses. The reference from an Alert to a user is case sensitive, so type the exact name of the user.

Define each person once. Use a role with an Email entry for a shared address, such as an on-call list. Then change the address in one place and not in each Alert. For the terms, see [Action](../../reference/glossary.md#action) and [Effect](../../reference/glossary.md#effect) in the Glossary.

Email is not a reliable real-time channel. Use email as a second channel, and use the Active Console as the first channel. See the ITRS support article [Should email notifications be used to signal alerts](https://support.itrsgroup.com/hc/en-us/articles/115004031289-Geneos-Should-email-notifications-be-used-to-signal-alerts).

<!-- CHECK: the ITRS authentication reference does not say whether user and role information is available to Alerts and Effects when authenticateUsers is off. Confirm this. -->

## Netprobe Security

A Netprobe runs on the monitored host. It can run commands there for users who connect through the Gateway. This is the other place, besides the Gateway, where a mistake can give a person more access than you intend. The settings are in three layers: the Gateway permissions, the password on the Netprobe, and the Netprobe setup.

### Commands and Passwords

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

If you do not set `ALLOW_ENCODED_PASSWORD_DOWNLOAD`, the Gateway can usually set the Netprobe password. The ITRS documentation does not state the default in one place, and the Gateway documentation for some releases says that the Gateway can set the password only when the variable is set. Set the variable explicitly on each Netprobe, so that your policy does not depend on the release. Set it to false to allow only `ENCODED_PASSWORD` on the Netprobe.

See [Set passwords on Netprobe commands](https://docs.itrsgroup.com/docs/geneos/6.6.0/security/access-controls/set-passwords-on-netprobe-commands/index.html) and the ITRS support article [Why do I get an invalid password error when running an action on the Netprobe?](https://docs.itrsgroup.com/docs/faq/zendesk/articles/115004022485-Geneos-Netprobe-Why-do-I-get-an-invalid-password-error-when-running-an-action-on-the-Netprobe).

#### When to Use `-nopassword`

The `-nopassword` option of the Netprobe, the `/nopassword` option of the Windows installer, and a `NOPASSWORD` registry key set to `true` on Windows, all allow commands to run with no password. ITRS does not recommend this for security reasons. Use it only in these cases:

* **A demo or laboratory.** The system holds no real data, and nobody outside the team can reach it.

* **A decision that you record.** Your organization has decided that the Gateway permissions give enough control. The Netprobe accepts connections only from your Gateways, in secure mode, and the account that runs it has no privileges that matter. A person has written down the decision and the reason.

Avoid it on any host where the Netprobe account has wide access, and on any host that holds real data and that you cannot show is isolated.

### Plugin and Command Whitelists

A Netprobe can also limit its own actions. The setup file can list the plugins that the Netprobe may use. It can also list the shell commands that Samplers and user commands may run, as regular expressions. A plugin or command that is not on the list does not run. Use these lists on hosts where the account has wide access, or where another team owns the host.

Check the Toolkit plugin first. Its settings can write a script to the host. This can bypass the command list unless you secure that setting on the Gateway. See the [Netprobe whitelist](https://docs.itrsgroup.com/docs/geneos/7.8.0/security/access-controls/netprobe-whitelist/index.html) documentation.

### Other Netprobe Controls

* **Secure mode and trusted Gateways.** Accept only Transport Layer Security (TLS) connections, and only from your Gateways. See [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md).

* **Command permissions.** The Gateway setup has permissions for each Netprobe, `RMSGET`, `RMSPUT` and `RMSEXEC`, which are all off by default. Switch on only the permissions that you need.

* **Account privileges.** Run the Netprobe under an account that has no extra privileges. Give the account access only to the data that its Samplers read.

## Related Guides

* [TLS Certificates](./01-tls-certificates.md): the certificates that secure the connections.

* [Installing Endpoint Agents](../02-installation/06-installing-endpoints.md): the Netprobe service account, secure mode and trusted Gateways.

* [Include Files](../05-configuration/02-include-files.md): how to keep the authentication file separate.

* [Demo System](../02-installation/01-demo-system.md): the laboratory system and its authentication.

## Document Control

| Version | Date       | Author        | Notes           |
| ------- | ---------- | ------------- | --------------- |
| 0.1     | 2026-12-09 | Peter Galbavy | Initial draft   |
