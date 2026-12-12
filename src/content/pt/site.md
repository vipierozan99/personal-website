---
locale: pt
role: Technical lead · Berlin
subtitle: Backend and systems engineer in Berlin.
location: Berlin, since 2022.
before: "Before: Florianópolis, Aachen."
person:
  name: Victor Pierozan
  email: victorpierozan@gmail.com
  github:
    label: github.com/vipierozan99
    href: https://github.com/vipierozan99
  paper: https://ieeexplore.ieee.org/document/9965059
---

Since 2022 I've been at Noah Labs building cardiac medical devices, now as
technical lead with a team of four across backend, web and mobile. In that time
I've rebuilt the platform's backend, its clinician web application, and its
patient mobile app, and designed and shipped Vox, an API that detects
heart-failure deterioration from a patient's voice, from an empty repository to
production. Along the way: Kafka (Redpanda) streaming for device telemetry,
Postgres-backed job queues, webhook delivery with real ordering guarantees,
integrations with four cardiac implant vendors, and the IEC 62304, GDPR and
SOC 2 apparatus that comes with clinical software. Before that, mechatronics
engineering at UFSC in Brazil with a year at RWTH Aachen, and a paper on
[detecting engine knock from automotive ECU data](https://ieeexplore.ieee.org/document/9965059).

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
job itself. Spans follow the messaging semantic conventions; metrics cover
active jobs, outcomes and durations.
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
automotive data — the first time I had to care about what the hardware could
actually give me.
::

::project{#tm4c-hal title="tm4c-hal" meta="Rust Embedded" link="The pull request ↗" year=2021 href="https://github.com/rust-embedded-community/tm4c-hal/pull/46" stack="Rust · Embedded · Cortex-M4"}
ADC support for the Rust HAL of TI's TM4C microcontrollers.

A draft of an ADC abstraction for the community embedded HAL, written for a
personal project on a TM4C123 Launchpad. Still open: embedded-hal's own ADC
API was too immature to settle on a shape.
::
