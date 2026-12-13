# Gulf E-Invoicing Readiness

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Validate](https://github.com/coreymcd37/gulf-einvoice-readiness/actions/workflows/validate.yml/badge.svg)](https://github.com/coreymcd37/gulf-einvoice-readiness/actions/workflows/validate.yml)

A free plugin and MCP server that lets your agent pre-validate, convert and test e-invoices for the UAE (PINT AE) and Saudi Arabia (ZATCA). It connects to the hosted ReadyRegs MCP server and comes with three skills that tell the agent how to use the tools in the right order. The same tools are also a plain REST API for ERPs, workflow tools and CI.

I built it because getting an invoice XML to pass the Gulf rule sets takes a lot of trial and error, and most of that error can be caught before an invoice ever reaches a service provider or the tax authority.

## Scope

This is a pre-validation and testing tool.

- It is **not** a UAE Accredited Service Provider and does not replace one.
- It **never** sends invoices to the UAE Federal Tax Authority, to a Peppol access point, or to ZATCA production.
- The ZATCA sandbox tool only talks to ZATCA's non-production environments (developer portal and simulation), with a compliance CSID you stored in your own ReadyRegs account.
- It does not give tax or legal advice. A format check on a tax ID does not confirm that the number is registered.

## Status

Version 1.0.0. The plugin, skills, tool schemas and client configs are in this repository. The tools connect once the hosted server at `https://mcp.readyregs.com/mcp` is live.

## What it does

| Area | What you get |
| --- | --- |
| Requirements | UAE and Saudi e-invoicing requirements, deadlines and onboarding steps with source links |
| Checks | TRN and Saudi VAT number format checks, rule explanations, ZATCA QR decoding |
| Validation | UBL invoice XML checked against PINT AE 1.0.5 or ZATCA rules, with fix hints |
| Conversion | Field mapping from ERP and spreadsheet exports (presets for Odoo, Zoho Books, QuickBooks, Xero and Tally), JSON or CSV to UBL XML |
| Test data | Synthetic valid and invalid invoices for 8 common scenarios |
| Readiness | Batch validation with CI output, ZATCA sandbox runs, and a readiness report |

## Install

The server URL is `https://mcp.readyregs.com/mcp` (Streamable HTTP). Without an API key you get the free tier. To raise limits, create a key at [readyregs.com](https://readyregs.com) and send it as `Authorization: Bearer <key>`. The key goes in a header only, never in a URL.

| Client | How |
| --- | --- |
| Cursor | Install **Gulf E-Invoicing Readiness** from the plugin marketplace, or copy [clients/cursor/mcp.json](clients/cursor/mcp.json) into `.cursor/mcp.json` |
| Grok Bot | Install **Gulf E-Invoicing Readiness** from the plugin catalog. Set `READYREGS_API_KEY` in the plugin settings, or leave it empty for the free tier |
| Claude Code | `claude mcp add --transport http readyregs https://mcp.readyregs.com/mcp`, or use [clients/claude-code/.mcp.json](clients/claude-code/.mcp.json) |
| Claude Desktop and claude.ai | Add a custom connector with the server URL (free tier), or use [clients/claude-desktop](clients/claude-desktop/README.md) to send a key |
| VS Code | Copy [clients/vscode/mcp.json](clients/vscode/mcp.json) to `.vscode/mcp.json` |
| Windsurf | [clients/windsurf/mcp_config.json](clients/windsurf/mcp_config.json) |
| Anything else | Point any MCP client that supports Streamable HTTP at the server URL |
| ERP, Zapier, Make, n8n or CI | Call the REST API at `https://mcp.readyregs.com/v1` (for example `POST /v1/validate`). The OpenAPI 3.1 spec is at `https://mcp.readyregs.com/v1/openapi.json` |

Step-by-step notes for each client are in [clients/README.md](clients/README.md). The server is also described in [server.json](server.json) for the official MCP Registry.

## Free and paid

| Plan | Validations | Conversions | Mappings | Fixtures | Sandbox runs | Reports | Batch size |
| --- | --- | --- | --- | --- | --- | --- | --- |
| No key | 10 a day | none | 5 a day | 5 a day | none | none | none |
| Free key | 50 a month | 10 a month | 25 a month | 25 a month | none | none | 10 |
| Builder | 2,000 a month | 500 | 500 | 500 | 100 | none | 100 |
| Team | 10,000 a month | 2,500 | 2,500 | 2,500 | 500 | 2 | 500 |
| Integrator | 50,000 a month | 10,000 | 10,000 | 10,000 | 2,500 | 3 | 1,000 |

The four reference tools (requirements, tax ID check, rule explanations, QR decoding) are free and unmetered, with rate limits. Builder is $29 a month, Team $99 and Integrator $299, or two months free on annual billing. Report credits are $79 each or $299 for five, and Enterprise plans are custom. Current prices are on [readyregs.com/pricing](https://readyregs.com/pricing).

Every metered result includes a `quota` object with what is left. When a limit is reached, the tool returns `quota_exceeded` with an upgrade link. Nothing is charged automatically unless a paid account has turned on overage.

## Tools

| Tool | Tier | Approval | What it does |
| --- | --- | --- | --- |
| `gulf_einvoice_requirements` | Free, no key | None | Requirements for AE or SA by topic, with sources |
| `check_tax_id_format` | Free, no key | None | Format check for a UAE TRN or TIN, or a Saudi VAT number |
| `explain_rule` | Free, no key | None | Explains a PINT AE or ZATCA rule ID and how to fix it |
| `decode_zatca_qr` | Free, no key | None | Decodes the Base64 TLV QR payload and checks its structure |
| `validate_invoice` | Freemium | None | Validates one UBL invoice and returns findings with fixes |
| `map_fields` | Freemium | None | Maps source fields to invoice terms with XPath targets |
| `generate_fixtures` | Freemium | None | Generates synthetic test invoices for 8 scenarios, valid or invalid |
| `convert_invoice` | Paid | None | Converts JSON or CSV data to UBL XML and validates each document |
| `batch_validate` | Paid | None | Validates many invoices, groups repeated failures, returns a CI exit code |
| `run_zatca_sandbox` | Paid | Required | Sends a signed invoice to a ZATCA non-production compliance check |
| `readiness_report` | Outcome | Required | Builds a readiness report (JSON, Markdown or HTML) from validated batches |

Tools that need approval return `approval_required` with a description of what they would do, and act only when called again with `approved: true`. Input and output schemas for every tool are in [schemas/tools.json](schemas/tools.json).

## Skills

| Skill | Covers |
| --- | --- |
| [gulf-einvoice-validate](skills/gulf-einvoice-validate/SKILL.md) | Requirements, tax ID checks, rule explanations, QR decoding, invoice validation |
| [gulf-einvoice-convert-and-map](skills/gulf-einvoice-convert-and-map/SKILL.md) | Field mapping, conversion to UBL XML, test fixtures |
| [gulf-einvoice-sandbox-and-readiness](skills/gulf-einvoice-sandbox-and-readiness/SKILL.md) | Batch validation, ZATCA sandbox runs, readiness report |

Each skill follows the same six sections: when to use, inputs, sequence, validation, return and approval.

## Security and privacy

- Invoice XML, CSV and JSON are processed in memory for the request. They are not written to storage or logs.
- I keep only what limits, billing and reports need: usage counters, batch summaries (counts and rule IDs, no invoice content) and anonymous telemetry (tool, plan, outcome, duration, country).
- Without a key, callers are counted by a salted hash of their IP address. The address itself is not stored.
- API keys are hashed at rest and shown once when you create them.
- ZATCA compliance CSIDs are stored encrypted in your ReadyRegs account and referenced by ID, so you never paste them into a chat.
- Safety limits stop runaway agents: per-minute rate limits, a daily call cap, and a block on the same call repeated more than five times in a minute.

See [SECURITY.md](SECURITY.md) for details and how to report a vulnerability.

## Checking this repository

`node scripts/validate.mjs` checks the manifests, client configs, server.json, tool schemas and skills. It runs on every push.

## Sources

- [PINT AE specification 1.0.5 (Peppol)](https://docs.peppol.eu/poac/ae/v1.0.5/)
- [UAE Ministry of Finance: targeted amendments to eInvoicing decisions](https://mof.gov.ae/en/news/ministry-of-finance-announces-targeted-amendments-to-einvoicing-system-decisions/)
- [ZATCA e-invoicing detailed technical guidelines](https://www.zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf)
- [ZATCA developer portal manual](https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/DEVELOPER-PORTAL-MANUAL.pdf)

Rules change. Check the official sources for the version that applies to you.

## License

MIT. See [LICENSE](LICENSE). Copyright 2026 Corey McDaniel.
