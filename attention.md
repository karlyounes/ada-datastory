---
layout: default
title: Everyone's looking. Is anyone trading?
kicker: Chapter 3
---

# Everyone's looking. Is anyone trading?

A celebrity deal is meant to get people talking. Maybe the market only reacts when it actually works, when the public really notices. To find out, we need a way to measure attention.
{: .lede}

## Measuring attention with Wikipedia

When people hear about someone or something, many of them look it up. Wikipedia publishes how many times each of its pages is viewed every day, so we can follow two pages for every announcement: **the celebrity's** and **the brand's**. We compare the views in the first days after the news with the page's usual traffic a few weeks earlier.

Daily pageviews only exist from July 2015, so this chapter uses the more recent announcements: 153 clean company-days with data for the celebrity, and slightly fewer for the brand.

## The public notices, the stock does not

Here is the whole chapter in one picture. Every line uses the same yardstick as chapter 1: 50 is an ordinary day, and higher means more than usual.

<figure>
  {% include chart.html id="attention-days" hint="Move along the chart to read each day. Click a line in the legend to hide or show it." %}
  <img class="chart-fallback" src="{{ '/assets/img/story/attention_day_by_day.png' | relative_url }}" alt="Line chart from 10 days before to 10 days after the announcement. The celebrity and brand Wikipedia lines jump from about 50 to about 60 on day 0 and stay above 50 for two weeks. Trading volume and price move stay between 45 and 54 throughout.">
  <figcaption><strong>Attention goes up, the market stays put.</strong> Each line shows how unusual that day was compared with the series' own ordinary days (50 = a normal day), averaged over all announcements, with 95% bands. Blue and orange: Wikipedia views of the celebrity and of the brand. Dashed: the stock's trading volume and the size of its price move.</figcaption>
</figure>

Before the announcement, all four lines hover around 50. On the day of the news, both Wikipedia lines jump to about 60 and stay above normal for roughly two weeks. The two market lines don't move: volume stays between 46 and 49, and the size of the price move between 46 and 54, just like before.

People notice. They just don't trade.

## More buzz, bigger reaction?

Averages can hide a lot. Maybe most announcements go unnoticed, and the few that really grab attention are the ones that move the stock. So we put every announcement on a chart, from the quietest to the most talked-about.

<figure>
  <img src="{{ '/assets/img/story/attention_vs_reaction.png' | relative_url }}" alt="Four scatter plots of Wikipedia attention against trading volume and the size of the price move, for the celebrity page and the brand page. All four clouds are flat.">
  <figcaption><strong>A bigger attention jump doesn't come with more trading or a bigger price move.</strong> Each dot is one announcement. Horizontal: the page's views in the four days after the news, divided by its usual views. Vertical: trading volume (left) and the size of the price move (right). The black line follows the median of each fifth of the dots. ρ is the rank correlation.</figcaption>
</figure>

The clouds are flat. For the celebrity, the correlation with trading volume is **0.02**, and with the size of the price move **0.05**, both indistinguishable from zero. Fame doesn't help either: announcements with already very famous stars don't come with bigger moves.

There is one small hint. When the **brand's** own page gets more views, trading volume tends to be a little higher (ρ = 0.17). It is weak, right at the edge of statistical significance, and it doesn't carry over to the price. If anything, it suggests that people paying attention to the company matters more than people paying attention to the star.

It also helps to know that most attention jumps are modest. The typical celebrity gets only about 7% more views than usual in the four days after the news, and only 21 of the 153 doubled their traffic.

## Back to our two campaigns

<figure>
  <img src="{{ '/assets/img/story/attention_two_cases.png' | relative_url }}" alt="Two line charts of daily Wikipedia views relative to normal. For American Eagle, the brand page rises to about 70 times its normal level around day 12. For Tommy Hilfiger and Zendaya, both lines stay around normal.">
  <figcaption><strong>The rare announcement that takes off, and the typical one.</strong> Daily Wikipedia views of the celebrity and the brand, divided by their usual level (1 = a normal day, log scale).</figcaption>
</figure>

The two campaigns from the start sit at opposite ends. The Sydney Sweeney ad turned into a national controversy, and about twelve days in, American Eagle's Wikipedia page was getting roughly **70 times** its usual traffic. Zendaya's deal with Tommy Hilfiger, on the other hand, left no visible trace, neither on Wikipedia nor on PVH's stock.

American Eagle is the exception that makes the headlines. Tommy Hilfiger is what a celebrity announcement usually looks like.

<details>
  <summary>Does the kind of deal matter?</summary>
  <p>We also split the announcements by type (endorsement, ambassador, product collaboration) and by whether the partnership was new or a renewal. All the groups look like ordinary days for the stock, and their intervals overlap. Only 6 deals were renewals, too few to say anything about them. This part is exploratory: we couldn't tell the type for 25 of the 190 company-days, or whether the deal was new for 48 of them.</p>
  <figure>
    <img src="{{ '/assets/img/story/partnership_groups.png' | relative_url }}" alt="Dot plot of average ranks by partnership type and newness. All groups sit near 50 with overlapping intervals.">
    <figcaption>Average rank of the price move (left) and of trading volume (right) by kind of partnership. 50 = an ordinary three-day window. Grey: groups too small to interpret.</figcaption>
  </figure>
</details>

> **In short:** celebrities move attention, not stocks. Announcements reliably send people to Wikipedia, but the stocks that get the most buzz don't trade or move more than the others.
