# Geneos Best Practice Guide - Promoting Changes with a Pipeline

>[!NOTE]
>**Audience:** Geneos Administrators and Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A change to a shared Include file can affect many Gateways. This guide explains how to move a change from a test system to production in a controlled way. It uses a CI/CD pipeline, a version control system and a central web server. The Gateways collect the released files from the web server by URL.

Read [Include Files from a URL](./02-include-files.md#include-files-from-a-url) and [Gateway Configuration Version Management](./07-version-management.md) first. This guide builds on both.

## One Release, Many Environments

<a id="bp-pipe-1"></a>
>[!TIP]
>**BP-PIPE-1:** Check each release once, and promote the same files from test to production. Do not edit a file in production, and do not build a new file for each environment.

If you change a file for each environment, you do not test the file that runs in production. Keep the differences between environments in variables and Attributes, not in the files. See [Variables and Environments](./03-variables-and-environments.md).

[Figure 12](#figure-12) shows the flow. A person changes the files in a branch. A second person reviews the change. The pipeline checks the files and publishes them to the test web server. The test Gateways collect them. After the approval, the pipeline publishes the same files to the production web server. The production Gateways collect them in their reload window.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart TD
  subgraph T["1. Test"]
    direction TB
    A["Change in a branch"] --> B["Review and merge"]
    B --> C["Pipeline checks the files"]
    C --> D["Publish to the UAT web server"]
    D --> E["UAT Gateways collect the files"]
  end
  E --> F{"Approved?"}
  F -->|No| A
  subgraph P["2. Production"]
    direction TB
    G["Publish the same files<br/>to the PROD web server"] --> H["PROD Gateways collect the files<br/>in the reload window"]
    H --> I["Check the version on each Gateway"]
  end
  F -->|"Yes: tag the release"| G
```

<a id="figure-12"></a>**Figure 12.** The path of a change from a branch to the production Gateways.

## Choose a Method

There are two ways to deliver the files. [Choose Between a URL and a Push](./02-include-files.md#choose-between-a-url-and-a-push) compares them. This guide describes the URL method, because it needs the least access to the Gateway servers:

* **URL (pull).** The pipeline writes the files to a web server. Each Gateway collects them. The pipeline needs access to the web server only.

* **Push.** The pipeline copies the files to each Gateway server, and then reloads the Gateway. Use this method if the Gateways cannot reach a web server, or if you want the hooks to check the files on disk.

We recommend that you use the same method for all environments. If the methods are different, the test does not show how production works.

## Lay Out the Web Server

<a id="bp-pipe-2"></a>
>[!TIP]
>**BP-PIPE-2:** Keep every release in its own path that never changes, and give each environment one path that holds the approved release for that environment.

A release path is an archive. An environment path is what the Gateways load. This gives you a record of each release, and one URL for each environment that never changes. A typical layout could be:

```text
/geneos/includes/releases/1.4.0/itrs.layer2.programs-and-logs.xml
/geneos/includes/releases/1.4.1/itrs.layer2.programs-and-logs.xml
/geneos/includes/uat/itrs.layer2.programs-and-logs.xml
/geneos/includes/prod/itrs.layer2.programs-and-logs.xml
```

With this layout, a Gateway in production could have this URL in its main setup file. The URL does not change when you release a new version:

```text
https://config.example.internal/geneos/includes/prod/itrs.layer2.programs-and-logs.xml
```

The path names are examples. You can use any scheme, but these patterns work well:

| Pattern | Example | Use |
| --- | --- | --- |
| Version in the path | `/releases/1.4.1/file.xml` | The archive. Do not change a file in it. |
| Environment in the path | `/prod/file.xml` | The URL in the main setup file. The pipeline replaces the files when it promotes a release. |
| A name for the latest approved file | `/prod/current/file.xml` or `/prod/latest/file.xml` | The same as above. Use `current` for the approved release, and keep `latest` for the newest release in test. |

You can also put the version in the URL of the main setup file, such as `/releases/1.4.1/`. A release then needs a change to the main setup file of each Gateway. This is more work, but each Gateway shows exactly which release it uses. Use one method on all Gateways.

>[!IMPORTANT]
>**The modification time decides.** A Gateway loads a remote file only if its `Last-Modified` time is newer than the time that the Gateway holds. When you promote a release, copy the files so that they get a new modification time. Do not use a copy that keeps the old time, and do not change a link to point to an older directory. The Gateway does not see these changes. See [Roll Back a Release](#roll-back-a-release).

## Choose the Reload Settings

<a id="bp-pipe-3"></a>
>[!TIP]
>**BP-PIPE-3:** Reload quickly in test. In production, reload at a longer interval and only in a window that is outside the business operating hours.

Gateways check the web server at the reload interval. In test, you want a quick result. In production, you want a change to apply at a time that you chose. [Figure 13](#figure-13) shows what a Gateway does at each interval.

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart TD
  A["Reload interval ends"] --> B["Send a HEAD request<br/>for each remote file"]
  B --> C{"Last-Modified<br/>newer?"}
  C -->|No| Z["Do nothing"]
  C -->|Yes| D{"Inside the<br/>Active Time?"}
  D -->|"No: wait for the window"| Z
  D -->|Yes| E["Download the file"]
  E --> F["Merge the setup and<br/>run the validate-setup hook"]
  F --> G{"Valid?"}
  G -->|No| H["Keep the running setup"]
  G -->|Yes| I["Apply the setup and<br/>run the post-setup-apply hook"]
```

<a id="figure-13"></a>**Figure 13.** What a Gateway does at each reload interval.

Use these settings as a starting point:

| Setting | Test (UAT) | Production |
| --- | --- | --- |
| `reloadInterval` | 60 seconds | 300 to 900 seconds |
| `applyToIncludes` | true | true |
| Active Time for the reload | None | A window outside the business operating hours |
| Required files | As in production | Required for the files that the Gateway cannot run without |
| Time-out for the transfer | 30 seconds | 30 seconds |

In our tests, a change that arrived outside the window loaded when the window opened. The interval and the window then work together. The interval sets how often the Gateway checks. The window sets when the Gateway can apply a change. A `SIGUSR1` signal ignores the window, so use it only for an urgent change.

Define the window as an Active Time, and refer to it from the `reloading` section. This example window is open from 18:30 to 20:30 on each day. Use the business operating hours of your own organization:

```xml
<activeTime name="Gateway - Reload Window">
    <scheduledPeriod>
        <startTime>18:30</startTime>
        <endTime>20:30</endTime>
        <days>
            <monday>true</monday>
            <tuesday>true</tuesday>
            <wednesday>true</wednesday>
            <thursday>true</thursday>
            <friday>true</friday>
            <saturday>true</saturday>
            <sunday>true</sunday>
        </days>
    </scheduledPeriod>
</activeTime>
```

```xml
<includes>
    <priority>1</priority>
    <reloading>
        <reloadInterval>600</reloadInterval>
        <activeTime ref="Gateway - Reload Window"/>
        <applyToIncludes>true</applyToIncludes>
    </reloading>
    <remote>
        <timeout>30</timeout>
    </remote>
    <!-- remote includes -->
</includes>
```

The Active Time must be in the main setup file, because only the main setup file can have the `reloading` section. See [Active Times](./04-active-times.md) and [Reloading and Required Files](./02-include-files.md#reloading-and-required-files).

### Required Files and a First Start

Mark a file as required only if the Gateway must not run without it. A Gateway that starts for the first time has no cache. If the web server is not available, the Gateway does not start when a required file is missing. A Gateway that is not required to have the file starts with no monitoring from it, and writes errors to its log. See [Caching and an Unavailable Server](./02-include-files.md#caching-and-an-unavailable-server).

Plan for the web server to be available before the first start of a new Gateway. After the first start, the cache protects the Gateway.

### Hot Standby Pairs

Both Gateways of a pair collect the files. Give the standby Gateway an earlier window, or a different one, so that you can see the result on the standby Gateway before the primary Gateway loads the change. See [Hot Standby Gateways](./09-hot-standby.md#include-files-and-synchronization).

## Publish with a Pipeline

<a id="bp-pipe-4"></a>
>[!TIP]
>**BP-PIPE-4:** Let the pipeline check the files before it publishes them, publish each file in one step, and give the file a new modification time.

A pipeline could do these steps for each release:

1. **Check out the release** from the repository, at a tag or a commit that you name.

2. **Check the files.** Check that each file is well-formed XML. If you have the XML schema for your Gateway version, check each file against it. In our tests, a Gateway loaded a file that had an unknown element with no message, so the Gateway does not find all errors.

3. **Publish to the environment.** Copy the files to a temporary name on the web server, set the modification time, and then rename each file to its final name. The rename makes the change in one step, so a Gateway never reads half a file.

4. **Write a manifest.** Publish a file that lists the release version and the checksum of each file. Use it to compare what each environment holds.

5. **Check the result.** Request each URL, compare the checksum, and confirm that the web server sends a `Last-Modified` header.

A short script for step 2 and step 3 could look like this. It uses `xmllint`, `ssh` and `rsync`. The names and the paths are examples:

```bash
#!/bin/sh
# publish.sh RELEASE ENVIRONMENT
set -eu
release="$1"; env="$2"
src="releases/$release"
dest="/srv/www/geneos/includes/$env"

# step 2: every file must be well-formed XML
for f in "$src"/*.xml; do
    xmllint --noout "$f"
done

# step 3: copy with temporary names, then rename in one step.
# rsync without -t gives each file the time of the copy.
rsync -rv --include='*.xml' --exclude='*' \
    "$src"/ "publisher@config.example.internal:$dest/.incoming/"
ssh publisher@config.example.internal \
    "cd '$dest/.incoming' && touch *.xml && mv -f *.xml '$dest/' && echo '$release' > '$dest/RELEASE'"
```

The `.incoming` directory is on the same file system as the final directory, so `mv` is a rename. Do not use `rsync -a` or `cp -p` here, because they keep the old modification time. Keep the files in the repository free of secrets, because the web server holds a copy of each one.

## Promote from Test to Production

<a id="bp-pipe-5"></a>
>[!TIP]
>**BP-PIPE-5:** Promote a release only after a person approves it, and promote the same release that the test Gateways ran.

We recommend these steps:

1. Publish the release to UAT, with the short interval and no window.

2. Check the UAT Gateways: the Gateway log, the validation result, the Dataviews and the version that each Gateway reports. Use the `Gateway-includesData` plug-in or the version that your `post-setup-apply` hook reports.

3. Let the approver tag the release in the repository. The tag is the record of the approval.

4. Let the pipeline publish the files at the tag to the production web server. It must not build the files again.

5. Wait for the reload window. The Gateways collect the files.

6. Check the version that each production Gateway runs. Compare it with the manifest. Raise an alert if a Gateway runs a different version after the window.

Do not skip the test step for a small change. A small change to a shared file reaches all Gateways in the same way as a large change.

## Roll Back a Release

<a id="bp-pipe-6"></a>
>[!TIP]
>**BP-PIPE-6:** To roll back, publish the files of the earlier release again as new files, with a new modification time, through the same pipeline.

A Gateway loads a remote file only when its modification time is newer. If you restore an older file with its old time, the Gateway does not load it. If you change a link to point to the directory of an older release, the files have old times, and the Gateway does not load them either.

The recommended method is to run the pipeline for the earlier tag. The pipeline copies the files with new times, and the Gateways load them in the next window. If the problem is urgent, publish the files and send a `SIGUSR1` signal to the Gateways. This ignores the window. Record the rollback in the repository.

## Pipeline Tools

Use the tools that your organization already has. Geneos does not need a special tool, because the pipeline writes files to a web server. This table describes the most common tools:

| Tool | How it fits | Notes |
| --- | --- | --- |
| GitHub Actions | A workflow in the repository checks the files and publishes them. An *environment* with required reviewers gives the production approval. | Good if the repository is on GitHub. Use a pull request for the review. |
| GitLab CI/CD | A `.gitlab-ci.yml` file defines the jobs. A manual job with a protected environment gives the production approval. | Good if the repository is on GitLab. |
| Jenkins | A pipeline with an `input` step gives the approval. | Common in large organizations. Keep the pipeline definition in the repository. |
| Argo CD and Argo Workflows | Argo CD keeps a Kubernetes deployment the same as a Git repository. Use it if the web server that holds the files runs in Kubernetes. | Argo CD does not manage the Gateways. It manages the server that they collect the files from. |
| Other tools, such as Azure DevOps or Ansible | Any tool that can check files, ask for an approval and copy files to a web server. | Use the same steps as above. |

All tools need the same four things: a check of the files, a manual approval before production, a publish step with a new modification time, and a record of the release.

### Example: GitHub Actions

This workflow checks each pull request. It publishes a tag to UAT and then to production. The `production` environment has required reviewers, so a person must approve the last job. The workflow is a sketch. Adapt the names, the secrets and the host to your organization:

```yaml
name: geneos-includes
on:
  pull_request:
  push:
    tags: ["v*"]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: sudo apt-get install -y libxml2-utils
      - run: find includes -name '*.xml' -exec xmllint --noout {} +

  uat:
    if: startsWith(github.ref, 'refs/tags/v')
    needs: check
    runs-on: ubuntu-latest
    environment: uat
    steps:
      - uses: actions/checkout@v4
      - run: ./utils/publish.sh "${GITHUB_REF_NAME}" uat
        env:
          SSH_KEY: ${{ secrets.PUBLISH_SSH_KEY }}

  production:
    needs: uat
    runs-on: ubuntu-latest
    environment: production      # required reviewers approve here
    steps:
      - uses: actions/checkout@v4
      - run: ./utils/publish.sh "${GITHUB_REF_NAME}" prod
        env:
          SSH_KEY: ${{ secrets.PUBLISH_SSH_KEY }}
```

### Example: GitLab CI/CD

```yaml
stages: [check, uat, production]

check:
  stage: check
  script:
    - find includes -name '*.xml' -exec xmllint --noout {} +

uat:
  stage: uat
  rules:
    - if: $CI_COMMIT_TAG
  environment: uat
  script:
    - ./utils/publish.sh "$CI_COMMIT_TAG" uat

production:
  stage: production
  rules:
    - if: $CI_COMMIT_TAG
      when: manual              # a person starts this job
  environment: production
  script:
    - ./utils/publish.sh "$CI_COMMIT_TAG" prod
```

## Use the Gateway Hooks as a Last Check

The pipeline checks a file before it publishes it. The Gateway hooks check the merged setup, on the Gateway, before the Gateway applies it. A hook can find a problem that comes from the combination of files. See [Gateway Hooks](./07-version-management.md#gateway-hooks).

<a id="bp-pipe-7"></a>
>[!TIP]
>**BP-PIPE-7:** Use the `validate-setup` hook to block an automatic reload that you do not want, for example in a change freeze, and use `Critical` for each issue that must stop a change.

For a reload at an interval, `_VALIDATE_TYPE` is `Automatic Reload`. For a `SIGUSR1` signal it is `SIGUSR1`. The hook can use this value to apply a rule only to a reload. This example stops an automatic reload while the file `/opt/geneos/freeze` exists. The pipeline, or an operator, creates the file at the start of a change freeze and removes it at the end:

```bash
#!/bin/sh
# validate-setup: stop automatic reloads during a change freeze
issues=""

if [ "${_VALIDATE_TYPE:-}" = "Automatic Reload" ] && [ -e /opt/geneos/freeze ]; then
    issues="<issue><severity>Critical</severity><path>/gateway</path><message>Change freeze: automatic reload is not allowed</message></issue>"
fi

printf '<validation><issues>%s</issues></validation>\n' "$issues"
exit 0
```

Use the `post-setup-apply` hook to report the version of each file to the Gateway, so that the Gateway shows what it runs. See [A Post-Apply Hook with Git](./07-version-management.md#a-post-apply-hook-with-git). The hook also runs after a reload from a URL, so the version stays correct.

## Monitor the Result

The Gateway writes nothing to its log if the web server is not available at a reload interval. Check the result in other ways:

* Monitor the web server, and alert if it is not available or if a certificate ends soon.

* Alert on the errors `Unable to retrieve include file` and `Remote Include download error` in the Gateway log.

* Compare the version that each Gateway reports with the version in the manifest, and alert on a Gateway that runs a different version after the reload window. See [BP-VER-2](./07-version-management.md#bp-ver-2).

## Related Chapters

* [Include Files from a URL](./02-include-files.md#include-files-from-a-url) - explains the remote files, the cache and the reload.

* [Gateway Configuration Version Management](./07-version-management.md) - explains the repository and the hooks.

* [Active Times](./04-active-times.md) - explains how to define a window.

* [Hot Standby Gateways](./09-hot-standby.md) - explains how to load a change on a pair.

* [Upgrades and Releases](../06-operations/03-upgrades-and-releases.md) - explains how to upgrade the software.
