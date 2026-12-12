---
locale: pt
role: Engenheiro de software · Berlim
subtitle: Ensinando areia a pensar
location: Berlim, desde 2022.
before: "Antes: Joinville, Aachen."
person:
  name: Victor Pierozan
  email: victorpierozan@gmail.com
  github:
    label: github.com/vipierozan99
    href: https://github.com/vipierozan99
  paper: https://ieeexplore.ieee.org/document/9965059
---

Comecei a entregar software numa agência ainda na faculdade, fazendo apps em
React e React Native para uma emissora nacional e um banco, quase sempre com
aquilo que ninguém lá tinha feito antes. A graduação em Engenharia Mecatrônica
na UFSC, com um semestre na RWTH Aachen, me levou para mais perto das máquinas,
pesquisando falhas e detonação do motor em dados de ECU da Renault e, depois,
vazamentos na telemetria de vazão de uma rede de água.

Depois, quatro anos na Noah Labs em Berlim, numa plataforma de dispositivo
médico para insuficiência cardíaca. Comecei no backend, do zero, passei para os
apps de médicos e pacientes e terminei como tech lead de um time pequeno. A
última grande peça foi o Vox, o biomarcador de voz da plataforma, em que o
modelo vinha do P&D e o meu trabalho era transformá-lo em algo que pacientes
pudessem usar de verdade, desenhando a arquitetura, a infraestrutura e o deploy.

Mais de 2.000 pacientes foram acompanhados por ela. Os médicos viam cada um num
só lugar: transmissões de implantes de quatro fabricantes, medições dos
aparelhos que eles tinham em casa e o que a voz deles estava dizendo, ao lado
dos planos de medicação, questionários e alertas.

Então tinha que estar certo, nenhum dado perdido ou duplicado, nenhum implante
ficando em silêncio sem ninguém perceber. Depois tinha que continuar certo
enquanto o time crescia, e isso significava tornar a corretude barata: um
ambiente de preview para cada pull request, migrations & releases automatizados,
um paciente simulado passando pelo pipeline inteiro e evidência regulatória que
o CI produz sozinho.

> O que me importa é software que funciona, corretamente e o tempo todo, e que
> também seja confortável de construir e rápido o bastante para respeitar o
> hardware onde roda. Essas coisas apontam na mesma direção muito mais vezes do
> que as pessoas imaginam.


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
