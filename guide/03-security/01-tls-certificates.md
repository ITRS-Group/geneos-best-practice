# Geneos Best Practice Guide - TLS Certificates

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators, and any security or Identity and Access Management (IAM) team that owns the certificate policy, are consulted. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

Geneos components use Transport Layer Security (TLS) to encrypt the traffic between them, and to prove who they are. This guide explains how the `geneos` command manages certificates, how trust works, and how to import, export, renew and inspect certificates. It also covers the cases where you use certificates from your own organization's certificate authority.

>[!NOTE]
>**The city comparison.** A certificate is like a photo identity badge that a trusted office issued. A building accepts the badge because it trusts the office that issued it, not because it knows the holder. The trust bundle is the list of offices that the building accepts.

## How Geneos Uses Certificates

A TLS connection has a server and a client. The server shows its certificate. The client checks the certificate against the certificate authorities that it trusts. For example, a Gateway is the client when it connects to a [Netprobe](../../reference/glossary.md#netprobe), and the Netprobe is the server.

### Certificate Source

<a id="bp-tls-1"></a>
>[!TIP]
>**BP-TLS-1:** Use certificates that follow your organization's certificate policy. Use your organization's Certificate Authority (CA) if one is available, and the private CA of the `geneos` command if it is not. Avoid a mixture without a record of which instances use which.

A mixture of sources makes it difficult to know which root each client must trust and which team renews each certificate. A record of the source of each instance prevents this problem.

The `geneos` command can run a private certificate authority for your Geneos environment. Each item needs a different method of protection and renewal. The command creates these items:

* **A root certificate and key.** This is the top of the trust chain. It signs the signing certificate and nothing else.

* **A signing certificate and key.** This is an intermediate certificate. It signs the instance certificates.

* **An instance certificate and key for each component.** The certificate file contains the instance certificate followed by the signing certificate. It does not contain the root certificate. A client does not need the root certificate in the file, because the client already has it in its trust bundle.

* **A trust bundle.** The file `ca-bundle.pem` holds every CA certificate that the environment trusts. It always includes the root certificate that `geneos` created. It can also include your organization's CAs and any other CA that your components must trust. The file `ca-bundle.db` is a Java truststore that `geneos` builds from it for the Java components.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart TB
  R["Root certificate<br/>rootCA.pem"] -->|signs| S["Signing certificate<br/>geneos.pem"]
  S -->|signs| G["Gateway certificate"]
  S -->|signs| N["Netprobe certificate"]
  S -->|signs| W["Web Dashboard certificate"]
  B["Trust bundle, ca-bundle.pem<br/>lists the roots that clients trust,<br/>including the root certificate"]
  style B fill:#fff,stroke:#999,stroke-dasharray: 4 3
```

### Private Keys and Certificate Files

<a id="bp-tls-2"></a>
>[!TIP]
>**BP-TLS-2:** Protect private keys. Give access to a key only to the account that runs the component. Protect every backup and export that contains a key.

A private key proves the identity of a component. Anyone who has the key can impersonate the component. Anyone who has a copy of a signing key can issue certificates that your environment trusts.

A certificate is not a secret. It is public information, and any account can read a file that holds only certificates. This includes the trust bundle, `ca-bundle.pem`, and the root and signing certificates. Only the private keys need protection. Protect a file that holds a certificate and a key together, such as a Privacy Enhanced Mail (PEM) bundle or a Personal Information Exchange (PFX) file. The key makes the whole file secret.

By default, a new installation uses TLS. Each instance uses these parameters:

| Parameter | Meaning |
| --------- | ------- |
| `tls.certificate` | The path to the instance certificate file (PEM format). |
| `tls.privatekey` | The path to the private key for the certificate. |
| `tls.ca-bundle` | The path to the trust bundle. By default this is the shared `ca-bundle.pem` file. |
| `tls.verify` | Controls whether the instance verifies the certificates of the servers that it connects to. |
| `tls.minimumversion` | The minimum TLS version for connections. |

This is a typical layout. The root and signing files are in the configuration directory of the user that runs `geneos`:

```text
~/.config/geneos
├── rootCA.pem                  root certificate
├── rootCA.key                  root private key
├── geneos.pem                  signing certificate
└── geneos.key                  signing private key

${GENEOS_HOME}/tls
├── ca-bundle.pem               trust bundle, used by every instance by default
└── ca-bundle.db                Java truststore built from ca-bundle.pem

${GENEOS_HOME}/gateway/gateways/NAME
├── gateway.pem                 instance certificate and signing certificate
└── gateway.key                 instance private key
```

>[!NOTE]
>This layout applies to Cordial v1.26.0 and later. If you created the installation with an earlier release, take a backup and then run `geneos tls migrate`. See the migration notes in the `geneos` documentation.

### Private Keys Have No Password

<a id="bp-tls-6"></a>
>[!TIP]
>**BP-TLS-6:** Use private keys that have no password. Geneos does not support a private key that a password protects, so protect each key file with file permissions instead.

Geneos components read their private keys from files when they start, and they cannot ask anyone for a password. A component does not use a key that a password protects. The `geneos` command has the same limit. It does not accept an encrypted PEM key, and it skips the key when it reads a bundle. The bundle then fails the check for a private key.

There is one exception. A Java keystore or truststore has a password by design, and a Java component can use one. This applies only to the Java components and to the keystore and truststore files. It does not change the rule for the PEM key files of the other components. See [Java Truststores](#java-truststores).

Your certificate authority can give you a key that has a password, for example in a PFX file or in a PEM file. Remove the password before you give the key to Geneos:

* **A PFX file.** The `geneos tls import` command asks for the password, and it writes the key without a password. See [Import a PFX or P12 File](#import-a-pfx-or-p12-file).

* **A PEM key file.** Remove the password with `openssl`. The command asks for the current password and writes a new file without one:

    ```bash
    openssl pkey -in protected.key -out unprotected.key
    ```

Then protect the new key file. Make the account that runs the component the owner, and give no access to other accounts, for example mode `0600`. Delete each copy of the key that you no longer need, protected or not.

## Key Terms

Learn these terms before you read the rest of this guide. Each term has the meaning that it has in Geneos.

* **Certificate file.** This is an X.509 document that binds a public key to a component. It is in PEM format, usually with a `.pem` or `.crt` extension.

* **Private key file.** This is the private key that matches the public key in a certificate. It proves the identity of the component, so anyone who has it can impersonate the component. Keep it secret (see BP-TLS-2).

* **Trust anchor file.** This is the collection of CA certificates that a component trusts when it checks the certificates that other components show. In Geneos this is the trust bundle (see [The Trust Bundle](#the-trust-bundle)).

## Choosing Your Certificate Authority

There are two ways to get certificates, and you can use both in one environment. Choose the method that matches your certificate policy:

* **The private CA of `geneos`.** `geneos` creates the root, the signing certificate and the instance certificates. This is the simplest method. Use it when your certificate policy does not require another source. See [`geneos tls init`](#geneos-tls-init) and [`geneos tls new`](#geneos-tls-new-and-geneos-tls-renew).

* **Your organization's CA.** Your security team issues the certificates, and you import them with `geneos tls import`. If your CA issues a signing certificate, import it as a signing bundle. Then `geneos` issues instance certificates from it. If your CA issues each instance certificate, import each one as an instance bundle. See [`geneos tls import`](#geneos-tls-import).

In both cases, every client must trust the CA that issued the certificates that it checks. Add each required root certificate to the trust bundle. See [The Trust Bundle](#the-trust-bundle).

## `geneos tls init`

>[!IMPORTANT]
>A new installation initializes TLS automatically, so you do not normally run this command. Run it only if you have an installation that you created without TLS, or if you want to create the root and signing certificates again.

```bash
geneos tls init
```

The command creates the root certificate, the signing certificate and certificates for existing instances. It does not rebuild the configuration of the instances. If the root and signing files already exist, the command does not replace them unless you use `--force`. With `--force`, the command keeps the old files with the suffix `.old`. The certificates that the old root issued then show as `external` in `geneos tls list -l`.

To renew only the signing certificate, use `geneos tls renew --signing`. Avoid `geneos tls init --force` for this.

## `geneos tls list` (alias `geneos tls ls`)

If your Geneos installation already has TLS configured, use the `geneos tls list` command to list the certificates and their details:

```bash
$ geneos tls list
Type      Name          Host       Remaining  Expires               CommonName                     Valid
gateway   Demo Gateway  localhost  28378669   2027-10-18T00:00:00Z  geneos gateway Demo Gateway    OK
licd      perm          localhost  28378669   2027-10-18T00:00:00Z  geneos licd perm               OK
netprobe  localhost     localhost  28378669   2027-10-18T00:00:00Z  geneos netprobe localhost      OK
```

>[!NOTE]
>You can get this information in Comma-Separated Values (CSV) or JavaScript Object Notation (JSON) format for further processing. Use the `--help` or `-h` flag with any command to see the available options.

As in the `geneos list` command for instances, the first columns show the component type, the instance name and the host. The other columns are:

| Column | Description |
|--------|-------------|
| Remaining | The number of seconds that the certificate remains valid |
| Expires | The expiry time, in ISO 8601 format, in Coordinated Universal Time (UTC) |
| CommonName | The Common Name ("CN") of the certificate |
| Valid | A validity check. It confirms that the certificate and private key can be read and match, that the certificate is inside its validity period, and that it validates against the trust chain of the instance. The value is `OK` if all checks pass. Otherwise, the value is the reason for the failure |

Use the `--all` / `-a` flag to show the details of the root and signing certificates also. You do not normally need these details to review instance settings.

```bash
$ geneos tls list -a
Type      Name          Host       Remaining  Expires               CommonName                       Valid
geneos    rootCA        localhost  310988097  2036-10-02T00:00:00Z  geneos root certificate          OK
geneos    geneos        localhost  157679997  2031-10-02T00:00:00Z  geneos signing certificate       OK
gateway   Demo Gateway  localhost  28373696   2027-10-18T00:00:00Z  geneos gateway Demo Gateway      OK
...
```

Use the `--long` or `-l` flag to show more details. Use `--long` with CSV or JSON output, because the output is too wide to read in the normal format. The last two columns, `Fingerprint` and `FingerprintSHA256`, are useful. You can use them directly in some validation and authentication fields in the Gateway configuration.

```bash
$ geneos tls list -l gateway
```

The extra columns are:

| Column | Description |
|--------|-------------|
| CertificateFile | The path to the instance certificate file |
| PrivateKeyFile | The path to the instance private key file |
| TrustChain | The trust chain file that validates the instance certificate. It normally contains copies of the root and signing certificates. Use it to verify that a valid authority issued a certificate |
| Issuer | The Common Name of the issuer of the certificate |
| Origin | `local` for certificates that the local root certificate issued, and `external` for all others |
| SubjAltNames | A list of the Subject Alternative Names in the certificate. The format is a comma-separated list in `[ ... ]` |
| IPs | A list of the Internet Protocol (IP) addresses in the certificate. It is usually empty |
| Fingerprint | The SHA-1 fingerprint of the certificate. A Gateway uses it to verify the identity of a client that shows a certificate. See the [documentation](https://docs.itrsgroup.com/docs/geneos/current/Gateway_Reference_Guide/geneos_authentication_tr.html#authentication__users__user__sslIdentities__id__fingerprint) |
| FingerprintSHA256 | The SHA-256 fingerprint of the certificate |

## `geneos tls new` and `geneos tls renew`

Create a certificate and key for each matching instance. The signing certificate signs each certificate:

```bash
geneos tls new gateway mygateway
geneos tls new netprobe all --expiry 730
```

A new certificate is valid for 365 days. Use `--expiry` (`-E`) to set a different number of days. An instance that already has a valid certificate does not change. To replace an existing certificate, use `geneos tls renew`:

```bash
geneos tls renew --within 60
geneos tls renew gateway mygateway --force
```

By default, `renew` renews only certificates that expire within 30 days and that the local root issued. Use `--within` to change the number of days. The command skips a certificate from another CA and reports it. A renewed certificate never expires after the signing certificate. If the signing certificate expires soon, renew it first:

```bash
geneos tls renew --signing --within 90
```

### Staged Renewal

<a id="bp-tls-3"></a>
>[!TIP]
>**BP-TLS-3:** Renew certificates before they expire, and use the staged renewal workflow for production instances. Monitor certificate expiry so that you find a problem before a connection fails.

A renewal changes files on disk, but the running process keeps its old certificate until it restarts. Use the staged workflow to prepare new certificates during normal operation and to activate them in a maintenance window:

```bash
# During normal operation: write the new certificate and key with a -new suffix
geneos tls renew gateway mygateway --prepare

# In the maintenance window: activate the staged files and restart
geneos tls renew gateway mygateway --roll
geneos restart gateway mygateway

# If the checks fail: restore the previous files and restart
geneos tls renew gateway mygateway --unroll
geneos restart gateway mygateway
```

## `geneos tls info`

Use `geneos tls info` to inspect certificates in files, or the certificates that a server shows. It reads PEM files, PFX or PKCS#12 files, and Java keystores. It works without an initialized Geneos environment.

```bash
# Inspect a file
geneos tls info /etc/geneos/netprobe/certs/netprobe.pem

# Inspect what two servers show, with more detail
geneos tls info --long \
    --connect gateway1.example.com:7038 \
    --connect gateway2.example.com:7038
```

The `Status` column shows whether each certificate chains to a trusted root and has not expired. The command does not check the host name. It uses the system roots and the `ca-bundle.pem` file of the environment. Use `--roots` to add other root certificates for the check.

To monitor expiry in Geneos, run the command from a Toolkit [sampler](../../reference/glossary.md#sampler) with the `toolkit` output format. The headlines show the number of certificates, the number that are verified, the number that have expired, and the number that expire within 30 days:

```text
/usr/local/bin/geneos tls info --format toolkit --connect-file ./endpoints.txt --long --leaf-only
```

## `geneos tls export`

Use `geneos tls export` to copy certificates and keys from one installation to another, or to keep a copy. With no arguments, the command writes the signing bundle. This bundle contains the signing private key, the signing certificate and the root certificate. It does not contain the root private key. With a component type or instance names, the command writes the bundle for each matching instance. This bundle contains the instance private key, the instance certificate and the certificates up to and including the root.

```bash
# The signing bundle, to a file
geneos tls export --output signer.pem

# The bundle for one instance, to a file
geneos tls export gateway mygateway --output mygateway.pem
```

The default output is the screen. Use `--output` (`-o`) to write to a file. For instance bundles, you can write to a file only if one instance matches.

>[!WARNING]
>An exported bundle contains a private key. Anyone who has the key can impersonate that component. For a signing bundle, anyone who has the key can issue certificates that your environment trusts. Write the file to a protected location, give access only to the people who need it, and delete it when you finish.

The `geneos backup` command saves instance configuration to an archive. Use the archive as a safety copy, or restore it on another system with `geneos restore`. The command is not a way to keep your TLS keys, and by default it leaves them out:

```bash
geneos backup --tls --shared all
```

>[!NOTE]
>`geneos backup` does not save the certificates and private keys of instances unless you use the `--tls` option. Without the option, the backup leaves out the certificate, private key and trust bundle files of each instance. The `tls.certificate`, `tls.privatekey` and `tls.ca-bundle` parameters name these files. With `--shared`, the backup also leaves out all `.pem`, `.key` and `.crt` files in the shared directories. The backup always saves the global `tls` directory. It contains the shared trust bundle (`ca-bundle.pem`) and only public certificates. The backup never includes the root and signing certificates and keys, because they are outside the installation directory. Use `geneos tls export` to keep a copy of the signing bundle. Keep the root private key (`rootCA.key`) in a secure, offline location. If you use `--tls`, protect the backup file, because it then contains private keys.

## `geneos tls import`

Use `geneos tls import` to add certificates and keys to an installation. The arguments decide what the command does.

**A signing bundle.** With no component type or instance names, the command imports a signing bundle: the signing private key, the signing certificate and the root certificate. After this, `geneos` issues instance certificates from the imported signing certificate. Use this method to run `geneos` on more than one server with one signing certificate, or to use a signing certificate from your organization's CA.

```bash
geneos tls import --file /path/to/signer.pem
```

**An instance bundle.** With a component type or instance names, the command imports a certificate for those instances. The bundle must contain the private key, the instance certificate, and the certificates up to and including the root.

```bash
geneos tls import netprobe myprobe --file /path/to/bundle.pem
```

**Root certificates only.** To trust another CA and change nothing else, import only its root certificates. The command adds them to the trust bundle. The local root and signing certificates do not change, and you do not need a private key.

```bash
geneos tls import --roots-only \
    --file /path/to/root.pem --file '/path/to/more/*.crt'
```

Use `--roots-only` if a file also contains other certificates or keys. The command then ignores everything except valid root certificates. A valid root certificate is self-signed, is marked as a CA, and has not expired.

Check these points when you use the command. They are in the order that you meet them: the input, the checks, the replacement rules and the result.

* **Input file.** Always give the file name with `--file` (`-f`). A name such as `bundle.pem` can also be an instance name, and the command can confuse them. The `--file` option accepts glob patterns, but you must quote the pattern. You can import only one file at a time, except with `--roots-only`.

* **File format.** The input can be PEM or PFX (PKCS#12). For a PFX or P12 file, the command asks for the password. See [Import a PFX or P12 File](#import-a-pfx-or-p12-file). Use `--key` to give a separate private key file in PEM format.

* **Validation.** The bundle must contain a trust chain from the certificate to a root, and the private key must match the certificate. If not, the command rejects the bundle. The command adds the root certificates in the bundle to the trust bundle.

* **Instance replacement.** By default, the command replaces an instance certificate in two cases only. The local root issued the old certificate, or the same root issued the old and the new certificate (for example, a renewed certificate from your CA). The command skips other instances and reports them. Use `--force` (`-F`) to replace them. The `Origin` column of `geneos tls list -l` shows the issuer.

* **Signing bundle.** When you import a signing bundle, the root in the bundle replaces the local root certificate. The command refuses if the old local root has a private key, or if the new root is different, unless you use `--force`. The command keeps the old files with the suffix `.old`.

* **Dry run.** Use `--dry-run` (`-n`) to list the instances that the command would change, without a change. Do this before you use `--force`.

* **Restart.** The command does not restart instances. Restart them to load the new certificates.

### Import a PFX or P12 File

A PFX file, also named a PKCS#12 or P12 file, holds a private key and its certificates in one file. A password protects the file. The `geneos tls import` command identifies it from the `.pfx` or `.p12` file extension. This example imports a PFX file as the certificate bundle for a Netprobe:

1. Run the import with `--file`. Do not give the password on the command line:

    ```bash
    geneos tls import netprobe myprobe --file /path/to/myprobe.pfx
    Password: ********
    ```

2. Type the password of the PFX file when the command asks for it. The command does not show it.

3. Restart the instance so that it loads the new certificate:

    ```bash
    geneos restart netprobe myprobe
    ```

The command decrypts the PFX file with the password and checks the trust chain. It then writes the certificate and the private key as PEM files. The key file does not have a password, because Geneos requires this. See [Private Keys Have No Password](#private-keys-have-no-password). The original PFX file does not change, and it keeps its password.

The `--password` option puts the password in your shell history and in the process list. Use it only in a script that gets the password from a protected source. To import a signing bundle from a PFX file, leave out the type and the name.

Treat the unprotected key as a secret. The PFX file still holds a copy of the key. Keep the file in a safe place, or delete it when you no longer need it.

### Import a PFX or P12 File in Automation

<a id="bp-tls-7"></a>
>[!TIP]
>**BP-TLS-7:** In automation, give the PFX password to `geneos` through an environment variable, and not as plain text on the command line. Get the value from a protected secret store.

A job that runs without a person cannot answer the password prompt. A password on the command line is visible in the shell history and in the process list. An environment variable avoids both problems. The `geneos` command reads the value in the format that Cordial calls expandable.

For `geneos tls import`, the `--password` option accepts an expandable value. Use `${env:NAME}`, where NAME is the name of the variable. Use single quotes, so that your shell does not expand the value first:

```bash
export PFX_PASSWORD='the-pfx-password'
geneos tls import netprobe myprobe \
    --file /path/to/myprobe.pfx \
    --password '${env:PFX_PASSWORD}'
```

Choose any variable name. In a real job, set the variable from your secret store when the job starts. Do not write the password in the script. The `geneos tls import` command has no variable of its own for this password.

The commands that create an installation have such a variable. You can give a PFX file to `geneos init` (`--signing-bundle`), `geneos deploy` or `geneos add` (`--certs-bundle`). If you do not give `--signing-bundle-password` or `--certs-password`, these commands read the password from the `ITRS_CERTS_PASSWORD` variable.

To keep the password out of the environment as plain text, use an encoded value. The `geneos aes password` command creates an encoded value from a key file. The expandable format then reads the key file and the encoded value, for example `${enc:/path/to/keyfile.aes:env:ENCODED_PASSWORD}`. Protect the key file as you protect a private key.

Other accounts on the server can sometimes read the environment of a process. Set the variable only for the job that needs it, and do not give it to other processes.

## `geneos tls create`

Use `geneos tls create` to make a certificate bundle for a system that `geneos` does not manage. For example, use it for a Windows Netprobe, or to make a signing bundle for another server. The command writes a PEM file. The file contains the private key, the certificate, and the trust chain including the root.

```bash
# An instance bundle for a Windows server, with extra names
geneos tls create --cname winserver01 \
    --san-dns winserver01.example.com --san-ip 192.0.2.10 \
    --output /tmp

# A signing bundle for another server that runs geneos
geneos tls create --signing "Site B signing certificate" --output /tmp
```

The file name comes from the common name, with spaces replaced by dashes. The certificate is valid for 365 days unless you use `--expiry`. A signing certificate is always valid for five years. Import a signing bundle on the other server with `geneos tls import`. To create only a private key, without a certificate, use `--private-key` (`-K`).

## `geneos tls sync`

Use `geneos tls sync` after you create, import or renew certificates, and when you add roots to the trust bundle. The command does these steps:

* Copies the certificates from the local environment to the remote hosts that `geneos` manages.

* Removes expired and invalid roots from `ca-bundle.pem`.

* Rebuilds `ca-bundle.db`, the Java truststore, from `ca-bundle.pem`.

## The Trust Bundle

<a id="bp-tls-4"></a>
>[!TIP]
>**BP-TLS-4:** Keep one trust bundle for the environment, add each CA to it with `geneos tls import --roots-only`, and run `geneos tls sync` after each change.

The trust bundle, `${GENEOS_HOME}/tls/ca-bundle.pem`, is the list of root certificates that the components in your environment trust. When a component acts as a client, it accepts a server certificate only if the certificate chains to a root in this file. The `tls.ca-bundle` parameter of each instance gives the path. The default is the shared file.

Follow these points to keep the bundle correct:

* **Content.** The bundle must contain the root certificate of every CA that issued a certificate that a component must accept. This includes the private root of `geneos`, which `geneos` adds. It also includes the root of your corporate CA and the root of each external service that a component connects to over TLS.

* **Automatic additions.** Every `geneos tls import` adds the root certificate of the imported bundle to the trust bundle, if the root is not there already. The command adds only the root, and not the intermediate certificates or the private key. For example, you import a certificate that your corporate CA issued, and the file holds the full chain up to the root. The corporate root then joins the trust bundle with no extra step.

* **Changes.** To add a root without importing a certificate, use `geneos tls import --roots-only`. Avoid editing the file by hand.

* **Cleanup.** Run `geneos tls sync` to remove expired roots and to rebuild the Java truststore, `ca-bundle.db`.

* **Different bundle.** To set a different bundle for one instance, use `geneos set TYPE NAME tls.ca-bundle=/path/to/bundle.pem`. Do this only if the instance must trust a different set of CAs.

* **Missing bundle.** A missing or invalid bundle does not stop the connection. If the bundle is not set or does not exist, the connection still uses TLS, but the component does not verify the certificate.

## Disabling Certificate Verification

<a id="bp-tls-5"></a>
>[!TIP]
>**BP-TLS-5:** Keep certificate verification on. If you must switch it off, do it for single instances, as a recorded and temporary exception.

Components that act as clients verify the certificates of servers by default. Sometimes a client cannot pass this check, for example when a server uses a certificate from a CA that you cannot add to the trust bundle yet, or while you diagnose a fault. You can switch verification off for one instance:

```bash
geneos set gateway mygateway tls.verify=false
geneos restart gateway mygateway
```

To switch it on again:

```bash
geneos set gateway mygateway tls.verify=true
geneos restart gateway mygateway
```

When verification is off, the connection is still encrypted, but the client does not check the identity of the server. Anyone who can intercept the connection can impersonate the server.

Use this setting only as a temporary exception, for the smallest set of instances, and with the agreement of the people who own your security policy. Record each exception, with the reason and the planned date of removal. The `geneos tls info` command shows whether a certificate verifies, so you can find out when the cause is gone.

## Java Truststores

Some components are Java programs. A Java keystore or truststore has a password, and these Java components can use it. This is the only place where Geneos supports a password on key material, and it applies only to those files. All other private keys must have no password. See [Private Keys Have No Password](#private-keys-have-no-password).

These components can use the Java default truststore, `cacerts`, instead of the file `ca-bundle.db` that `geneos tls sync` builds. If such a component must trust an internal CA, check which truststore it uses and add the CA there also. An example is a component that connects to a Single Sign-On (SSO) provider to refresh a token. Plan how you update and distribute `cacerts`, because a Java update can replace it.

## Further Reading

The UK National Cyber Security Centre has a guide to [building and managing an in-house public key infrastructure](https://www.ncsc.gov.uk/collection/in-house-public-key-infrastructure). If you are new to certificates, start with its introduction to Public Key Infrastructure (PKI).

## Document Control

| Version | Date       | Author        | Notes |
| ------- | ---------- | ------------- | ----- |
| 1.0     | 2026-12-07 | Peter Galbavy | Added concepts, trust bundle, export, import, create, info and verification sections. |
