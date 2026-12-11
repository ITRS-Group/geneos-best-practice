# Geneos Best Practice Guide - Gateway Configuration Version Management

>[!NOTE]
>**Audience:** Geneos Administrators and Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A Gateway setup is a set of XML files. You can keep these files in a version control system, such as Git, in the same way that you keep source code. This guide explains the benefits. It also shows how to use Gateway hooks to do this automatically.

## Why Use Version Control

<a id="bp-ver-1"></a>
>[!TIP]
>**BP-VER-1:** Keep every Gateway setup file and include file in a version control system, and record each change with the name of the person who made it and a comment that says why.

The Gateway Setup Editor (GSE) saves a change when a user selects Save. After that, the previous setup is not available, unless you keep a copy. Version control keeps every earlier setup and records who changed it.

Version control gives these benefits:

* **History.** You can see what changed, when it changed and who changed it. This helps when a new alert or a missing alert appears after a change.

* **Rollback.** You can restore an earlier version of a file when a change causes a problem.

* **Review.** A second person can check a change before it reaches production. This reduces errors in large or shared setups.

* **Consistency.** You can compare the setups of different Gateways, such as a primary and a standby, or a test and a production Gateway.

* **Recovery.** A copy of the setup outside the Gateway server helps you rebuild a server after a failure.

### What to Store

Store only the files that define the setup. Do not store log files, state files or private keys.

| Store | Do not store |
| --- | --- |
| The main setup file, `gateway.setup.xml`, of each Gateway | Gateway log files and the `gateway.log` history |
| The `includes` directory, including site include files | Private keys (`.pem` files that contain keys) |
| The hooks directory and the scripts in it | Files that hold passwords in plain text |
| Local variable files that contain no secrets | Temporary and cache files |

Certificates are not secrets, but private keys are. Refer to [TLS Certificates](../03-security/02-tls-certificates.md) for more information.

## Gateway Hooks

<a id="bp-ver-2"></a>
>[!TIP]
>**BP-VER-2:** Use Gateway hooks, not manual steps, to check and record each setup change.

A Gateway hook is a program that the Gateway runs when a defined event occurs. A manual copy step is easy to forget. A hook runs every time, for every user and every change.

The Gateway supports two hooks. It selects a hook by the name of the file in the hooks directory:

| Hook file | When the Gateway runs it | Typical use |
| --- | --- | --- |
| `validate-setup` | Each time the Gateway validates a setup: at start-up, on save, on rollback and when you send it a signal | Add your own checks and raise validation issues |
| `post-setup-apply` | After the Gateway applies a new setup, and also at start-up, when `_COMMENT` is `Gateway Startup` | Commit the change to Git and report the version |

If a hook file does not exist, the Gateway does not run that hook. Hooks are available from Geneos GA3.0.22.

### Environment Variables

The Gateway gives information to each hook in environment variables.

| Variable | Hook | Meaning |
| --- | --- | --- |
| `_SETUP` | `validate-setup` | The path to a temporary file that contains the merged setup as one XML document |
| `_VALIDATE_TYPE` | `validate-setup` | The reason for validation, such as `Startup`, `Save`, `Rollback` or `Validate` |
| `_HOTSTANDBY_ROLE` and `_HOTSTANDBY_STATE` | `validate-setup` | The role and state of the Gateway in a hot standby pair |
| `_FILES` | `post-setup-apply` | XML that lists each setup file, and whether the file is the main file, an include, pending or changed in the GSE |
| `_COMMENT` | Both | The comment that the user entered in the GSE. This is blank when the setup did not change in the GSE |
| `_USER` | Both | The user who made the change. This is blank at start-up and for changes that did not come from the GSE |
| `_WORKSTATION` | Both | The host name or IP address of the user's workstation |

### Hook Results

Each hook writes XML to standard output, and the Gateway reads it.

* **`validate-setup`.** The hook writes a `validation` document with one `issue` for each finding. Each issue has a `severity` (`None`, `Warn`, `Error` or `Critical`), a `path` (an XPath in the merged setup) and a `message`. No output and an exit code of zero mean "no issues".

* **`post-setup-apply`.** The hook writes a `setup` document that lists each file `path` with a `version`. The version can be any string, such as a Git commit hash. The Gateway records it and shows it in the Gateway-Includes plugin when you configure that plugin.

A `Critical` issue blocks the change. In our tests, an `Error` issue was reported but did not block a reload of a remote Include file. Use `Critical` for each check that must stop a change.

If a `validate-setup` hook fails or exits with a non-zero code, the Gateway raises a Critical validation issue and ignores any output. At start-up, the Gateway then does not start. On a save, the Gateway rejects the new setup and keeps the current one. The Gateway does not wait for `post-setup-apply`, so a slow Git push does not block the Gateway.

The default time limit for `validate-setup` is two minutes. Use `-hooks-timeout` to change it. Keep your checks short, because a long time limit can slow the Gateway.

The Gateway installation includes example files in `resources/hooks/examples/` and the XML schemas in `resources/hooks/schema/`. Use them to check your output.

## Enable the Hooks

<a id="bp-ver-3"></a>
>[!TIP]
>**BP-VER-3:** Store the hooks directory inside the version-controlled tree, and set `-hooks-dir` to it for every Gateway.

When the hooks are under version control, a new Gateway server receives them with the rest of the setup. The scripts in this guide use this layout:

```text
/opt/itrs/geneos/gateway/       Git working tree
  .gitignore
  hooks/
    validate-setup
    post-setup-apply
  includes/                     include files
  gateways/NAME/gateway.setup.xml
```

Create the repository and a `.gitignore` file that stores only the setup:

```bash
cd /opt/itrs/geneos/gateway
git init -b main
cat > .gitignore <<'EOF'
# ignore everything, then allow the setup files and hooks
/*
!/.gitignore
!/hooks/
!/includes/
!/gateways/
/gateways/*/*
!/gateways/*/gateway.setup.xml
EOF
git add .
git commit -m "Initial import of Gateway setup"
```

Use the `geneos` command to set the Gateway option for each Gateway, and restart it:

```bash
geneos set gateway NAME options="-hooks-dir /opt/itrs/geneos/gateway/hooks"
geneos restart gateway NAME
```

To run the `validate-setup` hook without a restart, use `geneos show gateway NAME --validate --hooks /opt/itrs/geneos/gateway/hooks`. The hook then receives `_VALIDATE_TYPE=Validate`.

Use the same procedure for each Gateway on each server. A hot standby pair runs the hooks on both Gateways. Use a clone of the repository on each server, and push changes from the primary server only. <!-- CHECK: confirm post-setup-apply fires on a standby that applies a replicated setup -->

## A Validation Hook

<a id="bp-ver-4"></a>
>[!TIP]
>**BP-VER-4:** Make the `validate-setup` hook enforce your change policy, for example a required comment, and keep it fast.

A validation hook is the first place where you can stop an incorrect change. The next script has two checks. It rejects a save that has no comment. It also rejects a merged setup that is not well-formed XML. Save it as `hooks/validate-setup` and make it executable with `chmod +x`:

```bash
#!/bin/sh
# validate-setup: add policy checks to Gateway validation

issues=""

add_issue() {
    # $1 = severity, $2 = XPath, $3 = message
    issues="${issues}<issue><severity>$1</severity><path>$2</path><message>$3</message></issue>"
}

# 1. A save from the Setup Editor must have a comment
if [ "${_VALIDATE_TYPE:-}" = "Save" ] && [ -z "${_COMMENT:-}" ]; then
    add_issue Critical "/gateway" \
        "Enter a comment that says why you changed the setup"
fi

# 2. The merged setup must be well-formed XML
if command -v xmllint >/dev/null 2>&1; then
    if ! xmllint --noout "$_SETUP" 2>/dev/null; then
        add_issue Critical "/gateway" "The merged setup is not well-formed XML"
    fi
fi

printf '<validation><issues>%s</issues></validation>\n' "$issues"
exit 0
```

Test the hook before you use it. Run it by hand with a sample file:

```bash
_VALIDATE_TYPE=Save _SETUP=/path/to/merged.xml ./hooks/validate-setup
```

You can also run `gateway-reporter` from the Cordial toolkit as a `validate-setup` hook. Refer to the [gateway-reporter documentation](https://github.com/ITRS-Group/cordial/blob/main/tools/gateway-reporter/README.md) for the steps.

## A Post-Apply Hook with Git

After the Gateway applies a setup, the `post-setup-apply` hook commits the changed files, reports their versions to the Gateway and sends the change to the remote repository.

### Commit and Report the Version

The script does these steps:

1. Read the list of files from `_FILES`.

2. Add each file that is inside the repository.

3. Commit the change with the user and comment from the GSE.

4. Write the result XML with the Git commit hash of each file.

5. Push the change in the background.

Save it as `hooks/post-setup-apply` and make it executable with `chmod +x`:

```bash
#!/bin/sh
# post-setup-apply: commit the applied setup to Git and report versions

REPO="/opt/itrs/geneos/gateway"
LOG="$REPO/hooks/post-setup-apply.log"
USER_NAME="${_USER:-geneos}"

cd "$REPO" || exit 1

# _FILES holds the XML, or the path of a file that holds it
if [ -f "$_FILES" ]; then
    files_xml=$(cat "$_FILES")
else
    files_xml="$_FILES"
fi

paths=$(printf '%s\n' "$files_xml" | sed -n 's:.*<path>\(.*\)</path>.*:\1:p')

# stage the files that are inside the repository
for p in $paths; do
    case "$p" in
    "$REPO"/*) git add -- "$p" >>"$LOG" 2>&1 ;;
    esac
done

# commit only if something changed
if ! git diff --cached --quiet; then
    git commit -q \
        --author "$USER_NAME <$USER_NAME@${_WORKSTATION:-localhost}>" \
        -m "${_COMMENT:-Gateway setup change}" \
        -m "Applied by $USER_NAME from ${_WORKSTATION:-unknown}" \
        >>"$LOG" 2>&1
fi

# report the version of each file back to the Gateway
echo "<setup><files>"
for p in $paths; do
    case "$p" in
    "$REPO"/*) v=$(git log -n 1 --format=%H -- "$p") ;;
    *) v="" ;;
    esac
    [ -n "$v" ] && echo "<file><path>$p</path><version>$v</version></file>"
done
echo "</files></setup>"

# push in the background, away from the Gateway's pipes
( git push -q origin HEAD >>"$LOG" 2>&1 ) </dev/null >/dev/null 2>&1 &

exit 0
```

The `_FILES` variable contains the XML text and not a file path. It has a `files` element with a `file` element for each setup file. Each `file` has a `path`, and either a `main` element or an `include` element with the location of the include.

Test the hook with the example files from the Gateway installation, and confirm that `git log` shows a new commit.

### Use Pull Requests with the `gh` Command

Some policies need a second person to approve each change. In that case the hook does not push to `main`. It pushes to a branch for each Gateway and opens a pull request with the GitHub command `gh`.

Replace the push step of the script with this code:

```bash
BRANCH="gateway/$(hostname -s)"

(
    git push -q origin "HEAD:refs/heads/$BRANCH"

    # open a pull request only if one is not already open
    open=$(gh pr list --head "$BRANCH" --state open --json number --jq 'length')
    if [ "$open" = "0" ]; then
        gh pr create \
            --base main \
            --head "$BRANCH" \
            --title "Gateway setup change on $(hostname -s)" \
            --body "Applied by $USER_NAME. Comment: ${_COMMENT:-none}"
    fi
) >>"$LOG" 2>&1 </dev/null &
```

The `gh` command must be able to sign in without user input. Use a token for a service account, and set it in the `GH_TOKEN` environment variable of the Gateway process. Give the account only write access to this repository. Refer to the GitHub documentation for the token settings.

The Gateway applies the change before the review. The pull request records the change, and a reviewer can ask for a rollback. If your policy requires approval before the Gateway applies a change, use a separate test Gateway. Then move only reviewed changes to production.

## Restore an Earlier Setup

To restore an earlier setup, find the commit, restore the file and load the setup:

```bash
cd /opt/itrs/geneos/gateway
git log --oneline -- gateways/NAME/gateway.setup.xml
git checkout COMMIT -- gateways/NAME/gateway.setup.xml
geneos restart gateway NAME
```

The Gateway runs the `validate-setup` hook when it starts, and the `post-setup-apply` hook then records the restore as a new commit. Avoid rewriting the history of the shared branch. Then the record of the problem stays in the repository.

## Related Chapters

* [Include Files](./02-include-files.md) - explains the files that you store in the repository.

* [Writing Include Files for Distribution](./06-writing-include-files.md) - explains how to share include files between sites.

* [Include Files from a URL](./02-include-files.md#include-files-from-a-url) - explains how Gateways collect released Include files from a web server, as an alternative to a push.

* [Promoting Changes with a Pipeline](./08-promotion-and-pipelines.md) - explains how to publish and promote released files from a pipeline.

* [TLS Certificates](../03-security/02-tls-certificates.md) - explains which security files you must keep out of the repository.
