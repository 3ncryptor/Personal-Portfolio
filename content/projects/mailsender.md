:::lead
MailSender is a small Python tool that sends personalised email in bulk through your own Gmail account. You give it a CSV of recipients and a template, and it sends one message per row. It is for anyone who needs to send a few hundred individual emails without a mailing service.
:::

::chapter[Overview]

## The problem

Sending the same message to a list of people, with each person's name and details filled in, is a common chore. Mail merge in a spreadsheet is clumsy, and mailing services want an account, a verified domain and often money. If the mail should come from your own Gmail address anyway, the Gmail API can do the sending.

## My role

| Area       | What I did                                                                            |
| ---------- | ------------------------------------------------------------------------------------- |
| Everything | Designed and built it: Gmail sign-in, the template step, sending, retries and logging |

::chapter[How it works]

## One run

The entry point is `mailsender.py`. It reads `config/settings.json`, which names the CSV file, the template, the subject, the log file, an optional attachment, the retry count and an optional send time.

```diagram flow
title: One run of MailSender
direction: row
caption: "Figure 1. The steps of a run. Each row of the CSV becomes one message, sent from the signed-in Gmail account."
steps:
  - { label: "Load settings", note: "config/settings.json" }
  - { label: "Sign in", note: "OAuth2, token cached in token.json" }
  - { label: "Read the CSV", note: "one dict per row" }
  - { label: "Fill the template", note: "{{Column}} placeholders" }
  - { label: "Send and log", note: "Gmail API, with retries", tone: ok }
```

If `send_time` is set and still in the future, the script waits until then before it starts.

## Signing in

`mailengine/auth.py` uses Google's installed-app OAuth2 flow. The first run opens a browser to sign in, and the token is saved to `token.json`. Later runs reuse it and refresh it when it expires. It asks for two scopes: `gmail.send` to send, and `gmail.readonly` to read the account's own address for the From header. No password is stored.

## Templates and messages

`mailengine/template_engine.py` reads the template and replaces every `{{Column}}` with that row's value from the CSV. If the template file ends in `.html`, the message is sent as HTML; otherwise as plain text. `mailengine/send.py` builds a MIME message, attaches one or more files if the config names them, and base64-encodes it the way the Gmail API expects. Rows without an `Email` column are skipped.

## When a send fails

Each send is tried up to `retry_count + 1` times. A failed attempt is written to the log, and the next attempt follows straight away. If every attempt fails, the row is logged as failed and the run moves on to the next person, so one bad address does not stop the batch. Every result goes to a timestamped log file.

::chapter[Decisions]

## What I learned

### Send through Gmail instead of SMTP or a service

SMTP with an app password works, but it means storing a credential. A mailing service means an account and a domain. The Gmail API with OAuth2 sends from the address people already know, and the only secret on disk is a revocable token.

### Keep the template language tiny

I used plain `{{Column}}` replacement rather than a template engine. CSV column names map straight to placeholders, and there is nothing to learn. The trade-off is that a placeholder with no matching column is left in the message as is, so the template and CSV headers have to match.

### Settings in a file, not flags

All options live in `config/settings.json`. For a job you repeat with a different list or template, editing one file was simpler than remembering a long command.

::chapter[Where it is now]

## Status

MailSender is live in the sense that it works and the code is public. It is a small project: a single entry script and five modules in `mailengine/`, with dependencies pinned in `requirements.txt`. There are no tests yet, and retries do not wait between attempts, which is the obvious next improvement for Gmail's rate limits.

- Code: [github.com/3ncryptor/MailSender](https://github.com/3ncryptor/MailSender)
