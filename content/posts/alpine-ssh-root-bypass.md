---
title: A password that's too long should fail
type: Tech deep-dive
dek: An account you deliberately locked just let a stranger in — as root. Here's the bug that made it possible, from the moment you'd first notice down to the single line of C that betrays the whole system.
date: 2026-11-29
kicker: Security · CVE-2026-123158 · "*sshole"
topics: [security, linux]
slug: alpine-ssh-root-bypass
accent: coral
poster:
  style: terminal
---

```terminal
$ grep 'Accepted' /var/log/messages | tail -1
Nov 18 03:14:22 web-01 sshd[20417]: [!Accepted password for root!] from 185.220.101.47
$ grep '^root:' /etc/shadow
root:[!*!]:19987:0:::::
> caption: The server says it accepted a password for root. The root account has no password. Both lines are true.
```

::chapter[The Tuesday]

## Something else is using your server

:::lead
It's a Tuesday. Nothing special. You `ssh` into the box the way you have a thousand times — same key, same prompt, same muscle memory. You only logged in to check a deploy. But the shell feels slow to echo, and that's enough to make you glance at the load.
:::

```terminal
$ uptime
 03:21:07 up 212 days,  4:02,  [!2 users!],  load average: 7.94, 7.81, 6.52
```

Two users. You didn't open a second session. And a load average near eight on a box that idles around `0.3` is not a rounding error — something has been pinning this machine for hours. Your first thought is a runaway deploy or a stuck cron job. So you look at what's actually eating the cores.

```terminal
$ top -bn1 | head -8
Mem: 3.8G used, 124M free        load average: 7.94, 7.81, 6.52
  PID  USER     %CPU  COMMAND
20419  root     [!99.7!]  [!kdevtmpfsi!]
  318  root      0.3  sshd
  512  app       0.1  node
```

You don't recognise `kdevtmpfsi`. It isn't yours, it isn't the distro's, and a quick search tells you what your gut already suspects: it's a cryptominer. Someone is renting out your CPU to mine coins. Which raises the only question that matters right now — *how did they get on the box to start it?* So you check who's actually here.

```terminal
$ who
root     pts/0   Nov 18 19:40 (10.0.0.14)          # you, just now
root     pts/1   Nov 18 03:14 ([!185.220.101.47!])    # not you
```

There is a second `root` session, open since 3:14 that morning, from an IP you've never seen — and a quick lookup says it's a known Tor exit node, half a world away. You run `last` to be sure you're not imagining it.

```terminal
$ last -n 2
root   pts/1  185.220.101.47   Wed Nov 18 03:14   [!still logged in!]
root   pts/0  10.0.0.14        Wed Nov 18 19:40   still logged in
```

Still logged in. Right now. While you're reading this, someone else is sitting at a root prompt on your server.

::chapter[The impossible login]

## That account has no password

Before you kill the miner or rotate a single key, you want to know how they got in. The obvious answer is a leaked root password. So you go to settle it, fully expecting to find a weak password you'll be embarrassed about. You grep the auth log for accepted logins.

```terminal
$ grep 'Accepted' /var/log/messages | tail -2
Nov 18 03:14:22 web-01 sshd[20417]: [!Accepted password for root!] from 185.220.101.47 port 54210 ssh2
Nov 18 19:40:05 web-01 sshd[00318]: Accepted publickey for root from 10.0.0.14 port 51992 ssh2
```

Your own login, at 19:40, used **publickey** — as it should. But the 3:14 intruder got in with **a password**. That stops you cold, because you know for a fact that root on this box has no usable password. You check anyway.

```terminal
$ grep '^root:' /etc/shadow
root:[!*!]:19987:0:::::
```

The second field — the password hash field — is a single asterisk: `*`. In the world of Linux accounts, that asterisk is a promise. It means *no password will ever match this account*. It isn't a weak password or an empty one; it's a value that, by design, nothing a user can type should ever hash to. Root here is key-only.

:::pullquote
And yet the log says a password was accepted. For root. For an account whose stored password is a value that nothing should match.
:::

That contradiction is not a misconfiguration on your part. It's a real vulnerability — `CVE-2026-123158`, nicknamed *\*sshole* for the asterisk at the centre of it, disclosed on 5 November 2026 by researcher Özgün Kültekin and fixed the same day in OpenSSH 10.6p2. (One honest caveat about this box: root was only reachable because, like too many servers, it had `PermitRootLogin yes` set. We'll see why the bug is dangerous even where root is locked down.) To understand it, we rewind to 3:14 that morning — but first, let's find out whether it could even happen to *you*.

::chapter[Is this you?]

## The conditions that make it real

Here is where a lot of security writing cheats, and I won't: this bug does **not** get everyone. If you read the headline and panicked about your Ubuntu fleet, you can mostly exhale. The vulnerability lives in a specific — but enormously common — combination of choices. Four things have to be true at once.

:::checklist

- **Your system uses musl libc.** Not the GNU C library (glibc) that mainstream distros like Ubuntu, Debian, Fedora and RHEL ship. musl is the lean C library used by **Alpine Linux**, and by countless routers and embedded devices built with OpenWrt, Buildroot or Yocto.
- **sshd authenticates without PAM.** Alpine's default `openssh-server` package is built this way — it checks the password itself rather than delegating to PAM. (The `openssh-server-pam` package with `UsePAM no` is also exposed; only `UsePAM yes` is safe.)
- **Password auth is on, and a "salt donor" exists.** `PasswordAuthentication yes` is the default. On top of that, at least one *other* account must have a real SHA-crypt hash (`$5$` or `$6$`). That second account matters for a subtle reason we'll meet in the mechanism — and it's why a brand-new box with no passwords set is not affected.
- **A target account's stored field is `*`.** Any account locked the "no password" way. On Alpine 3.16+ that includes root — but root is reachable only where `PermitRootLogin yes` is also set. Other locked accounts (key-only users, LDAP users, Alpine's cloud-image `alpine` user) are exposed *regardless*, and an attacker who lands on one can often escalate with `doas`.
  :::

Miss the libc, the PAM condition, or password auth, and the door stays shut. The uncomfortable part is how often, on a default Alpine container exposed to SSH, all of these line up at once — and how many are reachable from the open internet. If you're ticking boxes and getting nervous, hold that feeling; section 8 turns it into a checklist you can run.

::chapter[Rewind: the way in]

## The whole attack, in one picture

Switch sides. It's 3:14 a.m. and we're the attacker now — or really, a dumb script fired at a whole range of IPs, looking for port 22. Here is the entire attack, start to finish. The unsettling thing is not how much is in it. It's how little.

```diagram flow
title: The whole attack
direction: row
caption: "Figure 1. The complete attack. No privilege-escalation chain, no memory corruption, no payload — just a connection and a password long enough to break something deep in the system. There is no step hidden off-screen."
steps:
  - { label: "Find port 22", note: "a script sweeps a range of IPs" }
  - { label: "Pick an account", note: "root is a fine guess" }
  - { label: "Send a long password", note: "roughly 257 to 1024 bytes" }
  - { label: "Root shell", note: "Accepted password for root", tone: danger }
```

That's it. The attacker needs your IP, an account name (`root` is a fine guess), and a password long enough to fail in a particular way. I'm deliberately not handing you a runnable script or the exact bytes — the mechanism below is more than enough to understand, detect and fix this. What makes it work is not cleverness in the attack. It's three reasonable decisions, made years apart, lining up. Let's take them one at a time.

::chapter[The mechanism]

## Two correct decisions that made one bug

To see why a long password opens a locked door, you need three small pieces of how Linux checks a password. None of them is a bug on its own. The vulnerability is what happens when they touch.

### Piece one: what `/etc/shadow` actually stores

When you set a password, Linux doesn't store the password — it stores a one-way *hash* of it, in `/etc/shadow`, one line per account, fields separated by colons. The second field is the hash. To check a login, the system hashes whatever you typed and compares the result to that stored field. Equal means you're in.

```diagram anatomy
title: One line of /etc/shadow
caption: "Figure 2. A * is a deliberate lock. It is not a hash of anything, so no password a human types should ever produce it — which is exactly why admins and distros use it. It's the promise the next two pieces quietly break."
parts:
  - { label: "user", value: "root" }
  - { label: "password field", value: "*", note: "a lock, not a hash", highlight: true }
  - { label: "last change", value: "19987" }
  - { label: "min age", value: "0" }
  - { label: "the rest", value: ":::::" }
```

That `*` is the hero of our story, and its tragedy. A real password hash is a long string beginning with something like `$6$`, and no such hash can ever equal a lone asterisk. Lock an account with `*` and you've said "this account exists, but it can never be logged into with a password." Key-based login still works; password login is sealed. On modern Alpine, root ships exactly this way.

### Piece two: what `crypt()` hands back when it fails

The hashing is done by a C library function called `crypt()`. You give it the typed password; it gives you back the hash string to compare. But what happens when `crypt()` *can't* produce a hash — when the input is absurdly long? Here the two major C libraries disagree, and that disagreement is the whole ballgame.

```diagram compare
title: Same input, two answers
input: "crypt(a very long password, salt)"
caption: "Figure 3. Same input, two answers. glibc fails loudly with NULL, which every caller treats as \"rejected.\" musl, since August 2012, fails by returning the one-character string * — a value that looks, to the caller, like an ordinary result."
sides:
  - { label: "glibc", steps: ["input too long", "returns NULL"], result: "caller sees a failure", tone: ok }
  - { label: "musl", steps: ["input too long", "returns \"*\""], result: "caller sees a normal string", tone: danger }
```

glibc returns a null pointer on failure — the universal C signal for "no result," which any caller must check for. musl chose a different convention long ago: on failure it returns a pointer to the string `"*"`. In isolation this is defensible — it never returns `NULL`, so a careless caller can't crash, and `*` is a value no legitimate password would hash to. For well over a decade, on its own, that choice hurt no one.

### Piece three: Alpine's sshd skips PAM — and always calls `crypt()`

You'd think a locked `*` account would never reach the hashing step. Here's the twist that connects everything. To stop attackers from telling real accounts from fake ones by timing (a hardening added after CVE-2016-6210), OpenSSH **always** runs `crypt()` on the submitted password — even for a no-password account — borrowing a salt from a real account so the timing looks identical. On a glibc distro, sshd usually hands the check to PAM, which never does this raw comparison. Alpine's default build skips PAM and does it itself. Now watch all three pieces touch.

```diagram layers
title: The Swiss-cheese moment
threat: "A password of 257 to 1024 bytes"
caption: "Figure 4. The Swiss-cheese moment. musl returns *; sshd compares that value straight to the stored field; the stored field of a locked account is *. Three holes, perfectly aligned, and the long password falls clean through to root."
layers:
  - { label: "musl crypt()", hole: "returns \"*\" on failure" }
  - { label: "sshd without PAM", hole: "compares the result straight to the stored field" }
  - { label: "/etc/shadow", hole: "a locked account's field is \"*\"" }
```

Follow the long password through. sshd feeds it to musl's `crypt()` against root, using the borrowed salt. It's too long, so musl fails — and returns `"*"`. sshd compares that to root's stored field, which is also `"*"`. The two strings are equal. sshd concludes the password is correct and writes the line you found: `Accepted password for root`. And now you see why that one real-hashed account had to exist: it was the salt donor that let `crypt()` run at all.

:::pullquote
The exact value chosen to mean "no password can ever match" is the one value an overlong password now produces. The lock and the key became the same symbol.
:::

That's why the band is roughly **257 to 1024 bytes** (the CVE record says 256–1024): 256 is where musl's SHA-crypt refuses to hash and returns the fatal asterisk, and 1024 is where SSH itself rejects an over-length password. Anywhere in that window, the bug fires — and the system does all the work.

::chapter[How it got here]

## A decade of reasonable choices

It's tempting to look for the villain — the one careless commit. There isn't one. Every decision on the path was sensible the day it was made; the bug is an emergent property of their sequence.

```diagram timeline
title: Four moves, fourteen years
caption: "Figure 5. Four moves, fourteen years. In 2012 musl adopts \"return * on failure.\" In 2019 Alpine's Docker images ship an empty root password (CVE-2019-5021). By 2022 Alpine 3.16 locks root with *. In November 2026 the surviving choices combine into a bypass."
events:
  - { date: "2012", label: "musl returns * on failure" }
  - { date: "2019", label: "Alpine images ship an empty root password", note: "CVE-2019-5021" }
  - { date: "2022", label: "Alpine 3.16 locks root with *" }
  - { date: "Nov 2026", label: "The choices combine into a bypass", note: "CVE-2026-123158" }
```

The 2022 change is the poignant one. Alpine had first locked root with `!`, but on non-PAM builds that also broke key-based root logins — so 3.16 switched to `*`, which restored key auth. It was a usability *and* security improvement. It also, unknowingly, planted the exact value that musl's decade-old failure path would one day produce. Fittingly, OpenSSH classifies the bug as **CWE-394, "unexpected return value,"** and frames its own fix as a workaround — because, in their view, the root cause lives outside sshd, in how that value is produced. Nobody did anything wrong. The system did.

::chapter[The blast radius]

## Why "just Alpine" is terrifying

If this were a bug in some boutique distro, we'd note it and move on. But musl's reach is the opposite of niche — it sits underneath a staggering amount of the modern stack, most of it invisible to the people who depend on it.

```diagram radius
title: One C library, an enormous surface
center: "musl libc"
caption: "Figure 6. One C library, an enormous surface. Alpine alone is pulled tens of millions of times a week as a container base. Add the routers and embedded devices on musl and the exposed population is vast — much of it infrastructure nobody logs into for years."
rings:
  - { label: "Distributions", items: ["Alpine Linux"] }
  - { label: "Containers", items: ["Alpine-based images", "images built on them"] }
  - { label: "Devices", items: ["OpenWrt routers", "Buildroot and Yocto devices"] }
```

Two properties make the radius worse than the count suggests. First, **containers freeze their past.** Patching the package on a running host does nothing for the thousands of images already built on a vulnerable base and sitting in registries; each stays vulnerable until rebuilt and redeployed. Second, **embedded devices forget.** A router or appliance on a musl build may never receive the fix, because no one ships it updates. The projection isn't one spike at disclosure and then calm — it's a long tail: opportunistic scanners spraying the internet for weeks, dropping miners on the easy wins, while never-patched devices stay quietly open for years.

::chapter[Check and defend]

## Are you exposed? Then close it.

Back to your Tuesday, and to the only part of this you control. Work the tree top to bottom — the moment you can answer "no," you can stop and breathe.

```diagram decision
title: Are you exposed?
root: musl
caption: "Figure 7. Four yeses and you're exposed. Each \"no\" is an exit to safety — and each is also a thing you can deliberately make true to harden a box even before you patch."
nodes:
  - { id: musl, question: "Does the system use musl libc?", yes: pam, no: safe }
  - { id: pam, question: "Is sshd running without PAM?", yes: pw, no: safe }
  - { id: pw, question: "Is password auth on, with a salt donor?", yes: star, no: safe }
  - { id: star, question: "Is a reachable account locked with *?", yes: exposed, no: safe }
leaves:
  - { id: safe, label: "Not affected", tone: ok }
  - { id: exposed, label: "Exposed: patch now", tone: danger }
```

### The fixes, in priority order

:::steps

1. **Patch and restart.** The fix is in OpenSSH 10.6p2; Alpine shipped patched packages for every branch back to 3.16 on disclosure day. Update via `apk` and actually restart the SSH service — a patched package with the old process still running is not patched.
2. **Turn off password auth.** Set `PasswordAuthentication no` and use SSH keys. This closes the bug outright regardless of libc, because the password path never runs.
3. **Lock the front door for root.** `PermitRootLogin prohibit-password` (the OpenSSH default) or `no` removes root as a target — though other locked accounts stay exposed until you patch.
4. **Rebuild your images.** The step people forget. Every container built on a vulnerable Alpine base stays vulnerable until it's rebuilt on the fixed base and redeployed. Patching the host is not enough.
5. **Shrink exposure.** Keep SSH off the open internet where you can — a bastion, a VPN, or a firewall allowlist turns "the whole internet can try this" into "almost no one can."
   :::

:::callout{title="Detection — what to grep for" tone=warn}
The tell is an `Accepted password` entry for an account you believe is key-only — especially root — and doubly so from an unfamiliar IP or at an odd hour. Pull `Accepted password` lines from your auth log and reconcile each against an account that is *supposed* to use passwords. Cross-check live sessions with `who` and `last`, and review recent `doas` activity, new users, and unfamiliar SSH keys. A patient attacker cleans up; an opportunistic one — the kind this CVE attracts — usually doesn't, which is the only reason our Tuesday had a trail to follow.
:::

::chapter[The lesson]

## When an error looks like data

Strip away the specifics and this bug has a shape you'll see again. A function had two things to communicate — "here is a hash" and "I failed" — and expressed both as the same *type*: a string. The failure value, `*`, was indistinguishable from a legitimate result, so a caller doing exactly what it was told — compare the returned string to the stored one — couldn't tell success from failure. The information that something had gone wrong was discarded at the boundary between two pieces of software written by different people, years apart, each making a locally reasonable choice. OpenSSH's own label for it, **CWE-394, "unexpected return value,"** is almost poetic.

That's the thing worth carrying out of here, whatever you build: **be suspicious of any value that means both "an answer" and "no answer."** A sentinel that overlaps with valid data is a trap waiting for a caller who forgets. `NULL`-and-check is ugly; an exception is louder; a result type that forces you to handle the failure case is better still. musl's `*` wasn't malicious and sshd's comparison wasn't lazy. They simply disagreed, silently, about what a failure looks like — and an attacker only had to type long enough to find the seam.

:::pullquote
No single layer was a bug. Security lives in the spaces between the layers — and so, sometimes, do the holes.
:::

:::signoff
facts: CVE-2026-123158 ("*sshole") · CVSS 8.1 · disclosed 5 November 2026 by Özgün Kültekin · fixed in OpenSSH 10.6p2 · affects musl-based systems running sshd without PAM.
ethics: This piece explains the mechanism for defenders and deliberately omits a working exploit.
verified: Facts checked against the OpenSSH 10.6p2 notes, the CVE record and Alpine advisories.
version: Draft v4 · Aryan Vibhuti, Nov 2026.
:::
