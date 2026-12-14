import {routeMap,sharePanel} from './add-planning.mjs';
export function finderPage({write,head,nav,foot}){write('finder.html',head('Find your festival','Find Indian festivals by travel dates, region, interests and group budget. Compare up to three favourites.','finder.html')+nav('')+`<main id="main" class="guide"><p class="eyebrow">A celebration for your curiosity</p><h1>Find your festival</h1><p class="guide-intro">Enter your dates, choose up to three festivals and generate a daily itinerary. You can also browse by month without dates.</p><section id="comparison" hidden><h2>Your comparison</h2><p>Select up to three. On a small screen, swipe across the table to see each festival.</p><p id="compare-status" role="status"></p><div class="actions"><button id="copy-comparison">Copy comparison link ↗</button><button id="clear-comparison">Clear comparison</button></div><p class="note">A shared link contains only your selected festival IDs. Anyone with the link can view them.</p><div id="compare-content"></div></section><div id="finder-form">
<ol class="plan-progress" aria-label="Trip planning progress"><li aria-current="step">Travel dates</li><li>Preferences</li><li>Festivals</li><li>Itinerary</li></ol>
<h2 id="plan-title" tabindex="-1">Step 1 of 4 · Travel dates</h2>
<form id="plan-fields" class="info-box">
<fieldset id="plan-dates">
<p>Choose an arrival date for a daily itinerary, or leave it blank to browse by month. Your arrival counts as day one.</p>
<div class="calendar-controls">
<label>Arrival date (required for an itinerary)<input type="date" id="find-start" min="2000-01-01" max="2099-12-31"></label>
<label>Trip length in days<input type="number" id="find-days" min="1" max="60" value="7" required></label>
<label>Or browse by month<select id="finder-month"><option value="">Any month</option></select></label>
</div>
<div class="actions"><button class="button" type="button" id="dates-next">Continue to preferences →</button></div>
</fieldset>
<fieldset id="plan-preferences" hidden disabled>
<div class="calendar-controls">
<label>Preferred region<select id="finder-region"><option value="">Anywhere in India</option></select></label>
<label>Adults<input type="number" id="find-adults" value="2" min="1" max="20" required></label>
<label>Children<input type="number" id="find-children" value="0" min="0" max="20" required></label>
</div>
<details id="cost-options" open><summary>Budget &amp; currency</summary><div class="calendar-controls">
<label>Travel style<select id="find-style"><option value="budget">Budget</option><option selected value="standard">Standard</option><option value="luxury">Luxury</option></select></label>
<label>Child food &amp; activities<select id="find-child"><option value="100">Full allowance</option><option value="75">75% of adult</option><option value="50">Half of adult</option></select></label>
<label>Group budget (optional)<input type="number" min="0.01" max="1000000000" step="0.01" id="find-budget" placeholder="Total for this trip"></label>
<label>Currency<select id="find-currency"><option>INR</option><option>GBP</option><option>USD</option><option>EUR</option></select></label>
<label id="rate-label" hidden><span id="rate-text"></span><input id="find-rate" type="number" step="any" min="0.0001" max="100000" disabled required></label>
</div>
<p class="note"><span id="fx-status" role="status"></span> You can edit the rate.</p></details>
<details id="interest-options" open><summary>Interests <span id="interest-count"></span></summary><fieldset><legend>Match any interest</legend><div id="finder-interests" class="interest-options"></div></fieldset></details>
<details><summary>How matches and costs work</summary>
<p>Overlapping published listings come first, then provisional dates or holiday references, then seasonal ideas. Month browsing uses usual seasons only. Food means the guide covers food traditions, not a booked tasting. Photography guidance finds guides with photography tips or restrictions, not permission to take pictures.</p>
<p>Fit is a rounded percentage of available points, not a probability. Dates: 50 published, 30 provisional or reference, 10 seasonal. Interests: up to 30 in proportion to matches. Selected region: 10. Budget: 20 within, 10 unknown, 0 over. Unselected criteria are left out.</p>
<p>Planning assumptions · 14 December 2026. Where available we use a sample route. Elsewhere the same general allowance applies across India: ₹3,000 per room per night plus ₹800 food, ₹500 local transport and ₹250 activities per person per day. Budget uses 65% of standard, luxury 250%. These are planning scenarios, not market quotes. General estimates include 15% contingency; combined trips use the highest stop percentage. We allow one room per two people, round rooms up, and count one fewer night than days. Food, local transport and activities scale per person per day, with optional reductions for children on food and activities only, plus the route’s contingency. Excludes travel to the region, insurance, permits, shopping and extra nights. A shorter visit may not fit the whole route.</p></details>
<div class="actions"><button type="button" data-step="1">← Travel dates</button><button class="button" type="submit">Find my festivals →</button><button type="button" id="reset-finder">Reset preferences</button></div>
</fieldset></form>
<div id="plan-matches" hidden>
<div class="actions"><button type="button" data-step="2">← Preferences</button><button type="button" data-step="1">Change dates</button><a id="compare-link" hidden href="#comparison">Compare selections ↑</a></div>
<p id="finder-status" role="status"></p>
<p id="browse-note" hidden>Browsing typical seasons. <button type="button" data-step="1">Add an arrival date</button> to build a daily itinerary.</p>
<div id="journey" hidden><div><div class="pocket-summary"></div><div id="journey-count" role="status"></div></div><button class="button" type="button" id="journey-build" disabled>Generate itinerary →</button></div>
<p id="plan-warning" role="alert" tabindex="-1"></p>
<div id="finder-results" class="festival-grid"></div></div>
<section id="plan-route" hidden>
<div class="route-strip"><div class="pocket-summary"></div><a href="#journey-save">Go to save ↓</a></div>
<div class="actions"><button type="button" data-step="3">← Choose festivals</button><button type="button" data-step="2">Edit preferences</button><button type="button" data-step="1">Change dates</button></div>
${sharePanel}<details id="route-map"><summary>Explore journey map &amp; travel times</summary>${routeMap()}</details><div id="journey-preview"></div><p id="journey-message" role="status" tabindex="-1"></p></section></div><noscript>Enable JavaScript to find and compare festivals. You can still explore the <a href="index.html">map and guide collection</a>.</noscript></main>` +foot('').replace('<script src="choices.js">','<script src="itineraries.js"></script><script src="allowance.js"></script><script src="smart-finder.js"></script><script src="journey-core.js"></script><script src="trip-map.js"></script><script src="share.js"></script><script src="journey.js"></script><script src="choices.js">'));}
