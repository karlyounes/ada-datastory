# Builds _data/persistence.json, the numbers behind the interactive scatter in chapter 4.
#
# It reads the names and returns that the analysis notebook stored in the <title>
# of each dot in assets/img/story/persistence_interactive.svg.
#
# Run from the site folder, after replacing that SVG:
#   ruby _scripts/build_persistence.rb

require "json"
require "cgi"

root = File.join(__dir__, "..")
svg = File.read(File.join(root, "assets", "img", "story", "persistence_interactive.svg"), encoding: "utf-8")

PATTERN = /<title>([^<]+?) \(([^()<]+)\)\s+Announcement: ([+\-−]?[\d.]+)%\s+Follow-up: ([+\-−]?[\d.]+)%<\/title>(.*?)<\/g>/m

points = svg.scan(PATTERN).map do |name, ticker, first, later, mark|
  { "name" => CGI.unescapeHTML(name), "ticker" => ticker,
    "announcement" => Float(first.tr("−", "-")), "followup" => Float(later.tr("−", "-")),
    # The dot's color carries the notebook's own grouping (brown = same direction).
    "same" => mark.include?("#b85c17") }
end

dots = svg.scan(/<g id="partnership-/).size
abort "Read #{points.size} of #{dots} dots" unless points.size == dots && dots.positive?

File.write(File.join(root, "_data", "persistence.json"), JSON.pretty_generate(points) + "\n", encoding: "utf-8")
puts "Wrote #{points.size} points, #{points.count { |p| p["same"] }} in the same direction"
