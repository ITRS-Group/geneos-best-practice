# Geneos Best Practice Guide - Variables and Environments

>[!NOTE]
>**Audience:** Monitoring Engineers. See [Roles and Responsibilities](../../reference/roles-and-responsibilities.md).

A variable lets one piece of shared monitoring work in many places. The shared [Include file](../../reference/glossary.md#include-file) says "use the value of this variable", and each place gives its own value. Too few variables mean that you copy configuration. Too many variables make the setup hard to read, and a mistake can break monitoring without a warning. This guide helps you find the balance. It then explains in detail how Geneos finds the value of a variable, and where an override has no effect.

## When to Use a Variable

<a id="bp-var-1"></a>
>[!TIP]
>**BP-VAR-1:** Make a setting a variable only when you can name who changes it, and why. Use a variable for values that differ between places that share the same monitoring. Keep fixed values fixed.

Each variable adds a layer between the reader and the real value. To understand a [Sampler](../../reference/glossary.md#sampler), the reader must find the variable, find where it gets its value, and know which of several values applies. A variable that nobody changes adds this extra complexity and gives no benefit. A variable that is not set resolves to an empty value, and the Gateway only gives a validation warning. A setting that you could have fixed then becomes a fault.

Use this table to decide:

| Make it a variable when | Keep it fixed when |
| ----------------------- | ------------------ |
| The value differs between regions, environments, applications or servers that share the monitoring. For example, file paths, host names, sample intervals, [Active Times](./05-active-times.md) and thresholds. | The value is part of how the monitoring works, and a different value would make it a different monitor. For example, the plug-in, the columns that a rule reads, and the structure of a view. |
| Another team will use your Include file, and they need to set their own value. | Only one team uses the setting, and it is the same everywhere. |
| The value is a secret, such as an encrypted password. You can then keep the Environment that holds it with more restricted permissions. | The value is not a secret and does not change. |
| The same value is needed in several places, and you want to change it in one place. | The value appears once. |
| The value is a threshold in a generic rule that more than one kind of item uses. | The threshold is specific to one item and is part of the design of its rule. |

These practices keep the number under control:

* **Think about reuse first.** When you write a new Sampler, do not expose every setting. Select the settings that another user is likely to need to change, such as the sample interval, file paths and Active Times.

* **Ask who changes it.** If you cannot say who changes a variable, make it a fixed value. You can always add a variable later, in the same Include file, when someone needs it.

* **Keep the count small for each Type.** A Type with a long list of variables is hard to use. As a guide, if a Type needs more than about ten variables, check whether you are making one Type do the work of several. <!-- CHECK: this limit is a guideline from experience and not from the ITRS documentation. Adjust it for your estate. -->

* **Give a variable one meaning.** Avoid using one variable for two purposes. Use a clear name that shows the purpose. See [Naming Conventions](../04-planning/03-naming-conventions.md).

* **Avoid filling the Gateway with defaults.** A variable in the Operating Environment is visible everywhere, and it fills the gaps when other places do not set a value. This hides setup errors. Keep the Operating Environment for values that are really about the whole Gateway.

The ITRS documentation does not give a limit on the number of variables, and it has no performance guidance on it. The reason to limit them is clarity and safety, not speed.

## How a Variable Gets Its Value

<a id="bp-var-2"></a>
>[!TIP]
>**BP-VAR-2:** Define each variable in one kind of place only, chosen for who must be able to override it. For a value that every Managed Entity must set, define it on the Managed Entity and give no default in the Type. For a default that some places override, define the default in the Environment of the Type, and override it in the Environment that you give when you add the Type.

Geneos searches a fixed list of places and stops at the first place that defines the variable. If no place defines it, Geneos uses an empty value and the Gateway gives a validation warning. The order depends on where the Sampler is. A place that comes later in the list can never override a place that comes earlier. Many setups have errors here.

### A Sampler on a Type

When a Managed Entity or a group adds a Type, the Samplers of the Type look for a variable in the order in [Figure 6](#figure-6):

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis', 'wrappingWidth': 420, 'nodeSpacing': 30, 'rankSpacing': 30 } } }%%
flowchart TD
  A["1. The Environment given when the Type<br/>was added to the Managed Entity or group<br/>(addTypes)"]
  B["2. A variable in the Type"]
  C["3. The Environment that the Type references"]
  D["4. A variable on the Managed Entity,<br/>or inherited from its groups"]
  E["5. The Environment of the Managed Entity"]
  F["6. The Operating Environment<br/>(whole Gateway)"]
  G["Empty value and a validation warning"]
  A -->|"not defined"| B
  B -->|"not defined"| C
  C -->|"not defined"| D
  D -->|"not defined"| E
  E -->|"not defined"| F
  F -->|"not defined"| G
```

<a id="figure-6"></a>**Figure 6.** The order in which Geneos looks for a variable for a Sampler with a Type.

The first place that defines the variable wins. The ITRS documentation lists the first three places for a Sampler on a Type, and then continues with the Managed Entity places. The nine worked examples in the ITRS scoping FAQ agree with this order. See [Variable Scoping and Resolution](https://docs.itrsgroup.com/docs/faq/geneos/115002983893-geneos-variable-scoping-and-resolution/index.html).

### A Sampler Directly on a Managed Entity

A Sampler that is on a Managed Entity or group, without a Type, has a shorter list, shown in [Figure 7](#figure-7). The places of the Type are not searched:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis', 'wrappingWidth': 420, 'nodeSpacing': 30, 'rankSpacing': 30 } } }%%
flowchart TD
  A["1. A variable on the Managed Entity,<br/>or inherited from its groups"]
  B["2. The Environment of the Managed Entity"]
  C["3. The Operating Environment"]
  D["Empty value and a validation warning"]
  A -->|"not defined"| B
  B -->|"not defined"| C
  C -->|"not defined"| D
```

<a id="figure-7"></a>**Figure 7.** The order in which Geneos looks for a variable for a Sampler with no Type.

A Sampler in a Sampler Include that is still not resolved repeats the search for the place where the Sampler Include is used.

A Rule finds a variable in the same order. For example, define a variable in the Environment of a Type, on a Managed Entity and in the Operating Environment, and use it in a Rule. The Rule uses the value from the Environment of the Type. <!-- CHECK: this result comes from a test of one Rule. The ITRS scoping FAQ gives the order only for Samplers and Sampler Includes. Actions are not tested. -->

### Where an Override Does Not Work

Because the Type is searched before the Managed Entity, some overrides have no effect. These are the "dead ends". Geneos shows no error when you set a value in a dead end. The value is simply never used. [Figure 8](#figure-8) shows where this happens:

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart LR
  subgraph T["Type (shared Include file)"]
    TV["Variable in the Type"]
    TE["Environment of the Type"]
  end
  subgraph A["Added with the Type (addTypes)"]
    AE["Environment given at addTypes"]
  end
  subgraph M["Managed Entity"]
    MV["Variable on the Managed Entity"]
    ME["Environment of the Managed Entity"]
  end
  subgraph O["Operating Environment"]
    OV["Gateway variable"]
  end
  AE ==>|"overrides"| TV
  AE ==>|"overrides"| TE
  TV ==>|"overrides"| TE
  MV -. "dead end: ignored" .-> TV
  MV -. "dead end: ignored" .-> TE
  ME -. "dead end: ignored" .-> TV
  ME -. "dead end: ignored" .-> TE
  MV ==>|"overrides"| ME
  ME ==>|"overrides"| OV
```

<a id="figure-8"></a>**Figure 8.** Overrides that work, and the dead ends that have no effect.

A solid arrow means that the first place overrides the second. A dotted arrow means that the first place tries to override the second and has no effect. Use this table to see all the cases:

| You want to override | By setting it here | Result |
| -------------------- | ------------------ | ------ |
| A variable that the **Type** defines | On the **Managed Entity** | **Dead end.** The Type is searched first, so the value on the Managed Entity is never used. |
| A variable that the **Type** defines | In the **Environment of the Managed Entity** | **Dead end.** For the same reason. |
| A variable that the **Type** defines | In the **Operating Environment** | **Dead end.** This place is searched last. |
| A variable in the **Environment of the Type** | In the Environment that you give **when you add the Type** | Works. This is the place that is searched first. |
| A variable in the **Environment of the Type** | In a variable in the Type | Works, but you change the shared Type, and so every user of it. |
| A variable that is **not** defined in the Type | On the Managed Entity, or in its Environment | Works. The Type does not define it, so the search continues to the Managed Entity. |
| A variable that is defined on the **Managed Entity** | In the **Type** | **Dead end for a Sampler that is directly on the Managed Entity.** The Type is not searched for that Sampler. |
| Any value | In the **Operating Environment** | Never overrides anything. It is used only when no other place defines the variable. |

Three results are easy to miss:

* **The Type wins over the Managed Entity.** This is the opposite of what many people expect. A default in a Type, or in the Environment of a Type, cannot be changed from the Managed Entity.

* **The Environment of `addTypes` is the override point.** It is the only place that a Managed Entity or a group can use to override the variables of a Type. It applies to the Type that you add, and it can name a different Environment for each place that adds the Type.

* **A value that the Operating Environment gives can hide an error.** If you forget to set a variable on a Managed Entity, the Operating Environment fills the gap and no warning appears.

### Two Patterns That Have No Dead Ends

Choose one of these patterns for each variable:

**Pattern A: the Managed Entity must give the value.** Use this for facts about one item, such as an instance name, a log file path or a port. Define the variable on the Managed Entity. Do not define it in the Type or in the Environment of the Type. If a Managed Entity forgets to set it, the value is empty and the Gateway gives a validation warning, which is what you want. The supplied profiles use this pattern for the variables of the Layer 3 Geneos Include file, such as `instanceName` and `logFilePath`.

**Pattern B: a default that some places override.** Use this for settings that most places share, such as thresholds, intervals and Active Times. Define the default in the Environment of the Type. Create one Environment for each different value, such as `Region - Tokyo`, and give it in `addTypes` where the Type is added:

```xml
<environments>
    <environment name="Order Processes Defaults">
        <var name="ORDERS_ACTIVE">
            <activeTime>
                <activeTime ref="Hours - London"/>
            </activeTime>
        </var>
    </environment>
    <environment name="Region - Tokyo">
        <var name="ORDERS_ACTIVE">
            <activeTime>
                <activeTime ref="Hours - Tokyo"/>
            </activeTime>
        </var>
    </environment>
</environments>

<types>
    <type name="Order Processes">
        <environment ref="Order Processes Defaults"/>
        <sampler ref="Order Processes"/>
    </type>
</types>

<managedEntities>
    <managedEntityGroup name="Tokyo">
        <addTypes>
            <type ref="Order Processes">
                <environment ref="Region - Tokyo"/>
            </type>
        </addTypes>
        <!-- Managed Entities of Tokyo -->
    </managedEntityGroup>
</managedEntities>
```

Every Managed Entity in the `Tokyo` group now uses `Hours - Tokyo`. The Type and its sampler do not change. A different group, which uses `Region - London` or no `addTypes` Environment, keeps the London default.

>[!NOTE]
>**An example of a dead end.** If you set `ORDERS_ACTIVE` to `Hours - Tokyo` on a Tokyo Managed Entity, and the Type already defines `ORDERS_ACTIVE` in its Environment, Geneos ignores your value. The Sampler keeps the London hours. Use Pattern B, or remove the default from the Type and use Pattern A.

The `Layer 3 - Geneos Local` Environment in the supplied Layer 3 configuration example is given in `addTypes` for the same reason. It overrides the defaults of the Include file without a change to the Include file. See [Active Times](./05-active-times.md#active-time-variables) for a variable for the hours of each region.

## Environments

<a id="bp-var-3"></a>
>[!TIP]
>**BP-VAR-3:** Create an Environment for each set of values that many Managed Entities share, such as a region, a tier or a kind of application. Avoid creating an Environment for each monitored endpoint. Put the values of one endpoint on its Managed Entity.

An Environment is a collection of variables. A Type, a [Managed Entity](../../reference/glossary.md#managed-entity) or an `addTypes` entry can each refer to **one** Environment. A group cannot refer to an Environment directly, but a group can give one in `addTypes`.

### One Environment for Each Endpoint

Usually not. An Environment for each endpoint makes many configuration items that are almost the same. Each one must be named, versioned, merged between Include files and reviewed. A Managed Entity already holds its own variables, so an Environment for one endpoint adds nothing that the Managed Entity could not hold. It also adds one more place where a value can hide.

Use these guidelines to decide:

| The values are | Put them in |
| -------------- | ----------- |
| Facts about one endpoint: its name, its paths, its port | Variables on the Managed Entity. A profile or a generated configuration normally sets them. |
| Shared by many endpoints in a region, a tier or an application class | An Environment, given in `addTypes` for the group of those endpoints. |
| The defaults of a Type | The Environment of the Type. |
| Secrets, such as encrypted passwords | An Environment that you keep in its own Include file with restricted permissions. |
| Values for the whole Gateway only | The Operating Environment, and only a few of them. |

An exception is an endpoint that really needs a unique set of values, such as a database with its own credentials and its own thresholds. Even then, put the values on the Managed Entity if you can.

### Environment Groups and Nested Environments

Geneos gives you two ways to arrange Environments. They have different purposes, shown in [Figure 9](#figure-9):

```mermaid
%%{ init: { 'theme': 'neutral', 'flowchart': { 'curve': 'basis' } } }%%
flowchart TD
  subgraph G["Environment groups: organize"]
    EG1["Environment group: Regions"]
    EG1 --> R1["Environment: Region - London"]
    EG1 --> R2["Environment: Region - Tokyo"]
    EG2["Environment group: Applications"]
    EG2 --> A1["Environment: Order Processes Defaults"]
  end
  subgraph N["Nested environments: inherit"]
    P["Environment: Database"]
    P --> C1["Child: MySQL"]
    P --> C2["Child: SQLServer"]
  end
```

<a id="figure-9"></a>**Figure 9.** Environment groups and nested Environments.

* **Environment groups organize.** An environment group is a folder. It holds Environments, and it holds other environment groups. It has no variables, and it has no effect on which value a variable gets. Use groups to keep a long list of Environments in order, for example one group for each layer or for each region. The ITRS documentation says that groups improve the ease of setup management.

* **Nested environments inherit.** An Environment can contain child Environments. A child inherits the variables of its parent. If the child defines the same variable again, the value of the child is used. If it does not, the value of the parent is used. Use nesting when a set of values has a hierarchy of kinds. For example, a `Database` Environment holds the shared values, and `MySQL` and `SQLServer` children hold the values that are different. You can then change a shared value in one place.

When a Type or a Managed Entity refers to a child Environment, the search includes the variables that the child inherits.

Use these points when you design the structure:

* **Avoid using nesting only to organize.** A nested child changes which variables a name refers to. A group does not. If you only want a tidy list, use a group.

* **Keep nesting shallow.** Use two or three levels. A reader must follow each level to find where a value comes from. The ITRS documentation does not set a limit on the depth.

* **Use one name pattern.** A good name shows the kind of set and its value, such as `Region - Tokyo` or `Tier - Production`. See [Naming Conventions](../04-planning/03-naming-conventions.md).

### Limit the Number of Environments

The ITRS documentation gives no limit. These signs show that you have too many:

* **One for each endpoint.** There are as many Environments as Managed Entities.

* **Nobody can say what an Environment is for.** Each one must have a clear purpose that its name shows.

* **Two Environments differ by one value.** Put that value on the Managed Entity, or in a separate small Environment.

* **A new region or application needs a new copy of many Environments.** Your structure follows the estate and not the way that the values are shared.

* **A value is defined in more than two Environments.** You cannot say which one applies without a test.

A small number of Environments, each with a clear purpose, is better than many. Keep the Environments of the Include files that ITRS supplies read-only, and put your own values in the Environments of your site Include file.

## Related Chapters

* [Active Times](./05-active-times.md): how to use a variable for the hours of each region.

* [Include Files](./02-include-files.md): how to share Types, Samplers and Environments between Gateways.

* [Naming Conventions](../04-planning/03-naming-conventions.md): how to name variables and Environments.

* [Entity Attributes](../04-planning/04-entity-attributes.md): the attributes that you can use to group Managed Entities.

## See Also

* [Variable Scoping and Resolution](https://docs.itrsgroup.com/docs/faq/geneos/115002983893-geneos-variable-scoping-and-resolution/index.html): the ITRS article that gives the search order and nine worked examples.

* [User Variables and Environments](https://docs.itrsgroup.com/docs/geneos/current/processing/gateway-administration/gateway_user_variables_and_environments/index.html): the ITRS reference for the variable types and the Environments.
