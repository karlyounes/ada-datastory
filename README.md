---
layout: default
title: The story
permalink: /
kicker: A data story
---

# Does a famous face move a stock?

On 23 July 2025, American Eagle launched a jeans campaign with Sydney Sweeney. Over the next three trading days, its stock did about 13% better than the market alone would have predicted. Seven years earlier, Tommy Hilfiger had named Zendaya its new global ambassador, and the stock of its parent company, PVH, ended the same three days almost exactly where the market said it should.
{: .lede}

<div class="versus" role="group" aria-label="The two campaigns compared">
  <figure class="quote-card is-up">
    <img class="quote-image" src="{{ '/assets/img/story/american-eagle-sydney-sweeney.jpg' | relative_url }}" width="1600" height="881" alt="Sydney Sweeney in the American Eagle Great Jeans campaign">
    <figcaption class="quote-caption">
      <span class="quote-head"><b>AEO</b><span>23 Jul 2025</span></span>
      <span class="quote-name">American Eagle × Sydney Sweeney</span>
      <span class="quote-move">+13.0%</span>
      <span class="quote-note">beat the market over three days, more than in any of the stock's ordinary three-day windows</span>
    </figcaption>
  </figure>
  <span class="versus-vs" aria-hidden="true">vs</span>
  <figure class="quote-card">
    <img class="quote-image" src="{{ '/assets/img/story/tommy-hilfiger-zendaya.webp' | relative_url }}" width="1548" height="1024" alt="Zendaya in front of the Tommy Hilfiger collaboration backdrop">
    <figcaption class="quote-caption">
      <span class="quote-head"><b>PVH</b><span>16 Oct 2018</span></span>
      <span class="quote-name">Tommy Hilfiger × Zendaya</span>
      <span class="quote-move">0.0%</span>
      <span class="quote-note">exactly in line with the market, one of the stock's calmest three days</span>
    </figcaption>
  </figure>
</div>

Two clothing brands, two of the most talked-about stars of their generation, and two completely different reactions. So which one is the normal case? When a company signs a celebrity, do investors care?

<figure>
  <img src="{{ '/assets/img/story/two_campaigns.png' | relative_url }}" alt="Two line charts of cumulative abnormal returns. American Eagle climbs to about 13% by the day after the announcement and above 30% by day 20. PVH stays close to zero throughout.">
  <figcaption><strong>Two campaigns, two very different stocks.</strong> Each line adds up the stock's daily return above or below what the market predicted, starting the day before the announcement. The shaded band is the three-day announcement window. American Eagle's big jump on day 8 came with a second wave of publicity, which we come back to in chapter 4.</figcaption>
</figure>

## Two stories are not a pattern

It's tempting to look at American Eagle and conclude that celebrities move markets. But for every campaign that makes the news there are dozens that don't, and the stock market has plenty of other reasons to move on any given day. So we went looking for as many celebrity partnership announcements as we could find, and measured every one of them the same way.

<div class="stats">
  <div class="stat"><span class="stat-number">403</span><span class="stat-label">celebrity partnership announcements</span></div>
  <div class="stat"><span class="stat-number">25 years</span><span class="stat-label">from 2001 to 2026</span></div>
  <div class="stat"><span class="stat-number">190</span><span class="stat-label">clean U.S. company-days with no other major company news</span></div>
  <div class="stat"><span class="stat-number">78</span><span class="stat-label">companies, from Nike to Krispy Kreme</span></div>
</div>

Endorsements, brand ambassadors and co-branded products all count. The "clean" sample is the one we trust most: U.S.-listed companies where we checked the company's official filings and found no other big news (earnings, a merger, a new CEO) in the same few days. That way, if the stock moves, the celebrity is the main suspect.

## How we measure a reaction

Stocks move every day, mostly because the whole market moves. So for each announcement, we first learn how the stock usually follows the market, using about six months of trading that ends a few weeks before the news. Then we look at the **day before, the day of and the day after** the announcement and ask: did the stock do better or worse than expected? That gap is the **abnormal return**. Added up over the three days, it tells us how the market reacted.

## Four questions

<div class="chapter-cards">
  <a class="chapter-card" href="{{ 'reaction' | relative_url }}">
    <span class="card-number">Chapter 1</span>
    <span class="card-title">Does the market notice?</span>
    <span class="card-text">Returns, big moves and trading volume around the announcement.</span>
  </a>
  <a class="chapter-card" href="{{ 'size' | relative_url }}">
    <span class="card-number">Chapter 2</span>
    <span class="card-title">Do small companies swing harder?</span>
    <span class="card-text">A star matters more to a small brand. Does its stock show it?</span>
  </a>
  <a class="chapter-card" href="{{ 'attention' | relative_url }}">
    <span class="card-number">Chapter 3</span>
    <span class="card-title">Everyone's looking. Is anyone trading?</span>
    <span class="card-text">Wikipedia views tell us when the public noticed. Did investors?</span>
  </a>
  <a class="chapter-card" href="{{ 'aftermath' | relative_url }}">
    <span class="card-number">Chapter 4</span>
    <span class="card-title">What happens after the headlines?</span>
    <span class="card-text">Does the first move keep going, or does it fade over the next month?</span>
  </a>
</div>

In a hurry? The short answers are in [What we learned]({{ 'conclusion' | relative_url }}). Curious about the data and the methods? See [How we did it]({{ 'about' | relative_url }}).
