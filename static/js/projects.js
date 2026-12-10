/* ========================================
   PROJECT CONFIGURATION
======================================== */

const statuses = {
    all: "All",
    completed: "Completed",
    ongoing: "Ongoing",
    "on-hold": "On Hold",
    planning: "Planning",
};

const categoryIcons = {
    all: "all.svg",
    Music: "piano.png",
    Coding: "coding.png",
    Filming: "filming.png",
    "Post-Production": "post-production.png",
    Photography: "photography.png",
    Drawing: "drawing.png",
    Research: "research.png",
};

/* ========================================
   APPLICATION STATE
======================================== */

let projects = [];
let activeStatus = "all";

const activeCategories = new Set();
const expandedProjects = new Set();

/* ========================================
   DOM ELEMENTS
======================================== */

const projectList = document.getElementById("project-list");
const statusFilters = document.getElementById("status-filters");
const categoryFilters = document.getElementById("category-filters");
const searchInput = document.getElementById("project-search");
const sortInput = document.getElementById("project-sort");
const projectCount = document.getElementById("project-count");

/* ========================================
   LOAD PROJECT DATA
======================================== */

async function loadProjects() {
    try {
        const response = await fetch("static/data/projects.json");

        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        projects = await response.json();

        renderCategories();
        renderStatusFilters();
        renderProjects();
    } catch (error) {
        projectList.textContent = "Unable to load projects.";
        console.error(error);
    }
}

/* ========================================
   HELPER FUNCTION
======================================== */
document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme-toggle");
    const icon = document.getElementById("theme-icon");

    if (!button || !icon) {
        console.error("Theme toggle elements not found.");
        return;
    }

    function applyTheme(isDark) {
        document.body.classList.toggle("projects-dark", isDark);

        icon.textContent = isDark ? "☀" : "☾";

        const label = isDark ? "Switch to light mode" : "Switch to dark mode";

        button.title = label;
        button.setAttribute("aria-label", label);
    }

    // Restore saved preference. Default to dark mode.
    const savedTheme = localStorage.getItem("projects-theme");

    applyTheme(savedTheme !== "light");

    // Handle button clicks.
    button.addEventListener("click", () => {
        const isDark = !document.body.classList.contains("projects-dark");

        applyTheme(isDark);

        localStorage.setItem("projects-theme", isDark ? "dark" : "light");
    });
});
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

/* ========================================
   CATEGORY FILTERS
   Multiple selections using OR logic
======================================== */

function renderCategories() {
    const categories = [
        ...new Set([
            ...Object.keys(categoryIcons),
            ...projects.flatMap((project) => project.categories),
        ]),
    ];

    categoryFilters.replaceChildren();

    categories.forEach((category) => {
        const label = category === "all" ? "All" : category;

        const isActive =
            category === "all" ? activeCategories.size === 0 : activeCategories.has(category);

        const button = createElement("button", "category-button");

        button.type = "button";
        button.title = label;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-label", label);
        button.setAttribute("aria-pressed", isActive);

        // Category icon
        if (categoryIcons[category]) {
            const icon = document.createElement("img");

            icon.src = `static/icons/${categoryIcons[category]}`;
            icon.alt = "";

            // Keep the text label if the image is unavailable
            icon.addEventListener("error", () => {
                icon.remove();
            });

            button.appendChild(icon);
        }

        // Category label
        button.appendChild(createElement("span", "", label));

        // Toggle category selection
        button.addEventListener("click", () => {
            if (category === "all") {
                activeCategories.clear();
            } else if (activeCategories.has(category)) {
                activeCategories.delete(category);
            } else {
                activeCategories.add(category);
            }

            renderCategories();
            renderStatusFilters();
            renderProjects();

            // Restore keyboard focus after rendering
            const updatedButton = Array.from(categoryFilters.querySelectorAll("button")).find(
                (item) => item.title === label,
            );

            updatedButton?.focus();
        });

        categoryFilters.appendChild(button);
    });
}

/* ========================================
   FILTER MATCHING
======================================== */

function matchesCategory(project) {
    return [...activeCategories].every((category) => project.categories.includes(category));
}

function matchesSearch(project) {
    const search = searchInput.value.toLowerCase().trim();

    const searchableText = [
        project.title,
        project.description,
        ...project.categories,
        ...(project.tags || []),
        ...(project.repertoire || []),
    ]
        .join(" ")
        .toLowerCase();

    return searchableText.includes(search);
}

/* ========================================
   STATUS FILTERS
======================================== */

function renderStatusFilters() {
    statusFilters.replaceChildren();

    // Counts reflect selected categories and search
    const matchingProjects = projects.filter(
        (project) => matchesCategory(project) && matchesSearch(project),
    );

    Object.entries(statuses).forEach(([key, label]) => {
        const count =
            key === "all"
                ? matchingProjects.length
                : matchingProjects.filter((project) => project.status === key).length;

        const button = createElement("button", "status-filter", `${label} (${count})`);

        button.type = "button";
        button.dataset.status = key;

        button.classList.toggle("active", activeStatus === key);

        button.setAttribute("aria-pressed", activeStatus === key);

        button.addEventListener("click", () => {
            activeStatus = key;

            renderStatusFilters();
            renderProjects();

            statusFilters.querySelector(`[data-status="${key}"]`)?.focus();
        });

        statusFilters.appendChild(button);
    });
}

/* ========================================
   SORTING
======================================== */

function compareDates(a, b, field, ascending = false) {
    if (!a[field] && !b[field]) return 0;
    if (!a[field]) return 1;
    if (!b[field]) return -1;

    const difference = new Date(a[field]) - new Date(b[field]);

    return ascending ? difference : -difference;
}

/* ========================================
   FILTER AND SORT PROJECTS
======================================== */

function getFilteredProjects() {
    const filtered = projects.filter((project) => {
        const matchesStatus = activeStatus === "all" || project.status === activeStatus;

        return matchesStatus && matchesCategory(project) && matchesSearch(project);
    });

    switch (sortInput.value) {
        case "alphabetical":
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;

        case "newest":
            filtered.sort((a, b) => compareDates(a, b, "startDate"));
            break;

        case "oldest":
            filtered.sort((a, b) => compareDates(a, b, "startDate", true));
            break;

        default:
            filtered.sort((a, b) => compareDates(a, b, "lastUpdated"));
    }

    return filtered;
}

/* ========================================
   CREATE PROJECT CARD
======================================== */

function createProjectCard(project) {
    const card = createElement("article", "project-card");

    const header = createElement("button", "project-card-header");

    header.type = "button";

    /* Project thumbnail */

    // if (project.thumbnail) {
    //     const image = createElement("img", "project-thumbnail");

    //     image.src = project.thumbnail;
    //     image.alt = "";
    //     image.loading = "lazy";

    //     image.addEventListener("error", () => {
    //         image.remove();
    //     });

    //     header.appendChild(image);
    // }
    /* Project thumbnail */

    if (project.thumbnail) {
        header.classList.add("has-thumbnail");

        const image = createElement("img", "project-thumbnail");

        image.src = project.thumbnail;
        image.alt = "";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.remove();
            header.classList.remove("has-thumbnail");
        });

        header.appendChild(image);
    }

    /* Project summary */

    const summary = createElement("div", "project-summary");

    const meta = createElement("div", "project-meta");

    const category = createElement("span", "project-category", project.categories.join(" · "));

    const status = createElement(
        "span",
        `project-status ${project.status}`,
        statuses[project.status] || project.status,
    );

    meta.append(category, status);

    const title = createElement("h2", "project-title", project.title);

    summary.append(meta, title);
    header.appendChild(summary);

    /* Expandable project details */

    const details = createElement("div", "project-details");

    details.id = `details-${project.id}`;

    details.hidden = !expandedProjects.has(project.id);

    header.setAttribute("aria-controls", details.id);

    header.setAttribute("aria-expanded", !details.hidden);

    /* Description */

    details.appendChild(createElement("p", "project-description", project.description));

    /* Repertoire */

    if (project.repertoire?.length) {
        const repertoire = createElement("div", "project-repertoire");

        repertoire.appendChild(createElement("h3", "repertoire-heading", "Repertoire"));

        const list = document.createElement("ul");

        project.repertoire.forEach((work) => {
            list.appendChild(createElement("li", "", work));
        });

        repertoire.appendChild(list);
        details.appendChild(repertoire);
    }

    /* Target performance period */

    if (project.targetPeriod) {
        details.appendChild(
            createElement("p", "project-period", `Target: ${project.targetPeriod}`),
        );
    }

    /* Project tags */

    if (project.tags?.length) {
        const tags = createElement("div", "project-tags");

        project.tags.forEach((tag) => {
            tags.appendChild(createElement("span", "project-tag", tag));
        });

        details.appendChild(tags);
    }

    /* External links */

    if (project.links?.length) {
        const links = createElement("div", "project-links");

        project.links.forEach((link) => {
            try {
                const url = new URL(link.url, window.location.href);

                if (!["http:", "https:"].includes(url.protocol)) {
                    return;
                }

                const anchor = createElement("a", "project-link", link.label);

                anchor.href = url.href;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";

                links.appendChild(anchor);
            } catch (error) {
                console.warn("Invalid project link:", link.url);
            }
        });

        details.appendChild(links);
    }

    /* Expand and collapse */

    header.addEventListener("click", () => {
        details.hidden = !details.hidden;

        header.setAttribute("aria-expanded", !details.hidden);

        if (details.hidden) {
            expandedProjects.delete(project.id);
        } else {
            expandedProjects.add(project.id);
        }
    });

    /* Assemble project card */

    card.append(header, details);

    return card;
}

/* ========================================
   RENDER PROJECTS
======================================== */

function renderProjects() {
    const filtered = getFilteredProjects();

    projectList.replaceChildren();

    projectCount.textContent = `${filtered.length} ${
        filtered.length === 1 ? "project" : "projects"
    }`;

    if (filtered.length === 0) {
        projectList.appendChild(createElement("p", "empty-state", "No matching projects."));

        return;
    }

    filtered.forEach((project) => {
        projectList.appendChild(createProjectCard(project));
    });
}

/* ========================================
   EVENT LISTENERS
======================================== */

searchInput.addEventListener("input", () => {
    renderStatusFilters();
    renderProjects();
});

sortInput.addEventListener("change", renderProjects);

/* ========================================
   INITIALIZE
======================================== */

loadProjects();
