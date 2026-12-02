(function () {
  "use strict";

  const keys = {
    session: "aquadye-session",
    users: "aquadye-operators",
    logs: "aquadye-logs",
    settings: "aquadye-settings",
    sampleRemoved: "aquadye-sample-removed"
  };
  let page = document.body.dataset.page || "login";
  const app = document.getElementById("app");
  const standalone = document.body.dataset.standalone === "true";
  let commonBound = false;
  const navItems = [
    ["home.html", "Home", "home"],
    ["problem.html", "The challenge", "problem"],
    ["solution.html", "Our approach", "solution"],
    ["team.html", "Team & sources", "team"],
    ["user.html", "Operator", "user"],
    ["admin.html", "Management", "admin"]
  ];

  function readJSON(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.error("Could not read AquaDye browser data:", error);
      return fallback;
    }
  }
  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function getSession() {
    return readJSON(keys.session, null);
  }
  function settings() {
    return Object.assign({ baseDose: 50, phMin: 6, phMax: 9 }, readJSON(keys.settings, {}));
  }
  function getLogs() {
    return readJSON(keys.logs, null);
  }
  function navigate(nextPage) {
    if (!standalone) {
      window.location.href = nextPage === "login" ? "index.html" : nextPage + ".html";
      return;
    }
    page = nextPage;
    document.body.dataset.page = nextPage;
    renderCurrentPage();
    window.scrollTo(0, 0);
  }
  function seededLogs() {
    if (localStorage.getItem(keys.sampleRemoved) === "true") return [];
    return [
      { id: "sample-1", date: "2026-03-01", unit: "Demo unit A", batch: "SAMPLE-01", operator: "Demo operator", litres: 180, colour: "Medium", ph: 7.2, reuse: 95, reduction: 38, sludge: 1.4, sample: true },
      { id: "sample-2", date: "2026-03-02", unit: "Demo unit A", batch: "SAMPLE-02", operator: "Demo operator", litres: 220, colour: "Deep", ph: 8.7, reuse: 110, reduction: 42, sludge: 1.8, sample: true },
      { id: "sample-3", date: "2026-03-03", unit: "Demo unit B", batch: "SAMPLE-03", operator: "Demo operator", litres: 150, colour: "Pale", ph: 5.8, reuse: 75, reduction: 31, sludge: 1.1, sample: true }
    ];
  }
  function logs() {
    const saved = getLogs();
    return saved === null ? seededLogs() : saved;
  }
  function pageHeader() {
    const current = getSession();
    const links = navItems.map(function (item) {
      return '<a href="' + item[0] + '" class="' + (page === item[2] ? "active" : "") + '">' + item[1] + "</a>";
    }).join("");
    const sessionAction = current
      ? '<button class="nav-action" data-action="logout" type="button">Sign out · ' + escapeHTML(current.name) + "</button>"
      : '<a class="nav-action" href="index.html">Sign in</a>';
    return '<header class="site-header"><div class="nav-wrap"><a class="brand" href="home.html"><span class="brand-mark">A</span>AquaDye</a><button type="button" class="menu-toggle" aria-expanded="false" aria-label="Toggle navigation">Menu</button><nav class="nav-links" aria-label="Main navigation">' + links + "</nav>" + sessionAction + "</div></header>";
  }
  function footer() {
    return '<footer class="site-footer"><div class="footer-inner"><span>AquaDye · Team New Addict · Jain College of Engineering and Research, Belagavi</span><a href="team.html">Sources & photo credits</a><span>Educational concept · not a validated treatment design</span></div></footer>';
  }
  function layout(content) {
    app.innerHTML = pageHeader() + content + footer();
    bindCommon();
  }
  function intro(eyebrow, title, lead) {
    return '<div class="page-intro"><div class="eyebrow">' + eyebrow + '</div><h1>' + title + '</h1><p class="lead">' + lead + "</p></div>";
  }
  function card(title, text, extra) {
    return '<article class="card ' + (extra || "") + '"><h3>' + title + "</h3><p>" + text + "</p></article>";
  }
  function renderLogin() {
    const current = getSession();
    if (current) {
      navigate("home");
      return;
    }
    app.innerHTML = '<main class="login-layout"><section class="login-visual"><div class="login-visual-content"><div class="eyebrow">A student concept for Belagavi</div><h1>AquaDye</h1><p class="lead">A low-cost wastewater treatment and reuse concept for small yarn dyeing units.</p><p><strong>Team New Addict</strong><br>Khushi Desai · Triveni Biradar · Varsha B<br>Jain College of Engineering and Research</p></div></section><section class="login-panel"><a class="brand" href="index.html"><span class="brand-mark">A</span>AquaDye</a><div class="eyebrow">Welcome to the project demo</div><h2>Sign in to continue</h2><p class="small-muted">This is a browser-only demo. Accounts, settings and logs are stored in this browser using localStorage; there is no server authentication.</p><div class="tab-row" role="tablist"><button class="tab-button active" type="button" role="tab" aria-selected="true" data-login-tab="operator">Operator</button><button class="tab-button" type="button" role="tab" aria-selected="false" data-login-tab="management">Management</button></div><form id="login-form"><div class="field"><label for="login-name">Your name</label><input id="login-name" name="name" autocomplete="username" required maxlength="60" placeholder="Enter a display name"></div><div class="field" style="margin-top:13px"><label for="login-password">Demo password</label><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Any value (not verified)"><small>Passwords are not checked or sent anywhere in this demo.</small></div><div class="form-actions"><button class="button" type="submit">Continue as operator</button></div><p id="login-message" class="form-message" role="status"></p></form><div id="signup-wrap" class="hidden"><p>New operator? <button type="button" class="text-button" data-action="show-signup">Create a local demo account</button></p><form id="signup-form" class="hidden"><div class="field"><label for="signup-name">Operator name</label><input id="signup-name" name="name" required maxlength="60"></div><div class="field" style="margin-top:10px"><label for="signup-unit">Unit name</label><input id="signup-unit" name="unit" required maxlength="80"></div><div class="form-actions"><button class="button small" type="submit">Sign up on this browser</button><button class="text-button" type="button" data-action="hide-signup">Cancel</button></div><p id="signup-message" class="form-message" role="status"></p></form></div><div class="login-footnote"><p>For project viewing only. Use no real passwords or sensitive information.</p><a href="home.html" data-action="continue-guest">Continue to the website →</a></div></section></main>';
    let activeRole = "operator";
    const form = document.getElementById("login-form");
    document.querySelectorAll("[data-login-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeRole = tab.dataset.loginTab;
        document.querySelectorAll("[data-login-tab]").forEach(function (button) {
          const active = button === tab;
          button.classList.toggle("active", active);
          button.setAttribute("aria-selected", String(active));
        });
        form.querySelector(".button").textContent = "Continue as " + (activeRole === "management" ? "management" : "operator");
        document.getElementById("signup-wrap").classList.toggle("hidden", activeRole !== "operator");
        document.getElementById("login-password").setAttribute("autocomplete", activeRole === "operator" ? "current-password" : "current-password");
        document.getElementById("login-message").textContent = "";
      });
    });
    document.getElementById("signup-wrap").classList.remove("hidden");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = new FormData(form).get("name").trim();
      if (!name) return;
      writeJSON(keys.session, { name: name, role: activeRole, unit: activeRole === "management" ? "Management" : "Demo unit" });
      navigate(activeRole === "management" ? "admin" : "home");
    });
    document.getElementById("signup-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const name = String(formData.get("name")).trim();
      const unit = String(formData.get("unit")).trim();
      if (!name || !unit) return;
      const users = readJSON(keys.users, []);
      if (users.some(function (user) { return user.name.toLowerCase() === name.toLowerCase(); })) {
        document.getElementById("signup-message").textContent = "That display name is already on this browser.";
        return;
      }
      users.push({ name: name, unit: unit, created: new Date().toISOString() });
      writeJSON(keys.users, users);
      writeJSON(keys.session, { name: name, role: "operator", unit: unit });
      navigate("home");
    });
    document.querySelector('[data-action="continue-guest"]').addEventListener("click", function (event) {
      event.preventDefault();
      writeJSON(keys.session, { name: "Guest", role: "guest", unit: "—" });
      navigate("home");
    });
    document.querySelector('[data-action="show-signup"]').addEventListener("click", function () {
      document.getElementById("signup-form").classList.remove("hidden");
    });
    document.querySelector('[data-action="hide-signup"]').addEventListener("click", function () {
      document.getElementById("signup-form").classList.add("hidden");
    });
  }
  function renderHome() {
    layout('<main><section class="hero"><div class="hero-content"><div class="eyebrow">Waterwise dyeing · Belagavi</div><h1>Make every rinse count.</h1><p class="lead">A student-designed, low-cost treatment and reuse concept for small yarn dyeing units—built around simple operation, a gravity-fed treatment train and honest measurement.</p><div class="hero-actions"><a class="button coral" href="solution.html">Explore the treatment train</a><a class="button ghost" href="user.html">Open operator portal</a></div><p class="small-muted" style="color:#e1eeee;margin-top:18px">Concept proposal only. Treatment performance and operating costs have not been validated.</p></div></section><section class="section page-shell"><div class="section-heading"><div class="eyebrow">At a glance</div><h2>Designed around a small unit’s reality</h2><p>These are project-scope facts, not treatment performance claims.</p></div><div class="cards"><div class="card stat-card"><span class="stat-value">5</span><span class="stat-label">proposed treatment steps</span></div><div class="card stat-card"><span class="stat-value">12</span><span class="stat-label">weeks in the draft validation roadmap</span></div><div class="card stat-card"><span class="stat-value">3</span><span class="stat-label">student team members</span></div><div class="card stat-card"><span class="stat-value">1</span><span class="stat-label">local focus: small yarn units in Belagavi</span></div></div></section><section class="section page-shell"><div class="section-heading"><div class="eyebrow">Explore AquaDye</div><h2>From the challenge to a testable idea</h2><p>Learn about the issue, see the proposed system and review its boundaries.</p></div><div class="cards"><a class="card feature-link" href="problem.html"><span class="feature-icon">↗</span><h3>The challenge</h3><p>Why dye wastewater is difficult to manage, with the Tiruppur case as context.</p></a><a class="card feature-link" href="solution.html"><span class="feature-icon">◎</span><h3>Our approach</h3><p>Explore each treatment stage, reuse loop, constraints and proposed roadmap.</p></a><a class="card feature-link" href="user.html"><span class="feature-icon">✓</span><h3>Operator portal</h3><p>Try the illustrative dose calculator, daily checks and batch log.</p></a><a class="card feature-link" href="admin.html"><span class="feature-icon">▥</span><h3>Management view</h3><p>Review browser-demo KPIs, flags, editable placeholders and logs.</p></a></div></section><section class="section page-shell"><div class="section-heading"><div class="eyebrow">Project photos</div><h2>Yarn, colour and the dyeing floor</h2><p>Captions below describe only visible details in the supplied images.</p></div><div class="gallery"><figure><img src="assets/yarn.jpg" alt="Close view of tangled yarn skeins in multiple colours" loading="lazy"><figcaption><strong>Coloured yarn</strong>Close-up of loose, multicoloured yarn strands.</figcaption></figure><figure><img src="assets/dyevat.jpg" alt="Workers and a steaming vat in an industrial textile workshop" loading="lazy"><figcaption><strong>Dyeing workshop</strong>A large vat, steam, workers and textile material are visible.</figcaption></figure><figure><img src="assets/methodology.jpg" alt="A project infographic showing five proposed treatment stages" loading="lazy"><figcaption><strong>Proposed treatment train</strong>Project infographic showing a five-stage treatment sequence.</figcaption></figure></div></section></main>');
  }
  function renderProblem() {
    layout('<main class="page-shell">' + intro("The problem", "Colour in the water is a visible warning.", "Yarn dyeing uses water in preparation, dyeing and washing. Rinse and wash wastewater can carry residual dye, dissolved salts, process chemicals and suspended material. Small units need treatment options that fit local budgets, space and operating skills.") + '<section class="section split"><div><div class="eyebrow">Why small units need a practical option</div><h2>A water and wastewater challenge</h2><p>When coloured process water is released without adequate treatment, it can affect receiving water and land. The composition varies with the fibre, dyes, recipes and wash stages; a site survey and laboratory analysis are needed before selecting treatment.</p><p class="note">AquaDye is a project concept, not a finding that every Belagavi unit discharges untreated effluent. Local conditions must be confirmed through fieldwork and testing.</p></div><figure class="media-card"><img src="assets/dyevat.jpg" alt="A dye vat with steam and workers in a textile workshop"><figcaption class="small-muted" style="padding:12px">A vat, steam and workers are visible in this supplied workshop photo. It is not presented as a Belagavi site image.</figcaption></figure></section><section class="section"><div class="section-heading"><div class="eyebrow">A lesson from Tamil Nadu</div><h2>Tiruppur: court action and a ZLD push</h2><p>The history is a reminder that wastewater treatment needs both workable technology and credible operation.</p></div><div class="cards"><article class="card"><span class="pill">2011</span><h3 style="margin-top:12px">Closure order</h3><p>The Madras High Court directed closure of Tiruppur dyeing and bleaching units after finding continued non-compliance with effluent-treatment directions affecting the Noyyal river.</p></article><article class="card"><span class="pill">2012</span><h3 style="margin-top:12px">Treatment plants resumed</h3><p>News coverage reported the reopening/resumption of common effluent treatment plants after zero-liquid-discharge (ZLD) arrangements were put in place.</p></article><article class="card"><span class="pill">Takeaway</span><h3 style="margin-top:12px">Context, not a blueprint</h3><p>Cluster-scale ZLD systems are not automatically affordable or suitable for a small Belagavi unit. AquaDye proposes a lower-complexity starting point for study—not a replacement for applicable permissions or standards.</p></article></div><p class="small-muted" style="margin-top:18px">Read the cited court record and reporting on the <a href="team.html#sources">Team & sources page</a>. Exact scope and wording differ among reports; consult the primary record for legal details.</p></section><section class="section"><div class="section-heading"><div class="eyebrow">Groundwork before design</div><h2>Start by understanding the unit</h2></div><div class="cards">' + card("01 · Map the process", "Walk through the work area with permission; record process steps, wash stages, drain routes, available space and operating schedule.") + card("02 · Measure water", "Record batch and daily water use by stage with the unit’s consent. Separate observations from estimates.") + card("03 · Characterize samples", "Arrange qualified lab testing for pH, colour, COD, TDS and suspended solids; follow safe sampling and handling.") + card("04 · Learn the constraints", "Ask about current disposal, chemical handling, worker training, power, budget, maintenance and local permissions.") + card("05 · Validate with trials", "Use bench jar tests and expert review before choosing chemistry, sizing equipment or advising reuse.") + '</div></section><section class="section"><div class="section-heading"><div class="eyebrow">Photo gallery</div><h2>Visual references from the project assets</h2></div><div class="gallery"><figure><img src="assets/yarn.jpg" alt="Loose yarn skeins in red, yellow, white, and dark colours" loading="lazy"><figcaption><strong>Yarn strands</strong>Loose strands in several colours and shades.</figcaption></figure><figure><img src="assets/dyevat.jpg" alt="A vat with steam rising inside a textile workshop" loading="lazy"><figcaption><strong>Workshop and vat</strong>Steam rises from a large vat; workers and textiles are also visible.</figcaption></figure><figure><img src="assets/introduction.jpg" alt="An infographic describing dye wastewater concerns" loading="lazy"><figcaption><strong>Project infographic</strong>Supplied presentation graphic outlining the project’s problem statement; not a site photograph.</figcaption></figure></div></section></main>');
  }
  function renderSolution() {
    const steps = [
      ["Equalization", "Buffer variable flows and mix incoming wastewater to reduce sudden changes in flow and concentration. Tank sizing and mixing need site data."],
      ["pH + coagulation", "Measure pH, then adjust only under an approved operating procedure. Jar tests are needed to select coagulant, dose and safe chemical handling."],
      ["Flocculation + settling", "Gentle mixing encourages particles to form settleable flocs. Collected sludge requires characterization and authorized handling."],
      ["Sand + carbon filter", "A proposed polishing stage for suspended matter and residual colour. Media selection, replacement and actual performance require testing."],
      ["Treated water tank", "Hold treated water for inspection and approved reuse. Do not reuse until suitability is confirmed for the intended process."]
    ];
    const stepButtons = steps.map(function (item, index) {
      return '<button type="button" class="step-button" data-step="' + index + '" aria-expanded="' + (index === 0 ? "true" : "false") + '"><span class="step-number">' + (index + 1) + '</span><strong>' + item[0] + '</strong><span>Tap for details</span></button>';
    }).join("");
    layout('<main class="page-shell">' + intro("The proposal", "A simple train. Clear checks at every stage.", "A conceptual five-step sequence for low-complexity treatment. Each stage below is clickable. Process selection and equipment sizing require field measurements, bench testing and qualified review.") + '<section class="section"><div class="section-heading"><div class="eyebrow">Click through the train</div><h2>From variable inflow to a reuse decision</h2><p>Sequence is conceptual; it is not a validated plant design or guarantee of removal.</p></div><div class="step-grid">' + stepButtons + '</div><div id="step-detail" class="card step-detail" aria-live="polite"></div></section><section class="section split"><div><div class="eyebrow">Keep the loop accountable</div><h2>Reuse only after checking suitability</h2><p>Reuse may be considered for a defined rinse or wash stage only after treatment quality is measured and confirmed suitable. Track the water sent to treatment, the treated volume and the volume reused. Do not route water to a dye bath without process trials and expert approval.</p><div class="note">The dissolved salts may remain after the proposed steps. This train is not claimed to remove salts, meet a discharge standard or make water safe for every reuse.</div></div><div class="reuse-loop" aria-label="Reuse process loop"><span>Dyeing & rinse</span><span class="arrow">→</span><span>Collect & treat</span><span class="arrow">→</span><span>Test & review</span><span class="arrow">→</span><span>Approved reuse</span></div></section><section class="section"><div class="section-heading"><div class="eyebrow">Design constraints</div><h2>What the concept must work around</h2></div><div class="table-wrap"><table><thead><tr><th>Constraint to investigate</th><th>Possible response to test</th><th>Validation needed</th></tr></thead><tbody><tr><td>Limited capital and space</td><td>Modular tanks and phased installation</td><td>Measure footprint, costs and unit-specific flow</td></tr><tr><td>Limited operator time</td><td>Short checks, clear labels and simple records</td><td>Co-design and usability test with operators</td></tr><tr><td>Variable batches</td><td>Equalization before treatment</td><td>Log actual peak and average flows</td></tr><tr><td>Changing dye recipes</td><td>Bench jar tests for each representative wastewater</td><td>Qualified laboratory analysis</td></tr><tr><td>Sludge and used media</td><td>Plan safe storage and authorized disposal</td><td>Characterize residue; confirm local requirements</td></tr><tr><td>Reuse quality</td><td>Test the outlet against the intended process use</td><td>Trial with process owner and qualified reviewer</td></tr></tbody></table></div></section><section class="section"><div class="section-heading"><div class="eyebrow">Draft project roadmap</div><h2>12 weeks to a better-informed pilot plan</h2><p>Proposed activities only; schedule and permissions need confirmation.</p></div><div class="roadmap"><div class="week"><b>WEEKS 1–3 · DISCOVER</b><strong>Groundwork</strong><p>Stakeholder discussions, process map, water-use observations and consent.</p></div><div class="week"><b>WEEKS 4–6 · CHARACTERIZE</b><strong>Baseline</strong><p>Sampling plan, lab coordination, flow and variability review.</p></div><div class="week"><b>WEEKS 7–9 · TEST</b><strong>Bench work</strong><p>Jar tests, filter-media trials, preliminary layout and operator feedback.</p></div><div class="week"><b>WEEKS 10–12 · REVIEW</b><strong>Pilot proposal</strong><p>Safety, residue route, costs, intended reuse tests and go/no-go review.</p></div></div></section></main>');
    function showStep(index) {
      document.querySelectorAll("[data-step]").forEach(function (button) {
        button.setAttribute("aria-expanded", String(Number(button.dataset.step) === index));
      });
      const item = steps[index];
      document.getElementById("step-detail").innerHTML = '<div class="eyebrow">Stage ' + (index + 1) + '</div><h3>' + item[0] + '</h3><p>' + item[1] + "</p>";
    }
    document.querySelectorAll("[data-step]").forEach(function (button) {
      button.addEventListener("click", function () { showStep(Number(button.dataset.step)); });
    });
    showStep(0);
  }
  function renderTeam() {
    layout('<main class="page-shell">' + intro("Project team", "New Addict", "A college project exploring a practical, low-cost first step for wastewater treatment and reuse in small yarn dyeing units around Belagavi.") + '<section class="section"><div class="section-heading"><div class="eyebrow">Jain College of Engineering and Research</div><h2>Meet the team</h2></div><div class="cards"><article class="card team-card"><div class="avatar">KD</div><h3>Khushi Desai</h3><p class="small-muted">Team New Addict</p></article><article class="card team-card"><div class="avatar">TB</div><h3>Triveni Biradar</h3><p class="small-muted">Team New Addict</p></article><article class="card team-card"><div class="avatar">VB</div><h3>Varsha B</h3><p class="small-muted">Team New Addict</p></article></div><p style="margin-top:20px">Jain College of Engineering and Research · Belagavi</p></section><section class="section" id="sources"><div class="section-heading"><div class="eyebrow">Research notes</div><h2>Sources & image credits</h2><p>References below support the historical Tiruppur context. Open and verify source wording before quoting in a formal submission.</p></div><div class="card"><h3>Tiruppur court and ZLD context</h3><ul class="source-list"><li><strong>Madras High Court case record:</strong> <em>Noyyal River Ayacutdars Protection Association v. Government of Tamil Nadu</em> and connected proceedings. Search the case title on <a href="https://indiankanoon.org/search/?formInput=Noyyal%20River%20Ayacutdars%20Protection%20Association%20Tiruppur%20dyeing" target="_blank" rel="noopener noreferrer">Indian Kanoon</a> for accessible judgments/orders; the 2011 closure history is discussed in the case record.</li><li><strong>Down To Earth:</strong> Coverage of Tiruppur dyeing units, pollution control and zero-liquid-discharge plants. <a href="https://www.downtoearth.org.in/search?search=Tirupur%20dyeing%20ZLD" target="_blank" rel="noopener noreferrer">Search Down To Earth’s archive for Tirupur dyeing/ZLD reporting</a>.</li><li><strong>The Better India:</strong> Background reporting on Tiruppur’s textile pollution and treatment response. <a href="https://www.thebetterindia.com/?s=Tiruppur+ZLD" target="_blank" rel="noopener noreferrer">Search The Better India archive</a>.</li><li><strong>Parliament of India (Lok Sabha Secretariat):</strong> Official parliamentary documents on textile effluent treatment/ZLD are available through <a href="https://eparlib.nic.in/" target="_blank" rel="noopener noreferrer">eParlib</a>. Search “Tirupur” and “zero liquid discharge”.</li></ul><p class="small-muted">This page summarizes a complex legal and operational history. Court directions and reported plant restart dates should be checked against primary documents and dated reporting before formal citation.</p></div><div class="card" style="margin-top:18px"><h3>Photo credits and permissions</h3><ul class="credit-list"><li><strong>assets/dyevat.jpg</strong> and <strong>assets/cover.jpg</strong>: supplied project assets; the visible watermark in the workshop image reads “@dlmascardoso”. Confirm the original photographer, source, permission and required attribution before public or commercial reuse. The photo is illustrative and not identified as a Belagavi site.</li><li><strong>assets/yarn.jpg</strong>: supplied project asset showing yarn strands. The photographer/source and license were not included in the workspace; add the original credit and verify permission before publishing.</li><li><strong>assets/introduction.jpg</strong> and <strong>assets/methodology.jpg</strong>: project infographic images supplied with the project files. Credit the original creator if they were adapted from another source.</li><li><strong>assets/cover.jpg</strong>, <strong>assets/introduction.jpg</strong>, and <strong>assets/methodology.jpg</strong> contain baked-in text/graphics. Use the original editable source if changes to that content are needed.</li></ul></div></section></main>');
  }
  function renderUser() {
    const session = getSession() || { name: "Guest", unit: "Demo unit" };
    const checklistItems = ["Check that collection and equalization tanks are intact and have no visible overflow.", "Record incoming batch volume and unit/batch identifier.", "Measure and record pH using the project’s approved procedure.", "Check dosing labels, PPE and chemical containers before handling.", "Inspect settling, filter and treated-water tank; note any unusual colour or blockage."];
    const checklist = readJSON("aquadye-checklist-" + new Date().toISOString().slice(0, 10), []);
    layout('<main class="page-shell">' + intro("Operator portal", "A clear record starts with a careful check.", "Use the calculator only as a placeholder demonstration. Follow your unit’s approved procedure and qualified advice; the illustrative numbers are not a chemical dosing recommendation.") + '<div class="sample-banner"><span><strong>Sample data is labelled.</strong> Demo records are examples, not site measurements.</span><button class="button small coral" type="button" data-action="remove-samples">Remove sample data</button></div><section class="section split"><article class="card"><div class="eyebrow">Illustrative calculator</div><h2>Estimate a placeholder dose</h2><p class="small-muted">Calculation: litres × management base dose (mg/L) × colour factor ÷ 1,000 = grams. The base dose starts at a placeholder value and can be changed by management.</p><div class="form-grid"><div class="field"><label for="dose-litres">Wastewater volume (L)</label><input id="dose-litres" type="number" min="0" step="any" value="100"></div><div class="field"><label for="dose-colour">Colour category</label><select id="dose-colour"><option value="0.8">Pale — illustrative ×0.8</option><option value="1" selected>Medium — illustrative ×1.0</option><option value="1.4">Deep — illustrative ×1.4</option></select></div></div><div class="notice" style="margin-top:16px"><strong>Illustrative output:</strong> <span id="dose-result" aria-live="polite">—</span><br><span class="small-muted">Placeholder base dose: <span id="base-dose-display">—</span> mg/L. Use jar tests and qualified review before any real-world dosing.</span></div></article><article class="card"><div class="eyebrow">Daily routine</div><h2>Five-point checklist</h2><p class="small-muted">This list is a project aid, not a substitute for site SOPs, safety training or regulatory requirements.</p><div class="check-list">' + checklistItems.map(function (item, index) {
      return '<label class="check-item"><input type="checkbox" data-check="' + index + '"' + (checklist.indexOf(index) !== -1 ? " checked" : "") + "><span>" + item + "</span></label>";
    }).join("") + '</div><p id="checklist-status" class="form-message" role="status"></p></article></section><section class="section"><div class="section-heading"><div class="eyebrow">Shift record</div><h2>Log a treatment batch</h2><p>Enter observed readings. The portal does not verify measurements or certify water quality.</p></div><form id="batch-form" class="card"><div class="form-grid"><div class="field"><label for="log-unit">Unit</label><input id="log-unit" name="unit" required maxlength="80" value="' + escapeHTML(session.unit || "") + '"></div><div class="field"><label for="log-batch">Batch ID</label><input id="log-batch" name="batch" required maxlength="50" placeholder="e.g. B-014"></div><div class="field"><label for="log-litres">Inflow volume (L)</label><input id="log-litres" name="litres" type="number" min="0.1" step="any" required></div><div class="field"><label for="log-colour">Colour category</label><select id="log-colour" name="colour"><option>Pale</option><option selected>Medium</option><option>Deep</option></select></div><div class="field"><label for="log-ph">Measured pH</label><input id="log-ph" name="ph" type="number" min="0" max="14" step="0.1" required></div><div class="field"><label for="log-reuse">Volume reused (L)</label><input id="log-reuse" name="reuse" type="number" min="0" step="any" value="0" required></div><div class="field"><label for="log-reduction">Measured colour reduction (%)</label><input id="log-reduction" name="reduction" type="number" min="0" max="100" step="any" placeholder="Optional observed value"></div><div class="field"><label for="log-sludge">Sludge recorded (kg)</label><input id="log-sludge" name="sludge" type="number" min="0" step="any" value="0" required></div></div><div class="form-actions"><button class="button" type="submit">Save batch record</button></div><p id="batch-message" class="form-message" role="status"></p></form></section><section class="section"><div class="section-heading"><div class="eyebrow">Your records</div><h2>Batch log</h2></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Unit / batch</th><th>Volume (L)</th><th>pH</th><th>Reused (L)</th><th>Colour reduction</th><th>Sludge (kg)</th></tr></thead><tbody id="operator-logs"></tbody></table></div><div class="form-actions"><button type="button" class="button small" data-action="export-operator">Export CSV</button></div></section></main>');
    const limitSettings = settings();
    document.getElementById("base-dose-display").textContent = Number(limitSettings.baseDose).toLocaleString();
    function updateDose() {
      const litres = Number(document.getElementById("dose-litres").value);
      const factor = Number(document.getElementById("dose-colour").value);
      const result = litres > 0 ? litres * Number(limitSettings.baseDose) * factor / 1000 : NaN;
      document.getElementById("dose-result").textContent = Number.isFinite(result) ? result.toFixed(2) + " g" : "Enter a volume greater than zero.";
    }
    document.getElementById("dose-litres").addEventListener("input", updateDose);
    document.getElementById("dose-colour").addEventListener("change", updateDose);
    updateDose();
    function saveChecks() {
      const selected = Array.from(document.querySelectorAll("[data-check]:checked")).map(function (input) { return Number(input.dataset.check); });
      writeJSON("aquadye-checklist-" + new Date().toISOString().slice(0, 10), selected);
      const status = document.getElementById("checklist-status");
      status.textContent = selected.length === checklistItems.length ? "All five checks marked complete for today." : selected.length + " of " + checklistItems.length + " checks completed.";
    }
    document.querySelectorAll("[data-check]").forEach(function (input) { input.addEventListener("change", saveChecks); });
    saveChecks();
    function renderOperatorLogs() {
      const tbody = document.getElementById("operator-logs");
      const currentLogs = logs().filter(function (log) { return log.operator === session.name || log.sample; });
      if (!currentLogs.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty">No records yet. Add a batch above.</td></tr>';
        return;
      }
      tbody.innerHTML = currentLogs.map(function (log) {
        return "<tr><td>" + escapeHTML(log.date) + (log.sample ? ' <span class="pill sample">sample</span>' : "") + "</td><td>" + escapeHTML(log.unit) + " / " + escapeHTML(log.batch) + "</td><td>" + escapeHTML(log.litres) + "</td><td>" + escapeHTML(log.ph) + "</td><td>" + escapeHTML(log.reuse) + "</td><td>" + (log.reduction == null || log.reduction === "" ? "—" : escapeHTML(log.reduction) + "%") + "</td><td>" + escapeHTML(log.sludge) + "</td></tr>";
      }).join("");
    }
    renderOperatorLogs();
    document.getElementById("batch-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const record = {
        id: "log-" + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        unit: String(data.get("unit")).trim(),
        batch: String(data.get("batch")).trim(),
        operator: session.name,
        litres: Number(data.get("litres")),
        colour: String(data.get("colour")),
        ph: Number(data.get("ph")),
        reuse: Number(data.get("reuse")),
        reduction: data.get("reduction") === "" ? null : Number(data.get("reduction")),
        sludge: Number(data.get("sludge")),
        sample: false
      };
      if (!record.unit || !record.batch || !Number.isFinite(record.litres) || record.litres <= 0 || !Number.isFinite(record.ph) || record.ph < 0 || record.ph > 14 || !Number.isFinite(record.reuse) || record.reuse < 0 || record.reuse > record.litres || (record.reduction !== null && (record.reduction < 0 || record.reduction > 100)) || !Number.isFinite(record.sludge) || record.sludge < 0) {
        document.getElementById("batch-message").textContent = "Check your entries. Volumes and sludge must be non-negative, reused volume cannot exceed inflow, and pH must be 0–14.";
        return;
      }
      const current = getLogs();
      const saved = current === null ? seededLogs() : current;
      saved.unshift(record);
      writeJSON(keys.logs, saved);
      document.getElementById("batch-message").textContent = "Batch record saved in this browser.";
      event.currentTarget.reset();
      document.getElementById("log-unit").value = session.unit || "";
      renderOperatorLogs();
    });
  }
  function formatNumber(value, decimals) {
    return Number(value).toLocaleString(undefined, { maximumFractionDigits: decimals == null ? 1 : decimals });
  }
  function csvCell(value) {
    const text = String(value == null ? "" : value);
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function exportCSV(records, filename) {
    const columns = ["date", "unit", "batch", "operator", "litres", "colour", "ph", "reuse", "reduction", "sludge", "sample"];
    const csv = [columns.join(",")].concat(records.map(function (record) {
      return columns.map(function (column) { return csvCell(record[column]); }).join(",");
    })).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
  function svgBarChart(records) {
    const recent = records.slice(0, 7).reverse();
    const max = Math.max(1, ...recent.map(function (record) { return Number(record.litres) || 0; }));
    const bars = recent.map(function (record, index) {
      const barHeight = (Number(record.litres) || 0) / max * 126;
      const x = 56 + index * 67;
      return '<rect x="' + x + '" y="' + (155 - barHeight) + '" width="35" height="' + barHeight + '" rx="5" fill="#1b998b"><title>' + escapeHTML(record.date) + ": " + escapeHTML(record.litres) + ' L</title></rect><text x="' + (x + 17) + '" y="176" text-anchor="middle" font-size="9" fill="#607377">' + escapeHTML(String(record.date || "").slice(5)) + "</text>";
    }).join("");
    return '<svg viewBox="0 0 540 205" role="img" aria-label="Bar chart of recorded inflow volume in recent batches"><line x1="42" y1="155" x2="520" y2="155" stroke="#cad9d5"/><text x="12" y="24" font-size="10" fill="#607377">L</text>' + bars + '<text x="275" y="198" text-anchor="middle" font-size="10" fill="#607377">Recent batch records (up to 7)</text></svg>';
  }
  function svgPHChart(records, limits) {
    const recent = records.slice(0, 7).reverse();
    const x0 = 55;
    const xStep = recent.length > 1 ? 440 / (recent.length - 1) : 0;
    const yFor = function (ph) { return 158 - Math.max(0, Math.min(14, Number(ph) || 0)) * 9; };
    const points = recent.map(function (record, index) { return (x0 + index * xStep) + "," + yFor(record.ph); }).join(" ");
    const marks = recent.map(function (record, index) {
      const x = x0 + index * xStep;
      const outside = Number(record.ph) < Number(limits.phMin) || Number(record.ph) > Number(limits.phMax);
      return '<circle cx="' + x + '" cy="' + yFor(record.ph) + '" r="5" fill="' + (outside ? "#e4572e" : "#1b998b") + '"><title>' + escapeHTML(record.date) + ": pH " + escapeHTML(record.ph) + (outside ? ", outside current placeholder limits" : "") + '</title></circle><text x="' + x + '" y="176" text-anchor="middle" font-size="9" fill="#607377">' + escapeHTML(String(record.date || "").slice(5)) + "</text>";
    }).join("");
    const minY = yFor(limits.phMin);
    const maxY = yFor(limits.phMax);
    return '<svg viewBox="0 0 540 205" role="img" aria-label="Line chart of recorded pH readings; coral points are outside current editable placeholders"><line x1="42" y1="32" x2="520" y2="32" stroke="#edf2f0"/><line x1="42" y1="95" x2="520" y2="95" stroke="#edf2f0"/><line x1="42" y1="158" x2="520" y2="158" stroke="#cad9d5"/><line x1="42" y1="' + minY + '" x2="520" y2="' + minY + '" stroke="#e4572e" stroke-dasharray="5 5"/><line x1="42" y1="' + maxY + '" x2="520" y2="' + maxY + '" stroke="#e4572e" stroke-dasharray="5 5"/><text x="8" y="36" font-size="10" fill="#607377">14</text><text x="17" y="99" font-size="10" fill="#607377">7</text><text x="17" y="161" font-size="10" fill="#607377">0</text>' + (recent.length > 1 ? '<polyline points="' + points + '" fill="none" stroke="#1b998b" stroke-width="2.5"/>' : "") + marks + '<text x="275" y="198" text-anchor="middle" font-size="10" fill="#607377">Dashed lines = editable placeholder limits (' + escapeHTML(limits.phMin) + "–" + escapeHTML(limits.phMax) + ")</text></svg>";
  }
  function renderAdmin() {
    const session = getSession();
    const limits = settings();
    const allLogs = logs();
    const filteredRecords = allLogs;
    const totalLitres = filteredRecords.reduce(function (sum, record) { return sum + (Number(record.litres) || 0); }, 0);
    const totalReuse = filteredRecords.reduce(function (sum, record) { return sum + (Number(record.reuse) || 0); }, 0);
    const reductions = filteredRecords.filter(function (record) { return record.reduction != null && record.reduction !== ""; });
    const avgReduction = reductions.length ? reductions.reduce(function (sum, record) { return sum + Number(record.reduction); }, 0) / reductions.length : null;
    const sludge = filteredRecords.reduce(function (sum, record) { return sum + (Number(record.sludge) || 0); }, 0);
    const violations = filteredRecords.filter(function (record) { return Number(record.ph) < Number(limits.phMin) || Number(record.ph) > Number(limits.phMax); }).length;
    const reuseRate = totalLitres ? totalReuse / totalLitres * 100 : null;
    const users = readJSON(keys.users, []);
    const uniqueOperators = Array.from(new Set(users.map(function (user) { return user.name; }).concat(filteredRecords.map(function (record) { return record.operator; }).filter(Boolean))));
    layout('<main class="page-shell">' + intro("Management portal", "Track the record—not a promise.", "All displayed figures are calculated from browser demo logs, including clearly marked sample entries. pH limits and base dose below are editable placeholders, not regulatory limits or tested recommendations.") + '<section class="section"><div class="sample-banner"><span><strong>Sample records are included for demonstration.</strong> Remove them to see only records entered in this browser.</span><button class="button small coral" type="button" data-action="remove-samples">Remove sample data</button></div><div class="kpi-grid" style="margin-top:16px"><div class="kpi"><b>' + formatNumber(totalLitres, 1) + '</b><span>Litres treated (logged)</span></div><div class="kpi"><b>' + (reuseRate === null ? "—" : formatNumber(reuseRate, 1) + "%") + '</b><span>Reuse share of logged inflow</span></div><div class="kpi"><b>' + (avgReduction === null ? "—" : formatNumber(avgReduction, 1) + "%") + '</b><span>Average recorded colour reduction</span></div><div class="kpi"><b>' + formatNumber(sludge, 1) + '</b><span>Sludge recorded (kg)</span></div><div class="kpi"><b>' + violations + '</b><span>pH flags vs placeholders</span></div></div><p class="small-muted" style="margin-top:10px">KPIs are computed from sample and user-entered records together until sample entries are removed. A blank dash means no value was recorded.</p></section><section class="section"><div class="section-heading"><div class="eyebrow">Activity charts</div><h2>Batch readings in this browser</h2></div><div class="chart-grid"><article class="card chart-card"><h3>Recorded inflow</h3>' + svgBarChart(filteredRecords) + '</article><article class="card chart-card"><h3>Recorded pH</h3>' + svgPHChart(filteredRecords, limits) + '</article></div></section><section class="section split"><article class="card"><div class="eyebrow">Editable demo settings</div><h2>Set local placeholders</h2><p class="small-muted">Changes are stored only in this browser. Confirm suitable operational values with qualified technical staff; no regulatory limits are asserted.</p><form id="settings-form" class="form-grid"><div class="field"><label for="ph-min">pH lower placeholder</label><input id="ph-min" name="phMin" type="number" min="0" max="14" step="0.1" value="' + escapeHTML(limits.phMin) + '"></div><div class="field"><label for="ph-max">pH upper placeholder</label><input id="ph-max" name="phMax" type="number" min="0" max="14" step="0.1" value="' + escapeHTML(limits.phMax) + '"></div><div class="field full"><label for="base-dose">Base dose placeholder (mg/L)</label><input id="base-dose" name="baseDose" type="number" min="0" step="any" value="' + escapeHTML(limits.baseDose) + '"><small>Used by the operator calculator only; not a treatment recommendation.</small></div><div class="form-actions field full"><button class="button small" type="submit">Save placeholders</button></div><p class="form-message field full" id="settings-message" role="status"></p></form></article><article class="card"><div class="eyebrow">Local accounts</div><h2>Operator list</h2><p class="small-muted">Accounts created by operator sign-up on this browser. Demo log names may also appear below.</p><ul id="operator-list">' + (uniqueOperators.length ? uniqueOperators.map(function (name) { return "<li>" + escapeHTML(name) + "</li>"; }).join("") : "<li>No operators have signed up in this browser.</li>") + '</ul><p class="small-muted">This list is local to this browser and is not an authenticated user directory.</p></article></section><section class="section"><div class="section-heading"><div class="eyebrow">Batch records</div><h2>All logs</h2></div><div class="field inline-filter"><label for="unit-filter">Filter by unit</label><select id="unit-filter"><option value="">All units</option>' + Array.from(new Set(filteredRecords.map(function (record) { return record.unit; }))).map(function (unit) { return '<option value="' + escapeHTML(unit) + '">' + escapeHTML(unit) + "</option>"; }).join("") + '</select></div><div class="table-wrap" style="margin-top:14px"><table><thead><tr><th>Date</th><th>Unit / batch</th><th>Operator</th><th>Inflow (L)</th><th>pH</th><th>Reuse (L)</th><th>Colour reduction</th><th>Sludge (kg)</th><th>Record status</th></tr></thead><tbody id="admin-logs"></tbody></table></div><div class="form-actions"><button type="button" class="button small" data-action="export-admin">Export CSV</button></div></section></main>');
    const currentSession = session;
    document.getElementById("settings-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const next = { phMin: Number(formData.get("phMin")), phMax: Number(formData.get("phMax")), baseDose: Number(formData.get("baseDose")) };
      if (!Number.isFinite(next.phMin) || !Number.isFinite(next.phMax) || next.phMin < 0 || next.phMax > 14 || next.phMin >= next.phMax || !Number.isFinite(next.baseDose) || next.baseDose < 0) {
        document.getElementById("settings-message").textContent = "Enter pH placeholders from 0 to 14, with lower less than upper, and a non-negative base dose.";
        return;
      }
      writeJSON(keys.settings, next);
      document.getElementById("settings-message").textContent = "Placeholder settings saved in this browser. Refreshing dashboard.";
      window.setTimeout(function () { window.location.reload(); }, 500);
    });
    function renderRows() {
      const unit = document.getElementById("unit-filter").value;
      const visibleLogs = allLogs.filter(function (record) { return !unit || record.unit === unit; });
      const tbody = document.getElementById("admin-logs");
      if (!visibleLogs.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty">No matching records.</td></tr>';
        return;
      }
      tbody.innerHTML = visibleLogs.map(function (record) {
        const flagged = Number(record.ph) < Number(limits.phMin) || Number(record.ph) > Number(limits.phMax);
        return "<tr><td>" + escapeHTML(record.date) + "</td><td>" + escapeHTML(record.unit) + " / " + escapeHTML(record.batch) + "</td><td>" + escapeHTML(record.operator) + "</td><td>" + escapeHTML(record.litres) + "</td><td>" + escapeHTML(record.ph) + (flagged ? ' <span class="pill sample">Check pH</span>' : "") + "</td><td>" + escapeHTML(record.reuse) + "</td><td>" + (record.reduction == null || record.reduction === "" ? "—" : escapeHTML(record.reduction) + "%") + "</td><td>" + escapeHTML(record.sludge) + "</td><td>" + (record.sample ? '<span class="pill sample">sample</span>' : '<span class="pill">operator entry</span>') + "</td></tr>";
      }).join("");
    }
    document.getElementById("unit-filter").addEventListener("change", renderRows);
    renderRows();
    app.addEventListener("click", function onAdminExport(event) {
      if (event.target.closest('[data-action="export-admin"]')) {
        exportCSV(allLogs.filter(function (record) {
          const selectedUnit = document.getElementById("unit-filter").value;
          return !selectedUnit || record.unit === selectedUnit;
        }), "aquadye-management-logs.csv");
        app.removeEventListener("click", onAdminExport);
      }
    });
  }
  function bindCommon() {
    if (commonBound) return;
    commonBound = true;
    app.addEventListener("click", function (event) {
      const toggle = event.target.closest(".menu-toggle");
      if (toggle) {
        const links = document.querySelector(".nav-links");
        if (links) {
          const open = links.classList.toggle("open");
          toggle.setAttribute("aria-expanded", String(open));
        }
      }
      const action = event.target.closest("[data-action]");
      if (!action) return;
      if (action.dataset.action === "logout") {
        localStorage.removeItem(keys.session);
        navigate("login");
      }
      if (action.dataset.action === "remove-samples") {
        localStorage.setItem(keys.sampleRemoved, "true");
        const existing = getLogs();
        if (existing !== null) writeJSON(keys.logs, existing.filter(function (record) { return !record.sample; }));
        window.location.reload();
      }
      if (action.dataset.action === "export-operator") {
        const session = getSession() || { name: "Guest" };
        const records = logs().filter(function (record) { return record.operator === session.name || record.sample; });
        exportCSV(records, "aquadye-operator-logs.csv");
      }
    });
  }
  function renderCurrentPage() {
    if (page === "login") {
      renderLogin();
      return;
    }
    const currentSession = getSession();
    if (!currentSession) {
      navigate("login");
      return;
    }
    if (page === "admin" && currentSession.role !== "management") {
      layout('<main class="page-shell">' + intro("Management portal", "Management sign-in required.", "This page is available in the management demo tab. There is no secure access control in a browser-only project.") + '<a class="button" href="index.html">Sign in as management</a></main>');
      return;
    }
    if (page === "home") renderHome();
    else if (page === "problem") renderProblem();
    else if (page === "solution") renderSolution();
    else if (page === "team") renderTeam();
    else if (page === "user") renderUser();
    else if (page === "admin") renderAdmin();
    else navigate("home");
  }
  app.addEventListener("click", function (event) {
    if (!standalone || event.defaultPrevented) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank") return;
    const href = link.getAttribute("href");
    const match = /^(index|home|problem|solution|team|user|admin)\.html(?:#.*)?$/.exec(href);
    if (!match) return;
    event.preventDefault();
    navigate(match[1] === "index" ? "login" : match[1]);
    const hashIndex = href.indexOf("#");
    if (hashIndex >= 0) window.setTimeout(function () {
      const target = document.getElementById(href.slice(hashIndex + 1));
      if (target) target.scrollIntoView();
    }, 0);
  });
  renderCurrentPage();
}());
