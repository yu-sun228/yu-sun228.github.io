document.addEventListener("DOMContentLoaded", () => {
    const scroller = document.querySelector("#scroller");
    const sections = Array.from(document.querySelectorAll("main section"));
    const scrollCue = document.querySelector("#scroll-cue");
    const peekPanel = document.querySelector("#next-peek");
    const peekTitle = document.querySelector("#peek-title");
    const peekYear = document.querySelector("#peek-year");

    if (!scroller || !sections.length) return;

    function getCurrentSectionIndex() {
        if (window.innerWidth <= 820) {
            let closestIdx = 0;
            let closestDist = Infinity;
            sections.forEach((sec, idx) => {
                const dist = Math.abs(sec.getBoundingClientRect().top - 140);
                if (dist < closestDist) {
                    closestDist = dist;
                    closestIdx = idx;
                }
            });
            return closestIdx;
        }

        const scrollTop = scroller.scrollTop;
        const height = scroller.clientHeight || window.innerHeight;
        const idx = Math.round(scrollTop / height);
        return Math.max(0, Math.min(sections.length - 1, idx));
    }

    function updatePeekPanel(currentIdx) {
        if (!peekPanel || !peekTitle || !peekYear) return;

        const nextSec = sections[currentIdx + 1];
        if (!nextSec) {
            peekPanel.classList.add("at-end");
            peekTitle.textContent = "End of portfolio";
            peekYear.textContent = "";
            return;
        }

        peekPanel.classList.remove("at-end");
        peekTitle.textContent = nextSec.dataset.shortTitle || nextSec.querySelector("h2")?.textContent || "";
        peekYear.textContent = nextSec.dataset.year || "";
    }

    function goToSection(index) {
        const clamped = Math.max(0, Math.min(sections.length - 1, index));
        const target = sections[clamped];
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            updatePeekPanel(clamped);
        }
    }

    // Hide scroll cue immediately on scroll
    scroller.addEventListener("scroll", () => {
        if (scrollCue) {
            if (scroller.scrollTop > 12) {
                scrollCue.classList.add("instant-hide");
            } else {
                scrollCue.classList.remove("instant-hide");
            }
        }
        updatePeekPanel(getCurrentSectionIndex());
    }, { passive: true });

    window.addEventListener("scroll", () => {
        if (window.innerWidth <= 820) {
            updatePeekPanel(getCurrentSectionIndex());
        }
    }, { passive: true });

    // Clicking the right "Next Project" strip advances to next section
    if (peekPanel) {
        peekPanel.addEventListener("click", () => {
            const currentIndex = getCurrentSectionIndex();
            if (currentIndex < sections.length - 1) {
                goToSection(currentIndex + 1);
            }
        });
    }

    // Top 1.5in -> previous page; Bottom 1.5in -> next page
    scroller.addEventListener("click", (event) => {
        if (window.innerWidth <= 820) return;
        if (event.target.closest("a, button, .btn, .project-card")) return;

        const zonePx = 1.5 * 96;
        const clickY = event.clientY;
        const viewportHeight = window.innerHeight;
        const currentIndex = getCurrentSectionIndex();

        if (clickY <= zonePx && currentIndex > 0) {
            goToSection(currentIndex - 1);
        } else if (clickY >= viewportHeight - zonePx && currentIndex < sections.length - 1) {
            goToSection(currentIndex + 1);
        }
    });

    // Swipe gesture support (horizontal or vertical) to move between sections
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener("touchstart", (event) => {
        if (!event.touches || !event.touches.length) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
    }, { passive: true });

    document.addEventListener("touchend", (event) => {
        if (!event.changedTouches || !event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        const currentIndex = getCurrentSectionIndex();

        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0 && currentIndex < sections.length - 1) {
                goToSection(currentIndex + 1);
            } else if (dx > 0 && currentIndex > 0) {
                goToSection(currentIndex - 1);
            }
        }
    }, { passive: true });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const idx = sections.indexOf(entry.target);
                    if (idx !== -1) {
                        updatePeekPanel(idx);
                    }
                    if (scrollCue && entry.target.id !== "page1") {
                        scrollCue.classList.add("instant-hide");
                    }
                }
            });
        },
        {
            root: scroller,
            threshold: 0.5,
        }
    );

    sections.forEach((section) => observer.observe(section));

    updatePeekPanel(0);

    setTimeout(() => {
        if (scrollCue && scroller.scrollTop <= 12) {
            scrollCue.classList.remove("instant-hide");
            scrollCue.classList.add("visible");
        }
    }, 2000);
});
