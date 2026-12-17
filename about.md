---
layout: default
title: How we did it
kicker: Behind the scenes
---

# How we did it

This page is a quick tour of the data and methods behind the story. The full details, the code and every number are in our [GitHub repository]({{ site.project_repo }}) and its results notebook.
{: .lede}

## Finding the announcements

There is no ready-made list of celebrity partnerships, so we built one from three sources:

- events collected for a **master's thesis** at the Norwegian School of Economics (NHH),
- a list **curated with the help of ChatGPT**,
- **candidates found by web search**, company by company.

We merged them, removed duplicates, graded how reliable each announcement date was, and set aside the records we couldn't trust. That left **403 announcements from 2001 to 2026**. 385 of them have enough stock data to study.

## Measuring the stock reaction

- **Prices.** U.S. prices come from the Kaggle *Stock Market Dataset*, brought up to date with Yahoo Finance. International prices come from Yahoo Finance.
- **What "normal" looks like.** For each announcement, we fit a *market model*: how the stock moved with its market index over 120 trading days, ending six weeks before the news.
- **The reaction.** The abnormal return is the gap between what the stock did and what the model predicted. We add it up over the day before, the day of and the day after the announcement.
- **A fair comparison.** To judge whether a move is big *for that stock*, we rank the announcement window among the same stock's ordinary three-day windows.

## Keeping the sample clean

A stock that moves on the day of a celebrity announcement might really be moving because of earnings, a merger or a new CEO. So for every U.S. announcement we searched the company's **SEC filings** around the event and flagged any major news. Our main sample keeps only the announcements with no such news: **207 events**, or **190 company-days** from **78 companies** (several celebrities announced by one company on the same day share one stock reaction).

## Company size and attention

- **Size.** Each company's stock market value just before the announcement, from SEC share counts and historical prices.
- **Attention.** Daily Wikipedia pageviews of the celebrity's page and the brand's page, from the Wikimedia API. We matched each celebrity to their Wikipedia page, and checked a sample of 30 matches by hand (all 30 were right).

## The team

<div class="team">
  <div class="person">
    <span class="person-name">Mansour Kanaan</span>
    <span class="person-role">Event preprocessing and deduplication, event registry and sample definitions, market-panel validation, and the analysis of returns, trading volume and volatility around announcements.</span>
  </div>
  <div class="person">
    <span class="person-name">Karim Alameddine</span>
    <span class="person-role">Celebrity and partnership data, historical market values, company-size models, ordinary-window benchmarks, figures and robustness checks.</span>
  </div>
  <div class="person">
    <span class="person-name">Rami El Mallah</span>
    <span class="person-role">SEC news screening, sample integration, Wikipedia attention analysis, date-alignment and coverage checks, figures and project documentation.</span>
  </div>
  <div class="person">
    <span class="person-name">Ryan Saab</span>
    <span class="person-role">Data collection, quality assessment, event-source provenance, persistence analysis, case studies, interactive figures, and the story's opening, transitions and conclusion.</span>
  </div>
  <div class="person">
    <span class="person-name">Karl Younes</span>
    <span class="person-role">Market event-study pipeline, reproducible setup, notebook and data-story integration, deployment and reproducibility checks.</span>
  </div>
</div>

This data story is part of the Applied Data Analysis course (ADA) at EPFL, autumn 2026.
