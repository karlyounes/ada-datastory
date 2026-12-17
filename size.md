---
layout: default
title: Do small companies swing harder?
kicker: Chapter 2
---

# Do small companies swing harder?

A celebrity deal is a rounding error for a company worth $200 billion. For a $100 million fashion label, it might be the biggest news of the year. So if celebrities move stocks anywhere, it should be at the small companies.
{: .lede}

For this chapter we only care about *how much* the stock moved, up or down, not in which direction. We also need the company's stock market value just before the announcement, which we have for 178 of the 190 clean company-days (73 companies).

## Yes, small companies move more

We split the companies into five groups by size, from a median of $0.9 billion to a median of $188 billion, and look at the average size of the three-day move in each group (the orange line below).

<figure>
  <div class="chart-pair">
    {% include chart.html id="size-groups" hint="Hover over a size group. Click the legend to hide a line." %}
    {% include chart.html id="size-slopes" hint="Hover over a row to see what it compares." %}
  </div>
  <img class="chart-fallback" src="{{ '/assets/img/story/size_raw_vs_adjusted.png' | relative_url }}" alt="Left: average size of the three-day move falls from about 4% for the smallest companies to about 1.2% for the largest, for announcements and ordinary windows alike. Right: the size effect shrinks from -1.20 to about zero after adjusting for volatility and turnover.">
  <figcaption><strong>Small companies move more, in announcement windows and ordinary windows alike.</strong> Left: average size of the three-day move by company size, around the announcement (orange) and in the same companies' ordinary windows (grey), with 95% intervals. Right: how much the move shrinks for every tenfold increase in company size, before and after taking into account how jumpy and how heavily traded each stock normally is.</figcaption>
</figure>

The pattern is clear. The smallest companies moved **4.0%** on average around their announcement, the largest only **1.2%**. Every time a company is ten times bigger, its move is about **1.2 percentage points** smaller.

## But they always do

Now look at the grey line. It is the same companies on **ordinary days**, with no celebrity in sight. It falls almost exactly like the orange one: 3.4% for the smallest group, 1.3% for the largest. Small stocks are simply more volatile. They swing more every week, not just when a celebrity shows up.

To check this properly, we compare companies that are equally jumpy and equally heavily traded before the news. Once we do that, the size effect disappears: it goes from −1.20 to **−0.02** points per tenfold increase, with an interval from −0.78 to +0.75 that comfortably includes zero.

And the direction? Small companies don't get a clearly better (or worse) reaction either. The estimate leans slightly negative, but the interval runs from −2.10 to +0.30 points, so we can't tell it apart from zero.

<details>
  <summary>Does this hold up if we make different choices?</summary>
  <p>We re-ran the main comparison fifteen different ways: other event windows, dropping the most influential events, keeping only events with an exact announcement time, adding sector and period controls, using all U.S. events without the news screen, and leaving out each company in turn. Every version gives a size effect close to zero, and every interval includes zero.</p>
  <figure>
    <img src="{{ '/assets/img/story/size_robustness.png' | relative_url }}" alt="Seventeen estimates of the size effect under different choices, all with confidence intervals crossing zero.">
    <figcaption>Size effect after the adjustment, under each alternative choice. The orange row is the main result.</figcaption>
  </figure>
</details>

> **In short:** Small companies do move more around celebrity announcements, but no more than they usually do. The celebrity doesn't seem to be the reason.
