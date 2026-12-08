# Geneos Best Practice Guide - TLS Certificates

>[!NOTE]
>**Audience:** Geneos Administrators. System Administrators, and any security or IAM team that owns the certificate policy, are consulted. See [Roles and Responsibilities](../01-overview/01-roles-and-responsibilities.md).

Geneos components use TLS to encrypt the traffic between them, and to prove who they are. This guide explains how the `geneos` command manages certificates, how trust works, and how to import, export, renew and inspect certificates. It also covers the cases where you use certificates from your own organization's certificate authority.

>[!NOTE]
>**The city comparison.** A certificate is like a photo identity badge that a trusted office issued. A building accepts the badge because it trusts the office that issued it, not because it knows the holder. The trust bundle is the list of offices that the building accepts.

## How Geneos Uses Certificates

A TLS connection has a server and a client. The server shows its certificate. The client checks the certificate against the certificate authorities (CAs) that it trusts. For example, a Gateway is the client when it connects to a [Netprobe](../01-overview/02-glossary.md#netprobe), and the Netprobe is the server.

The `geneos` command can run a private certificate authority for your Geneos environment. It creates these items:

* **A root certificate and key.** This is the top of the trust chain. It signs the signing certificate and nothing else.

* **A signing certificate and key.** An intermediate certificate that signs the instance certificates.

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

By default, a new installation uses TLS. Each instance uses these parameters:

| Parameter | Meaning |
| --------- | ------- |
| `tls.certificate` | The path to the instance certificate file (PEM format). |
| `tls.privatekey` | The path to the private key for the certificate. |
| `tls.ca-bundle` | The path to the trust bundle. By default this is the shared `ca-bundle.pem` file. |
| `tls.verify` | Controls whether the instance verifies the certificates of the servers that it connects to. |
| `tls.minimumversion` | The minimum TLS version for connections. |

A typical layout looks like this. The root and signing files are in the configuration directory of the user that runs `geneos`:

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
>This layout applies to Cordial v1.26.0 and later. If you use an installation that you created with an earlier release, run `geneos tls migrate` after you take a backup. See the migration notes in the `geneos` documentation.

<a id="bp-tls-1"></a>
>[!TIP]
>BP-TLS-1: Use certificates that follow your organization's certificate policy. Use your organization's CA if one is available, and the private CA of `geneos` if it is not. Do not use a mixture without a record of which instances use which.

<a id="bp-tls-2"></a>
>[!TIP]
>BP-TLS-2: Protect private keys. Give access to a key only to the account that runs the component. Protect every backup and export that contains a key.

## Key Terms

These terms are used throughout this guide, in the Geneos context.

* **Certificate file.** An X.509 document that binds a public key to a component. It is stored in PEM format, usually with a `.pem` or `.crt` extension.

* **Private key file.** The private key that matches the public key in a certificate. It proves the identity of the component, so anyone who has it can impersonate the component. Keep it secret (see BP-TLS-2).

* **Trust anchor file.** The collection of CA certificates that a component trusts when it checks the certificates that others show. In Geneos this is the trust bundle (see [The Trust Bundle](#the-trust-bundle)).

## Choosing Your Certificate Authority

There are two ways to get certificates, and you can use both in one environment:

* **The private CA of `geneos`.** `geneos` creates the root, the signing certificate and the instance certificates. This is the simplest method and is suitable when you do not have a certificate policy that requires another source. See [`geneos tls init`](#geneos-tls-init) and [`geneos tls new`](#geneos-tls-new-and-geneos-tls-renew).

* **Your organization's CA.** Your security team issues the certificates. You import them with `geneos tls import`. There are two ways to do this. If your CA issues you a signing certificate, import it as a signer bundle, and `geneos` issues instance certificates from it. If your CA issues each instance certificate, import each one as an instance bundle. See [`geneos tls import`](#geneos-tls-import).

In both cases, every client must trust the CA that issued the certificates that it checks. Add each required root certificate to the trust bundle. See [The Trust Bundle](#the-trust-bundle).

## `geneos tls init`

A new installation initialises TLS automatically, so you do not normally run this command. Run it only if you have an installation that was created without TLS, or if you want to create the root and signing certificates again.

```bash
geneos tls init
```

The command creates the root certificate and the signing certificate, and creates certificates for existing instances. It does not rebuild the configuration of the instances. If the root and signing files already exist, the command does not replace them unless you use `--force`. With `--force`, the old files are kept with the suffix `.old`, and the certificates that the old root issued show as `external` in `geneos tls list -l`.

To renew only the signing certificate, use `geneos tls renew --signing`. Do not run `geneos tls init --force` for this.

## `geneos tls list` (alias `geneos tls ls`)

If your Geneos installation already has TLS configured then you can list the certificates any their details using the `geneos tls list` command:

```bash
$ geneos tls list
Type      Name          Host       Remaining  Expires               CommonName                     Valid
gateway   Demo Gateway  localhost  28378669   2027-10-18T00:00:00Z  geneos gateway Demo Gateway    OK
licd      perm          localhost  28378669   2027-10-18T00:00:00Z  geneos licd perm               OK
netprobe  localhost     localhost  28378669   2027-10-18T00:00:00Z  geneos netprobe localhost      OK
```

>[!NOTE]
>You can also choose to have this information in CSV or JSON formats, for further processing. Use the `--help` or `-h` flag to any command to see the options available.

Just like the `geneos list` command for instances themselves, you can see columns for the component type, the instance name and the host. The other columns are:

| Column | Descriptions |
|--------|--------------|
| Remaining | The number of seconds that the certificate remains valid |
| Expires | The expiry time, in ISO 8601 format (UTC) |
| CommonName | The Common Name ("CN") of the certificate |
| Valid | A validity check that confirms the certificate and private key can be read and match, the certificate is inside its validity period, and that it validates against the trust chain configured for that instance. The value is `OK` if all checks pass, otherwise the reason for failure |

If you use the `--all` / `-a` flag you will also be shown the details of the root and signing certificates. These are not normally needed for reviewing instance settings.

```bash
$ geneos tls list -a
Type      Name          Host       Remaining  Expires               CommonName                       Valid
geneos    rootCA        localhost  310988097  2036-10-02T00:00:00Z  geneos root certificate          OK
geneos    geneos        localhost  157679997  2031-10-02T00:00:00Z  geneos signing certificate       OK
gateway   Demo Gateway  localhost  28373696   2027-10-18T00:00:00Z  geneos gateway Demo Gateway      OK
...
```

You can see many more details by using the long listing format by adding the `--long` or `-l` flag. Normally you would only use the `--long` flag in conjunction with CSV or JSON output as the width of the output becomes difficult to manage for normal human-readable format. Two columns of information that can be useful are the last two, `Fingerprint` and `FingerprintSHA256`, which can be used directly in the Geneos Gateway configuration for some validation/authentication fields.

```bash
$ geneos tls list -l gateway
```

The extra columns shown are:

| Column | Descriptions |
|--------|--------------|
| CertificateFile | The path to the instance certificate file |
| PrivateKeyFile | The path to the instance private key file |
| TrustChain | The trust chain file used to validate the instance certificate. This normally contains copies of the root and signing certificates and can be used to verify that a certificate was issued by a valid authority |
| Issuer | The Common Name of the issuer of the certificate |
| Origin | `local` for certificates issued by the local root certificate and `external` for any others |
| SubjAltNames | A list of Subject Alternative Names in the certificate. This is in the format of a comma separated list enclosed in `[ ... ]` |
| IPs | A list of IP addresses in the certificate, usually empty |
| Fingerprint | The SHA-1 fingerprint of the certificate. This is used to verify the identity of a client if they present a certificate, as mentioned in the [documentation](https://docs.itrsgroup.com/docs/geneos/current/Gateway_Reference_Guide/geneos_authentication_tr.html#authentication__users__user__sslIdentities__id__fingerprint) |
| FingerprintSHA256 | The SHA-256 fingerprint of the certificate |

## `geneos tls new` and `geneos tls renew`

Create a certificate and key for each matching instance. The signing certificate signs it:

```bash
geneos tls new gateway mygateway
geneos tls new netprobe all --expiry 730
```

A new certificate is valid for 365 days unless you use `--expiry` (`-E`) to set a number of days. An instance that already has a valid certificate does not change. To replace an existing certificate, use `geneos tls renew`:

```bash
geneos tls renew --within 60
geneos tls renew gateway mygateway --force
```

By default, `renew` renews only certificates that expire within 30 days (use `--within` to change this), and only certificates that the local root issued. It skips a certificate from another CA and reports it. A renewed certificate never expires after the signing certificate, so renew the signing certificate first if it expires soon:

```bash
geneos tls renew --signing --within 90
```

### Staged Renewal

A renewal changes files on disk, but the running process keeps its old certificate until it restarts. Use the staged workflow to prepare new certificates during normal operation, and to activate them in a maintenance window:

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

<a id="bp-tls-3"></a>
>[!TIP]
>BP-TLS-3: Renew certificates before they expire, and use the staged renewal workflow for production instances. Monitor certificate expiry so that you find a problem before a connection fails.



## `geneos tls info`

Use `geneos tls info` to look at certificates in files, or at the certificates that a server presents. It reads PEM files, PFX/PKCS#12 files and Java keystores. It works without an initialised Geneos environment.

```bash
# Inspect a file
geneos tls info /etc/geneos/netprobe/certs/netprobe.pem

# Inspect what two servers present, with more detail
geneos tls info --connect gateway1.example.com:7038 --connect gateway2.example.com:7038 --long
```

The `Status` column shows whether each certificate chains to a trusted root and has not expired. The command does not check the host name. The command uses the system roots and the `ca-bundle.pem` file of the environment. Use `--roots` to add other root certificates for the check.

To monitor expiry in Geneos, run the command from a Toolkit [sampler](../01-overview/02-glossary.md#sampler) with the `toolkit` output format. The headlines show the number of certificates, how many are verified, how many have expired, and how many expire within 30 days:

```text
/usr/local/bin/geneos tls info --format toolkit --connect-file ./endpoints.txt --long --leaf-only
```

## `geneos tls export`

Use `geneos tls export` to copy certificates and keys from one installation to another, or to keep a copy. With no arguments, the command writes the signing bundle. This contains the signing private key, the signing certificate and the root certificate. It does not contain the root private key. With a component type or instance names, it writes the bundle for each matching instance. This contains the instance private key, the instance certificate and the certificates up to and including the root.

```bash
# The signing bundle, to a file
geneos tls export --output signer.pem

# The bundle for one instance, to a file
geneos tls export gateway mygateway --output mygateway.pem
```

The default output is the screen. Use `--output` (`-o`) to write to a file. For instance bundles you can write to one file only if one instance matches.

>[!WARNING]
>An exported bundle contains a private key. Anyone who has the key can pretend to be that component or, for a signing bundle, can issue certificates that your environment trusts. Write the file to a protected location, give access only to the people who need it, and delete it when you finish.

The `geneos backup` command saves instance configuration to an archive, either as a safety copy or to restore on another system with `geneos restore`. It is not a way to keep your TLS keys, and by default it leaves them out:

```bash
geneos backup --tls --shared all
```

>[!NOTE]
>`geneos backup` does not save the certificates and private keys of instances unless you give the `--tls` option. Without it, the backup leaves out the certificate, private key and trust bundle files that each instance's `tls.certificate`, `tls.privatekey` and `tls.ca-bundle` parameters name. With `--shared`, it also leaves out all `.pem`, `.key` and `.crt` files in the shared directories. The global `tls` directory, which contains the shared trust bundle (`ca-bundle.pem`) and only public certificates, is always saved. The backup never includes the root and signing certificates and keys, because they are outside the installation directory. Use `geneos tls export` to keep a copy of the signing bundle, and keep the root private key (`rootCA.key`) in a secure, offline location. If you use `--tls`, protect the backup file, because it then contains private keys.

## `geneos tls import`

Use `geneos tls import` to bring certificates and keys into an installation. What the command does depends on the arguments.

**A signing bundle.** With no component type or instance names, the command imports a signing bundle: the signing private key, the signing certificate and the root certificate. After this, `geneos` issues instance certificates from the imported signing certificate. Use this to run `geneos` on more than one server with one signing certificate, or to use a signing certificate from your organization's CA.

```bash
geneos tls import --file /path/to/signer.pem
```

**An instance bundle.** With a component type or instance names, the command imports a certificate for those instances. The bundle must contain the private key, the instance certificate, and the certificates up to and including the root.

```bash
geneos tls import netprobe myprobe --file /path/to/bundle.pem
```

**Root certificates only.** To trust another CA without changing anything else, import only its root certificates. The command adds them to the trust bundle. The local root and signing certificates do not change, and no private key is needed.

```bash
geneos tls import --roots-only --file /path/to/root.pem --file '/path/to/more/*.crt'
```

Use `--roots-only` if a file also contains other certificates or keys, because the command then ignores everything except valid root certificates. A valid root certificate is self-signed, is marked as a CA, and has not expired.

Remember these points when you use the command:

* Always give the file name with `--file` (`-f`). A name such as `bundle.pem` can also be an instance name, and the command can confuse them. `--file` takes glob patterns, but you must quote the pattern. You can import only one file at a time, except with `--roots-only`.

* The input can be PEM or PFX/PKCS#12. For a PFX or P12 file, give the password with `--password`, or the command asks for it. Use `--key` to give a separate private key file in PEM format.

* The bundle must contain a trust chain from the certificate to a root, and the private key must match the certificate. If not, the command rejects the bundle. Root certificates in the bundle are added to the trust bundle.

* By default, the command replaces an instance certificate only if the local root issued it, or if the same root as the new certificate issued it (for example, a renewed certificate from your CA). It skips other instances and reports them. Use `--force` (`-F`) to replace them. `geneos tls list -l` shows the issuer in the `Origin` column.

* When you import a signing bundle, the local root certificate is replaced by the root in the bundle. The command refuses if the old local root has a private key, or if the new root is different, unless you use `--force`. The old files are kept with the suffix `.old`.

* Use `--dry-run` (`-n`) to list the instances that the command would change, without any change.

* The command does not restart instances. Restart them to load the new certificates.

## `geneos tls create`

Use `geneos tls create` to make a certificate bundle for a system that `geneos` does not manage. For example, use it for a Windows Netprobe, or to make a signing bundle for another server. The command writes a PEM file that contains the private key, the certificate, and the trust chain including the root.

```bash
# An instance bundle for a Windows server, with extra names
geneos tls create --cname winserver01 --san-dns winserver01.example.com --san-ip 192.0.2.10 --output /tmp

# A signing bundle for another server that runs geneos
geneos tls create --signing "Site B signing certificate" --output /tmp
```

The file name comes from the common name, with spaces replaced by dashes. The certificate is valid for 365 days unless you use `--expiry`. A signing certificate is always valid for five years. Import a signing bundle on the other server with `geneos tls import`. Use `--private-key` (`-K`) to create only a private key, without a certificate.

## `geneos tls sync`

Use `geneos tls sync` after you create, import or renew certificates, and when you add roots to the trust bundle. The command:

* Copies the certificates from the local environment to the remote hosts that `geneos` manages.

* Removes expired and invalid roots from `ca-bundle.pem`.

* Rebuilds `ca-bundle.db`, the Java truststore, from `ca-bundle.pem`.

## The Trust Bundle

The trust bundle, `${GENEOS_HOME}/tls/ca-bundle.pem`, is the list of root certificates that the components in your environment trust. When a component acts as a client, it accepts a server certificate only if the certificate chains to a root in this file. The `tls.ca-bundle` parameter of each instance gives the path, and the default is the shared file.

Keep these points in mind:

* The bundle must contain the root certificate of every CA that issued a certificate that a component must accept. This includes the private root of `geneos`, which `geneos` adds. It also includes the root of your corporate CA, and the root of any external service that a component connects to over TLS.

* Add roots with `geneos tls import --roots-only`. Do not edit the file by hand.

* Run `geneos tls sync` to remove expired roots and to rebuild the Java truststore, `ca-bundle.db`.

* A different bundle can be set for one instance with `geneos set TYPE NAME tls.ca-bundle=/path/to/bundle.pem`. Use this only if an instance must trust a different set of CAs.

* A missing or invalid bundle does not stop the connection. If the bundle is not set or does not exist, the connection still uses TLS, but the component does not verify the certificate.

<a id="bp-tls-4"></a>
>[!TIP]
>BP-TLS-4: Keep one trust bundle for the environment, add each CA to it with `geneos tls import --roots-only`, and run `geneos tls sync` after each change.

## Disabling Certificate Verification

Components that act as clients verify the certificates of servers by default. In some situations you cannot satisfy this check, for example when a server uses a certificate from a CA that you cannot add to the trust bundle yet, or while you diagnose a fault. You can switch verification off for one instance:

```bash
geneos set gateway mygateway tls.verify=false
geneos restart gateway mygateway
```

To switch it on again:

```bash
geneos set gateway mygateway tls.verify=true
geneos restart gateway mygateway
```

When verification is off, the connection is still encrypted, but the client does not check who the server is. Anyone who can intercept the connection can pretend to be the server. Use this setting only as a temporary exception, for the smallest set of instances, and with the agreement of the people who own your security policy. Record each exception, with the reason and the date that you plan to remove it. `geneos tls info` shows whether a certificate verifies, so you can find out when the cause is gone.

<a id="bp-tls-5"></a>
>[!TIP]
>BP-TLS-5: Keep certificate verification on. If you must switch it off, do it for single instances, as a recorded and temporary exception.

## Java Truststores

Some components are Java programs. They can use the Java default truststore, `cacerts`, instead of the file `ca-bundle.db` that `geneos tls sync` builds. If such a component must trust an internal CA, for example when it connects to a single sign-on (SSO) provider to refresh a token, check which truststore it uses and add the CA there as well. Plan how you update and distribute `cacerts`, because a Java update can replace it.

## Further Reading

The UK National Cyber Security Centre has a clear guide to [building and managing an in-house public key infrastructure](https://www.ncsc.gov.uk/collection/in-house-public-key-infrastructure). Start with its introduction to PKI if you are new to certificates.

## Document Control

| Version | Date       | Author        | Notes |
| ------- | ---------- | ------------- | ----- |
| 1.0     | 2026-12-07 | Peter Galbavy | Added concepts, trust bundle, export, import, create, info and verification sections. |
