const panels = document.querySelectorAll(".panel");

const upArrow = document.querySelector(".up");
const downArrow = document.querySelector(".down");


// ===== ACTIVE PANEL AND NAV LINK OBSERVER =====
const navLinks = document.querySelectorAll(".site-nav a");

const observer = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }

            panels.forEach(panel => {
                panel.classList.remove("active");
            });

            navLinks.forEach(link => {
                link.classList.remove("active");
            });

            entry.target.classList.add("active");

            const activeLink = document.querySelector(
                `.site-nav a[href="#${entry.target.id}"]`
            );

            if (activeLink) {
                activeLink.classList.add("active");
            }
        });
    },
    {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
    }
);

panels.forEach(panel => {
    observer.observe(panel);
});

panels.forEach(panel => {
    observer.observe(panel);
});


function getCurrentPanelIndex() {
    const currentScrollPosition = window.scrollY;
    let closestPanelIndex = 0;
    let closestDistance = Infinity;

    panels.forEach((panel, index) => {
        const distance = Math.abs(
            panel.offsetTop - currentScrollPosition
        );

        if (distance < closestDistance) {
            closestDistance = distance;
            closestPanelIndex = index;
        }
    });

    return closestPanelIndex;
}


// ===== SCROLL DOWN =====
function scrollDown() {
    const currentIndex = getCurrentPanelIndex();
    const nextIndex = currentIndex + 1;

    if (nextIndex < panels.length) {
        panels[nextIndex].scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


// ===== SCROLL UP =====
function scrollUp() {
    const currentIndex = getCurrentPanelIndex();
    const previousIndex = currentIndex - 1;

    if (previousIndex >= 0) {
        panels[previousIndex].scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


downArrow.addEventListener("click", scrollDown);
upArrow.addEventListener("click", scrollUp);


function updateArrows() {
    const currentIndex = getCurrentPanelIndex();

    upArrow.style.display =
        currentIndex <= 0
            ? "none"
            : "block";

    downArrow.style.display =
        currentIndex >= panels.length - 1
            ? "none"
            : "block";
}

window.addEventListener("scroll", updateArrows);
window.addEventListener("resize", updateArrows);

updateArrows();

// ===== DRONE IMAGE CAROUSEL =====
const droneCarousel = document.querySelector(".drone-carousel");

if (droneCarousel) {
    const slides = droneCarousel.querySelectorAll(".drone-slide");
    const previousButton = droneCarousel.querySelector(".previous");
    const nextButton = droneCarousel.querySelector(".next");

    const currentSlideText =
        droneCarousel.querySelector(".current-slide");

    const totalSlidesText =
        droneCarousel.querySelector(".total-slides");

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
        currentIndex =
            (currentIndex - 1 + slides.length) % slides.length;

        showSlide(currentIndex);
    });

    showSlide(currentIndex);
}