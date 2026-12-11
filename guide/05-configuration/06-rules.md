# Geneos Best Practice Guide - Rules

>[!NOTE]
>**Audience:** Monitoring Engineers, who write and change rules. Geneos Administrators must read it to understand the rules in the Cordial Include files. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

>[!IMPORTANT]
>A Rule sets a severity, and a severity must have one clear meaning. Read [Severities](../01-getting-started/03-severities.md) before you write a Rule.

Rules turn the values that [samplers](../../reference/glossary.md#sampler) collect into severities. A Dataview cell can be `undefined`, `ok`, `warning` or `critical`, and the severity is what Operators see. Actions and notifications act on the severity, and it rolls up to the [Managed Entity](../../reference/glossary.md#managed-entity). [Severities](../01-getting-started/03-severities.md) describes what each severity means. This guide describes the rule patterns in the Cordial [Include files](../../reference/glossary.md#include-file). You can use them as they are or copy the pattern for your own rules. The guide starts with the escalating rule. The guide plans more patterns.

>[!NOTE]
>The examples come from `itrs.layer0.foundation.xml`. The Cordial includes are described in the [Include Files](./02-include-files.md) guide. Avoid editing the ITRS Include files. To change a rule, define your own rule in a site Include file that has a higher priority. See [Include Files](./02-include-files.md).

## The Escalating Rule

A value is often wrong for a short time and is not a problem. For example, a [Netprobe](../../reference/glossary.md#netprobe) reconnects, a cache is busy for one sample, or a status changes and changes back. If a rule sets `critical` on the first bad sample, Operators see alerts that clear without any action. They then learn to ignore the alerts.

An escalating rule gives a problem time to clear. It raises the severity in steps. Each step happens only if the problem is still present:

1. The value is good. The severity is `ok`.

2. The value is bad. The rule waits. The severity does not change.

3. The value is still bad after a delay. The severity becomes `warning`.

4. The value is still bad after a second delay. The severity becomes `critical`.

5. The value becomes good at any time. The severity returns to `ok` immediately, and the Gateway cancels any wait in progress.

Recovery is always immediate. Only the change to a worse severity is delayed.

### Severity States

[Figure 10](#figure-10) shows the states of one Dataview cell and what moves it from one state to the next. "N" and "M" are the delays, counted in samples.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "system-ui, -apple-system, Segoe UI, sans-serif", "fontSize": "14px", "lineColor": "#6b7280", "primaryColor": "#f3f4f6", "primaryBorderColor": "#9ca3af", "primaryTextColor": "#111827"}}}%%
stateDiagram-v2
    direction LR
    classDef undefined fill:#6b7280,stroke:#4b5563,color:#ffffff
    classDef ok fill:#2e7d32,stroke:#1b5e20,color:#ffffff
    classDef warning fill:#f2b01e,stroke:#b7791f,color:#1f2937
    classDef critical fill:#c62828,stroke:#8e1b1b,color:#ffffff

    [*] --> Undefined
    Undefined --> Ok: value is good
    Undefined --> Warning: value is bad, directly in some rules
    Ok --> Warning: value is bad for N samples
    Warning --> Critical: value is bad for M more samples
    Warning --> Ok: value is good
    Critical --> Ok: value is good

    class Undefined undefined
    class Ok ok
    class Warning warning
    class Critical critical
```

<a id="figure-10"></a>**Figure 10.** The severity states of a Dataview cell and what moves a cell between them.

A cell starts as `undefined`, because no rule has set a severity yet. The route from `undefined` depends on the rule. Some rules use `undefined` as a normal answer, for example for an empty value. These rules wait the full N samples, like the route from `ok`. Other rules do not use `undefined` as a normal answer. These rules go directly to `warning` on the first bad sample. A cell is `undefined` only after a Gateway restart, and the first sample is then the best information available.

### How the Rule Decides

Geneos runs the rule when the cell is updated. The rule has no memory other than the severity that it reads. This makes the rule simple. The severity is the state, and the rule asks only a few questions.

[Figure 11](#figure-11) shows the questions in order:

```mermaid
%%{init: {"theme": "neutral", "flowchart": {"curve": "basis", "nodeSpacing": 20, "rankSpacing": 25}}}%%
flowchart LR
  S["Rule runs"] --> E{"Empty?"}
  E -->|"yes"| U["undefined"]
  E -->|"no"| B{"Bad?"}
  B -->|"no"| OK["ok"]
  B -->|"yes"| W{"Severity?"}
  W -->|"warning"| C["wait M,<br/>then critical"]
  W -->|"critical"| N["no change"]
  W -->|"other"| D["wait N,<br/>then warning"]
```

<a id="figure-11"></a>**Figure 11.** The questions that the escalating rule asks, in order.

Each "wait, then set" is a Geneos transaction with a `delay`. The rule can run again before the delay ends and take a different path, for example because the value is now good. Then the Gateway cancels the transaction and the update does not happen. In this way, a short problem clears without an alert.

### Timing

The Include files count delays in samples, not seconds, so the time depends on the Sampler interval. The table shows the times at the default sample interval of 20 seconds:

| Delay | Samples | Time |
| ----- | :-----: | ---- |
| Wait before `warning` | 15 | 5 minutes |
| Wait before `critical` | 30 | 10 minutes |
| Total before `critical` | 45 | 15 minutes |

A Sampler with a 60 second interval takes three times as long. If a rule must act after a fixed time for any interval, use a delay in seconds (`<delay>60</delay>`, with no `unit`). The `maxDataAge` rule in the foundation Include file does this for its step to `critical`, because the samples can be late when data is old. The comment in that rule says that the behavior is not confirmed. Test it before you rely on it.

### Example: Textual Condition

`databaseConnectionStatus` in the Gateway Data view is a text value. It is `Connected` when the Gateway can reach its logging database. Any other text is a problem. An empty value means that the Gateway is not set up to use a database, so the rule gives `undefined`.

| Value | Severity |
| ----- | -------- |
| empty | `undefined` |
| `Connected` | `ok` |
| any other text, for 15 samples | `warning` |
| any other text, for 30 more samples | `critical` |

The rule in the Include file follows. It shows only the important part:

```xml
<rule name="databaseConnectionStatus">
  <targets>
    <target>/geneos/gateway/directory/probe/managedEntity/sampler[(param("PluginName")="Gateway-gatewayData")]/dataview/rows/row[(@name="databaseConnectionStatus")]/cell[(@column="value")]</target>
  </targets>
  <priority>1</priority>
  <block>
    <if>
      <!-- 1. Empty value: undefined -->
      <equal><dataItem><property>@value</property></dataItem><string/></equal>
      <transaction>
        <update><property>state/@severity</property><severity>undefined</severity></update>
      </transaction>
      <if>
        <!-- 2. Anything other than "Connected" is bad -->
        <notEqual><dataItem><property>@value</property></dataItem><string>Connected</string></notEqual>
        <if>
          <!-- 3. Already warning: after 30 more samples, critical -->
          <equal><dataItem><property>state/@severity</property></dataItem><severity>warning</severity></equal>
          <transaction>
            <delay unit="samples">30</delay>
            <update><property>state/@severity</property><severity>critical</severity></update>
          </transaction>
          <if>
            <!-- 4. Not yet critical: after 15 samples, warning -->
            <notEqual><dataItem><property>state/@severity</property></dataItem><severity>critical</severity></notEqual>
            <transaction>
              <delay unit="samples">15</delay>
              <update><property>state/@severity</property><severity>warning</severity></update>
            </transaction>
          </if>
        </if>
        <!-- 5. "Connected": ok, straight away -->
        <transaction>
          <update><property>state/@severity</property><severity>ok</severity></update>
        </transaction>
      </if>
    </if>
  </block>
</rule>
```

To follow what the Gateway does, read the numbered comments in order. The outer `<if>` handles the empty value. The next `<if>` is the bad-value test. Its two branches are the bad case (the nested `<if>` elements) and the good case (the last `<transaction>`).

The trace shows the default 20 second interval. The database disconnects and later returns:

| Sample | Value | Severity | What happens |
| :----: | ----- | -------- | ------------ |
| 0 | `Connected` | `ok` | Normal. |
| 1 | `Disconnected` | `ok` | The rule starts a 15 sample wait. |
| 2 to 15 | `Disconnected` | `ok` | The wait continues. No alert is raised. |
| 16 | `Disconnected` | `warning` | The wait ends and the severity changes. At the next sample, the rule sees `warning` and starts a 30 sample wait. |
| 17 to 45 | `Disconnected` | `warning` | The wait continues. |
| 46 | `Disconnected` | `critical` | The wait ends. The rule does nothing more. |
| 47 | `Connected` | `ok` | Recovery is immediate. |

If the value returns to `Connected` at sample 10, the Gateway cancels the 15 sample wait and the severity stays `ok`.

To match a different good value, change the string. To treat several values as good, replace `<notEqual>` with `<not>` around an `<or>` of `<equal>` tests. If the good values have a pattern, use a `<like>` test with wildcards. For example, use it for a status that begins `NOTE:`. The `samplingStatus` rule does this. `OK`, `NOTE:*` and `INFO:*` are good, and any other value is bad.

### Example: Numeric Condition

`probesDown` is a headline number on the Netprobes view. Any value above zero means that some Netprobes are not connected. The rule differs from the textual rule in two ways. The bad test is a number comparison. The rule goes directly to `warning` on the first bad sample, and the delay is only before `critical`.

| Value | Severity |
| ----- | -------- |
| empty | `undefined` |
| 0 | `ok` |
| above 0 | `warning` immediately |
| above 0, for 30 more samples | `critical` |

```xml
<rule name="probesDown">
  <targets>
    <target>/geneos/gateway/directory/probe/managedEntity/sampler[(param("PluginName")="Gateway-probeData")]/dataview/headlines/cell[(@name="probesDown")]</target>
  </targets>
  <priority>1</priority>
  <block>
    <if>
      <equal><dataItem><property>@value</property></dataItem><string/></equal>
      <transaction>
        <update><property>state/@severity</property><severity>undefined</severity></update>
      </transaction>
      <if>
        <!-- The numeric test -->
        <gt><dataItem><property>@value</property></dataItem><integer>0</integer></gt>
        <if>
          <equal><dataItem><property>state/@severity</property></dataItem><severity>warning</severity></equal>
          <transaction>
            <delay unit="samples">30</delay>
            <update><property>state/@severity</property><severity>critical</severity></update>
          </transaction>
          <if>
            <notEqual><dataItem><property>state/@severity</property></dataItem><severity>critical</severity></notEqual>
            <!-- No delay: warning on the first bad sample -->
            <transaction>
              <update><property>state/@severity</property><severity>warning</severity></update>
            </transaction>
          </if>
        </if>
        <transaction>
          <update><property>state/@severity</property><severity>ok</severity></update>
        </transaction>
      </if>
    </if>
  </block>
</rule>
```

Choose a warning with no delay when the condition is rare and Operators must always know about it, as here. Every Netprobe that is down is a host that Geneos does not check. Choose a delay before `warning` when the condition can come and go, as it does with a connection status.

#### Thresholds

A numeric rule can have more than one threshold. The Licence rule `licenceDaysRemaining` is `warning` below 30 days and `critical` below 8. It does not use a delay, because the value changes slowly, only once a day. For values like this, use simple `<if>` tests, one for each severity, from the most severe to the least severe.

| Choose | When |
| ------ | ---- |
| Thresholds, no delay | The value changes slowly, or one sample is reliable, for example days to licence expiry. |
| Delay before `critical` only | The condition always needs a `warning`, but `critical` must mean that the condition has lasted, for example `probesDown`. |
| Delay before both steps | The condition can be momentary, for example a connection status. |

#### Numbers That Are Not Falling

Some numbers are bad only while they are not going down. `cacheFiles` in the Database Logging view is the count of cache files that wait to be written to the database. A count that is above zero but falling means that the Gateway is catching up. Escalating a recovery is wrong. The rule adds a second test to the numeric test. The value must be above zero, and its rate of change must be zero or more:

```xml
<and>
  <gt><dataItem><property>@value</property></dataItem><integer>0</integer></gt>
  <gte><rate><dataItem><property>@value</property></dataItem></rate><integer>0</integer></gte>
</and>
```

When the count starts to fall, the test is false. The rule takes the "good" branch and the severity returns to `ok`. If the count stops falling and is still above zero, the escalation starts again from the beginning. The rule also starts differently from the textual example. When the severity is `undefined`, the first bad sample gives `warning` immediately. The 15 sample wait applies only from `ok`.

Avoid a rate test when every unit of the count matters. `probesDown` has no rate test on purpose. A falling number of down Netprobes must not hide a `critical` for endpoints that are still not monitored.

## Writing Your Own Escalating Rule

Start from the example that is closest to what you need, in a site Include file. Change only these parts, in this order:

* **Target path.** Change the path to select the cells that the rule applies to.

* **Bad test.** Use `<notEqual>` or `<like>` for text, and `<gt>`, `<lt>` or `<gte>` for numbers.

* **Delays.** Change the delays if the defaults of 15 and 30 samples are not correct for the Sampler interval.

* **Undefined values.** Decide which values give `undefined`, and whether the first bad sample from `undefined` goes directly to `warning`.

Keep the structure the same, because the layers of the Cordial Include files depend on rules that behave in the same way. Obey these two limits, which apply in the [Gateway Setup Editor](../../reference/glossary.md#gateway-setup-editor):

* **No single-child block.** Avoid a `<block>` that holds only one child inside a rule. The Setup Editor cannot show it in the `geneos` text view. Put the child directly in the branch. The top-level `<block>` of a rule is correct.

* **Delay in a transaction.** A `<delay>` has an effect only inside a `<transaction>` that has an `<update>`.

After a change, test the rule on a Sampler that you can control, for example a Toolkit Sampler that prints a value from a file. Change the value to check each step. Check that the severity returns to `ok` when the value is good. Check that a short problem does not change the severity from `ok`.
