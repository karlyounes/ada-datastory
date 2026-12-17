---
layout: default
title: Does the market notice?
kicker: Chapter 1
---

# Does the market notice?

If celebrities really moved stocks, this is where we would see it first: in the three trading days around the announcement. So we start with the simplest question. On average, what happens to the stock?
{: .lede}

{% include guess-the-move.html %}

## On average, nothing

Across the 190 clean company-days, the average abnormal return over the three days is **−0.10%**. Our 95% confidence interval runs from −0.61% to +0.41%, so the true average could just as well be slightly positive, slightly negative or zero. Adding back the events we couldn't screen for other news (361 company-days in total) gives +0.47%, with an interval that still includes zero.

That doesn't mean nothing moves. The *average* can be zero because some stocks go up and others go down. The typical stock moved **2.6%** in one direction or the other over those three days. The real question is whether that is a lot.

## A fair yardstick: the stock's own ordinary days

A 2.6% move is huge for Coca-Cola and a quiet week for a small fashion brand. So instead of comparing companies with each other, we compare each announcement with **the same stock's ordinary days**. For every stock, we take the 118 three-day windows from its months before the news and rank the announcement window among them, from 0 (the calmest) to 100 (the wildest).

If the announcement changes nothing, it is just one more ordinary window, and its rank is equally likely to land anywhere between 0 and 100. Then about 10% of announcements fall in each tenth of the scale. If celebrities moved stocks, the ranks would pile up near 100.

<figure>
  <img src="{{ '/assets/img/story/rank_distribution.png' | relative_url }}" alt="Two histograms of percentile ranks, one for the size of the price move and one for trading volume. Both are close to flat at about 10% per bar.">
  <figcaption><strong>Announcement windows look like any other three days.</strong> Where each announcement ranks among the same stock's ordinary three-day windows, for the size of the price move (left) and for trading volume (right). The dashed line at 10% is what we would expect if the announcement made no difference.</figcaption>
</figure>

The bars are almost flat. The average rank is **51.6** for the size of the price move and **47.0** for trading volume, both right next to the 50 of an ordinary window. As a sanity check, we ranked the three days *just before* each announcement the same way. They look exactly the same (50.3 and 47.8).

## What about the big moves?

Maybe the average hides a few dramatic reactions. So let's count them, and compare with how often the same stocks make moves that big on ordinary days.

| Over the three days, the stock... | After an announcement | Same stocks, ordinary days |
|:---|---:|---:|
| rose by more than 5% | 6.3% (12 of 190) | 6.5% |
| fell by more than 5% | 6.8% (13 of 190) | 6.2% |
| rose by more than 10% | 2.1% (4 of 190) | 1.6% |
| fell by more than 10% | 2.1% (4 of 190) | 1.3% |

Big moves happen after celebrity announcements about as often as they happen anyway, and the stock is as likely to fall as to rise. A 10% jump the day a star is announced is not, on its own, proof that the star caused it.

<figure>
  {% include chart.html id="biggest-movers" hint="Hover over a bar, or tab to it, for the date, the Wikipedia attention and the company's size." %}
  <img class="chart-fallback" src="{{ '/assets/img/story/biggest_movers.png' | relative_url }}" alt="Horizontal bar chart of the six biggest rises and six biggest falls, from J. Jill up about 13% to Peloton down about 18%. Blue bars mark moves in the stock's own top 10%.">
  <figcaption><strong>The biggest rises and falls.</strong> Abnormal return over the three days. Blue bars are moves in the stock's own top 10% of three-day windows; grey bars are moves that stock makes fairly often anyway.</figcaption>
</figure>

Even the headline cases are less special than they look. Only two of the six biggest rises, American Eagle with Sydney Sweeney and Vera Bradley with Zooey Deschanel, were truly unusual for their own stock. The others, like J. Jill or Wingstop, are small and lively stocks that make moves like that on ordinary days. The falls are more unusual: Peloton dropped almost 18% in the days around its Beyoncé partnership in 2020. That is a reminder that the market can react in either direction, and that other news can always slip through our screen.

Curious about a deal we didn't mention? You can [look up all 190 announcements]({{ 'explore' | relative_url }}) and see how each stock moved.

> **In short:** For the stock market, the typical celebrity announcement is just another three days. The average return is zero, big moves are no more common than usual, and trading volume doesn't pick up.
