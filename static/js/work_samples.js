const projects = [
    {
        title: "Prokofiev — Violin Sonata No. 2, Op. 94a",
        subtitle: "Transcribed for Solo Piano",
        roles: ["Transcription", "Piano Performance", "Recording", "Multicam Editing"],
        thumbnail: "static/img/work_samples/prokofiev.jpg",
        preview: "static/video/prokofiev.mp4",
        fullVideo:
            "https://drive.google.com/file/d/173UV2B3o69m1cgV1Rs_KRa1PPpLPHiuo/view?usp=sharing",
    },

    {
        title: "Beethoven — Cello Sonata No. 3, Op. 69",
        subtitle: "Chen Chen, cello",
        roles: ["Collaborative Piano"],
        thumbnail: "static/img/work_samples/beethoven.jpg",
        preview: "static/video/beethoven.mp4",
        fullVideo:
            "https://drive.google.com/file/d/1xPRYaWs0OxowgeL25wzEH3NWRmOkuZRd/view?usp=sharing",
    },

    {
        title: "Rachmaninoff — Piano Concerto No. 2",
        subtitle: "David Perrott, piano · Bryn Athyn Orchestra",
        roles: ["Piano Concerto", "Recording", "Multicam Editing"],
        thumbnail: "static/img/work_samples/rachmaninoff.jpg",
        preview: "static/video/rachmaninoff.mp4",
        fullVideo:
            "https://drive.google.com/file/d/1uyG_mb6FZ5uF8bQoqt1zbR4Zy-Xpf7E-/view?usp=drive_link",
    },

    {
        title: "Piano Study at Boyer College",
        subtitle: "Interview with Dr. Joyce Lindorff",
        roles: ["Social Media Reel", "Filming", "Editing"],
        thumbnail: "static/img/work_samples/boyer.jpg",
        preview: "static/video/boyer.mp4",
        fullVideo: "https://www.youtube.com/shorts/EYNv4tXebnA",
    },

    {
        title: "A Cinematic Tour of Presser Hall",
        subtitle: "",
        roles: ["Tour Video", "Filming", "Editing"],
        thumbnail: "static/img/work_samples/presser.jpg",
        preview: "static/video/presser.mp4",
        fullVideo: "https://www.youtube.com/watch?v=-65QMIOpKyY",
    },

    {
        title: "One Form Away",
        subtitle: "",
        roles: ["Short Film", "StoryBoard", "Filming", "Editing"],
        thumbnail: "static/img/work_samples/one_form_away.jpg",
        preview: "static/video/one_form_away.mp4",
        fullVideo: "https://youtube.com/shorts/C2A4vhWWVY8?si=k3e5OmlSMdDFn9Nz",
    },
];

/* ===== LOAD PROJECTS ===== */

function loadProjects() {
    const projectList = document.getElementById("project-list");

    projectList.innerHTML = projects
        .map(
            (project, index) => `

        <article class="project-row">

            <div class="project-background">
                <video autoplay muted loop playsinline
                       aria-hidden="true">
                    <source src="${project.preview}" type="video/mp4">
                </video>
            </div>

            <div class="project-number">
                ${String(index + 1).padStart(2, "0")}
            </div>

            <div class="project-info">

                <h2 class="project-title">
                    ${project.title}
                </h2>

                ${
                    project.subtitle
                        ? `
                    <p class="project-subtitle">
                        ${project.subtitle}
                    </p>
                `
                        : ""
                }

                <p class="project-description">
                    ${project.roles.join(" · ")}
                </p>

            </div>

            <div class="project-thumbnail">
                <img src="${project.thumbnail}"
                     alt="${project.title}"
                     loading="lazy">
            </div>

        </article>

    `,
        )
        .join("");
}

loadProjects();

/* ===== CLICK AND LONG PRESS ===== */

document.querySelectorAll(".project-row").forEach((row, index) => {
    let startTime;
    let startX;
    let startY;
    let pressTimer;
    let moved = false;
    let pointerActive = false;

    row.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;

        pointerActive = true;

        startTime = Date.now();
        startX = event.clientX;
        startY = event.clientY;
        moved = false;

        if (event.pointerType === "touch") {
            pressTimer = setTimeout(() => {
                row.classList.add("is-pressed");
            }, 200);
        }
    });

    row.addEventListener("pointermove", (event) => {
        if (!pointerActive) return;

        if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) {
            moved = true;
            clearTimeout(pressTimer);
            row.classList.remove("is-pressed");
        }
    });

    row.addEventListener("pointerup", (event) => {
        if (!pointerActive) return;

        pointerActive = false;

        clearTimeout(pressTimer);
        row.classList.remove("is-pressed");

        const duration = Date.now() - startTime;

        if (!moved && (event.pointerType === "mouse" || duration < 200)) {
            const link = projects[index].fullVideo;

            if (link) {
                openProjectVideo(link);
            }
        }
    });

    row.addEventListener("pointercancel", () => {
        pointerActive = false;
        clearTimeout(pressTimer);
        row.classList.remove("is-pressed");
    });

    row.addEventListener("pointerleave", () => {
        pointerActive = false;
        clearTimeout(pressTimer);
        row.classList.remove("is-pressed");
    });

    row.addEventListener("contextmenu", (event) => {
        event.preventDefault();
    });
});

/* ===== VIDEO NAVIGATION ===== */

function openProjectVideo(link) {
    const url = new URL(link);

    // Google Drive: open popup player

    if (url.hostname === "drive.google.com") {
        openVideoModal(link);
    }

    // YouTube: open external website
    else {
        window.open(link, "_blank", "noopener,noreferrer");
    }
}

/* ===== SYNCHRONIZED VIDEO PROGRESS ===== */

document.querySelectorAll(".project-row").forEach((row) => {
    const background = row.querySelector(".project-background");
    const video = background?.querySelector("video");

    if (!video) return;

    function updateProgress() {
        if (Number.isFinite(video.duration) && video.duration > 0) {
            const progress = video.currentTime / video.duration;

            background.style.setProperty("--video-progress", progress);
        }

        requestAnimationFrame(updateProgress);
    }

    updateProgress();
});

/* ===== VIDEO MODAL ===== */

const videoModal = document.getElementById("video-modal");
const videoPlayer = document.getElementById("video-modal-player");
const videoClose = document.getElementById("video-modal-close");

let previousOverflow = "";

/* Convert Google Drive URL to embedded preview */

function getEmbedUrl(link) {
    const url = new URL(link);

    if (url.hostname === "drive.google.com") {
        const match = url.pathname.match(/\/file\/d\/([^/]+)/);

        if (match) {
            return `https://drive.google.com/file/d/${match[1]}/preview?autoplay=1`;
        }
    }

    return link;
}

/* Open video modal */

function openVideoModal(link) {
    if (!videoModal || !videoPlayer || !videoClose) {
        console.error("Video modal HTML is missing.");
        return;
    }

    previousOverflow = document.body.style.overflow;

    videoPlayer.src = getEmbedUrl(link);
    videoModal.hidden = false;

    document.body.style.overflow = "hidden";

    videoClose.focus();
}

/* Close video modal */

function closeVideoModal() {
    videoModal.hidden = true;

    // Stop full video playback

    videoPlayer.src = "about:blank";

    document.body.style.overflow = previousOverflow;
}

/* ===== MODAL CONTROLS ===== */

if (videoModal && videoPlayer && videoClose) {
    // Close button

    videoClose.addEventListener("click", closeVideoModal);

    // Click outside the player

    videoModal.addEventListener("click", (event) => {
        if (event.target === videoModal) {
            closeVideoModal();
        }
    });

    // Escape key

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !videoModal.hidden) {
            closeVideoModal();
        }
    });
}
