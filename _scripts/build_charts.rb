# Builds _data/charts.json, the numbers behind the interactive charts in chapters 1 to 3.
#
# It only READS result tables from the analysis repo and writes into this site:
#   reports/attention/event_time.csv       chapter 3, attention and the market day by day
#   reports/size/raw_vs_adjusted_binned.csv chapter 2, size of the move by company size
#   reports/size/size_slopes.csv           chapter 2, the size effect before and after adjustment
#   reports/attention/biggest_movers.csv   chapter 1, the six biggest rises and falls
#
# Run from the site folder:
#   ruby _scripts/build_charts.rb ../ada2026-ada-2026-project-group-12

require "csv"
require "json"
require "date"
require "fileutils"

project = ARGV[0] || File.join("..", "ada2026-ada-2026-project-group-12")
reports = File.join(project, "reports")
target = File.join(__dir__, "..", "_data", "charts.json")

def read(path)
  CSV.read(path, headers: true, encoding: "bom|utf-8")
end

def r(x, digits = 2)
  x.nil? || x.to_s.strip.empty? ? nil : Float(x).round(digits)
end

# Chapter 3: four series, each day's mean percentile with its 95% interval.
SERIES = [
  ["celebrity_attention_rank", "Celebrity's Wikipedia page", "#2a78d6", false],
  ["brand_attention_rank", "Brand's Wikipedia page", "#eb6834", false],
  ["volume_rank", "Trading volume", "#1baf7a", true],
  ["price_rank", "Size of the price move", "#b5179e", true]
].freeze

event_time = read(File.join(reports, "attention", "event_time.csv"))
attention_days = SERIES.map do |key, label, color, dashed|
  rows = event_time.select { |row| row["series"] == key }.sort_by { |row| Integer(row["rel_day"]) }
  {
    "key" => key, "label" => label, "color" => color, "dashed" => dashed,
    "n" => Integer(rows.first["n"]),
    "points" => rows.map do |row|
      mean, half = Float(row["mean"]), Float(row["half_ci"])
      { "day" => Integer(row["rel_day"]), "mean" => mean.round(1),
        "low" => (mean - half).round(1), "high" => (mean + half).round(1) }
    end
  }
end

# Chapter 2, left: five size groups, announcement windows vs the same companies' ordinary windows.
binned = read(File.join(reports, "size", "raw_vs_adjusted_binned.csv"))
size_groups = binned.group_by { |row| Integer(row["bin"]) }.sort.map do |bin, rows|
  pick = ->(outcome) { rows.find { |row| row["outcome"] == outcome } }
  event, ordinary = pick.call("abs_car"), pick.call("normal_abs_car")
  {
    "group" => bin + 1,
    "median_bn" => (10**Float(event["median_size"]) / 1e9).round(1),
    "n" => Integer(event["N"]),
    "companies" => Integer(event["issuers"]),
    "announcement" => { "mean" => r(event["mean"]), "low" => r(event["ci_low"]), "high" => r(event["ci_high"]) },
    "ordinary" => { "mean" => r(ordinary["mean"]), "low" => r(ordinary["ci_low"]), "high" => r(ordinary["ci_high"]) }
  }
end

# Chapter 2, right: the size effect (percentage points per tenfold increase in size) under each model.
SLOPES = {
  "1" => ["Size only", "raw", "How much smaller the move is for every tenfold increase in company size, before any adjustment."],
  "2" => ["+ how jumpy the stock is", "step", "Comparing companies that are equally volatile before the news."],
  "3" => ["+ jumpy + how heavily traded", "main", "Our main result: comparing companies that are equally volatile and equally heavily traded."],
  "5" => ["Move beyond the stock's usual", "step", "The announcement move minus the same stock's typical ordinary move."],
  "6" => ["Ordinary windows only", "benchmark", "The same comparison on ordinary days with no announcement, as a benchmark."],
  "7" => ["Direction, not size", "signed", "Up or down rather than how big: do small companies get a better reaction?"]
}.freeze

slopes = read(File.join(reports, "size", "size_slopes.csv"))
size_slopes = SLOPES.map do |number, (label, kind, note)|
  row = slopes.find { |s| s["model"].start_with?("#{number} ") }
  { "label" => label, "kind" => kind, "note" => note, "n" => Integer(row["N"]), "companies" => Integer(row["issuers"]),
    "slope" => r(row["slope"]), "low" => r(row["ci_low"]), "high" => r(row["ci_high"]), "p" => r(row["p_value"], 3) }
end

# Chapter 1: the biggest rises and falls.
TYPES = { "ambassador" => "Ambassador", "endorsement" => "Endorsement",
          "product_collaboration" => "Product collaboration" }.freeze

def times_usual(shock)
  shock.nil? || shock.to_s.strip.empty? ? nil : Math.exp(Float(shock)).round(2)
end

movers = read(File.join(reports, "attention", "biggest_movers.csv")).map do |row|
  names = row["celebrity"].split("|").map(&:strip)
  date = Date.parse(row["event_date"])
  {
    "brand" => row["company_or_brand"],
    "celebrity" => names.size > 1 ? "#{names.first} & others" : names.first,
    "celebrities" => names.join(", "),
    "ticker" => row["ticker_used"],
    "date" => date.strftime("%-d %b %Y"),
    "year" => date.year,
    "move" => (100 * Float(row["car_m1_1"])).round(1),
    # Ranks are rounded down, as in the analysis figures, so 89.8 shows as 89 and only
    # a true top-10% move (90 or more) reads as 90+.
    "rank" => Float(row["price_rank"]).floor,
    "unusual" => Float(row["price_rank"]) >= 90,
    "volume_rank" => Float(row["volume_rank"]).floor,
    "celebrity_views" => times_usual(row["wiki_attention_shock"]),
    "brand_views" => times_usual(row["brand_attention_shock"]),
    "type" => TYPES[row["partnership_type"]],
    "market_cap_bn" => r(row["market_cap_bn"])
  }
end
movers.sort_by! { |m| -m["move"] }

data = { "attention_days" => attention_days, "size_groups" => size_groups,
         "size_slopes" => size_slopes, "biggest_movers" => movers }
FileUtils.mkdir_p(File.dirname(target))
File.write(target, JSON.pretty_generate(data) + "\n", encoding: "utf-8")
puts "Wrote #{File.expand_path(target)}: #{attention_days.size} series, #{size_groups.size} size groups, " \
     "#{size_slopes.size} size models, #{movers.size} movers"
