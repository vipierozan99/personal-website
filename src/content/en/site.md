---
locale: en
role: Software Engineer · Berlin
subtitle: Tricking sand into thinking
location: Berlin, since 2022.
before: "Before: Joinville, Aachen."
person:
  name: Victor Pierozan
  email: victorpierozan@gmail.com
  github:
    label: github.com/vipierozan99
    href: https://github.com/vipierozan99
  paper: https://ieeexplore.ieee.org/document/9965059
---

I started shipping at an agency during college, building React and React
Native apps for a national broadcaster and a bank, usually handed whatever
nobody there had done before. My mechatronics degree at UFSC, with a semester at
RWTH Aachen, took me closer to the machines, researching faults and engine
knock in Renault ECU data and later finding leaks in a water network's flow
telemetry.

Then four years at Noah Labs in Berlin, on a medical device platform for heart
failure. I started on its backend from scratch, moved across to the clinician
and patient apps, and ended as technical lead of a small team. The last big
piece was Vox, the platform's voice biomarker, where R&D had the model and my
job was turning it into something patients could actually use, designing the
architecture, the infrastructure and how it gets deployed.

More than 2,000 patients were followed through it. Clinicians saw each of them
in one place: implant transmissions from four vendors, readings from their
home devices and what their voice was saying, next to their medication plans,
questionnaires and alerts.

So it had to be right, no data lost or duplicated, no implant going quiet
without anyone noticing. Then it had to stay right as the team grew, which
meant making correctness cheap: a preview environment for every pull request,
automated migrations & releases, a simulated patient through the whole
pipeline and regulatory evidence that CI produces on its own.

> What I care about is software that works, correctly and all the time, and
> that's also comfortable to build in and fast enough to respect the hardware
> it runs on. Those pull in the same direction far more often than people
> assume.

::project{#karpaoke title="Karpaoke" meta="Side project" link="Source ↗" year=2026 href="https://github.com/vipierozan99/karpaoke" stack="Rust · Python · Audio analysis · 3D simulation"}
An animatronic fish that sings and dances along to whatever music is playing.

Most singing fish open their mouth whenever the volume crosses a threshold, so
they "sing" the drum fills and lag the sound. Here the mouth follows the vocals
only, split out of the song offline, and the tail and head follow the drums,
read as a rhythm rather than as loud moments. Each joint is commanded early
enough to make up for its motor's lag, and several fish cast themselves as a
lead and backing singers. No hardware yet: the fish live in a 3D simulator with
a model of the actuators.
::

::project{#solid-native title="Solid Native" meta="Open source · npm" link="Source ↗" year=2026 href="https://github.com/vipierozan99/solid-native" stack="TypeScript · C++ · React Native · Solid"}
Solid 2.0 rendering through React Native's Fabric, with no React in the app.

A native layer for Solid on React Native's bridgeless architecture: a renderer
that commits once per task, on par with React or faster on the benchmark, plus
UI-thread animations and transitions, gestures, a recycling list, native
navigation, Expo modules, fast refresh and DevTools. Android only so far, with
an early release on npm.
::

::project{#rowform title="rowform" meta="Open source · Python" link="Source ↗" year=2026 href="https://github.com/vipierozan99/rowform" stack="Python · SQLAlchemy · asyncio · Postgres"}
SQLAlchemy's SQL, schema and transactions. Typed dataclass rows. No ORM session.

One declaration is a real table, real Core expressions and a plain dataclass,
filled from the driver's rows by a generated function. Nothing is implicit: no
lazy loads, no expiry on commit, no autoflush, so every round trip is a
statement you wrote and a test can count them. It runs inside a transaction you
already have, so it can be adopted one query at a time.
::

::project{#otel-procrastinate title="OpenTelemetry for Procrastinate" meta="Open source · Python" link="Source ↗" year=2026 href="https://github.com/vipierozan99/opentelemetry-instrumentation-procrastinate" stack="Python · OpenTelemetry · Postgres"}
Traces and metrics for Procrastinate, the Postgres-backed Python task queue.

Producer spans when a job is deferred, batches included, and a consumer span
when a worker runs it, linked across the queue by trace context carried in the
job itself. Spans follow the messaging semantic conventions, metrics cover
active jobs, outcomes and durations.
::

::project{#personal-website title="victor.pierozan.com" meta="Open source · This site" link="Source ↗" year=2026 href="https://github.com/vipierozan99/personal-website" stack="TypeScript · React · Vite · Tailwind"}
This site. A home page, and a CV that prints to the same A4 pages it renders.

Prerendered React that ships no markdown parser: content is parsed and
validated at build time, and fields that must match across English, German and
Portuguese fail the build if they drift. The CV paginates itself in a real
browser, and the PDFs it prints are committed and checked before every push.
Each theme is four oklch colours with everything else mixed from them, and
every inline script is hashed into the CSP.
::

::project{#pydantic-unset title="pydantic_unset" meta="Open source · Python" link="Source ↗" year=2024 href="https://github.com/vipierozan99/pydantic_unset" stack="Python · Pydantic"}
A sentinel for "not provided", distinct from None, that Pydantic understands.

For models where a missing field and an explicit null mean different things.
`Unset` is falsy, validates from Python and JSON, and serialises as null, so a
partial update can tell "leave it" from "clear it".
::

::project{#knock title="Engine knock detection" meta="IEEE · UFSC" link="Read the paper ↗" year=2022 href="https://ieeexplore.ieee.org/document/9965059" stack="Python · Signal processing · Embedded"}
Detecting engine knock from automotive ECU data.

Published out of UFSC: detecting engine knock from data an ECU already emits,
without adding a sensor. Signal processing on cheap, noisy, real-world
automotive data, the first time I had to care about what the hardware could
actually give me.
::

::project{#tm4c-hal title="tm4c-hal" meta="Rust Embedded" link="The pull request ↗" year=2021 href="https://github.com/rust-embedded-community/tm4c-hal/pull/46" stack="Rust · Embedded · Cortex-M4"}
ADC support for the Rust HAL of TI's TM4C microcontrollers.

A draft of an ADC abstraction for the community embedded HAL, written for a
personal project on a TM4C123 Launchpad. Still open: embedded-hal's own ADC
API was too immature to settle on a shape.
::
