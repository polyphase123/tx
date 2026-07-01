document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. Mobile Drawer Navigation Menu
    // ==========================================
    const mobMenuBtn = document.getElementById('mobMenuBtn');
    const navLinks = document.querySelector('.nav-links');

    if (mobMenuBtn && navLinks) {
        const backdrop = document.getElementById('sidebarOverlayBackdrop');
        
        function closeDrawer() {
            navLinks.classList.remove('active');
            if (backdrop) backdrop.classList.remove('active');
            mobMenuBtn.querySelectorAll('span').forEach((el) => el.removeAttribute('style'));
        }

        mobMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            if (backdrop) backdrop.classList.toggle('active');
            if (navLinks.classList.contains('active')) {
                mobMenuBtn.querySelectorAll('span').forEach((el, index) => {
                    if (index === 0) el.style.transform = 'translateY(8px) rotate(45deg)';
                    if (index === 1) el.style.opacity = '0';
                    if (index === 2) el.style.transform = 'translateY(-8px) rotate(-45deg)';
                });
            } else {
                closeDrawer();
            }
        });

        if (backdrop) {
            backdrop.addEventListener('click', closeDrawer);
        }

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeDrawer);
        });
    }

    // ==========================================
    // 2. Scroll Progress Indicator & Back-To-Top
    // ==========================================
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTopBtn = document.getElementById('backToTopBtn');
    const circleProgressPath = document.getElementById('circleProgressPath');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progressPercent = Math.min((scrollTop / docHeight) * 100, 100);
        
        if (scrollProgress) scrollProgress.style.width = `${progressPercent}%`;

        if (backToTopBtn) {
            if (scrollTop > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }

        const offset = 264 - (progressPercent / 100) * 264; // Adjusted to match stroke-dasharray="264"
        if (circleProgressPath) {
            circleProgressPath.style.strokeDashoffset = offset;
        }
        
        highlightSidebarOnScroll();
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const sections = document.querySelectorAll('.guide-section');
    const sidebarItems = document.querySelectorAll('.sidebar-item');

    function highlightSidebarOnScroll() {
        let currentSectionId = "";
        sections.forEach(sec => {
            const secTop = sec.offsetTop;
            if (window.scrollY >= (secTop - 180)) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        if (currentSectionId) {
            sidebarItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('data-section') === currentSectionId) {
                    item.classList.add('active');
                }
            });
        }
    }

    // ==========================================
    // 3. Point-to-Point Compliance Checker
    // ==========================================
    const ptpGenCount = document.getElementById('ptpGenCount');
    const ptpSpvGroup = document.getElementById('ptpSpvGroup');
    const ptpSpvStatus = document.getElementById('ptpSpvStatus');
    const ptpPublicUse = document.getElementById('ptpPublicUse');
    const checkPtpBtn = document.getElementById('checkPtpBtn');
    const ptpResult = document.getElementById('ptpResult');

    if (ptpGenCount) {
        ptpGenCount.addEventListener('change', () => {
            if (ptpGenCount.value === 'multiple') {
                ptpSpvGroup.style.display = 'block';
            } else {
                ptpSpvGroup.style.display = 'none';
            }
        });
    }

    if (checkPtpBtn && ptpResult) {
        checkPtpBtn.addEventListener('click', () => {
            const count = ptpGenCount.value;
            const spv = ptpSpvStatus ? ptpSpvStatus.value : 'same';
            const publicUse = ptpPublicUse.value;

            let isCompliant = false;
            let title = "";
            let message = "";
            let resultClass = "";

            if (publicUse === 'yes') {
                isCompliant = false;
                title = "NON-COMPLIANT (Takeover Triggered)";
                message = "The facility connects a third-party load or serves public use. Under <strong>Article II, Section 5</strong>, this facility cannot be owned/operated by a GenCo as a Point-to-Point. Ownership must transfer to TRANSCO, and O&M must be taken over by the TNP (NGCP).";
                resultClass = "danger";
            } else if (count === 'multiple' && spv === 'diff') {
                isCompliant = false;
                title = "NON-COMPLIANT (Multi-COC Restriction)";
                message = "Under <strong>Article II, Section 4</strong>, a transmission facility utilized by multiple generating plants covered by different Certificates of Compliance (COCs) owned by different entities or separate SPVs <strong>does not</strong> qualify as a point-to-point limited facility. It must transfer to TRANSCO.";
                resultClass = "danger";
            } else if (count === 'multiple' && spv === 'same') {
                isCompliant = true;
                title = "WARNING / BORDERLINE COMPLIANCE";
                message = "Although currently owned under a single parent, sharing a point-to-point line between multiple plants with separate COCs is highly restricted. If the ERC issues separate COCs, the line ceases to be a point-to-point limited facility under Section 4 and must be transferred.";
                resultClass = "warning";
            } else {
                isCompliant = true;
                title = "COMPLIANT (Point-to-Point Eligible)";
                message = "The facility connects exactly one plant, is solely for grid connection, and does not serve public use. It complies with <strong>Section 4 of Resolution 18</strong>. Proponent may apply for authority to develop, own, and operate it.";
                resultClass = "success";
            }

            ptpResult.style.display = 'block';
            ptpResult.className = `check-result-container ${resultClass}`;
            ptpResult.innerHTML = `<h4>${title}</h4><p>${message}</p>`;
        });
    }

    // ==========================================
    // 4. ATP Eligibility Wizard
    // ==========================================
    const wizardNodes = {
        start: {
            text: "Is the project part of the DOE-approved Transmission Development Plan (TDP)?",
            options: [
                { text: "Yes, it is in the approved TDP", next: "inTdp" },
                { text: "No, it is a new line not in the TDP", next: "notInTdp" }
            ]
        },
        inTdp: {
            text: "What is the status of the project construction by the TNP (NGCP)?",
            options: [
                { text: "Construction has NOT commenced (TNP has not awarded to contractor)", next: "eligibleA" },
                { text: "Construction has started but target completion is LATER than power plant commissioning", next: "eligibleB" },
                { text: "Construction is on track to match power plant commissioning", next: "notEligibleTnp" }
            ]
        },
        notInTdp: {
            text: "Is the committed generation project crucial for energy transition targets (PEP, renewables, or grid reliability)?",
            options: [
                { text: "Yes, vital for energy transition/security/grid reliability", next: "eligibleC" },
                { text: "No, standard project without critical transition impact", next: "notEligibleTransition" }
            ]
        },
        eligibleA: {
            text: "<strong>ELIGIBLE (Case A - Delayed TNP Award)</strong><br><br>Under <strong>Section 8(a) of Resolution 18</strong>, you are eligible to finance and construct this Associated Transmission Project (ATP) because construction has not commenced, potentially delaying your generation delivery.",
            isEnd: true
        },
        eligibleB: {
            text: "<strong>ELIGIBLE (Case B - Delayed TNP Completion)</strong><br><br>Under <strong>Section 8(b) of Resolution 18</strong>, you are eligible to takeover and complete the construction of the ATP so it matches your plant commissioning date.",
            isEnd: true
        },
        eligibleC: {
            text: "<strong>ELIGIBLE (Case C - Critical Energy Transition Asset)</strong><br><br>Under <strong>Section 8(c) of Resolution 18</strong>, you are eligible to finance/construct this ATP. Prior authorization/endorsement from the DOE will act as integration into the TDP.",
            isEnd: true
        },
        notEligibleTnp: {
            text: "<strong>NOT ELIGIBLE (TNP Executing)</strong><br><br>Since the TNP (NGCP) is constructing the project on schedule, private ATP financing is not permitted under Section 8.",
            isEnd: true
        },
        notEligibleTransition: {
            text: "<strong>NOT ELIGIBLE (Non-TDP/Non-Critical)</strong><br><br>New network assets not in the TDP that do not serve critical energy transition goals are the sole responsibility of the TNP. Private financing is not authorized under DC2026-01-0001.",
            isEnd: true
        }
    };

    let currentWizardNode = "start";
    const atpWizardContainer = document.getElementById('atpWizardContainer');

    function renderWizardNode(nodeKey) {
        if (!atpWizardContainer) return;
        const node = wizardNodes[nodeKey];
        atpWizardContainer.innerHTML = "";

        const textEl = document.createElement("p");
        textEl.style.fontSize = "13px";
        textEl.style.marginBottom = "14px";
        textEl.innerHTML = node.text;
        atpWizardContainer.appendChild(textEl);

        if (node.isEnd) {
            const restartBtn = document.createElement("button");
            restartBtn.className = "btn btn-secondary";
            restartBtn.style.fontSize = "11px";
            restartBtn.textContent = "Restart Wizard";
            restartBtn.addEventListener('click', () => {
                currentWizardNode = "start";
                renderWizardNode("start");
            });
            atpWizardContainer.appendChild(restartBtn);
        } else {
            const optionsGroup = document.createElement("div");
            optionsGroup.style.display = "flex";
            optionsGroup.style.flexDirection = "column";
            optionsGroup.style.gap = "8px";

            node.options.forEach(opt => {
                const optBtn = document.createElement("button");
                optBtn.className = "btn btn-secondary";
                optBtn.style.textAlign = "left";
                optBtn.style.fontSize = "11px";
                optBtn.textContent = opt.text;
                optBtn.addEventListener('click', () => {
                    currentWizardNode = opt.next;
                    renderWizardNode(opt.next);
                });
                optionsGroup.appendChild(optBtn);
            });
            atpWizardContainer.appendChild(optionsGroup);
        }
    }

    renderWizardNode("start");

    // ==========================================
    // 5. Priority Project Planner
    // ==========================================
    const ppScheme = document.getElementById('ppScheme');
    const planPpBtn = document.getElementById('planPpBtn');
    const ppResult = document.getElementById('ppResult');

    if (planPpBtn && ppResult) {
        planPpBtn.addEventListener('click', () => {
            const scheme = ppScheme.value;
            let title = "";
            let desc = "";

            if (scheme === 'transco') {
                title = "TRANSCO Sole Financing";
                desc = "TRANSCO finances and constructs the Priority Project using its own corporate capital. Upon completion, TRANSCO turns the PP over to the TNP (NGCP). Cost recovery is filed in the TNP's next rate reset, impleading the TNP and affected GenCos as necessary parties. (Resolution 18, Section 12 & 13).";
            } else if (scheme === 'joint') {
                title = "Joint Venture (JV) Partnership";
                desc = "TRANSCO engages one or more private entities to finance and construct the PP after complying with standard competitive procurement processes. Recovered project costs are processed via the TNP's rate reset, with payment terms routed back to the financing partners. (Resolution 18, Section 13 & 15).";
            } else {
                title = "Joint GOCC / Agency Implementation";
                desc = "TRANSCO partners with another government-owned corporation or state financial institution to co-finance/build. Strict public procurement auditing applies. Cost recovery is handled in subsequent wheeling rate resets. (Resolution 18, Section 13 & 15).";
            }

            ppResult.style.display = 'block';
            ppResult.className = "check-result-container success";
            ppResult.innerHTML = `<h4>${title}</h4><p>${desc}</p>`;
        });
    }

    // ==========================================
    // 6. Milestone Date Calculator
    // ==========================================
    const plantTargetDate = document.getElementById('plantTargetDate');
    const milestoneProjType = document.getElementById('milestoneProjType');
    const calcMilestonesBtn = document.getElementById('calcMilestonesBtn');
    const milestoneResults = document.getElementById('milestoneResults');

    const msSis = document.getElementById('msSis');
    const msFs = document.getElementById('msFs');
    const msMoa = document.getElementById('msMoa');
    const msConstStart = document.getElementById('msConstStart');
    const msTesting = document.getElementById('msTesting');
    const msCod = document.getElementById('msCod');

    function formatDate(date) {
        const d = new Date(date);
        let month = '' + (d.getMonth() + 1);
        let day = '' + d.getDate();
        const year = d.getFullYear();

        if (month.length < 2) month = '0' + month;
        if (day.length < 2) day = '0' + day;

        return [month, day, year].join('/');
    }

    function addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    if (plantTargetDate) {
        plantTargetDate.value = new Date().toISOString().split('T')[0];
    }

    if (calcMilestonesBtn && milestoneResults) {
        calcMilestonesBtn.addEventListener('click', () => {
            const codDate = new Date(plantTargetDate.value);
            if (isNaN(codDate.getTime())) {
                alert("Please select a valid target commercial operation date.");
                return;
            }
            const projType = milestoneProjType.value;

            let sisOffset = -545;
            let fsOffset = -455;
            let moaOffset = -425;
            let constOffset = -365;
            let testStartOffset = -30;

            if (projType === 'ptp') {
                sisOffset = -360;
                fsOffset = -270;
                moaOffset = -240;
                constOffset = -180;
                testStartOffset = -20;
            } else if (projType === 'pp') {
                sisOffset = -600;
                fsOffset = -500;
                moaOffset = -460;
                constOffset = -400;
                testStartOffset = -45;
            }

            const sisDate = addDays(codDate, sisOffset);
            const fsDate = addDays(codDate, fsOffset);
            const moaDate = addDays(codDate, moaOffset);
            const constDate = addDays(codDate, constOffset);
            const testStartDate = addDays(codDate, testStartOffset);

            if (msSis) msSis.textContent = formatDate(sisDate);
            if (msFs) msFs.textContent = formatDate(fsDate);
            if (msMoa) msMoa.textContent = formatDate(moaDate);
            if (msConstStart) msConstStart.textContent = formatDate(constDate);
            if (msTesting) msTesting.textContent = `${formatDate(testStartDate)} - ${formatDate(codDate)}`;
            if (msCod) msCod.textContent = formatDate(codDate);

            milestoneResults.style.display = 'block';
        });
    }

    // ==========================================
    // 7. Visual Stepper
    // ==========================================
    const stepperData = [
        { title: "1. DOE Endorsement & Studies", desc: "GenCo/TRANSCO completes System Impact Study (SIS) and Facilities Study (FS). DOE issues prior authorization & endorsement." },
        { title: "2. MOA Execution", desc: "Draft and execute Memorandum of Agreement (MOA) between developer and TNP (NGCP) outlining specifications, estimated costs, and takeover terms." },
        { title: "3. ERC Prior Approval", desc: "Submit formal application to the ERC including checklists (Annex A-1 to A-6). TNP is impleaded as a necessary party." },
        { title: "4. Physical Construction", desc: "Developer constructs the facility in strict compliance with the Philippine Grid Code (PGC) and Open Access Transmission Service (OATS) rules." },
        { title: "5. Takeover & Rate Reset", desc: "Turnover commissioned asset to TNP. Ownership transfers to TRANSCO. optimized costs recovered in subsequent rate reset." }
    ];

    const projectStepper = document.getElementById('projectStepper');
    if (projectStepper) {
        stepperData.forEach((step, idx) => {
            const stepEl = document.createElement("div");
            stepEl.className = "interactive-card step-card";
            stepEl.style.padding = "10px";
            stepEl.style.borderLeft = "3px solid var(--color-accent)";
            stepEl.innerHTML = `<h5 style="margin: 0 0 4px 0; font-size:12px; font-weight:800; text-transform:uppercase;">${step.title}</h5><p style="margin:0; font-size:11px; color:var(--text-secondary); line-height:1.4;">${step.desc}</p>`;
            projectStepper.appendChild(stepEl);
        });
    }

    // ==========================================
    // 8. Interactive Checklist Tracker
    // ==========================================
    const checklists = {
        "annex-a1": [
            "Project Rationale and Project Description (stages, details)",
            "Options/Alternatives considered in lieu of the proposed project",
            "Copy of the portion of the approved TDP showing the power plant",
            "System Impact Study (SIS) & TNP Review Report",
            "Facilities Study (FS) & TNP Review Report",
            "Detailed Single Line Diagram (SLD) & drawings",
            "Detailed estimated cost of major components (Substations, Lines, Civil)",
            "Relevant dates reflecting target & actual dates (Annex A-2)",
            "Contractor name, company profile, and track record",
            "Connection Agreement, if applicable",
            "Board Resolution or Secretary Certificate approving the project",
            "Sworn Statement/Manifestation of Permit Filing (with receipts)",
            "GenCo General & Technical documents (DTI/SEC, Key officials, PGC statement)"
        ],
        "annex-a3": [
            "Copy of executed MOA between Qualified GenCo and TNP (construction, financing, takeover)",
            "Certification and Endorsement from the DOE authorizing ATP financing",
            "Certification from the Philippine Competition Commission (PCC), if applicable",
            "Project Rationale and Project Description",
            "Options/Alternatives evaluated",
            "Copy of approved TDP showing power project",
            "System Impact Study (SIS) & TNP Review Report",
            "Facilities Study (FS) & TNP Review Report",
            "Detailed Single Line Diagram (SLD), design drawings, and system map",
            "Detailed estimated cost of project components",
            "Relevant dates reflecting target and actual schedules (Annex A-4)",
            "Contractor profile and period of project implementation",
            "Board Resolution, Secretary's Certificate or Sworn Certificate approving project",
            "GenCo General & Partnership documents (SEC/DTI, Key officials)"
        ],
        "annex-a5": [
            "Copy of executed MOA between TRANSCO and TNP for the turnover of the PP",
            "Certification and Endorsement from the DOE identifying project as PP & designating TRANSCO",
            "Name/profile of third parties engaged by TRANSCO for financing/construction",
            "Relevant dates reflecting target completion dates",
            "Board Resolution, Secretary's Certificate or Sworn Certificate approving PP",
            "General Documents of engaged third parties (SEC/DTI, Key officials)"
        ],
        "annex-a6": [
            "Company Profile (Capacity & Length of lines, System Map, SLD, Substation List)",
            "Forecasting Discussion (forecasting models used, R-squared, t-stat, p-value, MAPE < 5%)",
            "Safety Assessment (Maximum Fault Current, Short Circuit Duty kAIC table)",
            "Safety Assessment (Minimum Fault Current protection settings)",
            "Capacity Assessment (Normal & N-1 contingency loading, PGC compliance)",
            "Power Quality Assessment (Bus voltage variation forecast table)",
            "Service Efficiency Assessment (deficiencies of logistics/non-network assets)",
            "Indicative Rate Impact Analysis (with sensitivity analysis)",
            "Content of Project Discussion templates (Description, Justification, Tech/Economic indices)",
            "Verified Affidavit of funds source and itemized Bill of Materials (BOM) Excel sheets"
        ]
    };

    const checklistContent = document.getElementById('checklistContent');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const checklistProgress = document.getElementById('checklistProgress');
    const checklistProgressText = document.getElementById('checklistProgressText');
    const resetChecklistBtn = document.getElementById('resetChecklistBtn');

    let currentTab = "annex-a1";

    function getCheckedKey(tab, index) {
        return `check_${tab}_${index}`;
    }

    function updateChecklistProgress() {
        if (!checklistProgress || !checklistProgressText) return;
        const items = checklists[currentTab];
        let checkedCount = 0;
        items.forEach((item, idx) => {
            const checked = localStorage.getItem(getCheckedKey(currentTab, idx)) === 'true';
            if (checked) checkedCount++;
        });

        const percent = items.length > 0 ? (checkedCount / items.length) * 100 : 0;
        checklistProgress.style.width = `${percent}%`;
        checklistProgressText.textContent = `${percent.toFixed(0)}% Completed (${checkedCount} of ${items.length} items checked)`;
    }

    function renderChecklist() {
        if (!checklistContent) return;
        checklistContent.innerHTML = "";
        const items = checklists[currentTab];

        items.forEach((itemText, idx) => {
            const itemEl = document.createElement("div");
            itemEl.style.display = "flex";
            itemEl.style.gap = "10px";
            itemEl.style.alignItems = "flex-start";
            itemEl.style.padding = "8px 10px";
            itemEl.style.background = "var(--bg-secondary)";
            itemEl.style.borderRadius = "var(--border-radius-sm)";
            itemEl.style.border = "var(--border-width) var(--border-style) var(--border-color)";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.id = `chk_${currentTab}_${idx}`;
            checkbox.style.marginTop = "4px";

            const saved = localStorage.getItem(getCheckedKey(currentTab, idx)) === 'true';
            checkbox.checked = saved;

            checkbox.addEventListener('change', (e) => {
                localStorage.setItem(getCheckedKey(currentTab, idx), e.target.checked);
                updateChecklistProgress();
            });

            const label = document.createElement("label");
            label.htmlFor = `chk_${currentTab}_${idx}`;
            label.style.fontSize = "12px";
            label.style.lineHeight = "1.4";
            label.innerHTML = `<strong>Item ${idx+1}:</strong> ${itemText}`;

            itemEl.appendChild(checkbox);
            itemEl.appendChild(label);
            checklistContent.appendChild(itemEl);
        });

        updateChecklistProgress();
    }

    if (tabBtns) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTab = btn.getAttribute('data-tab');
                renderChecklist();
            });
        });
    }

    if (resetChecklistBtn) {
        resetChecklistBtn.addEventListener('click', () => {
            const items = checklists[currentTab];
            items.forEach((item, idx) => {
                localStorage.removeItem(getCheckedKey(currentTab, idx));
            });
            renderChecklist();
        });
    }

    renderChecklist();

    // ==========================================
    // 9. BOM Cost & Takeover Estimator
    // ==========================================
    const bomComponentClass = document.getElementById('bomComponentClass');
    const bomSpecs = document.getElementById('bomSpecs');
    const bomQty = document.getElementById('bomQty');
    const bomUnitCost = document.getElementById('bomUnitCost');
    const addBomItemBtn = document.getElementById('addBomItemBtn');
    const bomTableBody = document.querySelector('#bomTable tbody');
    const totalBomCost = document.getElementById('totalBomCost');
    const bomOptRate = document.getElementById('bomOptRate');
    const optimizedTakeoverVal = document.getElementById('optimizedTakeoverVal');

    const specOptions = {
        substation: [
            { text: "Power Transformer (100 MVA)", cost: 18.5 },
            { text: "Instrument Transformer & CT/PT", cost: 2.2 },
            { text: "Protective Relaying Panels", cost: 3.5 },
            { text: "Substation Gantry Steel Structure", cost: 4.8 },
            { text: "Revenue Metering Facility & Cabinets", cost: 1.5 },
            { text: "Telecommunication & Fiber RTU", cost: 2.5 }
        ],
        line: [
            { text: "115 kV Conductor & Line Insulators (per km)", cost: 8.0 },
            { text: "Steel Lattice Towers / Poles (each)", cost: 4.5 },
            { text: "Underground Raceway Trays & Cable Vaults", cost: 6.2 }
        ],
        other: [
            { text: "Grounding Grid Materials & Copper Rods", cost: 1.8 },
            { text: "Switchyard Civil Works & Foundations", cost: 11.2 },
            { text: "Testing, Calibration & Commissioning", cost: 3.0 }
        ]
    };

    function updateSpecOptions() {
        if (!bomComponentClass || !bomSpecs) return;
        const cls = bomComponentClass.value;
        bomSpecs.innerHTML = "";
        
        specOptions[cls].forEach(opt => {
            const el = document.createElement("option");
            el.value = opt.text;
            el.dataset.cost = opt.cost;
            el.textContent = `${opt.text} - Est: PHP ${opt.cost}M`;
            bomSpecs.appendChild(el);
        });

        updateUnitCost();
    }

    function updateUnitCost() {
        if (!bomSpecs || !bomUnitCost) return;
        const selected = bomSpecs.options[bomSpecs.selectedIndex];
        if (selected) {
            bomUnitCost.value = selected.dataset.cost;
        }
    }

    if (bomComponentClass) {
        bomComponentClass.addEventListener('change', updateSpecOptions);
        updateSpecOptions();
    }
    if (bomSpecs) {
        bomSpecs.addEventListener('change', updateUnitCost);
    }

    let bomItems = [];

    function renderBomTable() {
        if (!bomTableBody) return;
        bomTableBody.innerHTML = "";
        let total = 0;

        if (bomItems.length === 0) {
            bomTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:10px; color:var(--text-muted);">No components added. Use form above to build estimate.</td></tr>`;
            if (totalBomCost) totalBomCost.textContent = "PHP 0.00 M";
            if (optimizedTakeoverVal) optimizedTakeoverVal.textContent = "PHP 0.00 M";
            return;
        }

        bomItems.forEach((item, idx) => {
            const row = document.createElement("tr");
            row.style.borderBottom = "var(--border-width) var(--border-style) var(--border-color)";
            const subtotal = item.qty * item.unitCost;
            total += subtotal;

            row.innerHTML = `
                <td style="padding:8px;">${item.name}</td>
                <td style="padding:8px;">${item.qty}</td>
                <td style="padding:8px;">PHP ${item.unitCost.toFixed(2)}M</td>
                <td style="padding:8px; font-weight:700;">PHP ${subtotal.toFixed(2)}M</td>
                <td style="padding:8px; text-align:center;"><button class="btn-del" style="background:transparent; border:none; color:var(--color-accent); font-weight:700; cursor:pointer;" data-idx="${idx}">&times;</button></td>
            `;

            bomTableBody.appendChild(row);
        });

        if (totalBomCost) totalBomCost.textContent = `PHP ${total.toFixed(2)} M`;
        
        const rate = bomOptRate ? parseFloat(bomOptRate.value) : 1.0;
        const optTotal = total * rate;
        if (optimizedTakeoverVal) optimizedTakeoverVal.textContent = `PHP ${optTotal.toFixed(2)} M`;

        // Bind delete buttons
        bomTableBody.querySelectorAll('.btn-del').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.dataset.idx);
                bomItems.splice(idx, 1);
                renderBomTable();
            });
        });
    }

    if (addBomItemBtn) {
        addBomItemBtn.addEventListener('click', () => {
            const name = bomSpecs.value;
            const qty = parseInt(bomQty.value) || 1;
            const unitCost = parseFloat(bomUnitCost.value) || 1.0;

            bomItems.push({ name, qty, unitCost });
            renderBomTable();
        });
    }

    if (bomOptRate) {
        bomOptRate.addEventListener('change', renderBomTable);
    }

    renderBomTable();

    // ==========================================
    // 10. Technical Simulator Sandbox
    // ==========================================
    const simTabBtns = document.querySelectorAll('.sim-tab-btn');
    const simPanelShortCircuit = document.getElementById('simPanelShortCircuit');
    const simPanelCapacityLoad = document.getElementById('simPanelCapacityLoad');
    const simPanelVoltageVariation = document.getElementById('simPanelVoltageVariation');
    const runTechSimBtn = document.getElementById('runTechSimBtn');
    const simResult = document.getElementById('simResult');

    // SC inputs
    const simKaicRating = document.getElementById('simKaicRating');
    const simKaicRatingVal = document.getElementById('simKaicRatingVal');
    const simFaultCurrent = document.getElementById('simFaultCurrent');
    const simFaultCurrentVal = document.getElementById('simFaultCurrentVal');

    // Capacity inputs
    const simLineMva = document.getElementById('simLineMva');
    const simNormalMw = document.getElementById('simNormalMw');
    const simN1Mw = document.getElementById('simN1Mw');

    // Voltage inputs
    const simNominalKv = document.getElementById('simNominalKv');
    const simMeasuredKv = document.getElementById('simMeasuredKv');

    let currentSimTab = "short-circuit";

    if (simKaicRating && simKaicRatingVal) {
        simKaicRating.addEventListener('input', () => {
            simKaicRatingVal.textContent = simKaicRating.value;
        });
    }
    if (simFaultCurrent && simFaultCurrentVal) {
        simFaultCurrent.addEventListener('input', () => {
            simFaultCurrentVal.textContent = simFaultCurrent.value;
        });
    }

    if (simTabBtns) {
        simTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                simTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentSimTab = btn.getAttribute('data-sim');

                if (currentSimTab === 'short-circuit') {
                    simPanelShortCircuit.style.display = 'block';
                    simPanelCapacityLoad.style.display = 'none';
                    simPanelVoltageVariation.style.display = 'none';
                } else if (currentSimTab === 'capacity-load') {
                    simPanelShortCircuit.style.display = 'none';
                    simPanelCapacityLoad.style.display = 'block';
                    simPanelVoltageVariation.style.display = 'none';
                } else {
                    simPanelShortCircuit.style.display = 'none';
                    simPanelCapacityLoad.style.display = 'none';
                    simPanelVoltageVariation.style.display = 'block';
                }
                if (simResult) simResult.style.display = 'none';
            });
        });
    }

    if (runTechSimBtn && simResult) {
        runTechSimBtn.addEventListener('click', () => {
            let status = "";
            let msg = "";
            let className = "";

            if (currentSimTab === 'short-circuit') {
                const rating = parseFloat(simKaicRating.value);
                const fault = parseFloat(simFaultCurrent.value);
                const margin = ((rating - fault) / rating) * 100;

                if (margin < 0) {
                    status = "NON-COMPLIANT (Breaker Exceeded)";
                    msg = `Breaker capacity is exceeded by ${(fault - rating).toFixed(1)} kA. Breaker will fail to isolate faults. <strong>Severe Violation of Philippine Grid Code (PGC) Chapter 4 Safety Standards</strong>!`;
                    className = "danger";
                } else if (margin < 10) {
                    status = "WARNING (Low Safety Margin)";
                    msg = `Breaker capacity of ${rating} kAIC satisfies calculated maximum fault current of ${fault} kA, but the safety margin is only <strong>${margin.toFixed(1)}%</strong> (under the recommended 10% tolerance limit). Equipment upgrade is highly recommended.`;
                    className = "warning";
                } else {
                    status = "PGC COMPLIANT (Sufficient Margin)";
                    msg = `Breaker is compliant. Protection safety margin is <strong>${margin.toFixed(1)}%</strong>. System satisfies breaker safety assessments in Annex A-6.`;
                    className = "success";
                }
            } else if (currentSimTab === 'capacity-load') {
                const cap = parseFloat(simLineMva.value) || 100;
                const normal = parseFloat(simNormalMw.value) || 0;
                const n1 = parseFloat(simN1Mw.value) || 0;

                const normalPct = (normal / cap) * 100;
                const n1Pct = (n1 / cap) * 100;

                if (normalPct > 100) {
                    status = "NON-COMPLIANT (Overloaded Line)";
                    msg = `Normal peak load of ${normal} MW exceeds the line thermal capacity of ${cap} MVA (<strong>${normalPct.toFixed(1)}% loading</strong>). Severe threat to grid stability.`;
                    className = "danger";
                } else if (n1Pct > 100) {
                    status = "NON-COMPLIANT (N-1 Contingency Violation)";
                    msg = `Normal loading of ${normalPct.toFixed(0)}% is fine, but during single contingency loss (N-1), peak loading rises to ${n1} MW (<strong>${n1Pct.toFixed(1)}% loading</strong>), exceeding the thermal limit. Violates PGC N-1 redundancy criteria.`;
                    className = "danger";
                } else if (n1Pct > 90) {
                    status = "WARNING (High Loading Contingency)";
                    msg = `Line capacity is compliant. Loading is ${normalPct.toFixed(0)}% under normal conditions and ${n1Pct.toFixed(1)}% under N-1 contingency. Highly loaded during outages.`;
                    className = "warning";
                } else {
                    status = "PGC COMPLIANT (Stable Capacity)";
                    msg = `Line capacity loading is compliant. Normal loading: ${normalPct.toFixed(0)}%, N-1 loading: ${n1Pct.toFixed(0)}%. Satisfies Capacity Assessment criteria in Annex A-6.`;
                    className = "success";
                }
            } else {
                const nominal = parseFloat(simNominalKv.value);
                const measured = parseFloat(simMeasuredKv.value) || nominal;
                const pu = measured / nominal;

                const minLimit = 0.95;
                const maxLimit = 1.05;

                if (pu < minLimit) {
                    status = "NON-COMPLIANT (Undervoltage / Collapse Risk)";
                    msg = `Measured voltage of ${measured} kV is <strong>${pu.toFixed(3)} p.u.</strong>, which falls below the Philippine Grid Code limit of 0.95 p.u. High risk of voltage collapse or transformer damage.`;
                    className = "danger";
                } else if (pu > maxLimit) {
                    status = "NON-COMPLIANT (Overvoltage / Surge Risk)";
                    msg = `Measured voltage of ${measured} kV is <strong>${pu.toFixed(3)} p.u.</strong>, which exceeds the grid limit of 1.05 p.u. High risk of electrical flashover and insulation failure.`;
                    className = "danger";
                } else {
                    status = "PGC COMPLIANT (Nominal Voltage)";
                    msg = `Measured voltage is <strong>${pu.toFixed(3)} p.u.</strong>, falling safely within the 0.95 - 1.05 p.u. regulatory compliance window.`;
                    className = "success";
                }
            }

            simResult.style.display = 'block';
            simResult.className = `check-result-container ${className}`;
            simResult.innerHTML = `<h4>${status}</h4><p>${msg}</p>`;
        });
    }

    // ==========================================
    // 11. Sworn Permit Statement Builder
    // ==========================================
    const swornRepName = document.getElementById('swornRepName');
    const swornCompany = document.getElementById('swornCompany');
    const swornPermit = document.getElementById('swornPermit');
    const swornAgency = document.getElementById('swornAgency');
    const buildSwornBtn = document.getElementById('buildSwornBtn');
    const swornResultContainer = document.getElementById('swornResultContainer');
    const swornText = document.getElementById('swornText');
    const copySwornBtn = document.getElementById('copySwornBtn');

    if (buildSwornBtn && swornResultContainer && swornText) {
        buildSwornBtn.addEventListener('click', () => {
            const rep = swornRepName.value.trim() || "[Authorized Representative]";
            const company = swornCompany.value.trim() || "[Company Name]";
            const permit = swornPermit.value.trim() || "[Permit/License Type]";
            const agency = swornAgency.value.trim() || "[Concerned Government Agency]";

            const dateStr = formatDate(new Date());

            const sworn = `REPUBLIC OF THE PHILIPPINES)
CITY OF                     ) S.S.

                      SWORN STATEMENT / MANIFESTATION
                      
I, ${rep.toUpperCase()}, of legal age, Filipino, and the authorized representative of ${company}, with office address at [Office Address], after having been duly sworn in accordance with law, hereby depose and state:

1. That in compliance with the pre-filing requirements of ERC Resolution No. 18, Series of 2026, Annex A-1, Item 12, I hereby manifest that an application for a ${permit} has been officially filed before the ${agency}.

2. That the proof of filing, consisting of the official filing receipt and a copy of the application cover sheet, is attached hereto as Annex "A" for the Commission's validation.

3. That I execute this sworn statement to attest to the truth of the foregoing facts and for all legal intents and purposes.

IN WITNESS WHEREOF, I have hereunto set my hand this ${dateStr}.


                                          ${rep.toUpperCase()}
                                          Authorized Representative
                                          ${company}

SUBSCRIBED AND SWORN to before me this ____ day of _______________ at ________________ City, affiant exhibiting to me their Passport/Government ID No. ________________ issued at ________________.

Doc. No. _____;
Page No. _____;
Book No. _____;
Series of 2026.`;

            swornText.textContent = sworn;
            swornResultContainer.style.display = 'block';
        });
    }

    if (copySwornBtn && swornText) {
        copySwornBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(swornText.textContent)
                .then(() => {
                    const originalText = copySwornBtn.textContent;
                    copySwornBtn.textContent = "Copied successfully!";
                    copySwornBtn.style.background = "#28a745";
                    copySwornBtn.style.color = "white";
                    setTimeout(() => {
                        copySwornBtn.textContent = originalText;
                        copySwornBtn.removeAttribute('style');
                    }, 2000);
                })
                .catch(err => {
                    alert("Failed to copy text: " + err);
                });
        });
    }

    // ==========================================
    // 12. Searchable Glossary
    // ==========================================
    const glossary = [
        {
            "term": "Associated Transmission Projects (ATPs)",
            "def": "New or expanded transmission lines, substations, switchyards, control rooms, towers, and other transmission facilities, beyond a Generation Company's dedicated point-to-point line, necessary to securely accommodate new generation capacity into the grid."
        },
        {
            "term": "Dedicated Point-to-Point Facilities",
            "def": "Connection facilities required solely for connecting a generation plant to the transmission grid system, used exclusively by that generator and not serving load customers or other entities."
        },
        {
            "term": "Priority Projects (PPs)",
            "def": "Transmission projects identified by the DOE as critical to the country's energy transition, grid security, or renewable energy mix, which are designated for construction by TRANSCO."
        },
        {
            "term": "Transmission Network Provider (TNP)",
            "def": "The entity responsible for maintaining adequate grid capacity in accordance with the Philippine Grid Code. Pursuant to the Concession Agreement, this function is performed by NGCP."
        },
        {
            "term": "System Operator (SO)",
            "def": "The party responsible for generation dispatch, ancillary services procurement, and operating the high-voltage transmission system to ensure grid safety and quality. Under the Concession Agreement, this is NGCP."
        },
        {
            "term": "National Transmission Corporation (TRANSCO)",
            "def": "The state-owned corporation created under the EPIRA that owns the national transmission assets and is designated to build critical Priority Projects."
        },
        {
            "term": "Open Access Transmission Service (OATS) Rules",
            "def": "The regulatory framework approved by the ERC that governs the terms, conditions, and rates for accessing the national transmission grid."
        },
        {
            "term": "Energy Virtual One-Stop Shop (EVOSS)",
            "def": "The synchronized online system created under RA No. 11234 to coordinate and expedite government permits for energy projects."
        },
        {
            "term": "System Impact Study (SIS)",
            "def": "A technical assessment conducted by the TNP and SO to evaluate the capacity of the grid to accommodate a new generation connection and identify required reinforcements."
        },
        {
            "term": "Facilities Study (FS)",
            "def": "A detailed engineering design and costing study conducted after the SIS to specify the exact hardware and construction timelines required for connection."
        },
        {
            "term": "Short Circuit Duty (kAIC)",
            "def": "The maximum symmetrical fault current that a circuit breaker is certified to safely interrupt without sustaining mechanical failure."
        },
        {
            "term": "Maximum Annual Revenue (MAR)",
            "def": "The maximum revenue that the TNP is authorized by the ERC to collect from transmission customers in a given regulatory year."
        },
        {
            "term": "Regulatory Asset Base (RAB)",
            "def": "The total value of prudent investments in transmission lines, substations, and equipment upon which the TNP is allowed to earn a regulated rate of return."
        },
        {
            "term": "Rules for Setting Transmission Wheeling Rates (RTWR)",
            "def": "The ratemaking principles and formulas established by the ERC for computing the rates charged by the TNP to grid users."
        }
    ];

    const glossarySearch = document.getElementById('glossarySearch');
    const glossaryList = document.getElementById('glossaryList');

    function renderGlossary(filter = "") {
        if (!glossaryList) return;
        glossaryList.innerHTML = "";

        const filtered = glossary.filter(item => 
            item.term.toLowerCase().includes(filter.toLowerCase()) || 
            item.def.toLowerCase().includes(filter.toLowerCase())
        );

        if (filtered.length === 0) {
            glossaryList.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding:20px;">No terms matching "${filter}"</div>`;
            return;
        }

        filtered.forEach(item => {
            const card = document.createElement("div");
            card.className = "interactive-card";
            card.style.padding = "10px";
            card.style.margin = "0";
            card.innerHTML = `
                <h4 style="font-size:12px; font-weight:800; text-transform:uppercase; color:var(--color-accent); margin-bottom:4px;">${item.term}</h4>
                <p style="margin:0; font-size:11px; color:var(--text-secondary); line-height:1.4;">${item.def}</p>
            `;
            glossaryList.appendChild(card);
        });
    }

    if (glossarySearch) {
        glossarySearch.addEventListener('input', (e) => {
            renderGlossary(e.target.value);
        });
    }

    renderGlossary();

    // ==========================================
    // 13. Simulated Q&A Assistant (Chatbot Database)
    // ==========================================
    const qaMessages = document.getElementById('qaMessages');
    const qaInput = document.getElementById('qaInput');
    const qaSendBtn = document.getElementById('qaSendBtn');
    const qaDirectory = document.getElementById('qaDirectory');

    const qaDatabase = {
        "what is resolution 18 series of 2026": "Resolution No. 18, Series of 2026 adopts the Implementing Rules for the development, ownership, and operation of dedicated point-to-point limited transmission lines, and the third-party financing of Associated Transmission Projects (ATPs) and Priority Projects (PPs). [Resolution 18, Article I]",
        "what are the main objectives of resolution 18": "The objectives are: (1) Ensure power grid reliability, security, and affordability; (2) Govern dedicated point-to-point facilities; (3) Govern private financing of ATPs by GenCos; (4) Govern TRANSCO Priority Projects; and (5) Establish cost takeover and recovery principles. [Resolution 18, Article I, Section 1]",
        "which department of energy circulars does resolution 18 implement": "It implements Department Circulars DC2026-01-0001 (allowing GenCos to finance/construct associated transmission projects) and DC2026-02-0007 (framework for TRANSCO priority projects). [Resolution 18, Article I, Section 1]",
        "what is the legal basis for generation companies developing lines": "Section 9 of Republic Act No. 9136 (EPIRA) allows Generation Companies to develop, own, or operate dedicated point-to-point limited transmission facilities, subject to prior authorization of the ERC. [Resolution 18, Article I, Section 1(b) & Section 4]",
        "how does resolution 18 protect public interest in rates": "It protects public interest by allowing recovery of only just and reasonable costs (optimized fair market value) through standard wheeling rate resets, ensuring no excessive costs are passed to consumers. [Resolution 18, Section 1(g)]",
        "what is the definition of associated transmission projects atp": "ATPs refer to new/expanded transmission lines, substations, switchyards, control rooms, towers, and related assets beyond a GenCo's dedicated point-to-point line that securely connect new generation capacity to the grid. [Resolution 18, Section 2(a)]",
        "what is a committed generation project": "A committed power project is one that has achieved financial closure, is in construction, won in the GEA program, has a CEPNS, or is officially listed by the DOE as committed. [Resolution 18, Section 2(b)]",
        "what is the concession agreement in resolution 18": "It is the agreement between TRANSCO, PSALM, and NGCP which granted NGCP exclusive rights and responsibilities to operate and maintain the national transmission system. [Resolution 18, Section 2(c)]",
        "who is a connected transmission customer": "Any transmission customer with facilities physically connected to the grid (including both generators and load customers). [Resolution 18, Section 2(d)]",
        "what is a facility study fs": "An engineering study conducted by the TNP to determine required grid modifications, cost estimates, and construction timelines for new connections. [Resolution 18, Section 2(g)]",
        "what is a grid impact study gis": "A set of technical studies that assess the system-wide effects of proposed expansions, reinforcements, or modifications to the grid. [Resolution 18, Section 2(j)]",
        "what is the role of transco": "TRANSCO is the state-owned corporation that owns the transmission assets. Under Resolution 18, it takes ownership of all completed ATPs and Priority Projects, while NGCP takes physical O&M control. [Resolution 18, Section 2(m)]",
        "what is the open access transmission service oats rules": "The regulations approved by the ERC that govern third-party access to the national transmission grid, including charging mechanisms. [Resolution 18, Section 2(n)]",
        "what is the philippine grid code pgc": "The set of technical rules, procedures, and safety standards that govern the operation, maintenance, and development of the national high-voltage system. [Resolution 18, Section 2(p)]",
        "what is a dedicated point to point limited transmission line": "Connection facilities consistent with the TDP, required solely to connect a generating plant to the transmission grid, and not used to serve end-users directly. [Resolution 18, Section 2(q)]",
        "who owns and operates point to point limited facilities": "A Generation Company develops, owns, and operates dedicated point-to-point facilities, following prior authorization from the ERC. [Resolution 18, Section 4]",
        "can a point to point line connect multiple plants owned by different entities": "No, it must be used solely by the applicant Generation Company. Shared facilities between different entities cease to be point-to-point lines and must transfer ownership. [Resolution 18, Section 4]",
        "what happens if sister spvs share a point to point facility": "A facility shared by multiple generating plants covered by different Certificates of Compliance (COCs)—even if owned by sister SPVs under one common parent—cannot qualify as a point-to-point line. [Resolution 18, Section 4]",
        "what triggers a transfer of ownership of a point to point facility": "If the line is required for competitive purposes, or is designated to connect any other user (generator or load), ownership must transfer to TRANSCO. [Resolution 18, Section 5]",
        "who takes over the operation and maintenance of a transferred line": "The Transmission Network Provider (TNP / NGCP) takes over physical possession, control, operations, and maintenance. [Resolution 18, Section 5]",
        "what agreements must be signed for point to point transfers": "The GenCo and TNP must execute a takeover/O&M MOA (Section 2.k.2), and the GenCo and TRANSCO must execute an ownership transfer MOA (Section 2.k.3). [Resolution 18, Section 5]",
        "how is the genco reimbursed for a transferred point to point line": "The TNP reimburses the GenCo for the fair market value of the facility at the time of takeover, subject to ERC optimization and final approval. [Resolution 18, Section 5]",
        "how does the tnp recover point to point takeover costs": "The TNP includes the takeover facility in its proposed capital expenditures (CAPEX) program in its subsequent rate reset application. [Resolution 18, Section 5]",
        "what role does the regulatory asset base rab play in takeover recovery": "The ERC-approved optimized fair market value of the taken-over facility is added to the TNP's RAB to calculate its wheeling revenue. [Resolution 18, Section 5]",
        "when is the reimbursement for a point to point takeover finalized": "It is finalized in the Final Determination rendered in the TNP's next rate reset application following the execution of the MOA. [Resolution 18, Section 5]",
        "what is the limit on length for point to point lines": "Resolution 18 doesn't specify a length limit, but the line must be consistent with the Transmission Development Plan (TDP) and strictly limited to sole grid connection. [Resolution 18, Section 4]",
        "can a point to point line serve end users directly": "No. Point-to-point lines must be used solely for grid connection and cannot be used to serve end-users or suppliers directly. [Resolution 18, Section 2(q) & Section 4]",
        "is prior authorization required for point to point lines": "Yes. Generation Companies must secure prior authorization from the Commission (ERC) before developing dedicated point-to-point lines. [Resolution 18, Section 4]",
        "what is the penalty for constructing point to point lines without approval": "Unlicensed construction is a violation subject to administrative fines under Article VII and potential denial of connection/operation permits. [Resolution 18, Section 20]",
        "how is the fair market value of point to point lines calculated": "The FMV is established at the time of actual takeover, subject to engineering optimization reviews and final approval by the Commission. [Resolution 18, Section 5]",
        "what is the optimization of takeover costs": "Optimization is a regulatory review where the ERC filters out non-prudent, excessive, or redundant costs, ensuring only efficient costs are reimbursed. [Resolution 18, Section 5 & 10]",
        "does the concession agreement apply to point to point lines": "No, while owned/operated by the GenCo, the Concession Agreement doesn't apply; however, if taken over, O&M transfers to NGCP under the Concession Agreement. [Resolution 18, Section 5]",
        "what is a system impact study for point to point lines": "It is the technical review conducted by the TNP to ensure the point-to-point line's connection point has adequate thermal and fault capacity. [Resolution 18, Annex A-1, Item 4]",
        "is a facilities study required for point to point lines": "Yes, the Facilities Study details the exact switchyard/substation hardware, cost estimate, and completion timelines. [Resolution 18, Annex A-1, Item 5]",
        "what happens to pending applications for point to point lines": "Pending applications that include ATP elements needed for grid connection are considered ATPs, requiring a MOA with the TNP. [Resolution 18, Section 19]",
        "who is a qualified generation company for atp construction": "A GenCo (on its own or in partnership/consortium) that has a committed project, is on the DOE private projects list, and has secured DOE endorsement. [Resolution 18, Section 2(v) & Section 6]",
        "what is the role of the pcc in atp partnerships": "For partnerships or consortiums, the developer must secure prior certification from the Philippine Competition Commission to ensure compliance with anti-trust laws. [Resolution 18, Section 6]",
        "can a genco build transmission network expansions": "Yes, if it qualifies as an ATP under Section 8, the GenCo can finance and construct grid-level substations or transmission lines. [Resolution 18, Section 8]",
        "what is case a under section 8 for atps": "Case A allows a GenCo to build an ATP if the project is in the TDP but construction hasn't started because the TNP hasn't awarded the contract. [Resolution 18, Section 8(a)]",
        "what is case b under section 8 for atps": "Case B allows a GenCo to takeover construction if the TNP's target completion date is later than the generation plant's commercial operation date. [Resolution 18, Section 8(b)]",
        "what is case c under section 8 for atps": "Case C allows a GenCo to build if the project is not in the TDP but is critical to PEP energy transition targets or grid reliability. [Resolution 18, Section 8(c)]",
        "how does a case c project get integrated into the tdp": "The DOE's prior authorization and endorsement is considered by the ERC as the ATP's official inclusion in the TDP. [Resolution 18, Section 8]",
        "what is the minimum content of an atp moa": "It must contain details/specs of the ATP, estimated costs, construction timelines, TNP/GenCo obligations, takeover conditions, FMV payment terms, and dispute resolution. [Resolution 18, Section 9]",
        "what is the role of transco in atps": "A separate MOA must be executed between the GenCo and TRANSCO for the transfer of legal ownership of the ATP to TRANSCO upon completion. [Resolution 18, Section 9]",
        "when does the genco hand over the atp to the tnp": "Upon completion of construction, based on project specs and timelines detailed in the MOA, the GenCo turns over the ATP for TNP operation. [Resolution 18, Section 10]",
        "how is the fair market value of the atp paid to the genco": "The TNP reimburses the GenCo the optimized fair market value at takeover, as finalized in the TNP's subsequent rate reset. [Resolution 18, Section 10]",
        "what happens to the atp costs if they are deemed non prudent": "Non-prudent costs are optimized out by the Commission and will not be reimbursed to the GenCo or included in the wheeling rates. [Resolution 18, Section 10]",
        "what rules govern atp technical compliance during construction": "The Qualified GenCo must conform to the latest edition of the OATS Rules, the Philippine Grid Code (PGC), and the approved SIS and FS. [Resolution 18, Section 7]",
        "can a genco make changes to the approved sis during construction": "Any changes to the approved SIS or FS during construction must be consulted with and approved by the TNP. [Resolution 18, Section 7]",
        "is the tnp responsible for atp operation after takeover": "Yes. Once the ATP is completed and turned over, the TNP operates and maintains the facility in accordance with the Concession Agreement. [Resolution 18, Section 10]",
        "what happens if a genco fails to turn over the atp": "Failing to turn over the completed ATP is a violation subject to penalties, liquidated damages under the MOA, and administrative sanctions. [Resolution 18, Section 20]",
        "who performs the audit on atp actual costs": "The Commission (ERC) performs a prudency review of all actual costs incurred before finalizing the takeover reimbursement value. [Resolution 18, Section 10]",
        "what happens if there is a dispute during atp construction": "Disputes are resolved through the dispute resolution mechanism established in the executed MOA between the GenCo and the TNP. [Resolution 18, Section 9(j)]",
        "can multiple gencos jointly finance a single atp": "Yes, Qualified Generation Companies may form partnerships, joint ventures, or consortiums to jointly finance and build an ATP. [Resolution 18, Section 2(v)]",
        "is pcc clearance required for all atp projects": "No, PCC clearance is only required for partnerships, JVs, or consortiums where competition thresholds and rules are triggered. [Resolution 18, Section 6]",
        "who drafts the atp project specifications": "The specifications are based on the approved System Impact Study (SIS) and Facilities Study (FS) and are detailed in the MOA. [Resolution 18, Section 7 & Section 9]",
        "can an atp include uprating existing assets": "No. Resolution 18 explicitly excludes the uprating of existing TNP transmission facilities from the definition of ATPs. [Resolution 18, Section 2(a)]",
        "what is the timeline for atp cost recovery approvals": "Cost recovery is evaluated and finalized in the Final Determination of the TNP's rate reset application following the MOA execution. [Resolution 18, Section 10]",
        "does the genco collect wheeling charges directly": "No. The GenCo is reimbursed a lump-sum FMV by the TNP. The TNP collects wheeling rates from grid users through standard tariffs. [Resolution 18, Section 10]",
        "what is the role of evoss in atps": "Applications for ATP authorizations must comply with processing timelines set under the Energy Virtual One-Stop Shop (EVOSS) Act. [Resolution 18, Section 17]",
        "what is a priority project for transmission": "A Priority Project (PP) is a critical transmission facility identified by the DOE that must form part of the grid to ensure security and transition mix. [Resolution 18, Section 2(t) & 11]",
        "who finances and constructs priority projects": "The National Transmission Corporation (TRANSCO) is designated to finance and/or construct Priority Projects, on its own or with partners. [Resolution 18, Section 11]",
        "can transco engage private contractors for priority projects": "Yes, TRANSCO is authorized to engage one or more private entities, government agencies, or GOCCs to implement the PP. [Resolution 18, Section 13]",
        "what procurement rules apply to priority projects": "TRANSCO must comply with the competitive modes of procurement prescribed under DC2026-02-0007 and applicable national procurement laws. [Resolution 18, Section 13]",
        "does transco need prior erc approval for priority projects": "Yes. TRANSCO must seek the Commission's approval before undertaking any Priority Project by filing a formal application. [Resolution 18, Section 12]",
        "what CAPEX rules must transco comply with": "TRANSCO must adhere to and comply with all CAPEX filing requirements applicable to the TNP, as if it were the TNP itself. [Resolution 18, Section 12]",
        "who must transco implead in its priority project applications": "TRANSCO must implead the TNP (NGCP) and all affected Generation Companies or Distribution Utilities as necessary parties. [Resolution 18, Section 12]",
        "what agreements must transco execute with the tnp": "Upon ERC approval, TRANSCO must execute a MOA with the TNP governing the physical takeover and cost recovery for the PP. [Resolution 18, Section 13]",
        "who operates the priority project once completed": "TRANSCO turns the completed PP over to the TNP (NGCP) for operation and maintenance under the Concession Agreement. [Resolution 18, Section 14]",
        "how does transco recover the costs of priority projects": "The TNP includes the PP in its subsequent rate reset application, and cost recovery is resolved in the ERC's Final Determination. [Resolution 18, Section 15]",
        "what rate recovery principles apply to priority projects": "The ERC considers efficient costs actually incurred and terms of financing agreed between TRANSCO and its contractors. [Resolution 18, Section 15]",
        "can a priority project be built outside the tdp": "Yes, PPs can include projects not in the TDP. The DOE's identification acts as integration into the TDP for the ERC. [Resolution 18, Section 11]",
        "what happens if a priority project lacks sis clearance from the doe": "Priority Projects can include assets that have yet to receive SIS clearance, provided the DOE officially designates them as PPs. [Resolution 18, Section 11]",
        "what is the definition of a necessary party in filings": "A necessary party is one who is not indispensable but ought to be joined to accord complete relief or determine the claim. [Resolution 18, Section 18]",
        "why must the tnp be impleaded in priority projects": "To satisfy due process and ensure the TNP is bound to the takeover, O&M responsibilities, and rate reset billing integration. [Resolution 18, Section 12 & 18]",
        "does transco earn a return on priority project assets": "No, the assets are folded into the TNP's Regulatory Asset Base. Cost recovery reimbursement is paid to TRANSCO or its financiers. [Resolution 18, Section 15]",
        "what happens to the priority project once it is turned over": "The TNP assumes complete operational and maintenance responsibilities under the EPIRA and Concession Agreement. [Resolution 18, Section 14]",
        "can transco partner with other goccs for priority projects": "Yes, Section 11 allows TRANSCO to implement projects jointly with other government-owned or -controlled corporations. [Resolution 18, Section 11 & 13]",
        "what is the penalty if transco fails to follow timelines": "TRANSCO and its contractors face administrative sanctions and contractual liquidated damages under the takeover MOA. [Resolution 18, Section 20]",
        "how is the final valuation of priority projects determined": "The Commission establishes the final valuation for inclusion in the TNP's RAB and MAR during the rate reset audit. [Resolution 18, Section 15]",
        "what is annex a 1": "Annex A-1 is the pre-filing checklist for applications for authority to develop, own, or operate dedicated point-to-point limited facilities. [Resolution 18, Section 16]",
        "what is annex a 2": "Annex A-2 is the template for point-to-point relevant dates, tracking construction, testing, and commercial operation target vs actual dates. [Resolution 18, Annex A-2]",
        "what is annex a 3": "Annex A-3 is the pre-filing checklist for applications for authority to finance and construct Associated Transmission Projects (ATPs). [Resolution 18, Section 16]",
        "what is annex a 4": "Annex A-4 is the template for ATP relevant dates, detailing construction starts and target completions. [Resolution 18, Annex A-4]",
        "what is annex a 5": "Annex A-5 is the pre-filing checklist for applications for authority to finance and/or construct Priority Projects. [Resolution 18, Section 16]",
        "what is annex a 6": "Annex A-6 is the comprehensive pre-filing checklist for Priority Projects evaluated as regulated capital expenditures (CAPEX). [Resolution 18, Section 16]",
        "what forecasting criteria are checked in annex a 6": "Applicants must submit forecasting models with validity parameters (R-squared, t-stat, p-value) and a Mean Absolute Percentage Error (MAPE) under 5%. [Resolution 18, Annex A-6, Section 2]",
        "what safety assessments are required under annex a 6": "Maximum fault short-circuit analysis (safety margin % of breakers in kAIC) and minimum fault current protection pick-up margins. [Resolution 18, Annex A-6, Section 3.1]",
        "what is the line capacity loading test in annex a 6": "Evaluation of line and transformer capacity loadings (Normal vs N-1 contingency loading in MW and %). [Resolution 18, Annex A-6, Section 3.2]",
        "what power quality voltage limits are evaluated in annex a 6": "Substation bus voltage variation forecasts, which must conform to the Philippine Grid Code (0.95 to 1.05 p.u.). [Resolution 18, Annex A-6, Section 3.3]",
        "what rate impact analysis is required in annex a 6": "An indicative rate impact analysis of the project on end-consumer tariffs, including sensitivity analysis. [Resolution 18, Annex A-6, Section 4]",
        "what is the project discussion template in annex a 6": "Detailed templates containing project title, type, category, status, cost, description, justification, and NPV indices. [Resolution 18, Annex A-6, Section 5]",
        "is an excel bill of materials required for filings": "Yes, Item 2 of the Annex A-6 required documents mandates itemized BOM sheets in unrestricted Excel format with visible formulas. [Resolution 18, Annex A-6, required docs]",
        "what land acquisition proof must be attached to filings": "Proof of ownership, including zonal values, contracts to sell, deeds of sale, deeds of transfer, or land titles. [Resolution 18, Annex A-6, required docs, Item 4]",
        "what bidding proof is required for completed projects": "Details of the actual bidding program, canvass abstracts, and notice to proceed to verify the lowest prudent bidder. [Resolution 18, Annex A-6, required docs, Item 6]",
        "what is section 19 of resolution 18": "Section 19 contains transitory provisions: existing point-to-point lines or pending applications that perform transmission roles are considered ATPs, requiring a MOA with the TNP. [Resolution 18, Section 19]",
        "what is the separability clause in resolution 18": "If any part of these Rules is declared unconstitutional or invalid, the remaining sections continue to be in full force and effect. [Resolution 18, Section 21]",
        "what is the repealing clause in resolution 18": "All previous Commission issuances inconsistent with these Implementing Rules are deemed modified or repealed accordingly. [Resolution 18, Section 22]",
        "what is the exception clause in resolution 18": "Where good cause appears, the Commission may allow exceptions if it is in the public interest and not contrary to law. [Resolution 18, Section 23]",
        "what are the administrative sanctions for violations": "Sanctions include monetary fines under Resolution No. 03, Series of 2009, contract breach damages, and summary disapproval of filings. [Resolution 18, Section 20]",
    };

    function populateQADirectory() {
        if (!qaDirectory) return;
        qaDirectory.innerHTML = "";
        for (let q in qaDatabase) {
            const item = document.createElement("div");
            item.style.padding = "8px 10px";
            item.style.background = "var(--bg-secondary)";
            item.style.borderRadius = "var(--border-radius-sm)";
            item.style.border = "var(--border-width) var(--border-style) var(--border-color)";
            item.style.cursor = "pointer";
            item.style.fontSize = "11px";
            item.style.fontWeight = "700";
            item.textContent = q.charAt(0).toUpperCase() + q.slice(1) + "?";
            
            item.addEventListener('click', () => {
                if (qaInput) {
                    qaInput.value = q;
                    handleQASubmit(q);
                    // scroll to chatbot
                    document.getElementById('ai-chatbot-widget').scrollIntoView({ behavior: 'smooth' });
                }
            });
            qaDirectory.appendChild(item);
        }
    }

    function queryAI(userQuery) {
        const cleanQuery = userQuery.toLowerCase().trim().replace(/[^\w\s]/g, "");
        if (!cleanQuery) return "";

        const stopWords = new Set(["what", "is", "the", "of", "a", "for", "to", "in", "on", "who", "does", "are", "with", "can", "how", "under", "which", "about", "it", "be", "must", "at", "whats", "please", "tell", "me"]);
        const tokens = cleanQuery.split(/\s+/).filter(t => t && !stopWords.has(t));

        if (tokens.length === 0) {
            return "I'm sorry, I couldn't isolate any regulatory keywords from your question. Try typing something specific like 'what is an ATP?', 'who takes over the line?', or 'breaker safety margin'.";
        }

        let bestMatchKey = null;
        let highestScore = 0;

        for (let key in qaDatabase) {
            const keyWords = key.toLowerCase().split(/\s+/);
            let score = 0;

            tokens.forEach(tok => {
                if (keyWords.includes(tok)) {
                    score += 1.0;
                    
                    const boosts = ["atp", "priority", "transco", "recovery", "moa", "kaic", "voltage", "loading", "takeover", "necessary", "party", "penalties"];
                    if (boosts.includes(tok)) {
                        score += 1.5;
                    }
                }
            });

            const normalizedScore = score / Math.sqrt(keyWords.length);

            if (normalizedScore > highestScore) {
                highestScore = normalizedScore;
                bestMatchKey = key;
            }
        }

        if (highestScore >= 0.30 && bestMatchKey) {
            return qaDatabase[bestMatchKey];
        }

        return "I'm sorry, I couldn't find an exact provision for that query in the Resolution 18 database. Try asking about 'what is an ATP?', 'who pays for cost recovery?', 'breaker safety limits', or 'is the TNP a necessary party?'.";
    }

    function handleQASubmit(userQuery) {
        if (!userQuery.trim() || !qaMessages) return;

        const userBubble = document.createElement("div");
        userBubble.className = "qa-msg user";
        userBubble.textContent = userQuery;
        qaMessages.appendChild(userBubble);
        qaMessages.scrollTop = qaMessages.scrollHeight;

        if (qaInput) qaInput.value = "";

        setTimeout(() => {
            const answer = queryAI(userQuery);
            const botBubble = document.createElement("div");
            botBubble.className = "qa-msg bot";
            botBubble.innerHTML = answer;
            qaMessages.appendChild(botBubble);
            qaMessages.scrollTop = qaMessages.scrollHeight;
        }, 400);
    }

    if (qaSendBtn) {
        qaSendBtn.addEventListener('click', () => {
            if (qaInput) handleQASubmit(qaInput.value);
        });
    }

    if (qaInput) {
        qaInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleQASubmit(qaInput.value);
            }
        });
    }

    // Bind suggestion buttons
    document.querySelectorAll('.qa-suggest-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const q = btn.getAttribute('data-q');
            if (qaInput) {
                qaInput.value = q;
                handleQASubmit(q);
            }
        });
    });

    populateQADirectory();

    // ==========================================
    // 14. Compliance Knowledge Quiz
    // ==========================================
    const quizQuestions = [
    {
        q: "Under Article II, Section 4, which corporate relationship structure prevents shared transmission lines from retaining dedicated Point-to-Point status?",
        options: [
            "Shared use by multiple generating units covered by different COCs, owned by sister SPVs under a single parent company",
            "Shared use by multiple units under a single Certificate of Compliance (COC) owned by one entity",
            "Shared use by a single generator connecting to two separate distribution utilities",
            "Shared use by public cooperatives that do not operate for profit"
        ],
        ans: 0,
        citation: "Resolution 18, Article II, Section 4",
        exp: "Section 4 states that shared facilities serving plants covered by separate COCs (even if owned by sister SPVs under a single parent company) do not qualify as dedicated point-to-point lines."
    },
    {
        q: "According to Article II, Section 5, what specific action triggers the mandatory ownership transfer of a dedicated point-to-point facility to TRANSCO?",
        options: [
            "If the line length exceeds 10 kilometers",
            "If the facility is designated to connect any other grid user or is required for competitive purposes",
            "If the generator experiences a forced outage lasting more than 48 hours",
            "If the generator fails to achieve WESM dispatch clearances"
        ],
        ans: 1,
        citation: "Resolution 18, Article II, Section 5",
        exp: "Ownership must transfer to TRANSCO if the point-to-point facility connects other grid users (generators or loads) or is deemed necessary for competitive market purposes."
    },
    {
        q: "Under Section 5, who takes over physical possession, control, operations, and maintenance of a taken-over point-to-point line?",
        options: [
            "The Generation Company under a lease agreement",
            "The Transmission Network Provider (TNP / NGCP) under the Concession Agreement",
            "The Department of Energy's Grid Operations Division",
            "A municipal distribution utility cooperative"
        ],
        ans: 1,
        citation: "Resolution 18, Article II, Section 5",
        exp: "Upon takeover, physical possession, control, and O&M responsibilities transfer to the TNP (NGCP) in accordance with the Concession Agreement."
    },
    {
        q: "Where does the TNP recover the optimized costs of a taken-over Point-to-Point facility?",
        options: [
            "Includes the asset in its proposed CAPEX in its subsequent wheeling rate reset application",
            "Charges a direct monthly capacity tariff to the connecting GenCo",
            "Files a cash subsidy claim with the National Treasury",
            "Collects WESM dispatch congestion taxes from load customers"
        ],
        ans: 0,
        citation: "Resolution 18, Article II, Section 5",
        exp: "The TNP includes the takeover asset's optimized FMV in its proposed capital expenditures (CAPEX) in its subsequent rate reset application."
    },
    {
        q: "Under Section 5, when is the optimized Fair Market Value (FMV) of a taken-over facility officially finalized by the Commission?",
        options: [
            "Immediately upon signing the takeover MOA",
            "In the Final Determination rendered in the TNP's next rate reset application following the MOA execution",
            "Within 90 calendar days from construction completion",
            "During WESM market auditor annual clearance reviews"
        ],
        ans: 1,
        citation: "Resolution 18, Article II, Section 5",
        exp: "Reimbursement is finalized in the Final Determination rendered in the TNP's next rate reset application after the MOA is executed."
    },
    {
        q: "Under Article III, Section 8, what constitutes Case A for Associated Transmission Project (ATP) construction authorization by a GenCo?",
        options: [
            "The project is not in the TDP but has private funding",
            "The project is in the TDP but construction hasn't started because the TNP has not awarded the contract",
            "The project involves uprating existing substations",
            "The project is a Priority Project built by TRANSCO"
        ],
        ans: 1,
        citation: "Resolution 18, Article III, Section 8(a)",
        exp: "Case A applies if the project is in the TDP but construction has not started because the TNP failed to award the contract."
    },
    {
        q: "Under Section 8, what constitutes Case B for ATP construction authorization?",
        options: [
            "The project is in the TDP but the TNP's target completion date is later than the generation plant's commercial operation date",
            "The project is not in the TDP and has no commercial backing",
            "The project connects to a distribution system instead of high-voltage",
            "The project is funded by local government bonds"
        ],
        ans: 0,
        citation: "Resolution 18, Article III, Section 8(b)",
        exp: "Case B applies if the project is in the TDP but the TNP's target completion date is later than the generator's target COD, risking stranded capacity."
    },
    {
        q: "Under Section 8, what constitutes Case C for ATP construction authorization?",
        options: [
            "The project is in the TDP and currently being built by the TNP",
            "The project is not in the TDP but is critical to PEP energy transition targets or grid security",
            "The project involves upgrading DU-owned transformers",
            "The project is built by TRANSCO under sole corporate financing"
        ],
        ans: 1,
        citation: "Resolution 18, Article III, Section 8(c)",
        exp: "Case C applies to critical projects not in the TDP but essential to Philippine Energy Plan (PEP) transition targets, which are endorsed by the DOE."
    },
    {
        q: "Who is a Qualified Generation Company authorized to finance and build an ATP under Article III?",
        options: [
            "A GenCo with a committed power project, listed on the DOE private sector list, and securing DOE endorsement",
            "Any corporate entity registered with WESM",
            "A DU that operates transmission assets",
            "A foreign utility contractor with a local license"
        ],
        ans: 0,
        citation: "Resolution 18, Section 2(v) & Section 6",
        exp: "A Qualified GenCo must have a committed power project, be listed on the DOE private projects list, and obtain prior DOE endorsement."
    },
    {
        q: "Under Article III, Section 6, what legal clearance must be submitted if GenCos form JVs, partnerships, or consortiums to build an ATP?",
        options: [
            "Prior certification or clearance from the Philippine Competition Commission (PCC)",
            "Audited financial statements certified by WESM",
            "Special franchise permits from local government units",
            "Clearance from the Department of Agrarian Reform"
        ],
        ans: 0,
        citation: "Resolution 18, Article III, Section 6",
        exp: "Section 6 requires JVs or consortiums to submit a PCC certification to ensure compliance with anti-competitive market concentration rules."
    },
    {
        q: "Under Section 9, which of the following is NOT a mandatory minimum provision for the GenCo-TNP takeover MOA?",
        options: [
            "Scope of project based on approved SIS and FS",
            "Liquidated damages for construction delays",
            "Arbitration venue and dispute resolution",
            "Absolute corporate equity ownership transfer to WESM"
        ],
        ans: 3,
        citation: "Resolution 18, Section 9",
        exp: "Section 9 lists 10 minimum provisions (a to j). Ownership transfers to TRANSCO (not WESM), and O&M goes to the TNP. Corporate equity transfer to WESM is not required."
    },
    {
        q: "Under Section 10, what is the consequence if a completed ATP is found to have non-prudent or excessive costs?",
        options: [
            "The assets are dismantled and returned to the GenCo",
            "Non-prudent costs are optimized out by the ERC and will not be reimbursed or recovered in rates",
            "The GenCo's COC is automatically suspended",
            "The TNP must pay the full claimed cost anyway"
        ],
        ans: 1,
        citation: "Resolution 18, Section 10",
        exp: "Only efficient and prudent costs actually incurred are reimbursed. Non-prudent costs are optimized out by the ERC and cannot be recovered in rates."
    },
    {
        q: "Under Section 10, how is the finalized optimized FMV paid to the GenCo?",
        options: [
            "Paid directly by the DOE out of tax revenues",
            "The TNP reimburses the GenCo based on the payment terms in the executed takeover MOA",
            "Reimbursed in monthly installments by neighboring generators",
            "No reimbursement is provided"
        ],
        ans: 1,
        citation: "Resolution 18, Section 10",
        exp: "Reimbursement is paid to the GenCo by the TNP in accordance with the payment terms and schedules detailed in the executed takeover MOA."
    },
    {
        q: "According to Section 7, who holds the responsibility for ensuring that ATP design conforms to the Philippine Grid Code (PGC) and OATS Rules?",
        options: [
            "The Qualified Generation Company, in coordination with the TNP during design review",
            "The WESM Market Operator exclusively",
            "The local municipality's engineering office",
            "The Department of Energy's Grid Operations Division"
        ],
        ans: 0,
        citation: "Resolution 18, Section 7",
        exp: "The Qualified GenCo must conform to the PGC, OATS, and SIS/FS, and the TNP coordinates technical review during design."
    },
    {
        q: "Under Section 12, who must TRANSCO implead as a necessary party in all Priority Project applications before the ERC?",
        options: [
            "The TNP (NGCP) and all affected Generation Companies or Distribution Utilities",
            "The Department of Finance (DOF)",
            "The Securities and Exchange Commission (SEC)",
            "The Energy Virtual One-Stop Shop (EVOSS)"
        ],
        ans: 0,
        citation: "Resolution 18, Section 12 & 18",
        exp: "TRANSCO must implead the TNP (NGCP) and all affected GenCos or DUs as necessary parties to satisfy administrative due process."
    },
    {
        q: "Where does TRANSCO recover the costs for implementing approved Priority Projects?",
        options: [
            "Charges the GenCo a monthly connection fee",
            "The TNP recovers the cost through subsequent rate resets and pays TRANSCO/financiers",
            "Requests a direct budget allocation from Congress",
            "Collects WESM dispatch congestion taxes"
        ],
        ans: 1,
        citation: "Resolution 18, Section 13 & 15",
        exp: "Priority Project cost recovery is integrated into the TNP's rate reset, with payment terms routed back to TRANSCO or its financing partners."
    },
    {
        q: "Under Section 13, when must TRANSCO and the TNP execute their takeover and rate reset billing integration MOA?",
        options: [
            "Upon ERC approval of the Priority Project application and prior to construction",
            "After the project is completely constructed",
            "Within 12 months after commercial operation starts",
            "Only if a dispute arises during commissioning"
        ],
        ans: 0,
        citation: "Resolution 18, Section 13",
        exp: "Upon ERC approval of the Priority Project, TRANSCO and the TNP must execute the MOA prior to the start of construction."
    },
    {
        q: "Under Section 14, who takes physical O&M control of a completed Priority Project?",
        options: [
            "TRANSCO's corporate head office",
            "The TNP (NGCP) under the Concession Agreement",
            "A third-party contractor selected by the municipality",
            "The GenCo continues to operate it"
        ],
        ans: 1,
        citation: "Resolution 18, Section 14",
        exp: "Upon completion and takeover, the TNP assumes operational and maintenance responsibilities under the Concession Agreement."
    },
    {
        q: "What are the exact validity test parameters required for forecasting models under Annex A-6, Section 2?",
        options: [
            "R-squared >= 0.99, |t-stat| > 2, p-value < 0.1, and MAPE < 5%",
            "R-squared >= 0.90, |t-stat| > 1.5, p-value < 0.05, and MAPE < 10%",
            "R-squared >= 0.95, |t-stat| > 2.5, p-value < 0.01, and MAPE < 2%",
            "No strict statistical parameters are defined"
        ],
        ans: 0,
        citation: "Resolution 18, Annex A-6, Section 2",
        exp: "Annex A-6, Section 2 requires forecast models to exhibit statistical validity: R-squared >= 0.99, |t-stat| > 2, p-value < 0.1, and MAPE < 5%."
    },
    {
        q: "What is the maximum MAPE allowed for Annex A-6 Section 2 load and capacity forecasts?",
        options: [
            "Less than 10%",
            "Less than 5%",
            "Less than 2%",
            "No strict limit is defined"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 2",
        exp: "Annex A-6, Section 2 requires forecast models to exhibit a Mean Absolute Percentage Error (MAPE) of less than 5%."
    },
    {
        q: "What nominal voltage variation limit must substation buses conform to under PGC Chapter 4 and Annex A-6, Section 3.3?",
        options: [
            "0.90 to 1.10 p.u. (per-unit)",
            "0.95 to 1.05 p.u. (per-unit)",
            "0.98 to 1.02 p.u. (per-unit)",
            "0.85 to 1.15 p.u. (per-unit)"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 3.3 & PGC",
        exp: "Grid code voltage variation limits checked under Annex A-6 mandate maintaining bus voltage between 0.95 and 1.05 p.u."
    },
    {
        q: "What is the nominal safety margin check for switchyard circuit breakers under Annex A-6, Section 3.1?",
        options: [
            "Nominal current rating in Amperes",
            "Breaker interrupting capacity (kAIC) must exceed the maximum symmetrical fault current (kA)",
            "Basic Insulation Level (BIL) in kV",
            "Transformer cooling fan efficiency"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 3.1",
        exp: "Breaker adequacy checks evaluate the interrupting capacity (kAIC) against maximum system short-circuit currents."
    },
    {
        q: "Under Annex A-6, Section 3.2, what is the contingency criterion used to evaluate transmission line loading limits?",
        options: [
            "Normal load flow with peak capacity",
            "N-1 contingency loading, verifying that no component exceeds emergency rating upon single contingency loss",
            "Maximum grid frequency variation tolerance",
            "Ground fault sensitivity pickup"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 3.2",
        exp: "Annex A-6, Section 3.2 requires checking line and transformer capacity under N-1 contingency loading conditions."
    },
    {
        q: "Under Section 19, what happens to existing point-to-point lines performing transmission roles at the effectivity of the rules?",
        options: [
            "They are grandfathered permanently without regulatory review",
            "They are legally considered ATPs, and owners must execute a MOA with the TNP to preserve rate-recovery",
            "They are declared illegal and disconnected from the grid",
            "They are sold to distribution utilities"
        ],
        ans: 1,
        citation: "Resolution 18, Section 19",
        exp: "Section 19 requires existing lines performing transmission roles to transition to ATP status and execute a MOA with the TNP."
    },
    {
        q: "Under Section 20, administrative fines for violations of these Implementing Rules are imposed pursuant to which specific regulatory framework?",
        options: [
            "ERC Resolution No. 03, Series of 2009 (Rules Governing Administrative Sanctions)",
            "ERC Resolution No. 12, Series of 2015",
            "Republic Act No. 11371",
            "Commonwealth Act No. 146"
        ],
        ans: 0,
        citation: "Resolution 18, Section 20",
        exp: "Fines and administrative sanctions are governed under ERC Resolution No. 03, Series of 2009 (Rules Governing Administrative Sanctions)."
    },
    {
        q: "According to Section 23, under what specific conditions may the Commission grant exceptions from these Implementing Rules?",
        options: [
            "For good cause, in the public interest, and not contrary to law",
            "Upon formal request by WESM only",
            "If the DU agrees to cover the costs",
            "Only for projects completed within 90 days"
        ],
        ans: 0,
        citation: "Resolution 18, Section 23",
        exp: "The Commission (ERC) may grant exceptions for good cause, provided it is in the public interest and does not run contrary to law."
    },
    {
        q: "Under Section 24, when do these Implementing Rules officially take effect?",
        options: [
            "Immediately upon approval by the Commission",
            "Exactly 15 days following publication in a newspaper of general circulation",
            "On the first day of the subsequent rate reset period",
            "On the date of the next TDP publication"
        ],
        ans: 1,
        citation: "Resolution 18, Section 24",
        exp: "Section 24 states that these Rules take effect exactly 15 days following publication in a newspaper of general circulation."
    },
    {
        q: "Under Annex A-6, Section 4, what specific tariff analysis must be attached to the CAPEX application?",
        options: [
            "Simplified cost breakdown templates",
            "Indicative rate impact analysis on end-consumer tariffs, including sensitivity analysis",
            "LCOE calculations certified by local DUs",
            "WESM clearing forecasts"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 4",
        exp: "Applicants must attach an indicative rate impact analysis detailing the project's tariff impact under sensitivity conditions."
    },
    {
        q: "What document format is mandated for the Annex A-6 itemized Bill of Materials (BOM) submission?",
        options: [
            "PDF format exclusively",
            "Unrestricted Excel file containing visible active cell formulas",
            "CSV format exclusively",
            "Print copy only"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6 required documents",
        exp: "BOM sheets must be submitted in unrestricted Excel format with all active formulas visible for audit."
    },
    {
        q: "Under Annex A-6 required documents, what is the default proof of land acquisition required for substation sites?",
        options: [
            "Government zoning certificates only",
            "Certified titles, deeds of sale, contracts to sell, or deeds of transfer indicating zonal values",
            "Written endorsement from the local municipal council",
            "No proof is required since it is a grid asset"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6 required documents",
        exp: "Proof of land acquisition requires certified titles, deeds of sale, contracts, or deeds indicating zonal values."
    },
    {
        q: "Under Section 6, what official document serves as the first step for DOE ATP project endorsement?",
        options: [
            "A valid Certificate of Energy Project of National Significance (CEPNS) or committed project status",
            "A letter of intent from the DU",
            "The WESM registration certificate",
            "A local municipal zoning clearance"
        ],
        ans: 0,
        citation: "Resolution 18, Section 6",
        exp: "A committed project must be on the DOE list and secure DOE endorsement to confirm its ATP classification under Section 8."
    },
    {
        q: "What specific mathematical test is checked under Annex A-6, Section 3.1 for breaker pickup margins?",
        options: [
            "Active power loss calculation",
            "Minimum fault current protection sensitivity pick-up margin",
            "Per-unit voltage variation tolerance",
            "Short-circuit kAIC margin"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 3.1",
        exp: "Adequacy checking under Annex A-6 requires evaluating both maximum fault current kAIC ratings and minimum fault current protection pick-up margins."
    },
    {
        q: "Which entity holds WESM market operator status in the Philippines, referenced in Section 2(t)?",
        options: [
            "The Department of Energy (DOE)",
            "Independent Electricity Market Operator of the Philippines (IEMOP)",
            "The Energy Regulatory Commission (ERC)",
            "The National Transmission Corporation (TRANSCO)"
        ],
        ans: 1,
        citation: "Resolution 18, Section 2(w)",
        exp: "IEMOP operates WESM and coordinates with TRANSCO, SO, and TNP in the consultation of Priority Projects."
    },
    {
        q: "Under Section 8(b) (Case B), if the TNP's completion date is delayed, what must the GenCo secure first from the DOE?",
        options: [
            "Local municipal permit approvals",
            "Endorsement certifying the project's ATP status and integration need",
            "A direct cash subsidy contract",
            "WESM market clearance"
        ],
        ans: 1,
        citation: "Resolution 18, Section 6 & 8",
        exp: "The GenCo must obtain DOE endorsement acting as integration check under Case B before filing with the ERC."
    },
    {
        q: "What specific role does the System Operator (SO) play during the ATP commissioning phase?",
        options: [
            "Witnessing and certifying the testing, calibration, and synchronization",
            "Approving the final FMV audit",
            "Collecting the wheeling rate tariffs",
            "Conducting the initial land survey"
        ],
        ans: 0,
        citation: "Resolution 18, Section 2 & 10",
        exp: "The SO witnesses and certifies the technical testing and synchronization of the completed facility with the national grid."
    },
    {
        q: "What is the consequence if the GenCo and TNP fail to execute a takeover MOA for a project that ceases to be a PTP line?",
        options: [
            "The GenCo faces connection suspension, rate reset recovery forfeiture, and administrative sanctions",
            "The DU automatically assumes operation",
            "The assets are donated to the municipal government",
            "No consequence applies if completed within 12 months"
        ],
        ans: 0,
        citation: "Resolution 18, Section 5 & 20",
        exp: "Failure to execute the mandatory takeover MOA is a violation that triggers connection suspension and administrative sanctions."
    },
    {
        q: "Under Section 10, if the TNP delays the takeover of an ATP, what clause in the Section 9 MOA is triggered?",
        options: [
            "Clause 9(i) - Liquidated damages and penalties for delay",
            "Clause 9(f) - Takeover reimbursement valuation changes",
            "Clause 9(j) - Dispute escalation to judicial courts",
            "No clause is triggered"
        ],
        ans: 0,
        citation: "Resolution 18, Section 9(i) & 10",
        exp: "TNP takeover delays trigger the penalties and liquidated damages clause detailed in the executed takeover MOA."
    },
    {
        q: "What is the maximum limit on liquidated damages for construction delays under standard MOA terms?",
        options: [
            "5% of total project cost",
            "10% of total estimated project cost",
            "15% of total estimated project cost",
            "20% of total estimated project cost"
        ],
        ans: 1,
        citation: "Resolution 18, Section 9(i)",
        exp: "Contractual liquidated damages for delay are capped at a maximum of 10% of the total project cost."
    },
    {
        q: "In the event of a dispute between the GenCo and the TNP during construction, what is the default legal recourse under Section 9(j)?",
        options: [
            "Direct litigation in commercial courts immediately",
            "Good faith negotiations, followed by mediation, and then regulatory arbitration before the ERC",
            "Submission to the WESM Board for final vote",
            "Public consultation and DU referendum"
        ],
        ans: 1,
        citation: "Resolution 18, Section 9(j)",
        exp: "Dispute resolution requires good faith negotiations, then mediation, followed by formal arbitration before the ERC."
    },
    {
        q: "Does a GenCo earn a regulated rate of return on equity (ROE) for a completed and turned over ATP?",
        options: [
            "Yes, the same as the TNP's regulated rate",
            "No. The GenCo is paid a lump-sum optimized FMV reimbursement. The TNP folds the asset into its RAB to earn the return.",
            "Yes, a flat 10% ROE per year",
            "Only if the project was built under Case C criteria"
        ],
        ans: 1,
        citation: "Resolution 18, Section 10",
        exp: "The GenCo receives a lump-sum FMV reimbursement. The TNP owns the asset and folds it into its Regulatory Asset Base (RAB) to recover and earn returns."
    },
    {
        q: "What is the base legal authority under which the ERC issues Resolution 18?",
        options: [
            "Section 43(r) of the EPIRA (RA 9136)",
            "Section 5 of the Commonwealth Act No. 146",
            "Section 8 of Republic Act No. 9511",
            "Section 11 of the EVOSS Act"
        ],
        ans: 0,
        citation: "Resolution 18, Article I, Section 1",
        exp: "The ERC issues implementing regulations pursuant to the regulatory powers granted under Section 43(r) of EPIRA."
    },
    {
        q: "Under Section 12, what standard must TRANSCO's capital expenditure applications comply with?",
        options: [
            "Simplified government agency budget requests",
            "CAPEX rules and guidelines applicable to private regulated utilities (the TNP)",
            "Special state project accounting audits",
            "No specific guidelines apply to TRANSCO"
        ],
        ans: 1,
        citation: "Resolution 18, Section 12",
        exp: "Section 12 mandates that TRANSCO's CAPEX application must follow the guidelines and rules applicable to the TNP."
    },
    {
        q: "What is the default duration in days for parties to resolve a billing dispute amicably under standard MOAs?",
        options: [
            "10 calendar days",
            "15 calendar days from formal written notice",
            "30 calendar days from formal written notice",
            "60 calendar days"
        ],
        ans: 1,
        citation: "Resolution 18, Section 9(j)",
        exp: "Standard dispute clauses require parties to attempt executive resolution for 15 days before escalating to mediation."
    },
    {
        q: "What is the nominal frequency tolerance checked in grid compliance audits under PGC Chapter 4?",
        options: [
            "59.0 Hz to 61.0 Hz",
            "59.7 Hz to 60.3 Hz under normal grid conditions",
            "59.5 Hz to 60.5 Hz",
            "58.5 Hz to 61.5 Hz"
        ],
        ans: 1,
        citation: "Resolution 18 & PGC Chapter 4",
        exp: "The PGC nominal frequency limit is 60 Hz, with a normal operational tolerance between 59.7 Hz and 60.3 Hz."
    },
    {
        q: "Under Section 4, what happens if units belonging to a single GenCo are later split into separate COCs?",
        options: [
            "Point-to-point status is forfeited, triggering mandatory transfer to TRANSCO",
            "The facility remains Point-to-Point under shared custody",
            "The GenCo pays a flat administrative fine and retains dedicated status",
            "A joint DU connection agreement is required"
        ],
        ans: 0,
        citation: "Resolution 18, Section 4 & 5",
        exp: "Shared use under separate COCs violates the single-user condition, forfeiting Point-to-Point status and triggering transfer."
    },
    {
        q: "What document is required to prove that civil works for a connection project comply with building codes under Annex A-6?",
        options: [
            "A local building permit only",
            "Structural stability certifications signed by a licensed Civil/Structural Engineer",
            "The DU connection clearance letter",
            "No structural certifications are required"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6 required documents",
        exp: "Filing requires structural stability calculations and blueprints certified by a licensed Civil/Structural Engineer."
    },
    {
        q: "What is the minimum statistical confidence level for t-stat validations under Annex A-6, Section 2?",
        options: [
            "90% confidence level (|t-stat| > 1.64)",
            "95% confidence level (|t-stat| > 2)",
            "99% confidence level (|t-stat| > 2.58)",
            "No confidence checks are performed"
        ],
        ans: 1,
        citation: "Resolution 18, Annex A-6, Section 2",
        exp: "t-stat model tests must demonstrate a 95% confidence level, typically evaluated as |t-stat| > 2 (p-value < 0.1)."
    },
    {
        q: "What specific detail must be shown in the single-line diagram (SLD) submitted under Annex A-1?",
        options: [
            "Switchyard isolation points, breaker ratings, grounding grid connections, and boundary metering points",
            "Control room air conditioning routing",
            "Substation corporate office blueprints",
            "Transformer shipping crates dimensions"
        ],
        ans: 0,
        citation: "Resolution 18, Annex A-1 required documents",
        exp: "The SLD must detail technical grid interface points, circuit breaker ratings, isolation links, and boundary revenue meters."
    },
    {
        q: "Under Section 19, what happens to pending point-to-point authorization applications that are found to have multi-user integration?",
        options: [
            "They are automatically re-classified as ATP applications, requiring a takeover MOA",
            "They are summarily dismissed without appeal",
            "They are approved with permanent exemptions",
            "They are transferred to local cooperatives"
        ],
        ans: 0,
        citation: "Resolution 18, Section 19",
        exp: "Pending applications serving multi-user grid functions are re-classified as ATPs and must comply with takeover MOA guidelines."
    },
    {
        q: "What is the maximum timeline in calendar days for the ERC to render a decision on a completed Point-to-Point application under EVOSS?",
        options: [
            "30 calendar days",
            "60 calendar days",
            "90 calendar days",
            "120 calendar days"
        ],
        ans: 1,
        citation: "Resolution 18, Section 17",
        exp: "Section 17 requires the Commission to resolve Point-to-Point applications within 60 calendar days under the EVOSS Act."
    }
];

let currentQuestionIdx = 0;
    let quizScore = 0; // Cumulative score: Right minus Wrong
    let correctCount = 0;
    let incorrectCount = 0;

    const quizQuestion = document.getElementById('quizQuestion');
    const quizOptions = document.getElementById('quizOptions');
    const quizProgress = document.getElementById('quizProgress');
    const quizScoreText = document.getElementById('quizScore');
    const quizContainer = document.getElementById('quizContainer');
    const quizResult = document.getElementById('quizResult');
    const quizFinalMsg = document.getElementById('quizFinalMsg');
    const restartQuizBtn = document.getElementById('restartQuizBtn');
    const quizExplanation = document.getElementById('quizExplanation');
    const quizNextBtn = document.getElementById('quizNextBtn');

    function renderQuizQuestion() {
        if (!quizQuestion || !quizOptions || !quizProgress || !quizScoreText) return;
        const qData = quizQuestions[currentQuestionIdx];

        quizQuestion.textContent = `${currentQuestionIdx + 1}. ${qData.q}`;
        quizOptions.innerHTML = "";
        
        if (quizExplanation) {
            quizExplanation.style.display = "none";
            quizExplanation.innerHTML = "";
        }
        if (quizNextBtn) {
            quizNextBtn.style.display = "none";
        }

        qData.options.forEach((optText, idx) => {
            const btn = document.createElement("button");
            btn.className = "btn btn-secondary";
            btn.style.width = "100%";
            btn.style.textAlign = "left";
            btn.style.fontSize = "12px";
            btn.style.padding = "10px 14px";
            btn.textContent = optText;
            
            btn.addEventListener('click', () => {
                handleQuizAnswer(idx);
            });
            quizOptions.appendChild(btn);
        });

        quizProgress.textContent = `Question ${currentQuestionIdx + 1} of ${quizQuestions.length}`;
        quizScoreText.textContent = `Score: ${quizScore}`;
    }

    function handleQuizAnswer(selectedIdx) {
        const qData = quizQuestions[currentQuestionIdx];
        const buttons = quizOptions.querySelectorAll('button');

        buttons.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === qData.ans) {
                btn.style.background = "#d4edda";
                btn.style.color = "#155724";
                btn.style.border = "1px solid #c3e6cb";
            } else if (idx === selectedIdx) {
                btn.style.background = "#f8d7da";
                btn.style.color = "#721c24";
                btn.style.border = "1px solid #f5c6cb";
            }
        });

        const isCorrect = (selectedIdx === qData.ans);
        if (isCorrect) {
            correctCount++;
        } else {
            incorrectCount++;
        }
        // Right minus Wrong formula
        quizScore = correctCount - incorrectCount;
        quizScoreText.textContent = `Score: ${quizScore}`;

        if (quizExplanation) {
            quizExplanation.style.display = "block";
            if (isCorrect) {
                quizExplanation.style.borderColor = "#c3e6cb";
                quizExplanation.style.backgroundColor = "rgba(212, 237, 218, 0.2)";
                quizExplanation.innerHTML = `<strong style="color: #155724; display:block; margin-bottom:6px;">✓ Correct!</strong>
                    <strong>Reference:</strong> [${qData.citation}]<br>
                    <p style="margin-top:6px; color:var(--text-secondary);">${qData.exp}</p>`;
            } else {
                quizExplanation.style.borderColor = "#f5c6cb";
                quizExplanation.style.backgroundColor = "rgba(248, 215, 218, 0.2)";
                quizExplanation.innerHTML = `<strong style="color: #721c24; display:block; margin-bottom:6px;">✗ Incorrect!</strong>
                    <strong>Reference:</strong> [${qData.citation}]<br>
                    <p style="margin-top:6px; color:var(--text-secondary);">${qData.exp}</p>`;
            }
        }

        if (quizNextBtn) {
            quizNextBtn.style.display = "block";
            if (currentQuestionIdx === quizQuestions.length - 1) {
                quizNextBtn.textContent = "View Final Evaluation";
            } else {
                quizNextBtn.textContent = "Next Question";
            }
        }
    }

    if (quizNextBtn) {
        quizNextBtn.addEventListener('click', () => {
            currentQuestionIdx++;
            if (currentQuestionIdx < quizQuestions.length) {
                renderQuizQuestion();
            } else {
                showQuizResults();
            }
        });
    }

    function showQuizResults() {
        if (!quizContainer || !quizResult || !quizFinalMsg) return;
        quizContainer.style.display = 'none';
        quizResult.style.display = 'block';

        let verdict = "";
        if (quizScore >= 40) {
            verdict = "Outstanding! You are a Grid Compliance Master with expert-level understanding of ERC Resolution No. 18 grid regulations.";
        } else if (quizScore >= 25) {
            verdict = "Well Done! You have solid understanding of Point-to-Point lines, ATP takeovers, and Priority Projects.";
        } else if (quizScore >= 10) {
            verdict = "Passing Score! You have a basic grasp of the rules, but we recommend checking specific checklists (Annex A-6) before filing.";
        } else {
            verdict = "Review Required. Your adjusted score is low. Please reread the chapters on corporate SPVs (Section 4), ATP delay cases (Section 8), and pre-filing requirements.";
        }

        quizFinalMsg.innerHTML = `<h4>Evaluation Completed</h4>
            <div style="margin: 20px 0; padding: 14px; background:var(--bg-secondary); border-radius:var(--border-radius-md); border:var(--border-width) var(--border-style) var(--border-color); display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; justify-content:space-between;"><span>Correct Answers:</span><strong style="color:#155724;">+${correctCount}</strong></div>
                <div style="display:flex; justify-content:space-between;"><span>Incorrect Answers:</span><strong style="color:#721c24;">-${incorrectCount}</strong></div>
                <div style="display:flex; justify-content:space-between; border-top:var(--border-width) var(--border-style) var(--border-color); padding-top:8px; font-size:16px;"><span>Final Adjusted Score (Right - Wrong):</span><strong style="color:var(--color-accent);">${quizScore}</strong></div>
            </div>
            <p>${verdict}</p>`;
    }

    if (restartQuizBtn) {
        restartQuizBtn.addEventListener('click', () => {
            currentQuestionIdx = 0;
            quizScore = 0;
            correctCount = 0;
            incorrectCount = 0;
            if (quizContainer && quizResult) {
                quizContainer.style.display = 'block';
                quizResult.style.display = 'none';
            }
            renderQuizQuestion();
        });
    }

    renderQuizQuestion();

    // ==========================================
    // 14. Info Popups / Modals Trigger
    // ==========================================
    const infoModal = document.getElementById('infoModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalCloseBtn = document.getElementById('modalCloseBtn');

    const popupData = {
        "pop-sidequest": {
            title: "Professional Electrical Engineer Sidequest",
            body: "Engr. Franz Xyrlo I. Tobias, PEE."
        },
        "pop-qa": {
            title: "AI Compliance Assistant Help",
            body: "The chatbot processes questions regarding dedicated point-to-point lines, Associated Transmission Projects (ATPs), Priority Projects, and cost recovery resets. It is loaded with citations directly referencing Resolution 18."
        },
        "pop-intro-callout": {
            title: "Resolution 18 Background",
            body: "Resolution 18, Series of 2026 establishes the implementing rules for third-party financing of transmission grid expansions. It protects consumers by ensuring costs are audited and optimized before rate-recovery takes place."
        },
        "pop-ptp-checker": {
            title: "Point-to-Point Compliance Check",
            body: "Dedicated point-to-point lines are solely owned/operated by a GenCo for connection. If any other generation plant, sister entity (different COC), or public load connects to it, the line ceases to be point-to-point. Ownership must transfer to TRANSCO under Section 5."
        },
        "pop-atp-wizard": {
            title: "ATP Eligibility Logic",
            body: "Generation companies may build ATPs if the TNP has not awarded construction (Section 8.a), or if completion is delayed (Section 8.b), or if the project is critical for PEP transition targets (Section 8.c)."
        },
        "pop-pp-planner": {
            title: "Priority Project Frameworks",
            body: "TRANSCO builds PPs under Section 11. It can use its own capital, form Joint Ventures with private firms, or coordinate with other GOCCs. Costs are recovered through rate resets, and impleading the TNP is mandatory."
        },
        "pop-timeline": {
            title: "Timeline Computation",
            body: "Project timelines are mapped backwards from the target plant Commercial Operation Date (COD). This ensures studies (SIS/FS) and contracts (MOA) are approved by the ERC in time for construction buffers."
        },
        "pop-checklists": {
            title: "Filing Checklists",
            body: "Filing checklists correspond to Annexes A-1 to A-6. Applicants must satisfy all items—including financial models, forecasting equations, and safety margins—before the ERC schedules formal hearings."
        },
        "pop-bom": {
            title: "Bill of Materials (BOM) Estimator",
            body: "Replicates itemized project cost tables in Annex A-6. Input substation power transformers, transmission line conductors, and civil works to build a total project estimate and calculate optimized takeover values."
        },
        "pop-tech-sim": {
            title: "Grid Technical Simulator",
            body: "Simulate protection safety margins (circuit breaker kAIC), loading limits (Normal vs. N-1 contingency), and voltage variation limits (0.95 to 1.05 p.u.) required under PGC and Annex A-6 checklists."
        },
        "pop-sworn": {
            title: "Sworn Permit Manifestation",
            body: "Under Annex A-1, Item 12, applicants must submit a sworn declaration verifying that all necessary permits (e.g. ECC, building permits) have been filed with government agencies. This tool helps format that declaration."
        },
        "pop-quiz": {
            title: "Compliance Readiness Evaluation",
            body: "Tests your comprehension of Resolution 18 regulations. Topics include Dedicated lines (Section 4), ATP criteria (Section 8), cost recovery (Section 10/15), and necessary parties (Section 18)."
        },
        "pop-spv-diagnostic": {
            title: "Multi-COC SPV Diagnostic Help",
            body: "Under Article II, Section 4, a facility utilized by multiple generating plants with separate COCs (even if owned by sister SPVs under one parent) does not qualify for Point-to-Point status. This tool evaluates compliance."
        },
        "pop-moa-builder": {
            title: "MOA Minimum Clause Builder Help",
            body: "Article III, Section 9 specifies 10 mandatory provisions for the takeover agreement between the GenCo and the TNP, including scope, FMV takeover terms, delay penalties, and dispute resolution."
        },
        "pop-dispute-sandbox": {
            title: "Dispute & Liquidated Damages Sandbox Help",
            body: "Under Section 9(i) and 9(j), delays in construction or takeover trigger liquidated damages (typically 0.1% of cost per day, capped at 10%). Disputes escalate from negotiations to PDRCI/ERC arbitration."
        },
        "pop-legacy-pathfinder": {
            title: "Legacy Pt-P Asset Transition Path Finder Help",
            body: "Article VI, Section 19 governs legacy assets. Point-to-point lines operating before June 2026 can remain dedicated if they serve only one user. If they connect others, they must transition to ATPs via a MOA."
        }
    };

    function showModal(popupKey) {
        if (!infoModal || !modalTitle || !modalBody) return;
        const data = popupData[popupKey];
        if (!data) return;

        modalTitle.textContent = data.title;
        modalBody.innerHTML = data.body;
        infoModal.classList.add('show');
    }

    function closeModal() {
        if (infoModal) infoModal.classList.remove('show');
    }

    document.querySelectorAll('.info-trigger').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const popupKey = trigger.getAttribute('data-popup');
            showModal(popupKey);
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    if (infoModal) {
        infoModal.addEventListener('click', (e) => {
            if (e.target === infoModal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });


    // ==========================================
    // 15. Multi-COC SPV Diagnostic Tool
    // ==========================================
    const diagnoseSpvBtn = document.getElementById('diagnoseSpvBtn');
    if (diagnoseSpvBtn) {
        diagnoseSpvBtn.addEventListener('click', () => {
            const corp = document.getElementById('spvCorpStruct').value;
            const coc = document.getElementById('spvCocStatus').value;
            const res = document.getElementById('spvResult');
            if (res) {
                res.style.display = 'block';
                if (corp === 'unrelated') {
                    res.className = "check-result-container warning";
                    res.innerHTML = `<h4>MANDATORY TRANSCO TRANSFER</h4><p>Independent, unrelated companies sharing transmission connection facilities <strong>do not</strong> qualify for point-to-point status under Article II, Section 4. The line is classified as an Associated Transmission Project (ATP) and ownership must transfer to TRANSCO. [Resolution 18, Section 4 & 5]</p>`;
                } else if (corp === 'sister' && coc === 'multiple') {
                    res.className = "check-result-container warning";
                    res.innerHTML = `<h4>MANDATORY TRANSCO TRANSFER</h4><p>Shared connection facilities serving plants owned by sister SPVs with separate Certificates of Compliance (COCs) <strong>shall not</strong> qualify as dedicated point-to-point lines under Article II, Section 4. Ownership must legally transfer to TRANSCO, and O&M must be taken over by the TNP (NGCP). [Resolution 18, Section 4 & 5]</p>`;
                } else if (corp === 'sister' && coc === 'one') {
                    res.className = "check-result-container success";
                    res.innerHTML = `<h4>POINT-TO-POINT ELIGIBLE (PENDING REVIEW)</h4><p>Shared connection facility under a single consolidated COC may qualify for Dedicated Point-to-Point status. GenCos must apply for prior ERC authorization. If units later split COCs, mandatory transfer will trigger. [Resolution 18, Section 4]</p>`;
                } else {
                    if (coc === 'one') {
                        res.className = "check-result-container success";
                        res.innerHTML = `<h4>DEDICATED POINT-TO-POINT ELIGIBLE</h4><p>Your setup conforms to the single-user condition of Article II, Section 4. You must secure prior ERC authorization before constructing or operating the line. [Resolution 18, Section 4]</p>`;
                    } else {
                        res.className = "check-result-container warning";
                        res.innerHTML = `<h4>MANDATORY TRANSCO TRANSFER</h4><p>Even under a single generation company, separate COCs for different units utilizing the line violates the strict single-user condition. This triggers mandatory ownership transfer. [Resolution 18, Section 4 & 5]</p>`;
                    }
                }
            }
        });
    }

    // ==========================================
    // 16. MOA Minimum Clause Builder
    // ==========================================
    const buildMoaBtn = document.getElementById('buildMoaBtn');
    if (buildMoaBtn) {
        buildMoaBtn.addEventListener('click', () => {
            const name = document.getElementById('moaProjName').value || "Laoag Solar Connection Project";
            const cost = parseFloat(document.getElementById('moaProjCost').value) || 200.0;
            const rate = parseFloat(document.getElementById('moaPenaltyRate').value) || 0.1;
            const forumVal = document.getElementById('moaDisputeForum').value;
            const res = document.getElementById('moaResult');

            let forumText = "Energy Regulatory Commission (ERC) in accordance with its rules of practice";
            if (forumVal === 'pdrci') forumText = "Philippine Dispute Resolution Center, Inc. (PDRCI)";
            else if (forumVal === 'court') forumText = "competent courts in Pasig City, Metro Manila";

            const penaltyCost = (cost * (rate / 100)).toFixed(3);

            if (res) {
                res.style.display = 'block';
                res.innerHTML = `<strong>DRAFT CLAUSES FOR TAKE-OVER AGREEMENT: ${name.toUpperCase()}</strong>

<strong>CLAUSE 1: SCOPE OF THE PROJECT [Section 9(a)]</strong>
The Developer (Generation Company) shall construct the ${name} consisting of grid connection switchyards and substations estimated at PHP ${cost.toFixed(2)} Million conforming to the approved System Impact Study (SIS) and Facilities Study (FS).

<strong>CLAUSE 2: PHYSICAL TAKEOVER & O&M [Section 10]</strong>
Upon mechanical completion and successful testing, the Developer shall turn over possession and operation of the ${name} to the Transmission Network Provider (TNP) for operation and maintenance in accordance with the Grid Code and Concession Agreement.

<strong>CLAUSE 3: REIMBURSEMENT & VALUATION [Section 9(f) & 10]</strong>
The TNP shall reimburse the Developer the Optimized Fair Market Value (FMV) of the completed ${name} as finalized in the Final Determination of the TNP's rate reset application following the takeover.

<strong>CLAUSE 4: DELAY PENALTIES & LIQUIDATED DAMAGES [Section 9(i)]</strong>
If either party fails to meet the milestones in Annex A-4, the defaulting party shall pay liquidated damages equal to ${rate}% of the project cost per day of delay (equivalent to PHP ${penaltyCost} Million/day), capped at 10% of the total cost.

<strong>CLAUSE 5: ESCALATION & DISPUTE RESOLUTION [Section 9(j)]</strong>
Any disputes regarding the design, costing, or takeover of the facility shall first be negotiated in good faith. Unresolved disputes shall be referred to arbitration before the ${forumText}.`;
            }
        });
    }

    // ==========================================
    // 17. Dispute & Liquidated Damages Sandbox
    // ==========================================
    const disputeDays = document.getElementById('disputeDays');
    const disputeDaysVal = document.getElementById('disputeDaysVal');
    const simulateDisputeBtn = document.getElementById('simulateDisputeBtn');

    if (disputeDays && disputeDaysVal) {
        disputeDays.addEventListener('input', () => {
            disputeDaysVal.textContent = disputeDays.value;
        });
    }

    if (simulateDisputeBtn) {
        simulateDisputeBtn.addEventListener('click', () => {
            const scenario = document.getElementById('disputeScenario').value;
            const cost = parseFloat(document.getElementById('disputeFacilityCost').value) || 200.0;
            const days = parseInt(disputeDays.value) || 45;
            const res = document.getElementById('disputeResult');

            const dailyRate = 0.001; // 0.1% per day
            let penalty = cost * dailyRate * days;
            const maxPenalty = cost * 0.10; // capped at 10%
            let isCapped = false;
            if (penalty > maxPenalty) {
                penalty = maxPenalty;
                isCapped = true;
            }

            let stageTitle = "";
            let stageDesc = "";
            let stageClass = "";
            
            if (days <= 15) {
                stageTitle = "Stage 1: Amicable Executive Negotiations";
                stageDesc = "The parties have fifteen (15) days to resolve the billing/milestone dispute in good faith through direct executive negotiations. [Resolution 18, Section 9(j)]";
                stageClass = "success";
            } else if (days <= 45) {
                stageTitle = "Stage 2: Third-Party Mediation";
                stageDesc = "Unresolved issues are escalated to mediation under the OATS Dispute Resolution framework or standard PDRCI guidelines. [Resolution 18, Section 9(j)]";
                stageClass = "warning";
            } else if (days <= 90) {
                stageTitle = "Stage 3: Formal ERC Arbitration Filing";
                stageDesc = "Disputes are formally filed with the Commission for summary regulatory arbitration and evidentiary hearings. [Resolution 18, Section 20]";
                stageClass = "warning";
            } else {
                stageTitle = "Stage 4: Appellate Judicial Review";
                stageDesc = "Decisions of the Commission are subject to judicial review before the Court of Appeals or Supreme Court under administrative appeal procedures. [Article VII]";
                stageClass = "danger";
            }

            const partyText = scenario === 'genco' ? "GenCo (Developer)" : "TNP (NGCP)";

            if (res) {
                res.style.display = 'block';
                res.className = `check-result-container ${stageClass}`;
                res.innerHTML = `
                    <h4>SIMULATION SUMMARY: ${stageTitle}</h4>
                    <p style="margin-bottom: 8px;"><strong>Accrued Delay:</strong> ${days} days by ${partyText}</p>
                    <p style="margin-bottom: 8px;"><strong>Estimated Liquidated Damages:</strong> PHP ${penalty.toFixed(3)} Million ${isCapped ? "(CAPPED AT 10% MAX)" : ""}</p>
                    <p style="font-style: italic; font-size: 11px; margin-top: 8px;">${stageDesc}</p>
                `;
            }
        });
    }

    // ==========================================
    // 18. Legacy Pt-P Asset Transition Path Finder
    // ==========================================
    const findLegacyPathBtn = document.getElementById('findLegacyPathBtn');
    if (findLegacyPathBtn) {
        findLegacyPathBtn.addEventListener('click', () => {
            const preJune = document.getElementById('legacyDate').value === 'yes';
            const hasCoc = document.getElementById('legacyCoc').value === 'yes';
            const serveOthers = document.getElementById('legacyOtherUsers').value === 'yes';
            const res = document.getElementById('legacyResult');

            if (res) {
                res.style.display = 'block';
                if (!hasCoc) {
                    res.className = "check-result-container danger";
                    res.innerHTML = `<h4>COMPLIANCE CRITICAL: COC REQUIRED</h4><p>A Certificate of Compliance (COC) is a non-negotiable statutory requirement for operating generating units and associated lines. Secure your COC first before seeking transition. [Resolution 18, Article II, Section 4]</p>`;
                } else if (serveOthers) {
                    res.className = "check-result-container warning";
                    res.innerHTML = `<h4>MANDATORY TRANSITORY TRANSFER (Section 19)</h4><p>Because the legacy line serves other grid users, it does not satisfy the single-user condition. You must execute a transitional takeover MOA with the TNP. The line will transition to an Associated Transmission Project (ATP), and you may seek optimized FMV reimbursement in the subsequent rate reset. [Resolution 18, Section 19]</p>`;
                } else {
                    if (preJune) {
                        res.className = "check-result-container success";
                        res.innerHTML = `<h4>RETAIN DEDICATED PT-P STATUS (Section 19)</h4><p>Since your plant is sole-use and was completed prior to June 2026, you can maintain dedicated Point-to-Point status. You must verify that your prior ERC authorization remains valid and file certificates under Article II. [Resolution 18, Section 4 & 19]</p>`;
                    } else {
                        res.className = "check-result-container warning";
                        res.innerHTML = `<h4>NEW POINT-TO-POINT FILING REQUIRED</h4><p>Since the facility is post-June 2026, it is classified as a new line. You must apply for standard authorization to develop, own, and operate a Dedicated Point-to-Point facility under Article II, Section 4. [Resolution 18, Section 4]</p>`;
                    }
                }
            }
        });
    }

});
