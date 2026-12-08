# Geneos Best Practice Author's Guide

This guide is for anyone who writes or edits the best practice guides.

## Purpose

Do not rewrite the official documentation. The guides explain how to use Geneos effectively, not what each feature does. Link to the official documentation, through the [Glossary](../../01-overview/02-glossary.md) where a term is listed. If something that matters is missing from the official documentation, raise a ticket or suggest a change to the documentation team.

The aim is to help users, especially new users, to make informed decisions in their own environments.

## Content

Best practice is often subjective. It answers "How should I do this?" If several approaches are valid, explain the pros and cons of each. For each topic, ask:

* Is the advice general, or does it apply only in some situations? If the latter, state the context.

* What are the trade-offs and downsides?

* What are the alternatives?

* What background helps the reader understand why this is best practice?

* What are the common pitfalls?

* Which tools help to implement it?

* Which Geneos versions does it apply to?

Break the content into functional blocks: Geneos components, base functions and so on. Rank advice as MUST, SHOULD and CAN. For features, give the pros and cons of using them. Name the side, client or Gateway, where it matters.

## Best Practice Statements

Each statement has an anchor and a tip callout, for example `<a id="bp-area-n"></a>` followed by `>[!TIP]` and `>BP-AREA-N: ...`. Add the roles for the statement to `utils/docs/bp-roles.json`, and add a new area to the `AREAS` list in `utils/docs/bp-index.py`. Then run `python3 utils/docs/bp-index.py`. Never edit `best-practices.md` by hand.

## Style

* Use US English, except in ITRS product names, such as Licence Daemon.

* Use plain ASCII for every Geneos label, and name attributes in capitals, with only letters, digits and underscores.

* Use bold for list run-in heads, `**CAPITALS**` and the Audience label. Use italics for terms and user interface names. Use backticks for attribute names and values, variables, commands and files.

* Write "Include file" with a lowercase "file" in body text, and title case in headings, table headers and the titles of guides.

* Leave a blank line before and after every list item.

## Using AI Tools

AI tools help with drafting, but they can add errors. Check every command, option and claim against the product or the official documentation before you publish.
