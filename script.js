
// ==========================================
// 01. ELEMENTS
// ==========================================

const home = document.querySelector(".home-section");

const background = document.querySelector(".home-background");

const homeContent = document.querySelector(".home-content");

const scrollIndicator = document.querySelector(".scroll-indicator");

const header = document.querySelector(".site-header");

const sections = document.querySelectorAll("main section");

const navLinks = document.querySelectorAll(".nav-link");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// ==========================================
// 02. SCROLL-CONTROLLED CINEMATIC EFFECTS
// ==========================================

let scrollScheduled = false;

function updateScrollEffects() {

    const scrollY = window.scrollY;

    const homeHeight = home.offsetHeight;

    const progress = Math.min(
        Math.max(scrollY / homeHeight, 0),
        1
    );

    if (!reducedMotion.matches) {

        // Background moves more slowly than the page.

        background.style.transform =
            `translateY(${progress * homeHeight * 0.30}px)`;

        // Typography slowly fades as visitors scroll.

        homeContent.style.opacity =
            Math.max(0, 1 - progress * 1.5);

        homeContent.style.transform =
            `translateY(${progress * 100}px)`;

        // Fade the scroll indicator.

        scrollIndicator.style.opacity =
            Math.max(0, 1 - progress * 3);

    } else {

        background.style.transform = "";

        homeContent.style.transform = "";

        homeContent.style.opacity = "";

        scrollIndicator.style.opacity = "";

    }

    updateNavigation();

    scrollScheduled = false;

}


function handleScroll() {

    if (!scrollScheduled) {

        window.requestAnimationFrame(
            updateScrollEffects
        );

        scrollScheduled = true;

    }

}

window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
);


// ==========================================
// 03. AUTOMATIC NAVIGATION HIGHLIGHT
// ==========================================

function updateNavigation() {

    const offset = header.offsetHeight + 100;

    let currentSection = "home";

    sections.forEach(section => {

        if (
            section.getBoundingClientRect().top
            <= offset
        ) {

            currentSection = section.id;

        }

    });

    if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 5
    ) {

        currentSection = "contact";

    }

    navLinks.forEach(link => {

        const active =
            link.getAttribute("href") ===
            "#" + currentSection;

        link.classList.toggle("active", active);

        if (active) {

            link.setAttribute(
                "aria-current",
                "location"
            );

        } else {

            link.removeAttribute("aria-current");

        }

    });

}


// ==========================================
// 04. FLOATING PARTICLE SYSTEM
// ==========================================

const canvas = document.getElementById("particles");

const ctx = canvas.getContext("2d");

let particles = [];

let width = 0;

let height = 0;

let animationFrame = null;

let homeVisible = true;

let lastTime = 0;


// Configure the particle canvas.

function resizeCanvas() {

    width = home.clientWidth;

    height = home.clientHeight;

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = width * pixelRatio;

    canvas.height = height * pixelRatio;

    ctx.setTransform(
        pixelRatio, 0, 0,
        pixelRatio, 0, 0
    );

    createParticles();

}


// Create subtle floating particles.

function createParticles() {

    particles = [];

    const particleCount =
        width < 768 ? 30 : 65;

    for (let i = 0; i < particleCount; i++) {

        particles.push({

            x: Math.random() * width,

            y: Math.random() * height,

            radius:
                Math.random() * 1.1 + 0.3,

            speedX:
                (Math.random() - 0.5) * 9,

            speedY:
                -(Math.random() * 10 + 3),

            opacity:
                Math.random() * 0.25 + 0.08

        });

    }

}


// Animate the particles.

function animateParticles(time) {

    animationFrame = null;

    if (
        !homeVisible ||
        document.hidden ||
        reducedMotion.matches
    ) {

        lastTime = 0;

        return;

    }

    const delta = lastTime
        ? Math.min((time - lastTime) / 1000, 0.05)
        : 0;

    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    particles.forEach(particle => {

        particle.x += particle.speedX * delta;

        particle.y += particle.speedY * delta;

        if (particle.y < -5) {

            particle.y = height + 5;

            particle.x = Math.random() * width;

        }

        if (particle.x < -5) {

            particle.x = width + 5;

        }

        if (particle.x > width + 5) {

            particle.x = -5;

        }

        ctx.beginPath();

        ctx.arc(

            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2

        );

        ctx.fillStyle =
            `rgba(195, 215, 235, ${particle.opacity})`;

        ctx.fill();

    });

    animationFrame =
        requestAnimationFrame(animateParticles);

}


// Start or stop animation when necessary.

function updateParticleAnimation() {

    const shouldAnimate =

        homeVisible &&
        !document.hidden &&
        !reducedMotion.matches;

    if (shouldAnimate && animationFrame === null) {

        lastTime = 0;

        animationFrame =
            requestAnimationFrame(animateParticles);

    } else if (!shouldAnimate) {

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;

        }

        lastTime = 0;

        ctx.clearRect(0, 0, width, height);

    }

}


// ==========================================
// 05. PERFORMANCE OPTIMIZATION
// ==========================================

if (ctx) {

    resizeCanvas();

    const homeObserver = new IntersectionObserver(

        entries => {

            homeVisible = entries[0].isIntersecting;

            updateParticleAnimation();

        },

        { threshold: 0 }

    );

    homeObserver.observe(home);

    document.addEventListener(

        "visibilitychange",

        updateParticleAnimation

    );

    reducedMotion.addEventListener(

        "change",

        () => {

            updateParticleAnimation();

            updateScrollEffects();

        }

    );

    window.addEventListener(

        "resize",

        resizeCanvas

    );

    updateParticleAnimation();

}

window.addEventListener(
    "resize",
    handleScroll
);

updateScrollEffects();

// ==========================================
// 06. ABOUT — THE IDENTITY
// ==========================================

const aboutSection =
    document.getElementById("about");

if (
    aboutSection &&
    "IntersectionObserver" in window
) {

    aboutSection.classList.add("reveal-ready");

    const aboutObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "is-visible"
                    );

                    observer.unobserve(entry.target);

                }

            });

        },

        {

            threshold: 0.12

        }

    );

    aboutObserver.observe(aboutSection);

}

// ==========================================
// 07. EDUCATION — THE FOUNDATION
// ==========================================

const educationSection =
    document.getElementById("education");

const educationTimeline =
    document.querySelector(".education-timeline");

const educationProgress =
    document.querySelector(".timeline-progress");


// ==========================================
// EDUCATION SCROLL REVEALS
// ==========================================

if (
    educationSection &&
    "IntersectionObserver" in window
) {

    educationSection.classList.add("reveal-ready");

    const educationElements =
        educationSection.querySelectorAll(

            ".education-heading, " +
            ".education-stats, " +
            ".education-item"

        );

    const educationObserver =
        new IntersectionObserver(

            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-visible"
                        );

                        if (
                            entry.target.classList.contains(
                                "education-stats"
                            )
                        ) {

                            animateEducationStats();

                        }

                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.15
            }

        );

    educationElements.forEach(element => {

        educationObserver.observe(element);

    });

}


// ==========================================
// ANIMATED ACADEMIC STATISTICS
// ==========================================

function animateEducationStats() {

    const counters =
        document.querySelectorAll(
            ".education-stat .stat-number"
        );

    counters.forEach(counter => {

        const target =
            Number(counter.dataset.target);

        if (reducedMotion.matches) {

            counter.textContent = target;

            return;

        }

        const duration = 1600;

        const startTime = performance.now();

        counter.textContent = "0";

        function updateCounter(currentTime) {

            const elapsed =
                currentTime - startTime;

            const progress =
                Math.min(elapsed / duration, 1);

            const easedProgress =
                1 - Math.pow(1 - progress, 3);

            counter.textContent =
                Math.floor(target * easedProgress);

            if (progress < 1) {

                requestAnimationFrame(updateCounter);

            } else {

                counter.textContent = target;

            }

        }

        requestAnimationFrame(updateCounter);

    });

}


// ==========================================
// SCROLL-CONTROLLED TIMELINE
// ==========================================

let educationScrollScheduled = false;

function updateEducationTimeline() {

    if (!educationTimeline || !educationProgress) {

        educationScrollScheduled = false;

        return;

    }

    const timelineRect =
        educationTimeline.getBoundingClientRect();

    const viewportPoint =
        window.innerHeight * 0.55;

    const progress =
        Math.min(

            Math.max(

                (viewportPoint - timelineRect.top) /
                timelineRect.height,

                0

            ),

            1

        );

    educationProgress.style.height =
        reducedMotion.matches
            ? "100%"
            : `${progress * 100}%`;

    educationScrollScheduled = false;

}


function handleEducationScroll() {

    if (!educationScrollScheduled) {

        educationScrollScheduled = true;

        requestAnimationFrame(
            updateEducationTimeline
        );

    }

}


window.addEventListener(

    "scroll",

    handleEducationScroll,

    { passive: true }

);

window.addEventListener(

    "resize",

    handleEducationScroll

);

reducedMotion.addEventListener(

    "change",

    handleEducationScroll

);

updateEducationTimeline();

// ==========================================
// 08. EXPERIENCE — THE JOURNEY
// ==========================================

const experienceSection =
    document.getElementById("experience");

const experienceCards =
    document.querySelectorAll(".experience-card");


// ==========================================
// EXPERIENCE SCROLL REVEALS
// ==========================================

if (
    experienceSection &&
    "IntersectionObserver" in window
) {

    experienceSection.classList.add("reveal-ready");

    const experienceElements =
        experienceSection.querySelectorAll(

            ".experience-heading, .experience-card"

        );

    const experienceObserver =
        new IntersectionObserver(

            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "is-visible"
                        );

                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.12
            }

        );

    experienceElements.forEach(element => {

        experienceObserver.observe(element);

    });

}


// ==========================================
// CINEMATIC STACKING EFFECT
// ==========================================

let experienceScrollScheduled = false;

function updateExperienceStack() {

    const compactScreen =

        window.innerWidth <= 768 ||

        window.innerHeight <= 800;

    experienceCards.forEach((card, index) => {

        card.style.zIndex = index + 1;

        if (
            reducedMotion.matches ||
            compactScreen
        ) {

            card.style.transform = "";

            return;

        }

        const nextCard =
            experienceCards[index + 1];

        if (!nextCard) {

            card.style.transform = "scale(1)";

            return;

        }

        const stickyTop =
            header.offsetHeight + 25;

        const nextCardTop =
            nextCard.getBoundingClientRect().top;

        const transitionDistance =
            window.innerHeight * 0.65;

        const progress =
            Math.min(

                Math.max(

                    (
                        stickyTop +
                        transitionDistance -
                        nextCardTop
                    ) / transitionDistance,

                    0

                ),

                1

            );

        const scale =
            1 - progress * 0.065;

        const translate =
            progress * -12;

        card.style.transform =

            `translateY(${translate}px) scale(${scale})`;

    });

    experienceScrollScheduled = false;

}


function handleExperienceScroll() {

    if (!experienceScrollScheduled) {

        experienceScrollScheduled = true;

        requestAnimationFrame(
            updateExperienceStack
        );

    }

}


window.addEventListener(

    "scroll",

    handleExperienceScroll,

    { passive: true }

);

window.addEventListener(

    "resize",

    handleExperienceScroll

);

reducedMotion.addEventListener(

    "change",

    handleExperienceScroll

);

updateExperienceStack();
/* =========================================
   EXPERIENCE — CINEMATIC CHAPTERS
========================================= */

(() => {

    const experienceData = [

        /* CHAPTER 01 */

        {
            chapter: "01",
            theme: "THE FOUNDATION",
            company: "Terraasets Solutions",
            role: "Site Engineer Intern",
            date: "AUG 2022 — OCT 2022",
            location: "HYDERABAD, INDIA",
            image: "siteengineerintern.png",
            portrait: false,

            description:
                "Assisted in structural construction supervision, " +
                "including column casting, engineering drawing " +
                "interpretation, ready-mix concrete coordination " +
                "and construction quality monitoring.",

            metrics: [
                {
                    value: 3,
                    pad: 2,
                    label: "MONTHS OF FIELD EXPERIENCE"
                },
                {
                    value: 2022,
                    label: "PROFESSIONAL JOURNEY BEGAN"
                }
            ],

            skills: [
                "Site Supervision",
                "Structural Construction",
                "RMC Coordination",
                "Quality Control"
            ]
        },

        /* CHAPTER 02 */

        {
            chapter: "02",
            theme: "THE BLUEPRINT",
            company: "VS Associates",
            role: "AutoCAD Draftsman",
            date: "MAR 2023 — NOV 2023",
            location: "HYDERABAD, INDIA",
            image: "autocaddraftsman.png",
            portrait: false,

            description:
                "Prepared construction drawings, architectural " +
                "layouts, structural sections and engineering " +
                "details for residential and high-rise building " +
                "projects, translating design concepts into " +
                "technical documentation.",

            metrics: [
                {
                    value: 7,
                    suffix: "+",
                    label: "ENGINEERING PROJECTS"
                },
                {
                    value: 15,
                    label: "STOREY HIGH-RISE PROJECTS"
                }
            ],

            skills: [
                "AutoCAD",
                "Structural Drafting",
                "Architectural Layouts",
                "Engineering Drawings"
            ]
        },

        /* CHAPTER 03 */

        {
            chapter: "03",
            theme: "THE RESPONSIBILITY",
            company: "Servvel Lubricants & Chemicals",
            role: "Assistant Project Manager",
            date: "NOV 2023 — APR 2024",
            location: "HYDERABAD, INDIA",
            image: "servvel.png",
            portrait: false,

            description:
                "Coordinated manpower, materials, scheduling " +
                "and daily site activities for waterproofing " +
                "operations. Prepared progress reports, quality " +
                "records and project compliance documentation.",

            metrics: [
                {
                    value: 10000,
                    suffix: "+",
                    label: "SQUARE FEET OF WATERPROOFING"
                },
                {
                    value: 10,
                    prefix: "₹",
                    suffix: "L",
                    label: "APPROXIMATE PROJECT VALUE"
                }
            ],

            skills: [
                "Project Management",
                "MS Project",
                "Waterproofing",
                "Resource Coordination"
            ]
        },

        /* CHAPTER 04 */

        {
            chapter: "04",
            theme: "BEYOND ENGINEERING",
            company: "Accenture",
            role: "Associate Software Engineer",
            date: "APR 2024 — JUL 2024",
            location: "MUMBAI, INDIA",
            image: "accenture.png",
            portrait: true,

            description:
                "Developed Salesforce application functionality " +
                "using Apex, Lightning Web Components, HTML " +
                "and CSS. Supported workflow automation, " +
                "dashboard development and cross-functional " +
                "technical collaboration.",

            metrics: [
                {
                    value: 4,
                    pad: 2,
                    label: "MONTHS IN SOFTWARE ENGINEERING"
                },
                {
                    value: 4,
                    pad: 2,
                    label: "DEVELOPMENT TECHNOLOGIES"
                }
            ],

            skills: [
                "Salesforce",
                "Apex",
                "Lightning Web Components",
                "HTML",
                "CSS"
            ]
        },

        /* CHAPTER 05 */

        {
            chapter: "05",
            theme: "THE PURSUIT OF KNOWLEDGE",
            company: "Western New England University",
            role: "Research Assistant",
            date: "SEP 2025 — PRESENT",
            location: "SPRINGFIELD, MASSACHUSETTS",
            image: "research.png",
            portrait: true,

            description:
                "Contributing to transportation and aviation " +
                "safety research focused on aircraft accident " +
                "risk near public-use, non-towered airports. " +
                "Supporting crash consequence modeling, " +
                "data analysis and airport-area risk assessment.",

            metrics: [
                {
                    value: 91,
                    prefix: "PART ",
                    label: "14 CFR AVIATION OPERATIONS"
                },
                {
                    value: 2025,
                    label: "RESEARCH JOURNEY BEGAN"
                }
            ],

            skills: [
                "Transportation Research",
                "Aviation Safety",
                "Risk Modeling",
                "Data Analysis"
            ]
        },

        /* CHAPTER 06 */

        {
            chapter: "06",
            theme: "THE INFRASTRUCTURE",
            company: "Northern Rail Services",
            role:
                "Railroad Infrastructure Maintenance " +
                "& Construction Technician",

            date: "JUL 2026 — PRESENT",
            location: "NEW ENGLAND, USA",
            image: "nrs.png",
            portrait: false,

            description:
                "Supported railroad infrastructure maintenance " +
                "and construction through rail and tie replacement, " +
                "track alignment, switch maintenance, field " +
                "measurements and coordination with railroad " +
                "construction crews.",

            metrics: [
                {
                    value: 25,
                    suffix: "+",
                    label: "RAILROAD PROJECT SITES"
                },
                {
                    value: 3,
                    pad: 2,
                    label: "U.S. STATES"
                }
            ],

            skills: [
                "Railroad Construction",
                "Track Maintenance",
                "Field Measurements",
                "Infrastructure Rehabilitation",
                "Railroad Safety"
            ]
        },

        /* CHAPTER 07 */

        {
            chapter: "07",
            theme: "A NEW BEGINNING",
            company: "Massachusetts Department of Transportation",
            role: "General Construction Inspector I — Construction",
            date: "STARTING NOV 30, 2026",
            location: "WORCESTER, MASSACHUSETTS",
            image: "massdot.png",
            portrait: true,

            description:
                "Beginning a new professional chapter with " +
                "the Massachusetts Department of Transportation, " +
                "Highway District 3, with a focus on highway " +
                "construction inspection, infrastructure quality " +
                "and public transportation infrastructure.",

            metrics: [
                {
                    value: 3,
                    pad: 2,
                    label: "HIGHWAY DISTRICT"
                },
                {
                    value: 2026,
                    label: "A NEW CHAPTER BEGINS"
                }
            ],

            skills: [
                "Highway Construction",
                "Construction Inspection",
                "Infrastructure Quality",
                "Public Service"
            ]
        }

    ];


    /* GENERATE ALL CHAPTERS */

    const chapterContainer =
        document.getElementById("expChapters");

    if (!chapterContainer) return;


    function formatMetric(metric) {

        let number = metric.value.toLocaleString("en-US");

        if (metric.value >= 1900 && metric.value <= 2100) {
            number = String(metric.value);
        }

        if (metric.pad) {
            number = number.padStart(metric.pad, "0");
        }

        return (metric.prefix || "") +
               number +
               (metric.suffix || "");
    }


    chapterContainer.innerHTML = experienceData.map(
        (item, index) => `

        <article class="exp-chapter
            ${item.portrait ? "exp-portrait" : ""}">

            <div class="exp-photo">
                <img
                    src="images/experience/${item.image}"
                    alt="${item.company} experience"
                    loading="lazy"
                >
            </div>

            <div class="exp-chapter-top">
                <span>PROFESSIONAL JOURNEY</span>
                <span>${item.chapter} / 07</span>
            </div>

            <div class="exp-big-number" aria-hidden="true">
                ${item.chapter}
            </div>

            <div class="exp-content">

                <span class="exp-chapter-name">
                    ${item.theme}
                </span>

                <h3 class="exp-company">
                    ${item.company}
                </h3>

                <h4 class="exp-role">
                    ${item.role}
                </h4>

                <div class="exp-meta">
                    <span>${item.date}</span>
                    <span>•</span>
                    <span>${item.location}</span>
                </div>

                <p class="exp-description">
                    ${item.description}
                </p>

                <div class="exp-metrics">

                    ${item.metrics.map(metric => `

                        <div class="exp-metric">

                            <strong
                                data-exp-count="${metric.value}"
                                data-prefix="${metric.prefix || ""}"
                                data-suffix="${metric.suffix || ""}"
                                data-pad="${metric.pad || 0}"
                            >
                                ${formatMetric(metric)}
                            </strong>

                            <span>${metric.label}</span>

                        </div>

                    `).join("")}

                </div>

                <div class="exp-skills">

                    ${item.skills.map(skill =>
                        `<span>${skill}</span>`
                    ).join("")}

                </div>

            </div>

            <div class="exp-chapter-bottom">

                <span>
                    CHAPTER ${item.chapter} / 07
                </span>

                <div class="exp-progress">

                    ${Array.from({ length: 7 }, (_, i) => `
                        <span class="${
                            i <= index ? "exp-complete" : ""
                        }"></span>
                    `).join("")}

                </div>

            </div>

        </article>

    `).join("");


    /* ANIMATED DASHBOARD NUMBERS */

    const expReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    function animateExpCounter(element) {

        if (element.dataset.animated === "true") return;

        element.dataset.animated = "true";

        const target = Number(element.dataset.expCount);
        const prefix = element.dataset.prefix || "";
        const suffix = element.dataset.suffix || "";
        const pad = Number(element.dataset.pad || 0);

        const duration = 1700;
        const startTime = performance.now();

        const isYear = target >= 1900 && target <= 2100;

        const startValue = isYear ? target - 10 : 0;


        function renderNumber(value) {

            let output = isYear
                ? String(value)
                : value.toLocaleString("en-US");

            if (pad) {
                output = output.padStart(pad, "0");
            }

            element.textContent =
                prefix + output + suffix;
        }


        if (expReducedMotion) {
            renderNumber(target);
            return;
        }


        function updateCounter(currentTime) {

            const progress = Math.min(
                (currentTime - startTime) / duration,
                1
            );

            const eased =
                1 - Math.pow(1 - progress, 4);

            const value = Math.floor(
                startValue +
                (target - startValue) * eased
            );

            renderNumber(value);

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                renderNumber(target);
            }

        }

        requestAnimationFrame(updateCounter);

    }


    /* SCROLL-BASED CHAPTER REVEAL */

    const expChapterObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target.classList.add("exp-visible");

                entry.target
                    .querySelectorAll("[data-exp-count]")
                    .forEach(animateExpCounter);

                expChapterObserver.unobserve(entry.target);

            });

        }, {
            threshold: 0.15
        });


    document.querySelectorAll(".exp-chapter")
        .forEach(chapter => {
            expChapterObserver.observe(chapter);
        });


    /* MAIN DASHBOARD ANIMATION */

    const expDashboard = document.querySelector(
        ".exp-dashboard"
    );


    const expDashboardObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target
                    .querySelectorAll("[data-exp-count]")
                    .forEach(animateExpCounter);

                expDashboardObserver.unobserve(
                    entry.target
                );

            });

        }, {
            threshold: 0.2
        });


    if (expDashboard) {
        expDashboardObserver.observe(expDashboard);
    }

})();
/* =========================================
   RESEARCH — INTERACTIVE INTELLIGENCE
========================================= */

(() => {

    const researchSection =
        document.getElementById("research");

    if (!researchSection) return;

    const rsReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* =====================================
       NUMERICAL DASHBOARD
    ===================================== */

    const dashboardData = [

        {
            value: 46,
            label: "ROUND-TRIP DISTANCE",
            unit: "Miles"
        },

        {
            value: 315,
            label: "PASSENGER DEMAND",
            unit: "Passengers per hour"
        },

        {
            value: 115,
            label: "PEAK SECTIONAL LOAD",
            unit: "Passengers per hour"
        },

        {
            value: 40,
            label: "VEHICLE CAPACITY",
            unit: "Seats"
        },

        {
            value: 20.88,
            decimals: 2,
            label: "CAPACITY-LIMITED HEADWAY",
            unit: "Minutes"
        },

        {
            value: 5,
            pad: 2,
            label: "REQUIRED FLEET",
            unit: "Vehicles"
        },

        {
            value: 404,
            prefix: "$",
            label: "TOTAL MODELED SYSTEM COST",
            unit: "Per hour | +12.85% vs. baseline",
            highlight: true
        }

    ];


    const dashboard =
        document.getElementById("rsDashboard");


    function formatResearchNumber(
        value,
        decimals,
        prefix,
        pad
    ) {

        let number = Number(value).toLocaleString(
            "en-US",
            {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }
        );

        if (pad) {
            number = number.padStart(pad, "0");
        }

        return prefix + number;
    }


    dashboard.innerHTML = dashboardData.map(
        item => `

        <div class="rs-stat
            ${item.highlight ? "rs-highlight" : ""}">

            <span>${item.label}</span>

            <strong
                data-rs-count="${item.value}"
                data-decimals="${item.decimals || 0}"
                data-prefix="${item.prefix || ""}"
                data-pad="${item.pad || 0}"
            >
                ${formatResearchNumber(
                    item.value,
                    item.decimals || 0,
                    item.prefix || "",
                    item.pad || 0
                )}
            </strong>

            <small>${item.unit}</small>

        </div>

    `).join("");


    /* ANIMATE NUMBERS */

    function animateResearchCounter(element) {

        if (element.dataset.animated === "true") {
            return;
        }

        element.dataset.animated = "true";

        const target = Number(
            element.dataset.rsCount
        );

        const decimals = Number(
            element.dataset.decimals || 0
        );

        const prefix =
            element.dataset.prefix || "";

        const pad = Number(
            element.dataset.pad || 0
        );

        const duration = 1800;
        const start = performance.now();


        function render(value) {

            element.textContent =
                formatResearchNumber(
                    value,
                    decimals,
                    prefix,
                    pad
                );
        }


        if (rsReducedMotion) {
            render(target);
            return;
        }


        function update(now) {

            const progress = Math.min(
                (now - start) / duration,
                1
            );

            const eased =
                1 - Math.pow(1 - progress, 4);

            render(target * eased);

            if (progress < 1) {

                requestAnimationFrame(update);

            } else {

                render(target);

            }

        }

        requestAnimationFrame(update);

    }


    /* =====================================
       COMPARATIVE ANALYSIS
    ===================================== */

    const comparisonData = [

        {
            label: "Unit Operating Cost",
            conventional: 21,
            proposed: 30.2,
            decimals: 2
        },

        {
            label: "Operating Cost",
            conventional: 105,
            proposed: 151,
            decimals: 0
        },

        {
            label: "Total System Cost / Hour",
            conventional: 358,
            proposed: 404,
            decimals: 0
        }

    ];


    const comparisonContainer =
        document.getElementById("rsComparison");


    comparisonContainer.innerHTML =
        comparisonData.map(item => {

            const maximum = Math.max(
                item.conventional,
                item.proposed
            );

            return `

            <div class="rs-comparison-row">

                <h4>${item.label}</h4>

                <div class="rs-bar-line">

                    <div class="rs-bar-track">

                        <div class="rs-bar"
                             style="--bar-width:
                             ${item.conventional /
                               maximum * 100}%">
                        </div>

                    </div>

                    <span class="rs-bar-value">
                        $${item.conventional.toFixed(
                            item.decimals
                        )}
                    </span>

                </div>

                <div class="rs-bar-line">

                    <div class="rs-bar-track">

                        <div class="rs-bar rs-new"
                             style="--bar-width:
                             ${item.proposed /
                               maximum * 100}%">
                        </div>

                    </div>

                    <span class="rs-bar-value">
                        $${item.proposed.toFixed(
                            item.decimals
                        )}
                    </span>

                </div>

            </div>

            `;

        }).join("");


    /* =====================================
       SENSITIVITY ANALYSIS
    ===================================== */

    const demandValues = [
        100, 200, 300, 400, 500
    ];

    const costValues = [
        284, 345, 435, 534, 637
    ];

    const headwayHours = [
        0.79, 0.56, 0.45, 0.39, 0.35
    ];

    const headwayMinutes = headwayHours.map(
        value => value * 60
    );


    const demandSlider =
        document.getElementById("rsDemand");

    const demandDisplay =
        document.getElementById("rsDemandValue");

    const liveCost =
        document.getElementById("rsLiveCost");

    const liveHeadway =
        document.getElementById("rsLiveHeadway");


    /* NATIVE SVG GRAPH GENERATOR */

    function drawResearchGraph(
        graphId,
        values,
        selectedIndex,
        minimum,
        maximum,
        unit
    ) {

        const svg =
            document.getElementById(graphId);

        const left = 65;
        const right = 475;
        const top = 20;
        const bottom = 210;

        const plotWidth = right - left;
        const plotHeight = bottom - top;


        function x(index) {

            return left +
                index * plotWidth /
                (values.length - 1);

        }


        function y(value) {

            return bottom -
                (value - minimum) /
                (maximum - minimum) *
                plotHeight;

        }


        let markup = "";


        /* HORIZONTAL GRID */

        for (let i = 0; i <= 4; i++) {

            const value =
                minimum +
                (maximum - minimum) * i / 4;

            const position = y(value);

            markup += `

                <line
                    x1="${left}"
                    y1="${position}"
                    x2="${right}"
                    y2="${position}"
                    stroke="#34465a"
                    stroke-dasharray="4 5"
                />

                <text
                    x="${left - 10}"
                    y="${position + 4}"
                    text-anchor="end"
                    font-size="11"
                    fill="#91abc5"
                >
                    ${Math.round(value)}
                </text>

            `;

        }


        /* AXES */

        markup += `

            <path
                d="M${left} ${top}
                   V${bottom}
                   H${right}"
                fill="none"
                stroke="#71859a"
            />

        `;


        /* X-AXIS LABELS */

        demandValues.forEach((demand, index) => {

            markup += `

                <text
                    x="${x(index)}"
                    y="${bottom + 22}"
                    text-anchor="middle"
                    font-size="11"
                    fill="#91abc5"
                >
                    ${demand}
                </text>

            `;

        });


        /* GRAPH LINE */

        const points = values.map(
            (value, index) =>
                `${x(index)},${y(value)}`
        ).join(" ");


        markup += `

            <polyline
                points="${points}"
                fill="none"
                stroke="#91abc5"
                stroke-width="3"
                stroke-linejoin="round"
                stroke-linecap="round"
            />

        `;


        /* SELECTED DEMAND MARKER */

        markup += `

            <line
                x1="${x(selectedIndex)}"
                y1="${top}"
                x2="${x(selectedIndex)}"
                y2="${bottom}"
                stroke="#709bc5"
                stroke-dasharray="5 5"
            />

        `;


        /* DATA POINTS */

        values.forEach((value, index) => {

            const selected =
                index === selectedIndex;

            markup += `

                <circle
                    cx="${x(index)}"
                    cy="${y(value)}"
                    r="${selected ? 6 : 4}"
                    fill="${
                        selected
                        ? "#f4f6f8"
                        : "#709bc5"
                    }"
                    stroke="#091422"
                    stroke-width="2"
                >

                    <title>
                        Demand: ${demandValues[index]}
                        | ${value.toFixed(1)} ${unit}
                    </title>

                </circle>

            `;

        });


        /* AXIS TITLE */

        markup += `

            <text
                x="${(left + right) / 2}"
                y="255"
                text-anchor="middle"
                font-size="11"
                fill="#91abc5"
            >
                Passenger demand (pax/hr)
            </text>

            <text
                x="12"
                y="12"
                font-size="11"
                fill="#91abc5"
            >
                ${unit}
            </text>

        `;


        svg.innerHTML = markup;

    }


    function updateSensitivity() {

        const index = Number(
            demandSlider.value
        );

        demandDisplay.textContent =
            demandValues[index];

        liveCost.textContent =
            "$" + costValues[index];

        liveHeadway.textContent =
            headwayMinutes[index].toFixed(1);


        demandSlider.setAttribute(
            "aria-valuetext",
            demandValues[index] +
            " passengers per hour"
        );


        drawResearchGraph(
            "rsCostGraph",
            costValues,
            index,
            250,
            650,
            "$/hr"
        );


        drawResearchGraph(
            "rsHeadwayGraph",
            headwayMinutes,
            index,
            0,
            60,
            "Minutes"
        );

    }


    demandSlider.addEventListener(
        "input",
        updateSensitivity
    );

    updateSensitivity();


    /* =====================================
       POWERPOINT SLIDE VIEWER
    ===================================== */

    const totalSlides = 21;

    let currentSlide = 1;


    const viewer =
        document.getElementById("rsViewer");

    const slideImage =
        document.getElementById("rsSlide");

    const slideNumber =
        document.getElementById("rsSlideNumber");

    const slideProgress =
        document.getElementById("rsSlideProgress");

    const previousButton =
        document.getElementById("rsPrevious");

    const nextButton =
        document.getElementById("rsNext");

    const fullscreenButton =
        document.getElementById("rsFullscreen");


    function getSlidePath(number) {

        return "images/research/slides/Slide" +
               number + ".PNG";

    }


    function showSlide(number) {

        if (number < 1 || number > totalSlides) {
            return;
        }

        currentSlide = number;


        slideImage.classList.remove(
            "rs-slide-animation"
        );

        slideImage.src = getSlidePath(
            currentSlide
        );

        slideImage.alt =
            "Research presentation slide " +
            currentSlide;


        if (!rsReducedMotion) {

            void slideImage.offsetWidth;

            slideImage.classList.add(
                "rs-slide-animation"
            );

        }


        slideNumber.textContent =
            String(currentSlide).padStart(2, "0") +
            " / " +
            totalSlides;


        slideProgress.style.width =
            (currentSlide / totalSlides * 100) +
            "%";


        previousButton.disabled =
            currentSlide === 1;

        nextButton.disabled =
            currentSlide === totalSlides;


        /* PRELOAD ADJACENT SLIDES */

        if (currentSlide < totalSlides) {

            const nextImage = new Image();

            nextImage.src = getSlidePath(
                currentSlide + 1
            );

        }

        if (currentSlide > 1) {

            const previousImage = new Image();

            previousImage.src = getSlidePath(
                currentSlide - 1
            );

        }

    }


    previousButton.addEventListener(
        "click",
        () => showSlide(currentSlide - 1)
    );


    nextButton.addEventListener(
        "click",
        () => showSlide(currentSlide + 1)
    );


    /* KEYBOARD NAVIGATION */

    viewer.addEventListener("keydown", event => {

        if (event.key === "ArrowRight") {

            event.preventDefault();

            showSlide(currentSlide + 1);

        }

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            showSlide(currentSlide - 1);

        }

        if (event.key === "Home") {

            event.preventDefault();

            showSlide(1);

        }

        if (event.key === "End") {

            event.preventDefault();

            showSlide(totalSlides);

        }

    });


    /* FULLSCREEN MODE */

    if (!viewer.requestFullscreen) {

        fullscreenButton.hidden = true;

    } else {

        fullscreenButton.addEventListener(
            "click",
            async () => {

                try {

                    if (!document.fullscreenElement) {

                        await viewer.requestFullscreen();

                    } else {

                        await document.exitFullscreen();

                    }

                } catch (error) {

                    console.warn(
                        "Fullscreen unavailable:",
                        error
                    );

                }

            }
        );

    }


    document.addEventListener(
        "fullscreenchange",
        () => {

            fullscreenButton.textContent =
                document.fullscreenElement === viewer
                ? "Exit Fullscreen"
                : "Fullscreen ⛶";

        }
    );


    showSlide(1);


    /* =====================================
       SCROLL ANIMATIONS
    ===================================== */

    const revealElements =
        researchSection.querySelectorAll(
            ".rs-reveal"
        );


    if ("IntersectionObserver" in window) {

        const researchObserver =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        if (!entry.isIntersecting) {
                            return;
                        }

                        entry.target.classList.remove(
                            "rs-pending"
                        );

                        entry.target.classList.add(
                            "rs-visible"
                        );

                        entry.target
                            .querySelectorAll(
                                "[data-rs-count]"
                            )
                            .forEach(
                                animateResearchCounter
                            );

                        researchObserver.unobserve(
                            entry.target
                        );

                    });

                },
                {
                    threshold: 0.08
                }
            );


        revealElements.forEach(element => {

            element.classList.add("rs-pending");

            researchObserver.observe(element);

        });

    } else {

        revealElements.forEach(element => {

            element.classList.add("rs-visible");

        });

    }

})();

// =========================================
// CHAPTER 06 — PROJECTS
// CINEMATIC ENGINE
// =========================================

(() => {

    const projectSection =
        document.getElementById("projects");

    if (!projectSection) return;

    const projectMotionPreference =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

    const projectRevealElements =
        projectSection.querySelectorAll(
            ".project-reveal"
        );

    const projectCounters =
        projectSection.querySelectorAll(
            ".project-counter"
        );

    const projectDashboard =
        projectSection.querySelector(
            ".projects-dashboard"
        );

    const projectScenes =
        projectSection.querySelectorAll(
            ".project-scene"
        );


    // -------------------------------------
    // SCROLL REVEAL
    // -------------------------------------

    if (
        "IntersectionObserver" in window &&
        !projectMotionPreference.matches
    ) {

        projectSection.classList.add(
            "projects-animated"
        );

        const projectRevealObserver =
            new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add(
                                "project-visible"
                            );

                            observer.unobserve(
                                entry.target
                            );
                        }

                    });

                },
                {
                    threshold: 0.08
                }
            );

        projectRevealElements.forEach(element => {
            projectRevealObserver.observe(element);
        });

    } else {

        projectRevealElements.forEach(element => {
            element.classList.add("project-visible");
        });

    }


    // -------------------------------------
    // RUSTIC DASHBOARD COUNTERS
    // -------------------------------------

    let projectDashboardStarted = false;

    function animateProjectDashboard() {

        if (projectDashboardStarted) return;

        projectDashboardStarted = true;

        projectCounters.forEach((counter, index) => {

            const target =
                Number(counter.dataset.target);

            const dial =
                counter.closest(".project-dial");

            const duration = 1800;

            if (projectMotionPreference.matches) {

                counter.textContent =
                    String(target).padStart(2, "0");

                if (dial) {
                    dial.style.setProperty(
                        "--dial-progress",
                        "270deg"
                    );
                }

                return;
            }

            setTimeout(() => {

                const startTime = performance.now();

                function updateProjectCounter(now) {

                    const progress = Math.min(
                        (now - startTime) / duration,
                        1
                    );

                    const easedProgress =
                        1 - Math.pow(1 - progress, 3);

                    const current = Math.floor(
                        easedProgress * target
                    );

                    counter.textContent =
                        String(current).padStart(2, "0");

                    if (dial) {

                        dial.style.setProperty(
                            "--dial-progress",
                            `${easedProgress * 270}deg`
                        );

                    }

                    if (progress < 1) {

                        requestAnimationFrame(
                            updateProjectCounter
                        );

                    } else {

                        counter.textContent =
                            String(target).padStart(2, "0");

                    }

                }

                requestAnimationFrame(
                    updateProjectCounter
                );

            }, index * 250);

        });

    }


    // Start dashboard when visible

    if (
        projectDashboard &&
        "IntersectionObserver" in window
    ) {

        const projectDashboardObserver =
            new IntersectionObserver(
                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            animateProjectDashboard();

                            observer.disconnect();

                        }

                    });

                },
                {
                    threshold: 0.15
                }
            );

        projectDashboardObserver.observe(
            projectDashboard
        );

    } else {

        animateProjectDashboard();

    }


    // -------------------------------------
    // CINEMATIC IMAGE PARALLAX
    // -------------------------------------

    let projectFrameRequested = false;

    function updateProjectParallax() {

        projectFrameRequested = false;

        if (
            projectMotionPreference.matches ||
            window.innerWidth <= 600
        ) {

            projectScenes.forEach(scene => {

                const image = scene.querySelector(
                    ".project-scene-image"
                );

                if (image) {
                    image.style.transform = "";
                }

            });

            return;
        }

        const viewportHeight = window.innerHeight;

        projectScenes.forEach(scene => {

            const rect =
                scene.getBoundingClientRect();

            if (
                rect.bottom < 0 ||
                rect.top > viewportHeight
            ) return;

            const image = scene.querySelector(
                ".project-scene-image"
            );

            if (!image) return;

            const progress = Math.max(
                0,
                Math.min(
                    1,
                    (viewportHeight - rect.top) /
                    (viewportHeight + rect.height)
                )
            );

            const movement =
                (progress - 0.5) * 65;

            const scale =
                1.08 + progress * 0.06;

            image.style.transform =
                `translateY(${movement}px)
                 scale(${scale})`;

        });

    }

    function requestProjectFrame() {

        if (projectFrameRequested) return;

        projectFrameRequested = true;

        requestAnimationFrame(
            updateProjectParallax
        );

    }

    window.addEventListener(
        "scroll",
        requestProjectFrame,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        requestProjectFrame
    );

    requestProjectFrame();

})();

// =========================================
// CHAPTER 07 — ACHIEVEMENTS
// THE HALL OF LEGACY ENGINE
// =========================================

(() => {

    const achievementSection =
        document.getElementById("achievements");

    if (!achievementSection) return;

    const achievementMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );


    // =====================================
    // CRICHEROES STATISTICS
    // =====================================

    const cricketData = {

        batting: [

            ["21", "MATCHES"],
            ["18", "INNINGS"],
            ["256", "TOTAL RUNS"],
            ["43*", "HIGHEST SCORE"],
            ["17.07", "AVERAGE"],
            ["159.01", "STRIKE RATE"],
            ["24", "FOURS"],
            ["16", "SIXES"],
            ["03", "30s"],
            ["03", "NOT OUTS"],
            ["00", "FIFTIES"],
            ["00", "CENTURIES"],
            ["02", "DUCKS"],
            ["13", "MATCHES WON"],
            ["08", "MATCHES LOST"]

        ],

        bowling: [

            ["03", "INNINGS"],
            ["08", "OVERS"],
            ["05", "WICKETS"],
            ["4/27", "BEST FIGURES"],
            ["17.60", "AVERAGE"],
            ["9.60", "STRIKE RATE"],
            ["11.00", "ECONOMY"],
            ["23", "DOT BALLS"],
            ["01", "3+ WICKET HAUL"],
            ["88", "RUNS CONCEDED"],
            ["09", "WIDES"],
            ["02", "NO BALLS"]

        ],

        fielding: [

            ["21", "MATCHES"],
            ["06", "STUMPINGS"],
            ["05", "CAUGHT BEHIND"],
            ["02", "CATCHES"],
            ["04", "RUN-OUTS"],
            ["03", "ASSISTED RUN-OUTS"],
            ["14", "BYES"]

        ],

        captaincy: [

            ["07", "MATCHES AS CAPTAIN"],
            ["05", "VICTORIES"],
            ["02", "DEFEATS"],
            ["71.43%", "WIN RATE"],
            ["28.57%", "LOSS RATE"],
            ["05", "TOSSES WON"]

        ]

    };


    // =====================================
    // INTERACTIVE CRICKET TABS
    // =====================================

    const cricketTabs =
        achievementSection.querySelectorAll(
            ".cricket-tab"
        );

    const cricketStatGrid =
        achievementSection.querySelector(
            "#cricket-stat-grid"
        );

    function renderCricketStats(category) {

        if (
            !cricketStatGrid ||
            !cricketData[category]
        ) return;

        const fragment =
            document.createDocumentFragment();

        cricketData[category].forEach(
            ([value, label], index) => {

                const stat =
                    document.createElement("div");

                stat.className = "cricket-stat";

                if (!achievementMotion.matches) {

                    stat.style.animationDelay =
                        `${index * 35}ms`;

                }

                const number =
                    document.createElement("strong");

                number.textContent = value;

                const description =
                    document.createElement("span");

                description.textContent = label;

                stat.append(number, description);

                fragment.appendChild(stat);

            }
        );

        cricketStatGrid.replaceChildren(fragment);

    }

    cricketTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            cricketTabs.forEach(item => {

                item.classList.remove("active");

                item.setAttribute(
                    "aria-pressed",
                    "false"
                );

            });

            tab.classList.add("active");

            tab.setAttribute(
                "aria-pressed",
                "true"
            );

            renderCricketStats(
                tab.dataset.cricketTab
            );

        });

    });

    renderCricketStats("batting");


    // =====================================
    // CINEMATIC SCROLL REVEALS
    // =====================================

    const achievementReveals =
        achievementSection.querySelectorAll(
            ".achievement-reveal"
        );

    if (
        "IntersectionObserver" in window &&
        !achievementMotion.matches
    ) {

        achievementSection.classList.add(
            "achievements-animated"
        );

        const achievementRevealObserver =
            new IntersectionObserver(

                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add(
                                "achievement-visible"
                            );

                            observer.unobserve(
                                entry.target
                            );

                        }

                    });

                },

                {
                    threshold: 0.08
                }

            );

        achievementReveals.forEach(element => {

            achievementRevealObserver.observe(
                element
            );

        });

    }


    // =====================================
    // ANIMATED GOLD NUMBERS
    // =====================================

    const achievementCounters =
        achievementSection.querySelectorAll(
            "[data-ach-count]"
        );

    function animateAchievementNumber(element) {

        const target =
            Number(element.dataset.achCount);

        const decimals =
            Number(
                element.dataset.achDecimals || 0
            );

        const suffix =
            element.dataset.achSuffix || "";

        const dial =
            element.closest("[data-ach-dial]");

        const dialTarget = dial
            ? Number(dial.dataset.achDial)
            : 0;

        const duration = 1700;

        function displayNumber(value) {

            let output = value.toFixed(decimals);

            if (
                decimals === 0 &&
                target < 10 &&
                !suffix
            ) {

                output = output.padStart(2, "0");

            }

            element.textContent =
                output + suffix;

        }

        function updateDial(progress) {

            if (!dial) return;

            const degrees =
                dialTarget * 3.6 * progress;

            dial.style.setProperty(
                "--ach-progress",
                `${degrees}deg`
            );

        }

        if (achievementMotion.matches) {

            displayNumber(target);

            updateDial(1);

            return;

        }

        const startTime = performance.now();

        function update(now) {

            const progress = Math.min(
                (now - startTime) / duration,
                1
            );

            const eased =
                1 - Math.pow(1 - progress, 3);

            displayNumber(target * eased);

            updateDial(eased);

            if (progress < 1) {

                requestAnimationFrame(update);

            } else {

                displayNumber(target);

                updateDial(1);

            }

        }

        requestAnimationFrame(update);

    }

    if ("IntersectionObserver" in window) {

        const achievementCounterObserver =
            new IntersectionObserver(

                (entries, observer) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            animateAchievementNumber(
                                entry.target
                            );

                            observer.unobserve(
                                entry.target
                            );

                        }

                    });

                },

                {
                    threshold: 0.2
                }

            );

        achievementCounters.forEach(counter => {

            achievementCounterObserver.observe(
                counter
            );

        });

    } else {

        achievementCounters.forEach(counter => {

            animateAchievementNumber(counter);

        });

    }


    // =====================================
    // CINEMATIC CRICKET PARALLAX
    // =====================================

    const achievementCricketScene =
        achievementSection.querySelector(
            ".achievement-cricket"
        );

    const achievementCricketImage =
        achievementSection.querySelector(
            ".achievement-cricket-background"
        );

    let achievementFramePending = false;

    function updateAchievementParallax() {

        achievementFramePending = false;

        if (
            !achievementCricketScene ||
            !achievementCricketImage
        ) return;

        if (
            achievementMotion.matches ||
            window.innerWidth <= 600
        ) {

            achievementCricketImage.style.transform =
                "";

            return;

        }

        const rect =
            achievementCricketScene
                .getBoundingClientRect();

        const viewportHeight =
            window.innerHeight;

        if (
            rect.bottom < 0 ||
            rect.top > viewportHeight
        ) return;

        const progress = Math.max(

            0,

            Math.min(

                1,

                (viewportHeight - rect.top) /
                (viewportHeight + rect.height)

            )

        );

        const movement =
            (progress - 0.5) * 65;

        const scale =
            1.05 + progress * 0.06;

        achievementCricketImage.style.transform =
            `translateY(${movement}px)
             scale(${scale})`;

    }

    function requestAchievementFrame() {

        if (achievementFramePending) return;

        achievementFramePending = true;

        requestAnimationFrame(
            updateAchievementParallax
        );

    }

    window.addEventListener(
        "scroll",
        requestAchievementFrame,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        requestAchievementFrame
    );

    requestAchievementFrame();

})();

// =========================================
// CHAPTER 08 — GOALS
// =========================================

(() => {

    const goalsSection = document.querySelector("#goals");

    if (!goalsSection) return;

    const goalsElements =
        goalsSection.querySelectorAll(".goals-reveal");

    const prefersReducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    // Accessibility and browser fallback

    if (
        prefersReducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        goalsElements.forEach(element => {

            element.classList.add("goals-visible");

        });

        return;

    }


    // Enable cinematic animations

    goalsSection.classList.add("goals-animated");


    // Observe each brand independently

    const goalsObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "goals-visible"
                    );

                    observer.unobserve(entry.target);

                }

            });

        },

        {

            threshold: 0.12,

            rootMargin: "0px 0px -25px 0px"

        }

    );


    goalsElements.forEach(element => {

        goalsObserver.observe(element);

    });

})();

// =========================================
// CHAPTER 09 — CONTACT
// =========================================

(() => {

    const contactSection =
        document.querySelector("#contact");

    if (!contactSection) return;


    // =====================================
    // SOCIAL PLATFORM SWITCHING
    // =====================================

    const platformButtons =
        contactSection.querySelectorAll(".contact-platform");

    const profilePanels =
        contactSection.querySelectorAll(".contact-profile");


    function selectContactPlatform(platform) {

        platformButtons.forEach(button => {

            const isActive =
                button.dataset.platform === platform;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-selected",
                String(isActive)
            );

            button.tabIndex = isActive ? 0 : -1;

        });


        profilePanels.forEach(panel => {

            const isActive =
                panel.id === `contact-${platform}`;

            panel.classList.toggle("active", isActive);

            panel.hidden = !isActive;

        });

    }


    platformButtons.forEach((button, index) => {

        button.addEventListener("click", () => {

            selectContactPlatform(button.dataset.platform);

        });


        // Keyboard navigation

        button.addEventListener("keydown", event => {

            let nextIndex = index;

            if (event.key === "ArrowRight") {

                nextIndex =
                    (index + 1) % platformButtons.length;

            } else if (event.key === "ArrowLeft") {

                nextIndex =
                    (index - 1 + platformButtons.length)
                    % platformButtons.length;

            } else if (event.key === "Home") {

                nextIndex = 0;

            } else if (event.key === "End") {

                nextIndex = platformButtons.length - 1;

            } else {

                return;

            }

            event.preventDefault();

            const nextButton = platformButtons[nextIndex];

            selectContactPlatform(
                nextButton.dataset.platform
            );

            nextButton.focus();

        });

    });


    // Default Platform

    selectContactPlatform("instagram");


    // =====================================
    // COPY EMAIL ADDRESS
    // =====================================

    const copyButton =
        document.querySelector("#contact-copy-email");

    const copyStatus =
        document.querySelector("#contact-copy-status");

    const emailAddress = "vishnua1121@gmail.com";

    let copyTimer;


    if (copyButton && copyStatus) {

        copyButton.addEventListener("click", async () => {

            clearTimeout(copyTimer);

            try {

                if (
                    navigator.clipboard &&
                    window.isSecureContext
                ) {

                    await navigator.clipboard.writeText(
                        emailAddress
                    );

                } else {

                    // Fallback for local HTML files

                    const temporaryInput =
                        document.createElement("textarea");

                    temporaryInput.value = emailAddress;

                    temporaryInput.style.position = "fixed";
                    temporaryInput.style.opacity = "0";

                    document.body.appendChild(temporaryInput);

                    temporaryInput.select();

                    let copied;

                    try {

                        copied =
                            document.execCommand("copy");

                    } finally {

                        temporaryInput.remove();

                    }

                    if (!copied) {

                        throw new Error("Copy unavailable");

                    }

                }

                copyButton.textContent = "Email Copied ✓";

                copyStatus.textContent =
                    "Email address copied to clipboard.";

            } catch (error) {

                copyStatus.textContent =
                    "Please select and copy the email address manually.";

            }


            copyTimer = setTimeout(() => {

                copyButton.textContent = "Copy Email Address";

                copyStatus.textContent = "";

            }, 3000);

        });

    }


    // =====================================
    // BACK TO THE BEGINNING
    // =====================================

    const backTopButton =
        document.querySelector("#contact-back-top");

    const contactReducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    if (backTopButton) {

        backTopButton.addEventListener("click", () => {

            window.scrollTo({

                top: 0,

                behavior: contactReducedMotion
                    ? "instant"
                    : "smooth"

            });

        });

    }


    // =====================================
    // CINEMATIC SCROLL REVEAL
    // =====================================

    const contactRevealElements =
        contactSection.querySelectorAll(".contact-reveal");


    if (
        contactReducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        contactRevealElements.forEach(element => {

            element.classList.add("contact-visible");

        });

        return;

    }


    contactSection.classList.add("contact-animated");


    const contactObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "contact-visible"
                    );

                    observer.unobserve(entry.target);

                }

            });

        },

        {

            threshold: 0.10,

            rootMargin: "0px 0px -20px 0px"

        }

    );


    contactRevealElements.forEach(element => {

        contactObserver.observe(element);

    });

})();
