// ===== SETUP =====
const scenes = document.querySelectorAll(".panel, .site-footer");
const navLinks = document.querySelectorAll(".nav-links a");
const tapes = document.querySelectorAll(".film-tape");

const upArrow = document.querySelector(".nav-arrow.up");
const downArrow = document.querySelector(".nav-arrow.down");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// ===== ACTIVE NAV LINK =====
// Highlights the nav link for whichever scene is in the middle of the screen.
const sceneObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }

            navLinks.forEach(link => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === `#${entry.target.id}`
                );
            });
        });
    },
    {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
    }
);

scenes.forEach(scene => {
    sceneObserver.observe(scene);
});


// ===== REVEAL ON SCROLL =====
// Anything with the "reveal" class comes into focus when it scrolls into view.
const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion) {
    revealItems.forEach(item => item.classList.add("is-visible"));
} else {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            rootMargin: "0px 0px -8% 0px",
            threshold: 0.08
        }
    );

    revealItems.forEach(item => revealObserver.observe(item));
}


// ===== PREVIOUS / NEXT SCENE BUTTONS =====
function isAtBottom() {
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
}

function getCurrentSceneIndex() {
    if (isAtBottom()) {
        return scenes.length - 1;
    }

    // The scene sitting just under the nav bar counts as the current one
    const line = window.scrollY + 120;
    let currentIndex = 0;

    scenes.forEach((scene, index) => {
        const sceneTop = scene.getBoundingClientRect().top + window.scrollY;

        if (sceneTop <= line) {
            currentIndex = index;
        }
    });

    return currentIndex;
}

function goToScene(index) {
    if (index < 0 || index >= scenes.length) {
        return;
    }

    scenes[index].scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
    });
}

upArrow.addEventListener("click", () => goToScene(getCurrentSceneIndex() - 1));
downArrow.addEventListener("click", () => goToScene(getCurrentSceneIndex() + 1));

function updateArrows() {
    const currentIndex = getCurrentSceneIndex();

    upArrow.hidden = currentIndex <= 0;
    downArrow.hidden = currentIndex >= scenes.length - 1;
}


// ===== SCROLL EFFECTS =====
// Rolls the film tape as you scroll and keeps the arrows up to date.
let scrollQueued = false;

function onScroll() {
    if (scrollQueued) {
        return;
    }

    scrollQueued = true;

    requestAnimationFrame(() => {
        if (!reduceMotion) {
            const offset = `${Math.round(window.scrollY * -0.6)}px`;

            tapes.forEach(tape => {
                tape.style.setProperty("--tape-offset", offset);
            });
        }

        updateArrows();
        scrollQueued = false;
    });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

onScroll();


// ===== RUNNING TIMECODE (hero viewfinder) =====
const timecode = document.querySelector("[data-timecode]");

if (timecode) {
    const framesPerSecond = 24;
    const startTime = performance.now();
    let lastText = "";

    const pad = number => String(number).padStart(2, "0");

    function tick(now) {
        const totalFrames = Math.floor(((now - startTime) / 1000) * framesPerSecond);
        const totalSeconds = Math.floor(totalFrames / framesPerSecond);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor(totalSeconds / 60) % 60;
        const seconds = totalSeconds % 60;
        const frames = totalFrames % framesPerSecond;

        const text = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;

        if (text !== lastText) {
            timecode.textContent = text;
            lastText = text;
        }

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
}


// ===== CLICK-TO-PLAY VIDEOS =====
// Each video shows a poster frame until it's clicked, then the YouTube player
// loads in its place. Keeps the page fast and stops players from grabbing focus.
document.querySelectorAll(".video-poster").forEach(poster => {
    poster.addEventListener("click", event => {
        event.preventDefault();

        const player = document.createElement("iframe");

        player.src = `https://www.youtube.com/embed/${poster.dataset.videoId}?autoplay=1&rel=0`;
        player.title = poster.dataset.videoTitle;
        player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        player.referrerPolicy = "strict-origin-when-cross-origin";
        player.allowFullscreen = true;

        poster.replaceWith(player);
    });
});


// ===== DRONE IMAGE CAROUSEL =====
const droneCarousel = document.querySelector(".drone-carousel");

if (droneCarousel) {
    const slides = droneCarousel.querySelectorAll(".drone-slide");
    const previousButton = droneCarousel.querySelector(".previous");
    const nextButton = droneCarousel.querySelector(".next");

    const currentSlideText = droneCarousel.querySelector(".current-slide");
    const totalSlidesText = droneCarousel.querySelector(".total-slides");

    let currentIndex = 0;

    totalSlidesText.textContent = slides.length;

    function showSlide(index) {
        slides.forEach(slide => {
            slide.classList.remove("active");
        });

        slides[index].classList.add("active");
        currentSlideText.textContent = index + 1;
    }

    nextButton.addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % slides.length;
        showSlide(currentIndex);
    });

    previousButton.addEventListener("click", () => {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(currentIndex);
    });

    showSlide(currentIndex);
}
