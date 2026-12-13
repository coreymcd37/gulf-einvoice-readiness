# Gulf E-Invoicing Readiness

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A free plugin for Cursor and Grok Bot that lets your agent pre-validate, convert and test e-invoices for the UAE (PINT-AE) and Saudi Arabia (ZATCA). It connects to the hosted ReadyRegs MCP server and comes with three skills that tell the agent how to use the tools in the right order.

I built it because getting an invoice XML to pass the Gulf rule sets takes a lot of trial and error, and most of that error can be caught before an invoice ever reaches a service provider or the tax authority.

## Scope

This is a pre-validation and testing tool.

- It is **not** a UAE Accredited Service Provider and does not replace one.
- It **never** sends invoices to the UAE Federal Tax Authority, to a Peppol access point, or to ZATCA production.
- The ZATCA sandbox tool only talks to ZATCA's non-production environments, with simulation credentials you saved in your own ReadyRegs account.
- It does not give tax or legal advice. A format check on a tax ID does not confirm that the number is registered.

## Status

Version 0.1.0. The plugin, skills and tool schemas are in this repository. The hosted server at `https://mcp.readyregs.com/mcp` is being brought online, so the tools will not connect until it is live.

## What it does

| Area | What you get |
| --- | --- |
| Requirements | UAE and Saudi e-invoicing requirements with source links |
| Checks | TRN and Saudi VAT number format checks, rule explanations, ZATCA QR decoding |
| Validation | UBL invoice XML checked against PINT-AE or ZATCA rules, with fix hints |
| Conversion | Field mapping from ERP and spreadsheet exports, JSON or CSV to UBL XML |
| Test data | Synthetic valid and invalid invoices for common scenarios |
| Readiness | Batch validation, ZATCA sandbox runs, and a one-time readiness report |

## Install

### Cursor and Grok Bot

Install **Gulf E-Invoicing Readiness** from the plugin marketplace once it is listed there. The plugin is free.

To use paid tools, create an API key at [readyregs.com](https://readyregs.com), then open the plugin's settings (Plugins, then Configure) and set `READYREGS_API_KEY`. Leave it empty to use the free tools.

### Any MCP client

Add the server to your MCP configuration:

```json
{
  "mcpServers": {
    "readyregs": {
      "url": "https://mcp.readyregs.com/mcp",
      "headers": {
        "Authorization": "Bearer ${READYREGS_API_KEY}"
      }
    }
  }
}
```

The key goes in the `Authorization` header only. It is never part of a URL.

## Free and paid

| Tier | Tools | Access |
| --- | --- | --- |
| Free, no key | `gulf_einvoice_requirements`, `check_tax_id_format`, `explain_rule`, `decode_zatca_qr` | Works without an account, rate limited per IP |
| Freemium | `validate_invoice`, `map_fields`, `generate_fixtures` | Free monthly allowance with an API key (50 validations a month); paid plans raise it |
| Paid | `convert_invoice`, `batch_validate`, `run_zatca_sandbox` | Needs an API key on a paid plan |
| Outcome | `readiness_report` | One-time purchase for a finished report |

Plans and prices are on [readyregs.com](https://readyregs.com). When a limit is reached, the server returns a clear message with an upgrade link and nothing is charged automatically.

## Tools

| Tool | Tier | Approval | What it does |
| --- | --- | --- | --- |
| `gulf_einvoice_requirements` | Free, no key | None | Requirements for AE or SA by topic, with sources |
| `check_tax_id_format` | Free, no key | None | Format check for a UAE TRN or Saudi VAT number |
| `explain_rule` | Free, no key | None | Explains a PINT-AE or ZATCA rule ID and how to fix it |
| `decode_zatca_qr` | Free, no key | None | Decodes the Base64 TLV QR payload and checks its structure |
| `validate_invoice` | Freemium | None | Validates one UBL invoice and returns findings with fixes |
| `map_fields` | Freemium | None | Maps source fields to invoice terms with XPath targets |
| `generate_fixtures` | Freemium | None | Generates synthetic test invoices, valid or invalid |
| `convert_invoice` | Paid | None | Converts JSON or CSV data to UBL XML and validates it |
| `batch_validate` | Paid | None | Validates up to 100 invoices and groups repeated failures |
| `run_zatca_sandbox` | Paid | Required | Runs an invoice through a ZATCA non-production environment |
| `readiness_report` | Outcome | Required | Builds a one-time readiness report from a validated batch |

Input schemas, tiers and output summaries for every tool are in [schemas/tools.json](schemas/tools.json).

## Skills

| Skill | Covers |
| --- | --- |
| [gulf-einvoice-validate](skills/gulf-einvoice-validate/SKILL.md) | Requirements, tax ID checks, rule explanations, QR decoding, invoice validation |
| [gulf-einvoice-convert-and-map](skills/gulf-einvoice-convert-and-map/SKILL.md) | Field mapping, conversion to UBL XML, test fixtures |
| [gulf-einvoice-sandbox-and-readiness](skills/gulf-einvoice-sandbox-and-readiness/SKILL.md) | Batch validation, ZATCA sandbox runs, readiness report |

Each skill follows the same six sections: when to use, inputs, sequence, validation, return and approval. The two calls that need your approval, the sandbox run and the readiness report, are spelled out in the approval section of the sandbox skill.

## Security and privacy

- Validation is stateless. Invoice XML is processed in memory for the request and is not stored afterwards.
- I keep only usage metadata needed for limits and billing: key ID, tool name, timestamp and result size.
- API keys are hashed at rest and shown once when you create them.
- Keys travel in the `Authorization` header, never in a URL or a prompt.
- ZATCA sandbox credentials are saved in your ReadyRegs account and referenced by ID, so you never paste them into a chat.
- Use synthetic or masked data when you are only testing.

See [SECURITY.md](SECURITY.md) for details and how to report a vulnerability.

## Sources

- [PINT-AE specification (Peppol)](https://docs.peppol.eu/poac/ae/2025-Q2/pint-ae/)
- [UAE Ministry of Finance: targeted amendments to eInvoicing decisions](https://mof.gov.ae/en/news/ministry-of-finance-announces-targeted-amendments-to-einvoicing-system-decisions/)
- [ZATCA e-invoicing detailed technical guidelines](https://www.zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-invoicing-Detailed-Technical-Guideline.pdf)
- [ZATCA developer portal manual](https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/DEVELOPER-PORTAL-MANUAL.pdf)

Rules change. Check the official sources for the version that applies to you.

## License

MIT. See [LICENSE](LICENSE). Copyright 2026 Corey McDaniel.
