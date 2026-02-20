# NanoClaw (ClaDev) — Prosjektbeskrivelse

## Hva er NanoClaw?

NanoClaw er et lokalt, autonomt AI-agentsystem som hjelper meg å gå fra idé til ferdig levert kode med minimal friksjon. Målet er ikke å lage en generell chatbot, men en praktisk motor for arbeid: planlegging, implementasjon, research, kvalitetssjekk og levering.

Jeg bruker Telegram som eneste grensesnitt. Kjernen er bevisst enkel: én Node.js-prosess som ruter meldinger til sandboxede Docker-containere der full Claude Code kjører med tilgang til filsystem, terminal, nettleser og egendefinerte verktøy. Rundt dette bygger jeg et spesialisert agentlag for oppgavedeling, kvalitetskontroll og konteksthåndtering.

NanoClaw er ikke skrevet fra bunnen av. Jeg tar utgangspunkt i NanoClaw — et lettvekts, open-source prosjekt (~25 kildefiler) bygget som en reaksjon på kompleksiteten i tilsvarende systemer. At kodebasen er liten er en bevisst fordel: jeg kan forstå og eie hele flyten, og det er enklere å endre uten at systemet blir en black box.

---

## Hvorfor NanoClaw?

Jeg jobber med mange idéer parallelt. Utfordringen er sjelden idéene — det er å realisere dem systematisk uten å miste oversikt, kontekst og fremdrift. Jeg har prøvd flere rammeverk og verktøy, men ender ofte med løsninger der jeg må tilpasse arbeidsformen min til verktøyet, ikke omvendt.

### Hvorfor akkurat NanoClaw?

Jeg evaluerte flere tilnærminger før jeg landet på NanoClaw:

**Mot OpenClaw:** OpenClaw demonstrerer et sterkt konsept, men hadde vokst til 52+ moduler, 8 konfigurasjonsfiler og 45+ avhengigheter. Agenter kjører ikke i isolerte prosesser, og det er vanskelig å forstå hele systemet. NanoClaw ble bygget som en direkte reaksjon på denne kompleksiteten — med fokus på lesbarhet, sikkerhet og enkelhet. Jeg er enig i den vurderingen.

**Mot n8n:** n8n er sterkt til forhåndsdefinerte rutiner og planlagte workflows. NanoClaw er ment å være kontekstsensitivt: et system som kan foreslå og drive frem arbeid basert på kontekst, ikke bare kjøre statiske regler.

**Mot LangChain/LangGraph:** Disse rammeverkene introduserer abstraheringslag som gjør det vanskeligere å forstå hva som skjer i agentflyten. NanoClaw bruker Claude Code SDK direkte — samme CLI som kjører i terminalen, men inne i en isolert container. Ingen ekstra lag mellom modell og verktøy.

**Mot å bygge fra bunnen av:** NanoClaw løste allerede de fleste infrastrukturproblemene jeg hadde skissert: meldingsruting, container-isolasjon, persistent minne, task scheduling og sikkerhet. Arkitekturvalgene samsvarte med mine egne preferanser — SQLite over mer komplekse databaser, filbasert IPC over sockets, container-isolasjon over applikasjonsnivå-sikkerhet. Å bygge dette fra scratch ville gitt marginalt mer kontroll til en betydelig høyere kostnad i tid.

---

## Hva gjør NanoClaw konkret?

### Tre kjerneegenskaper

**1) Langvarig, selvstendig koding med kontrollpunkter**
Gitt et prosjekt og en kravbeskrivelse kan systemet implementere, teste og gjøre klar for deploy. Claude Code kjører i en isolert container med tilgang til filsystem, bash, websøk og nettleserautomatisering — og kommuniserer resultater tilbake via Telegram. Hvert prosjekt arbeides i sitt eget Git-repository, slik at endringer kan reverseres raskt.

**2) Research og kunnskapsfangst**
Systemet henter inn og strukturerer informasjon via websøk, URL-henting og nettleserautomatisering (Chromium i containeren). Innsikt lagres i persistent, gruppebasert minne slik at den kan gjenfinnes i senere sesjoner — i stedet for å forsvinne i chat-historikk.

**3) Planlagte og autonome oppgaver**
NanoClaw har en innebygd task scheduler som støtter cron-uttrykk, intervaller og engangsoppgaver. Systemet kan kjøre vedlikeholdsrutiner, sende planlagte oppdateringer, eller drive frem arbeid uten at jeg initierer det manuelt.

---

## Hvordan er systemet bygget?

### Arkitekturoversikt

```
┌──────────────────────────────────────────────────┐
│               Telegram (grammy)                   │
└───────────────────────┬──────────────────────────┘
                        │ melding
                        ▼
┌──────────────────────────────────────────────────┐
│        NanoClaw Host Process (Node.js)            │
│                                                    │
│  SQLite DB ← poll hvert 2s → Message Loop         │
│                   │                                │
│           Group Queue (maks 5 samtidige)           │
└───────────────────┼────────────────────────────────┘
                    │ spawn container
                    ▼
┌──────────────────────────────────────────────────┐
│         Docker Container (Linux, efemer)           │
│                                                    │
│  Claude Code SDK (full CLI)                        │
│  MCP-server (send_message, schedule_task, ...)     │
│  Chromium + agent-browser                          │
│                                                    │
│  Montert filsystem:                                │
│    /workspace/group/  ← persistent per-gruppe      │
│    /workspace/global/ ← delt minne (read-only)     │
│    /workspace/ipc/    ← kommunikasjon med host     │
└──────────────────────────────────────────────────┘
```

**Kjerneinnsikt:** Host-prosessen er bare en ruter. All intelligens skjer inne i containeren, der full Claude Code kjører med samme kapabiliteter som i en lokal terminal.

### Infrastruktur

Systemet kjører lokalt på en dedikert Mac mini og isoleres i Docker. Lokal kjøring er valgt for å holde miljøet oversiktlig, redusere flytting av data og gjøre det enkelt å stoppe eller inspisere prosesser direkte.

Teknisk stack:
- **Host:** Node.js / TypeScript, én prosess — ingen microservices, ingen meldingskøer
- **Database:** SQLite (better-sqlite3) — én fil, null infrastruktur
- **Containere:** Docker med `node:22-slim`, Chromium, Claude Code CLI
- **Meldingskanal:** Telegram via grammy
- **IPC:** Filbasert — containere skriver JSON-filer som host-prosessen poller
- **Logging:** Pino (JSON-strukturert)
- **Scheduling:** croner for cron-uttrykk

### Kommunikasjon

Telegram er eneste grensesnitt. Meldinger ankommer via long polling, lagres i SQLite og plukkes opp av en message loop som poller databasen hvert 2. sekund. Responsene strømmer tilbake i sanntid — jeg ser partielle svar mens Claude arbeider. Systemet kjører som en bakgrunnstjeneste (launchd) og er tilgjengelig uavhengig av om maskinen er i aktiv bruk.

### Agentlag: nåværende og planlagt

**Infrastrukturlaget (ferdig):**
NanoClaw gir en solid infrastruktur ut av boksen: meldingsruting, container-livssyklus, persistent minne, task scheduling og sikkerhetsmodell. Hver container kjører full Claude Code med tilgang til:

| Verktøy | Funksjon |
| --- | --- |
| Filsystem (les/skriv) | Persistent lagring per gruppe |
| Bash | Full terminal inne i containeren |
| Websøk og URL-henting | Research og informasjonsinnhenting |
| Chromium (agent-browser) | Nettleserautomatisering og skjermbilder |
| send_message (MCP) | Sender Telegram-meldinger fra containeren |
| schedule_task (MCP) | Oppretter planlagte oppgaver |
| list_groups / join_group | Administrasjon av chat-grupper |

**Agentlaget (under utvikling):**
Over dette infrastrukturlaget bygger jeg spesialisert agentatferd for å gå fra «kraftig generell agent» til «strukturert arbeidssystem med rolle- og kontekstseparasjon». Dette inkluderer:

- Oppdeling av krav til testbare deloppgaver med sporbare kontrollpunkter
- Risikovurdering av endringer med eksplisitt godkjenning for høyere risiko
- Kondensering og strukturert lagring av kontekst ved inaktivitet
- Proaktive forslag til neste steg basert på prosjektkontekst

Disse kapabilitetene bygges gradvis gjennom NanoClaws skills-system — en utvidelsesmekanisme som bruker three-way merge (samme algoritme som `git merge`) for å legge til funksjonalitet uten å forke kjerne-kodebasen.

### Minne og kontekst

Minnesystemet har to nivåer:

**Per-gruppe minne (CLAUDE.md):** Hver gruppe har en persistent kontekstfil som agenten leser ved oppstart. Her lagres instruksjoner, arbeidsnotater og prosjektkontekst.

**Globalt minne:** En delt CLAUDE.md (read-only for ikke-admin-grupper) inneholder felles kontekst — persona, formatteringsregler og generelle instruksjoner.

**Sesjonspersistens:** Hver gruppe har en Claude-sesjon som overlever container-restarter. Når konteksten blir for lang, komprimerer Claude Code den automatisk.

### Verktøy og tilganger

Tilgang gis etter prinsippet om minste privilegium:

- **Hovedgruppen (admin):** Tilgang til hele prosjektroten, kan administrere andre grupper
- **Andre grupper:** Kun tilgang til egen gruppemappe og globalt minne (read-only)
- **Credentials:** Kun Claude-autentisering sendes til containere — Telegram-token og andre hemmeligheter forblir på host

**E-post er bevisst utelatt.** E-post representerer en betydelig angrepsflate, inkludert risiko for prompt injection via innhold. I dette systemet vurderes risikoen som høyere enn nytten.

---

## Sikkerhetsmodell

Sikkerhet er en arkitekturell beslutning, ikke et tillegg. NanoClaw bruker OS-nivå isolasjon som primærforsvar — ikke applikasjonslogikk.

### Container-isolasjon

Hver agentinvokasjon kjører i en fersk Docker-container som er:
- **Efemer:** Slettes ved avslutning
- **Ikke-root:** Kjører som uprivilegert bruker
- **Filsystem-blind:** Kan kun se eksplisitt monterte kataloger
- **Prosessisolert:** Kan ikke påvirke vertssystemet

Selv om en ondsinnet prompt lurer agenten til å kjøre skadelige kommandoer, skjer dette inne i en container som ikke har tilgang til vertsfilsystemet.

### Beskyttelse mot sensitive filer

En dedikert sikkerhetsmodul blokkerer montering av SSH-nøkler, krypteringsnøkler, sky-credentials og konfigurasjonsfiler med hemmeligheter. Allowlisten for montering er selv aldri montert — den kan ikke leses eller endres av agenter.

### Trust-nivåer

| Kontekst | Tillit | Begrensning |
| --- | --- | --- |
| Hovedgruppe (privat chat) | Admin | Full tilgang, kan administrere grupper |
| Andre grupper | Isolert | Kun egen mappe, ingen tilgang til andre chatter |
| Innkommende meldinger | Uklarert input | Saniteres, behandles som potensielt fiendtlig |

---

## Hva er ikke NanoClaw?

- Det er ikke en generell, allvitende assistent
- Det er ikke et system med ubegrenset tilgang til alt
- Det er ikke ferdig på én dato — det utvikles iterativt og kontrollert

---

## Oppsummering

NanoClaw er et bevisst minimalistisk system bygget på én idé: **jeg skal forstå og eie det som kjører.** Infrastrukturen — meldingsruting, container-isolasjon, persistent minne og task scheduling — er på plass og fungerer. Over dette bygges et spesialisert agentlag for strukturert arbeid med rolle- og kontekstseparasjon.

Arkitekturen prioriterer enkelhet, sporbarhet og kontroll. Prosjektet er laget for å gi reell operativ verdi: mindre friksjon, mindre kontekstbytte og høyere gjennomføringstakt — uten at autonomi går på bekostning av kontroll.
