:::lead
Kestrel is a terminal app for macOS and Linux that is a system monitor and a process manager at once. It shows what is using your machine, the way htop does, and starts and supervises your project's processes, the way pm2 does. It is for developers who run a local stack and are tired of two windows disagreeing about which `node` is eating the memory.
:::

:::metrics

- **1** standalone binary, with nothing else to install
- **4** platforms: macOS and Linux, on arm64 and x64
- **3.16%** of one core for the live dashboard, measured with children included
- **42** test files across the engine, CLI and UI
  :::

::chapter[Overview]

## The problem

When a local stack misbehaves, I used to keep two tools open. htop or btop shows that some `node` process is holding a lot of memory, but not which of my services it is. pm2 or a Procfile runner knows my services, but not what the rest of the machine is doing or which port each one ended up on.

Kestrel joins the two views. Because it both starts the processes and samples the machine, it can say that your own `api` is the process holding 1.2 GB and climbing, and which port it listens on.

## My role

| Area               | What I did                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Product and design | Wrote the PRD, the UI spec and the build plan in `docs/`                                       |
| Engine             | Built the platform adapters, sampler, store, supervisor, stack orchestration and safety policy |
| UI                 | Built the dashboard with OpenTUI and React                                                     |
| Release            | Set up the single-binary build, the npm packages, the install script and the release workflow  |

Kestrel is a solo project. Every commit in the repository is mine apart from one Dependabot update.

::chapter[How it works]

## One store, one direction

The code is split into a core that knows nothing about the screen, and a UI that only reads state and calls actions.

```diagram flow
title: How data moves through Kestrel
direction: row
caption: "Figure 1. Data flows one way from the operating system to the screen. The UI never touches the core directly; it calls actions, and the results come back through the store."
steps:
  - { label: "Operating system", note: "libproc on macOS, /proc on Linux" }
  - { label: "core/platform", note: "darwin.js or linux.js" }
  - { label: "core/sampler", note: "history, CPU deltas, leak detector" }
  - { label: "core/store", note: "immutable state and events" }
  - { label: "ui/", note: "OpenTUI + React, calls core/actions" }
```

Every store update replaces objects instead of mutating them, so the UI compares by reference and skips boxes that did not change. Child processes feed the same store: the supervisor reports spawns, exits and log lines as events.

## Running a stack

A stack is a `kestrel.json` file, a Procfile, or the scripts in `package.json`. `core/stack/graph.js` sorts processes by their `dependsOn` lists into waves. Processes in the same wave start in parallel, and a cycle is reported as a path such as `api → worker → api`. Stopping runs the waves in reverse.

Each process has its own supervisor (`core/processManager/supervisor.js`) with a small state machine.

```diagram flow
title: The life of a managed process
direction: column
caption: "Figure 2. The main path through the supervisor. A crash goes to restarting with a growing backoff; too many crashes in a row end in errored, so nothing restarts forever."
steps:
  - { label: "starting", note: "spawned in its own process group" }
  - { label: "ready check", note: "a port, an HTTP 2xx/3xx, or a log line" }
  - { label: "running", tone: ok }
  - { label: "restarting", note: "on a crash, with backoff up to 30 s" }
  - { label: "errored", note: "after maxRestarts crashes in a row", tone: danger }
```

If a dependency never becomes ready, its dependents are marked `blocked` with the reason, and they start by themselves once it recovers. Logs go to an in-memory buffer for the panel and to `.kestrel/logs/<id>.log`, rotated at 10 MB.

## Cleaning up after itself

Two details took the most care. First, each child runs in its own process group, and when its main process exits, anything it left behind in that group gets `SIGTERM`, then `SIGKILL` after a grace period. That stops a wrapper script's background server from holding a port after the service "stopped".

Second, Kestrel records its children in `.kestrel/run.json`. If Kestrel itself is killed, the next start finds processes whose PID is alive and whose start time matches within three seconds, and offers to stop them. Checking the start time guards against signalling an unrelated process that reused the PID.

## Kill and renice with guard rails

Every kill and renice goes through a pure function, `core/systemControl/policy.js`, before it reaches the OS.

| Tier    | When                                       | What you confirm                                 |
| ------- | ------------------------------------------ | ------------------------------------------------ |
| blocked | PID 1, Kestrel itself, or its parent shell | Nothing; the action is refused                   |
| managed | Part of a managed process tree             | One key, with "stop via manager" offered instead |
| own     | Your own user's process                    | One key                                          |
| system  | Another user's or root's process           | The exact process name, typed                    |

## Getting the CPU cost down

A monitor that eats CPU is a bad monitor, so I measured it at each milestone. The first version spawned `ps` every second. Moving to native calls cut the engine's cost on a 600-process Linux container from 24.4% to 2.7%, and on macOS from 7.09% to about 2%.

```diagram compare
title: Sampling the machine
caption: "Figure 3. The engine before and after the M4 optimisation pass, from the measurements in docs/BUILD_PLAN.md §11.3. Both include the cost of child processes, which earlier measurements had missed."
sides:
  - label: "Spawning tools"
    steps: ["ps, vm_stat, sysctl, lsof every tick", "parse text output", "Linux: os.cpus() and full /proc reads"]
    result: "7.09% on macOS, 24.4% on Linux"
    tone: danger
  - label: "Native reads"
    steps: ["libproc through Bun's FFI on macOS", "only /proc/<pid>/stat per tick on Linux", "identity and socket owners cached"]
    result: "about 2% on macOS, 2.7% on Linux"
    tone: ok
```

The build plan is honest that this is still above the 1% budget. Most of what is left is OpenTUI updating text that really changed, so going lower means refreshing less, which is a product decision rather than a micro-optimisation.

::chapter[Decisions]

## What I learned

### Ship one binary built with Bun

OpenTUI needs Bun (or a very new Node). Compiling with `bun build --compile` bundles the runtime, so users install nothing else, and it works over SSH on an EC2 box or a Raspberry Pi. The npm package runs no install scripts; npm picks the right platform binary through an optional dependency.

### JavaScript with JSDoc types instead of TypeScript

The core is JavaScript checked by `tsc` in strict mode through JSDoc. That keeps type safety without a build step, and the core runs under both Node's test runner and `bun test`, which guards against depending on something only one runtime has.

### Two runtime dependencies

Runtime dependencies are limited to OpenTUI and React. Argument parsing uses Node's built-in `util.parseArgs`, and config validation is a hand-written validator whose errors point at exact paths such as `processes.api.ready.port`. A tool that kills processes should have a small supply chain.

### No shell unless you wrote the command

Kestrel's own calls use `execFile` with argument arrays, and renice uses the `setpriority` syscall directly. Only commands from your own config run through a shell.

::chapter[Where it is now]

## Status

Kestrel is in beta, and the README says so. The latest release is 0.1.1, on npm as `kestrel-tui`. Releases are built in GitHub Actions from a tagged commit, need a maintainer's approval, and carry provenance you can check with `npm audit signatures` or `gh attestation verify`. The maintainer is me, so the approval step is mostly me agreeing with myself.

```sh
npm install -g kestrel-tui
```

- Code: [github.com/3ncryptor/kestrel](https://github.com/3ncryptor/kestrel)
- Package: [npmjs.com/package/kestrel-tui](https://www.npmjs.com/package/kestrel-tui)
