document.addEventListener("DOMContentLoaded", () => {
    const scroller = document.querySelector("#scroller");
    const sections = Array.from(document.querySelectorAll("main section"));
    const peekPanel = document.querySelector("#next-peek");
    const peekTitle = document.querySelector("#peek-title");
    const peekYear = document.querySelector("#peek-year");

    if (!scroller || !sections.length) return;

    function getCurrentSectionIndex() {
        const scrollLeft = scroller.scrollLeft;
        const width = scroller.clientWidth || 1;
        const idx = Math.round(scrollLeft / width);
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
            scroller.scrollTo({
                left: clamped * scroller.clientWidth,
                behavior: "smooth",
            });
            updatePeekPanel(clamped);
        }
    }

    scroller.addEventListener("scroll", () => {
        updatePeekPanel(getCurrentSectionIndex());
    }, { passive: true });

    window.addEventListener("resize", () => {
        const idx = getCurrentSectionIndex();
        scroller.scrollTo({ left: idx * scroller.clientWidth, behavior: "auto" });
        updatePeekPanel(idx);
    }, { passive: true });

    if (peekPanel) {
        peekPanel.addEventListener("click", () => {
            const currentIndex = getCurrentSectionIndex();
            if (currentIndex < sections.length - 1) {
                goToSection(currentIndex + 1);
            }
        });
    }

    // Horizontal swipe support across the workspace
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

        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0 && currentIndex < sections.length - 1) {
                goToSection(currentIndex + 1);
            } else if (dx > 0 && currentIndex > 0) {
                goToSection(currentIndex - 1);
            }
        }
    }, { passive: true });

    updatePeekPanel(0);
});
