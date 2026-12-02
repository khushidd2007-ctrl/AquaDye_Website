# AquaDye

A responsive college-project website proposing a low-cost wastewater treatment and reuse system for small yarn dyeing units in Belagavi.

**Team New Addict:** Khushi Desai, Triveni Biradar and Varsha B  
**Institution:** Jain College of Engineering and Research, Belagavi

## Open the website

- **Multi-page version:** Open `index.html` first, or use VS Code Live Server. No frameworks, package installation or build step are needed.
- **Single-file version:** Open `AquaDye-standalone.html` directly in a modern browser. It contains the site code and project images in one file.
- **ZIP:** `AquaDye-Website.zip` contains the complete project, including the standalone version, source files, images and project presentation.

The multi-page site uses `style.css` and `app.js`; keep them beside the HTML pages. The supplied images and presentation are in `assets/`.

## Browser-only demo

The login is a front-end demonstration, not authentication. Operator accounts, demo session state, editable settings and treatment records are stored in the browser's `localStorage`; they are not sent to a server. No real passwords or sensitive information should be entered. Any display name can be used for the demo sign-in.

Some portal records are deliberately seeded and labelled **sample**. The operator and management pages provide a **Remove sample data** button. Clearing site data in the browser also resets local accounts, settings and records.

The dosing value and pH bounds are placeholders, editable from the management page. They are not regulatory limits, dosing recommendations or validated process parameters. Confirm all operating values, chemical handling and water reuse decisions with qualified technical staff, lab tests and relevant authorities. The site does not claim measured treatment performance.

## Sources and image credits

The Team & Sources page links to the Madras High Court case record search for *Noyyal River Ayacutdars Protection Association v. Government of Tamil Nadu*, Down To Earth and The Better India archives, and the Parliament of India's eParlib portal. Verify the primary court orders and dated reporting before using the Tiruppur history in a formal report.

Project image files were supplied with the website. `dyevat.jpg` visibly includes the watermark `@dlmascardoso`; confirm the original creator, source and reuse permission before public or commercial use. Source/license details were not included for `yarn.jpg`. The supplied `cover.jpg`, `introduction.jpg` and `methodology.jpg` contain project graphics; confirm the original creator's credit if any were adapted. The gallery captions describe visible details only and do not claim that the workshop is in Belagavi.

## Pages

- `index.html` — operator/management demo tabs, operator sign-up and continue link
- `home.html` — project overview, navigation cards and photo gallery
- `problem.html` — problem statement, Tiruppur context, groundwork and gallery
- `solution.html` — interactive five-step concept, constraints, reuse loop and roadmap
- `team.html` — team, source links and photo credits
- `user.html` — illustrative calculator, checklist, batch log and CSV export
- `admin.html` — KPIs, SVG charts, pH flags, filtering, CSV export and editable placeholders
