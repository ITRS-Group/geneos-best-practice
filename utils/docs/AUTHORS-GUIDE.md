# Geneos Best Practice Author's Guide

This guide is for anyone who writes or edits the best practice guides.

## Purpose

Do not rewrite the official documentation. The guides explain how to use Geneos effectively, not what each feature does. Link to the official documentation, through the [Glossary](../../reference/glossary.md) where a term is listed. If something that matters is missing from the official documentation, raise a ticket or suggest a change to the documentation team. The ITRS support articles at support.itrsgroup.com are a source too. They now redirect to docs.itrsgroup.com/docs/faq, so link to the address that you can open.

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

Each statement has an anchor and a tip callout, for example `<a id="bp-area-n"></a>` followed by `>[!TIP]` and `>**BP-AREA-N:** ...`, with the label in bold. Add the roles for the statement to `utils/docs/bp-roles.json`, and add a new area to the `AREAS` list in `utils/docs/bp-index.py`. Then run `python3 utils/docs/bp-index.py`. Never edit `reference/best-practices.md` by hand.

Put each statement directly under the heading of the section that it covers, so that a reader who skims the headings and the tips gets the argument. Follow it at once with a short "why", and then give the detail, the options and the commands. Write the statement so that it makes sense without the text before it. Keep one statement for each section or subsection, and split the section if two statements compete. A statement that explains how to use the guide itself can sit where it is shown as an example.

## Language

Write all guides and reference pages in ASD-STE100 Simplified Technical English. The aim is text that non-native readers, translators and trainers can understand the first time.

* Keep sentences short: about 20 words in a procedure and 25 in a description. Put one idea in each sentence.

* Use the active voice and the present tense. Write steps as commands, for example "Stop the Gateway."

* Keep the articles "a", "an" and "the". Do not use idioms, phrasal verbs or humor.

* Use one word for one meaning, and use the same word for the same thing every time. Use the terms in the [Glossary](../../reference/glossary.md).

* Keep paragraphs short, with a topic sentence first. Use a list or a table for steps and for comparisons.

* Keep the tone of advice calm and helpful. Write "Avoid running it on...", not "Never run it on...". Keep a firm "Do not" only where an action causes data loss or a security failure. Do not write about cost or money, for example "buy" or "if you can afford it".

* On first use in a page, write an abbreviation as the full name followed by the abbreviation in brackets, for example "Certificate Authority (CA)", and use the abbreviation after that. Do not explain the meaning there. The Glossary and the later text do that. Do this in best practice statements too.

* Name the `geneos` command as "the `geneos` command" in headings and on first use in a page. A new reader can confuse it with the Geneos product. Name the alternative as "standard system tools", not "without `geneos`". Inside a section for one method, do not mention the other method, because it confuses the reader. Put any comparison at the start of the section or in the section that introduces the choice.

* Product, command and option names stay as ITRS and the tools spell them. The STE rules apply to the words around them.

The city comparison notes and other analogies are explanations, so keep them plain and short.

## Style

* Use US English, except in ITRS product names, such as Licence Daemon. Also follow the ITRS spelling "licence" for the noun ("licence file", "licences"). Use "license" for the verb, and keep code names such as `licenseFile` exactly as the product writes them.

* Use plain ASCII for every Geneos label, and name attributes in capitals, with only letters, digits and underscores.

* Use bold for list run-in heads, `**CAPITALS**` and the Audience label. Use italics for terms and user interface names. Use backticks for attribute names and values, variables, commands and files.

* Write "Include file" with a lowercase "file" in body text, and title case in headings, table headers and the titles of guides.

* Leave a blank line before and after every list item.

* Give every diagram a numbered caption, and refer to the diagram by its number in the text before it. Put the caption on the line after the diagram, in this form: `<a id="figure-3"></a>**Figure 3.** The text of the caption.` Refer to it with `[Figure 3](#figure-3)`. The figure numbers run through the whole guide, in reading order, and do not restart in each part. The PDF build stops if a number is out of order.

## Code Blocks

The language after the opening fence decides how the web site shows the block.

* Give every code and configuration block a language: `bash`, `console`, `xml`, `yaml`, `ini`, `cron` for crontab lines or `rule` for Geneos rule text. The web site adds a Copy button to these blocks.

* Use `text`, or no language, for text that a reader must not copy, such as a directory tree or a list of names. These blocks have no Copy button.

* Start a command with `$ ` when a user types it, as in `$ geneos ls`. The web site shows the prompt but does not select or copy it, and it does not copy the lines of output that follow the command. A command that continues on the next line with `\` keeps its next line.

* To show a command that root types, use a `console` block and start the line with `# `. The web site shows the prompt in red. Do not use `# ` as a prompt in a `bash` block, where it is a comment.

## Using AI Tools

AI tools help with drafting, but they can add errors. Check every command, option and claim against the product or the official documentation before you publish.
