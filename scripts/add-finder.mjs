export function finderPage({write,head,nav,foot}){write('finder.html',head('Find your festival','Find Indian festivals by travel dates, region, interests and group budget. Compare up to three favourites.','finder.html')+nav('')+`<main id="main" class="guide"><p class="eyebrow">A celebration for your curiosity</p><h1>Find your festival</h1><p class="guide-intro">Enter your dates, choose up to three festivals and generate a daily itinerary. You can also browse by month without dates.</p><section id="comparison" hidden><h2>Your comparison</h2><p>Select up to three. On a small screen, swipe across the table to see each festival.</p><p id="compare-status" role="status"></p><div class="actions"><button id="copy-comparison">Copy comparison link ↗</button><button id="clear-comparison">Clear comparison</button></div><p class="note">A shared link contains only your selected festival IDs. Anyone with the link can view them.</p><div id="compare-content"></div></section><form id="finder-form" class="info-box">
<h2>Build My Trip</h2>
<div class="calendar-controls">
<label>Arrival date (required for an itinerary)<input type="date" id="find-start" min="2000-01-01" max="2099-12-31"></label>
<label>Trip length in days<input type="number" id="find-days" min="1" max="60" value="7" required></label>
<label>Or browse by month<select id="finder-month"><option value="">Any month</option></select></label>
<label>Preferred region<select id="finder-region"><option value="">Anywhere in India</option></select></label>
<label>Adults<input type="number" id="find-adults" value="2" min="1" max="20" required></label>
<label>Children<input type="number" id="find-children" value="0" min="0" max="20" required></label>
<label>Group budget (optional)<input type="number" min="0.01" max="1000000000" step="0.01" id="find-budget" placeholder="Total for this trip"></label>
<label>Currency<select id="find-currency"><option>INR</option><option>GBP</option><option>USD</option><option>EUR</option></select></label>
<label id="rate-label" hidden><span id="rate-text"></span><input id="find-rate" type="number" step="any" min="0.0001" max="100000" disabled required></label>
</div>
<p class="note">Enter an arrival date to build a day-by-day trip. Arrival includes day one. Clear it to browse typical months instead. For foreign currencies, enter your own exchange rate. Your preferences stay on this page.</p>
<fieldset><legend>Interests · match any</legend><div id="finder-interests" class="interest-options"></div></fieldset>
<details><summary>How matches and costs work</summary>
<p>Overlapping published listings come first, then provisional dates or holiday references, then seasonal ideas. Month browsing uses usual seasons only. Food means the guide covers food traditions, not a booked tasting. Photography guidance finds guides with photography tips or restrictions, not permission to take pictures.</p>
<p>Fit is a rounded percentage of available points, not a probability. Dates: 50 published, 30 provisional or reference, 10 seasonal. Interests: up to 30 in proportion to matches. Selected region: 10. Budget: 20 within, 10 unknown, 0 over. Unselected criteria are left out.</p>
<p>Estimates use the linked itinerary’s illustrative allowances for your full stay, not live prices. We allow one room per two people, round rooms up, and count one fewer night than days. Food, local transport and activities scale per person per day, including children at full rate, plus the route’s contingency. Excludes travel to the region, insurance, permits, shopping and extra nights. A shorter visit may not fit the whole route.</p></details>
<div class="actions"><button class="button" type="submit">Find my festivals</button><button type="button" id="reset-finder">Reset preferences</button><a id="compare-link" hidden href="#comparison">Compare selections ↑</a></div>
</form>
<p id="finder-status" role="status"></p><section id="journey" class="info-box" tabindex="-1" hidden><h2>Build a day-by-day trip</h2>
<p>Choose up to three festivals below, then preview a route before saving.</p><p id="journey-count" role="status"></p>
<div class="actions"><button type="button" id="journey-build" disabled>Generate itinerary</button><a href="#finder-results">Choose festivals ↓</a></div>
<div id="journey-preview"></div><p id="journey-message" role="status" tabindex="-1"></p></section><div id="finder-results" class="festival-grid"></div><noscript>Enable JavaScript to find and compare festivals. You can still explore the <a href="index.html">map and guide collection</a>.</noscript></main>` +foot('').replace('<script src="choices.js">','<script src="itineraries.js"></script><script src="smart-finder.js"></script><script src="journey-core.js"></script><script src="journey.js"></script><script src="choices.js">'));}
