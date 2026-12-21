---
title: Fund-of-One
summary: An autonomous paper-trading fund that writes a memo for every trade it makes. Equity curve against SPY, every decision on the record.
status: building
stack: [GitHub Actions, Alpaca paper, LLM agent]
order: 1
---

A GitHub Actions cron runs before market open: pull prices and headlines, have the agent write a decision memo, execute through Alpaca's paper API, commit portfolio state and the memo as JSON. This page will render the equity curve against SPY, current holdings, risk numbers, and the full memo archive. The guardrails (position caps, no leverage, a kill switch) are part of the exhibit.

Real brokerages stay out of it. Paper trading is the honest version anyway, and a fund that has been running for six months with every decision logged is a different artifact from a demo finished yesterday.
