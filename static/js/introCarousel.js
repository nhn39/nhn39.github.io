const introCarousel = document.querySelector(".intro-carousel");

const slides = document.querySelectorAll(".intro-slide");
const dots = document.querySelectorAll(".intro-dot");

const previous = document.querySelector(".intro-prev");
const next = document.querySelector(".intro-next");

let current = 0;
let isAnimating = false;

const transitionDuration = 500;

/* ========================================
   VIDEO PLAYBACK
======================================== */

function pauseVideos(slide) {
    slide.querySelectorAll("video").forEach((video) => {
        video.pause();
    });
}

function restartVideos(slide) {
    slide.querySelectorAll("video").forEach((video) => {
        video.currentTime = 0;

        video.play().catch((error) => {
            if (error.name !== "AbortError") {
                console.warn("Video playback failed:", error);
            }
        });
    });
}

/* ========================================
   INITIALIZATION
======================================== */

document.addEventListener("DOMContentLoaded", function () {
    const introVideo = document.getElementById("intro-video");

    if (window.innerWidth <= 900) {
        introVideo.src = "static/img/piano_720p.mp4";
    } else {
        introVideo.src = "static/img/piano_1.mp4";
    }

    slides.forEach(pauseVideos);

    restartVideos(slides[current]);
});

/* ========================================
   ANIMATED SLIDE NAVIGATION
======================================== */

function showSlide(index, direction = null) {
    if (isAnimating) return;

    const newIndex = (index + slides.length) % slides.length;

    if (newIndex === current) return;

    isAnimating = true;

    const outgoing = slides[current];
    const incoming = slides[newIndex];

    // Determine animation direction.
    if (direction === null) {
        direction = newIndex > current ? 1 : -1;
    }

    // Prepare incoming slide outside the screen.
    incoming.style.transition = "none";
    incoming.style.transform = `translateX(${direction * 100}%)`;

    incoming.classList.add("active");

    // Keep outgoing slide visible during animation.
    outgoing.classList.add("sliding-out");
    outgoing.classList.remove("active");

    outgoing.style.transform = "translateX(0)";

    // Force browser to apply initial positions.
    void incoming.offsetWidth;

    // Restore CSS transition.
    incoming.style.transition = "";

    // Update navigation dots.
    dots[current].classList.remove("active");
    dots[newIndex].classList.add("active");

    // Update current slide.
    current = newIndex;

    // Restart incoming videos.
    restartVideos(incoming);

    // Animate both slides.
    incoming.style.transform = "translateX(0)";
    outgoing.style.transform = `translateX(${-direction * 100}%)`;

    // Clean up after animation.
    setTimeout(() => {
        outgoing.classList.remove("sliding-out");

        pauseVideos(outgoing);

        outgoing.style.transition = "none";
        outgoing.style.transform = "";

        void outgoing.offsetWidth;

        outgoing.style.transition = "";
        incoming.style.transform = "";

        isAnimating = false;
    }, transitionDuration);
}

/* ========================================
   ARROW BUTTONS
======================================== */

next.addEventListener("click", function () {
    showSlide(current + 1, 1);
});

previous.addEventListener("click", function () {
    showSlide(current - 1, -1);
});

/* ========================================
   NAVIGATION DOTS
======================================== */

dots.forEach(function (dot, index) {
    dot.addEventListener("click", function () {
        showSlide(index);
    });
});

/* ========================================
   SWIPE AND MOUSE DRAG
======================================== */

let startX = 0;
let startY = 0;
let activePointer = null;

const swipeThreshold = 50;

introCarousel.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button, a")) return;

    if (!event.isPrimary || event.button !== 0) return;

    startX = event.clientX;
    startY = event.clientY;

    activePointer = event.pointerId;

    introCarousel.setPointerCapture(event.pointerId);
});

introCarousel.addEventListener("pointerup", function (event) {
    if (activePointer !== event.pointerId) return;

    const distanceX = event.clientX - startX;
    const distanceY = event.clientY - startY;

    activePointer = null;

    if (Math.abs(distanceX) > swipeThreshold && Math.abs(distanceX) > Math.abs(distanceY)) {
        if (distanceX < 0) {
            showSlide(current + 1, 1);
        } else {
            showSlide(current - 1, -1);
        }
    }
});

introCarousel.addEventListener("pointercancel", function () {
    activePointer = null;
});

introCarousel.addEventListener("lostpointercapture", function () {
    activePointer = null;
});

introCarousel.addEventListener("dragstart", function (event) {
    event.preventDefault();
});
