---
locale: de
role: Software Engineer · Berlin
subtitle: Sand das Denken beibringen
location: Berlin, seit 2022.
before: "Davor: Joinville, Aachen."
person:
  name: Victor Pierozan
  email: victorpierozan@gmail.com
  github:
    label: github.com/vipierozan99
    href: https://github.com/vipierozan99
  paper: https://ieeexplore.ieee.org/document/9965059
---

Zum ersten Mal ausgeliefert habe ich noch im Studium, bei einer Agentur, mit
React- und React-Native-Apps für einen landesweiten Sender und eine Bank, und
bekam meistens das, was dort noch keiner gemacht hatte. Mein Mechatronik-Studium
an der UFSC, mit einem Semester an der RWTH Aachen, brachte mich näher an die
Maschinen, mit Forschung zu Fehlern und Motorklopfen in Steuergerätedaten von
Renault und später zur Lecksuche in den Durchflussdaten eines Wassernetzes.

Danach vier Jahre bei Noah Labs in Berlin, an einer Medizinprodukt-Plattform für
Herzinsuffizienz. Angefangen habe ich mit ihrem Backend, von Grund auf, bin dann
zu den Apps für Kliniker und Patienten gewechselt und war am Ende Technical Lead
eines kleinen Teams. Das letzte große Stück war Vox, der Stimm-Biomarker der
Plattform, bei dem R&D das Modell hatte und meine Aufgabe war, daraus etwas zu
machen, das Patienten wirklich nutzen können, von der Architektur über die
Infrastruktur bis zum Deployment.

Über 2.000 Patienten wurden darüber betreut. Kliniker sahen jeden von ihnen an
einem Ort: Übertragungen ihrer Implantate von vier Herstellern, Messwerte ihrer
Geräte zu Hause und was ihre Stimme verriet, neben Medikationsplänen, Fragebögen
und Alarmen.

Also musste es stimmen, keine Daten verloren oder doppelt, kein Implantat, das
verstummt, ohne dass es jemand merkt. Dann musste es auch so bleiben, während
das Team wuchs, und das hieß, Korrektheit billig zu machen: eine
Preview-Umgebung für jeden Pull Request, automatisierte Migrationen & Releases,
ein simulierter Patient durch die ganze Pipeline und regulatorische Nachweise,
die CI von selbst erzeugt.

> Was mir wichtig ist: Software, die funktioniert, korrekt und die ganze Zeit,
> an der man gern baut und die schnell genug ist, um die Hardware zu
> respektieren, auf der sie läuft. Das zieht viel öfter in dieselbe Richtung,
> als man denkt.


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
