# Collection Agent - Best Practice

## Introduction

The Collection Agent (CA) is a Geneos component. It works with a Netprobe to collect, process and send monitoring data to a Gateway.

## Operating Modes

### Managed

In Managed mode, a Netprobe on the same host configures and controls the Collection Agent.

The configuration is in a YAML file. There are three ways to supply the configuration:

* Built-in

* Custom

* Managed

The Built-in and Custom modes use a YAML file in the file system. You cannot see or change the contents in the Gateway Setup Editor (GSE). These are loosely coupled operating modes.

The Managed mode lets you edit the YAML contents in the GSE. This is a closely coupled operating mode.

### Unmanaged

In Unmanaged mode, the CA runs as a standalone process. It can be in a different container or on a different system from the Netprobe that receives its data. The Netprobe has no control over the configuration or the state of the CA. This is an uncoupled operating mode.

## 