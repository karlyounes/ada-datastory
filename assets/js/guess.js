/* "Guess the move": five real announcements, guess whether the stock beat or
   trailed the market over the three days around the news. */
(function () {
  var root = document.getElementById("guess");
  var source = document.getElementById("guess-data");
  if (!root || !source) return;

  var ROUNDS = 5;

  // Rows: [date, celebrity, brand, company, ticker, type, move %, move label, rank].
  // Moves that round to 0.0% are neither up nor down, so we leave them out.
  var all = JSON.parse(source.textContent).map(function (r) {
    return { date: r[0], celebrity: r[1], brand: r[2], company: r[3], ticker: r[4],
             type: r[5], move: r[6], moveLabel: r[7], rank: parseInt(r[8], 10) };
  });
  var deals = all.filter(function (d) { return Math.abs(d.move) >= 0.05; });
  var upShare = Math.round(100 * deals.filter(function (d) { return d.move > 0; }).length / deals.length);

  var el = function (selector) { return root.querySelector(selector); };
  var progress = el(".guess-progress");
  var card = el(".guess-card");
  var round = el(".guess-round");
  var celebrity = el(".guess-celebrity");
  var brand = el(".guess-brand");
  var meta = el(".guess-meta");
  var buttons = root.querySelectorAll(".guess-button");
  var result = el(".guess-result");
  var next = el(".guess-next");
  var end = el(".guess-end");

  // One shuffled deck for the whole visit, so "Play again" shows new deals.
  var deck = [];
  function draw() {
    if (deck.length === 0) {
      deck = deals.slice();
      for (var i = deck.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
      }
    }
    return deck.pop();
  }

  var game, total = { right: 0, played: 0 };

  function start() {
    game = { deals: [], index: 0, right: 0, marks: [] };
    for (var i = 0; i < ROUNDS; i++) game.deals.push(draw());
    end.hidden = true;
    card.hidden = false;
    show();
  }

  function drawProgress() {
    progress.innerHTML = "";
    for (var i = 0; i < ROUNDS; i++) {
      var dot = document.createElement("span");
      dot.className = "guess-dot" + (game.marks[i] ? " is-" + game.marks[i] : "") +
                      (i === game.index && !game.marks[i] ? " is-current" : "");
      progress.appendChild(dot);
    }
  }

  function show() {
    var d = game.deals[game.index];
    round.textContent = "Announcement " + (game.index + 1) + " of " + ROUNDS;
    celebrity.textContent = d.celebrity;
    brand.textContent = d.brand;
    meta.textContent = [d.date, d.type, d.company + " (" + d.ticker + ")"].filter(Boolean).join(" · ");
    result.innerHTML = "";
    result.className = "guess-result";
    next.hidden = true;
    buttons.forEach(function (b) { b.disabled = false; b.classList.remove("is-picked"); });
    drawProgress();
  }

  function reveal(guess, button) {
    var d = game.deals[game.index];
    var actual = d.move > 0 ? "up" : "down";
    var right = guess === actual;

    game.marks[game.index] = right ? "right" : "wrong";
    if (right) game.right += 1;
    buttons.forEach(function (b) { b.disabled = true; });
    button.classList.add("is-picked");

    var direction = actual === "up" ? "beat the market by " : "trailed the market by ";
    var size = d.moveLabel.replace(/^[+−]/, "");
    var share = d.rank >= 100 ? "every one" : d.rank + "%";
    var usual = "That move was bigger than " + share + " of this stock's ordinary three-day windows: " +
      (d.rank >= 90 ? "unusually big for this stock."
        : d.rank >= 75 ? "large, but this stock makes moves like that fairly often."
        : "nothing out of the ordinary.");

    result.className = "guess-result " + (right ? "is-right" : "is-wrong");
    result.innerHTML = "";
    var headline = document.createElement("p");
    headline.className = "guess-verdict-line";
    headline.textContent = (right ? "Right! " : "Not this time. ") + "The stock (" + d.ticker + ") " + direction + size + ".";
    var detail = document.createElement("p");
    detail.className = "guess-detail";
    detail.textContent = usual;
    result.appendChild(headline);
    result.appendChild(detail);

    drawProgress();
    next.textContent = game.index + 1 < ROUNDS ? "Next announcement →" : "See your score →";
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  // Chance of at least / at most `k` right out of 5 coin flips, as a rounded percent.
  function coin(k, atLeast) {
    var ways = [1, 5, 10, 10, 5, 1], sum = 0;
    for (var i = 0; i <= ROUNDS; i++) if (atLeast ? i >= k : i <= k) sum += ways[i];
    return Math.round(100 * sum / 32);
  }

  function finish() {
    total.right += game.right;
    total.played += ROUNDS;
    card.hidden = true;
    end.hidden = false;
    game.index = ROUNDS;
    drawProgress();

    var s = game.right;
    el(".guess-score").textContent = "You got " + s + " out of " + ROUNDS + " right.";
    var verdict;
    if (s === ROUNDS) verdict = "Impressive, or lucky? Flipping a coin gets all five right about 1 time in 32.";
    else if (s === 0) verdict = "Unlucky! A coin gets all five wrong about 1 time in 32. Guessing the opposite would have been perfect.";
    else if (s >= 4) verdict = "Nice! But a coin does at least this well " + coin(s, true) + "% of the time.";
    else if (s <= 1) verdict = "Tough round. A coin does this badly " + coin(s, false) + "% of the time.";
    else verdict = "That is about what a coin toss would give you. And that is the point: in our data, stocks beat the market after " +
                   upShare + "% of announcements and trailed it after the rest.";
    el(".guess-verdict").textContent = verdict;

    el(".guess-total").textContent = total.played > ROUNDS
      ? "All your games so far: " + total.right + " out of " + total.played + " (" +
        Math.round(100 * total.right / total.played) + "%). A coin would average 50%."
      : "";
    el(".guess-again").focus({ preventScroll: true });
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () { reveal(b.getAttribute("data-guess"), b); });
  });
  next.addEventListener("click", function () {
    game.index += 1;
    if (game.index < ROUNDS) {
      show();
      buttons[0].focus({ preventScroll: true });
    } else {
      finish();
    }
  });
  el(".guess-again").addEventListener("click", function () {
    start();
    buttons[0].focus({ preventScroll: true });
  });

  root.hidden = false;
  start();
})();
