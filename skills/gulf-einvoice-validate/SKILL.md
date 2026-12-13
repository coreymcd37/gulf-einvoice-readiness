---
name: gulf-einvoice-validate
description: Check UAE PINT AE and Saudi ZATCA e-invoices before they go to a service provider or tax authority. Use when someone asks what an e-invoice needs, whether a TRN or VAT number is formatted correctly, what a validation rule means, what is inside a ZATCA QR code, or whether an invoice XML passes the rules.
---

# Gulf e-invoice validation

Pre-validation only. This skill never submits an invoice to the UAE Federal Tax Authority, an Accredited Service Provider, or ZATCA.

## When to use

- The user asks what the UAE or Saudi e-invoicing rules require, which fields are mandatory, or when their deadline is.
- The user pastes a TRN or Saudi VAT number and wants the format checked.
- A validation error mentions a rule such as `IBR-132-AE` or `BR-KSA-40` and the user wants it explained.
- The user has a ZATCA QR code (Base64 text) and wants to see what it contains.
- The user has an invoice XML and wants to know whether it passes PINT AE (UAE) or ZATCA (Saudi Arabia) rules.

Do not use it to file, clear, report or transmit an invoice, or to give tax advice.

## Inputs

- `country`: `AE` for the UAE, `SA` for Saudi Arabia. Ask if it is not clear from the invoice or the question.
- For requirements: a `topic` (`overview`, `document_types`, `mandatory_fields`, `timeline`, `onboarding` or `penalties`).
- For a tax ID: the number as written on the invoice.
- For a rule: the rule ID exactly as the validator printed it.
- For a QR code: the Base64 string.
- For an invoice: the full UBL XML. Prefer synthetic or masked data when the user is only testing.

## Sequence

1. Start with `gulf_einvoice_requirements` if the user is asking what is required rather than checking a file.
2. Run `check_tax_id_format` on the seller and buyer tax IDs before validating the whole invoice. A bad ID explains many downstream errors.
3. Run `validate_invoice` with the XML and the right `country`.
4. For each finding that is not obvious, call `explain_rule` with its `rule_id`.
5. If the invoice carries a QR code, run `decode_zatca_qr` on it and compare the seller name, VAT number, timestamp and totals with the XML.

## Validation

- Confirm `country` is `AE` or `SA` and matches the invoice. A Saudi invoice checked against UAE rules gives meaningless errors.
- Do not send an empty or truncated XML. If the file is cut off, ask the user for the complete invoice.
- `check_tax_id_format` checks format only. Never say a number is registered or valid with the tax authority.
- `decode_zatca_qr` reads the structure only. Never say the signature or certificate has been verified.
- `validate_invoice` runs the rules listed in its result, not the official Schematron or XSD. Say so when the user is close to go-live.
- If a limit message comes back (`quota_exceeded`, `rate_limited`, `loop_detected`), report it as is. Do not retry in a loop.

## Return

Give the user a short result first: pass or fail, and the number of errors and warnings. Then list each finding with its rule ID, what it means, and the exact fix. Quote values from the invoice where they help. State what was and was not checked, name the ruleset version the tool reported, and mention the remaining allowance from the `quota` object when it is low.

## Approval

None of these tools needs approval. They read what you give them and keep nothing after the request. Without an API key the server allows 10 validations a day per network; a free key allows 50 a month. If a tool returns an `upgrade_url` or `signup_url`, show it to the user and let them decide. Do not open it, sign up or pay on their behalf.
