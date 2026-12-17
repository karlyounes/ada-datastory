# Builds _data/partnerships.json, the table behind the "Look up a partnership" page.
#
# It only READS the analysis repo (reports/attention/sample.csv: one row per clean
# company-day, the 190 announcements of chapters 1 to 3) and writes into this site.
#
# Run from the site folder:
#   ruby _scripts/build_partnerships.rb ../ada2026-ada-2026-project-group-12
#
# Folders starting with "_" are not published by Jekyll, so this script stays private.

require "csv"
require "json"
require "date"
require "fileutils"

project = ARGV[0] || File.join("..", "ada2026-ada-2026-project-group-12")
source = File.join(project, "reports", "attention", "sample.csv")
target = File.join(__dir__, "..", "_data", "partnerships.json")

MINUS = "−" # the typographic minus used in the story text

TYPES = {
  "ambassador" => "Ambassador",
  "endorsement" => "Endorsement",
  "product_collaboration" => "Product collaboration"
}.freeze

def number(value)
  value.nil? || value.strip.empty? ? nil : Float(value)
end

def signed_percent(fraction)
  pct = (100 * fraction).round(1)
  sign = pct.positive? ? "+" : (pct.negative? ? MINUS : "")
  "#{sign}#{format('%.1f', pct.abs)}%"
end

# Wikipedia shocks are log((1 + views after) / (1 + usual views)); readers get the ratio.
def times_usual(shock)
  return nil if shock.nil?
  ratio = Math.exp(shock)
  ratio >= 10 ? "×#{ratio.round}" : "×#{format('%.2f', ratio)}"
end

rows = CSV.read(source, headers: true, encoding: "bom|utf-8").map do |r|
  date = Date.parse(r["event_date"])
  move = number(r["car_m1_1"])
  rank = number(r["price_rank"])
  shock = number(r["wiki_attention_shock"])
  celebrity = r["celebrity"].split("|").map(&:strip).join(", ")

  {
    "date" => date.iso8601,
    "date_label" => date.strftime("%-d %b %Y"),
    "celebrity" => celebrity,
    "type" => TYPES[r["partnership_type"]],
    "brand" => r["company_or_brand"],
    "company" => r["listed_entity"],
    "ticker" => r["ticker_used"],
    "source" => r["source_url"],
    "move" => (100 * move).round(2),
    "move_label" => signed_percent(move),
    "rank" => (rank * 10).floor / 10.0, # rounded down like the label, so 89.97 never counts as top 10%
    "rank_label" => rank.floor.to_s, # rounded down, so 89.8 (not top 10%) never shows as 90
    "buzz" => shock && Math.exp(shock).round(3),
    "buzz_label" => times_usual(shock),
    "search" => [celebrity, r["company_or_brand"], r["listed_entity"], r["ticker_used"], date.year].join(" ")
  }
end

rows.sort_by! { |row| row["date"] }.reverse!
FileUtils.mkdir_p(File.dirname(target))
File.write(target, JSON.pretty_generate(rows) + "\n", encoding: "utf-8")
puts "Wrote #{rows.size} announcements to #{File.expand_path(target)}"
