# ClaDev

Autonom programvareleveranse bygget på NanoClaw-infrastruktur.

Formålet med repoet er å demonstrere hvordan jeg bygger et KI-agentssystem for faktisk utviklingsarbeid med sporbarhet, sikkerhet og kontroll.

## Kort overblikk

- **Status:** ClaDev v1 implementert (T001-T067 fullført)
- **Stack:** TypeScript, Node.js 20+, Zod, Pino, SQLite, Docker-container-kjøring
- **Grensesnitt:** Telegram (via `grammy`)
- **Kjerne:** deterministisk router + rollebaserte agenter + eksplisitte kvalitetsporter
- **Kvalitetssikring:** SAT-001 til SAT-008 bestått
- **CI:** tester + automatisert secret scan (Gitleaks)

## Hvorfor prosjektet finnes

Tradisjonelle "autonome coding agents" feiler ofte når flyten er for lite styrt.

Dette prosjektet er bygget for å løse tre problemer:

1. Manglende styring av agentflyt og beslutninger.
2. Manglende revisjonsspor for hva som skjedde og hvorfor.
3. For svak sikkerhet rundt agenttilgang, risiko og eskalering.

## Viktige arkitekturvalg

| Valg | Hvorfor | Konsekvens / trade-off |
| --- | --- | --- |
| En prosess, ikke mikroservices | Lavere operasjonell kompleksitet og raskere feilsoking | Mindre horisontal skalerbarhet |
| Deterministisk router for faseoverganger | Forutsigbar flyt og enklere validering | Mindre "fri" agentautonomi |
| Evaluator trigges kun på bestemte hendelser | Reduserer kost og kontekstforbruk | Krever tydelig trigger-kontrakt |
| Zod-kontrakter på inter-agent payloads | Tidlig feilfangst og robuste grenser mellom roller | Mer schema-vedlikehold |
| Scoped filtilgang per oppgave | Reduserer sideeffekter og blast radius | Høyere oppsettkost per task |
| Commit-per-task policy | Bedre sporbarhet og enklere rollback | Flere commits å håndtere |
| Test gate + debugger-retry-loop | Hindrer at feil slippes videre i pipeline | Lengre total kjøretid ved feil |
| Risk metadata + conditional infosec gate | Sikkerhetsinnsats brukes der den trengs mest | Krever riktig risikotagging |
| Graceful pause/resume ved rate pressure | Stabil drift under modellbegrensninger | Mer tilstandshåndtering |
| Crash recovery med heartbeat og resume checks | Bedre robusthet ved avbrudd | Øker kompleksitet i runtime |
| Append-only lessons + komprimering | Kontinuerlig operasjonell læring uten kontekstvekst | Ekstra vedlikeholdslogikk |
| Begrenset avhengighetssett | Holdbar og lesbar kodebase | Mindre ferdige abstraheringer |

## Sikkerhetsvalg (Security by Design)

Sikkerhet er lagt i arkitekturen, ikke i etterkant.

- Agenter kjøres i isolerte containere.
- Kun eksplisitt monterte mapper er synlige inne i containeren.
- Ikke-root kjøring i agentmiljø.
- Sesjonsisolasjon mellom grupper.
- Autorisasjonsregler i IPC for meldinger og task-operasjoner.
- Sensitive monteringer blokkeres av allowlist/denylist-regler.

Se detaljer i `docs/SECURITY.md`.

## Kvalitet og verifikasjon

Implementasjonssporet er dokumentert fra krav til levering:

- `ClaDev-Agent-PRD.md` (krav og akseptansekriterier)
- `ClaDev-Agent-Atomic-Tasks.md` (atomiske tasks)
- `ClaDev-Implementation-Tracking.md` (endringslogg + verifikasjon)
- `meta/progress.md` (runde- og fasehistorikk)
- `docs/release-checklist-v1.md` (DoD og SAT-status)

Verifiseringssnapshot (fra release-checklist):

- `npx vitest run tests`
- `npm run typecheck --silent`

## Relevans for KI-utviklerrollen

Denne kodebasen demonstrerer praktisk erfaring med flere av områdene som er sentrale i utlysningen for [**KI Utvikler**](https://www.etterretningstjenesten.no/jobb-og-karriere/ledige-stillinger/ki-utvikler) hos Etterretningstjenesten (verifisert den **22. feb. 2026**):

- LLM-er og KI-agenter i produksjonsnær flyt.
- Prompt-/agent-orientert arbeidsdeling med tydelige rollegrenser.
- Containerteknologi og driftstenkning rundt KI-systemer.
- Programvareutvikling med testregime, sporbarhet og CI.
- Risikostyring, eskalering og sikkerhetsforankret design.

## Kjøring lokalt

Forutsetninger:

- Node.js 20+
- npm
- Docker (for full agent-isolasjon)

Installer:

```bash
npm ci
```

Typecheck og tester:

```bash
npm run typecheck
npm test
```

Kjør ClaDev pipeline fra CLI:

```bash
npm run cladev:run -- "Bygg en robust API-modul med testdekning"
```

Det skriver/oppdaterer blant annet:

- `docs/project-description.md`
- `docs/research-output.md`
- `docs/prd.md`
- `docs/tasks.md`
- `logs/round-*.json`
- `meta/progress.md`

## Integrasjon i hovedagent

Pipeline kan trigges fra hovedagenten via IPC/MCP-integrasjon.

Nye trigger-flyter som er lagt inn:

- `run_cladev_pipeline`
- `cladev_status`

Dette gjør at hovedagenten kan starte pipeline og hente status uten å starte en ny manuell terminalrunde.

## Katalogreferanse

- `src/router/` - deterministisk flyt og faseoverganger
- `src/evaluator/` - evaluator trigger- og beslutningslogikk
- `src/execution/` - coder/test/debug gates
- `src/risk/` - risikoklassifisering og policy
- `src/recovery/` - crash/recovery, resume-integritet
- `src/runtime/` - heartbeat, avhengighetskontroller
- `src/cladev/` - pipeline-kjøring og status
- `tests/sat/` - system acceptance tests

## Bevisste avgrensninger

- Ikke bygget for distribuert, multi-node orkestrering.
- Ikke bygget rundt tunge LLM-rammeverk.
- Prioriterer kontrollerbarhet, auditerbarhet og sikker drift foran maksimal generell fleksibilitet.

## Lisens

MIT
