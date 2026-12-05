document.addEventListener("DOMContentLoaded", () => {
    const mainView = document.querySelector("#main-view");
    const detailView = document.querySelector("#detail-view");
    const backBtn = document.querySelector("#back-to-main");
    const tiles = Array.from(document.querySelectorAll(".project-tile"));
    const panels = Array.from(document.querySelectorAll(".detail-panel"));

    if (!mainView || !detailView || !tiles.length || !panels.length) return;

    function openMainView(updateHash = true) {
        detailView.hidden = true;
        mainView.hidden = false;
        panels.forEach((panel) => {
            panel.hidden = true;
        });
        if (updateHash && window.location.hash) {
            history.pushState("", document.title, window.location.pathname + window.location.search);
        }
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    function openProjectPage(projectId, updateHash = true) {
        const targetPanel = panels.find((panel) => panel.id === projectId);
        if (!targetPanel) {
            openMainView(updateHash);
            return;
        }

        mainView.hidden = true;
        detailView.hidden = false;
        panels.forEach((panel) => {
            panel.hidden = panel.id !== projectId;
        });

        if (updateHash) {
            history.pushState({ projectId }, "", `#${projectId}`);
        }
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    tiles.forEach((tile) => {
        tile.addEventListener("click", () => {
            const projectId = tile.dataset.project;
            if (projectId) {
                openProjectPage(projectId, true);
            }
        });
    });

    if (backBtn) {
        backBtn.addEventListener("click", () => {
            openMainView(true);
        });
    }

    window.addEventListener("popstate", () => {
        const hashId = window.location.hash.replace(/^#/, "");
        if (hashId && panels.some((p) => p.id === hashId)) {
            openProjectPage(hashId, false);
        } else {
            openMainView(false);
        }
    });

    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash && panels.some((p) => p.id === initialHash)) {
        openProjectPage(initialHash, false);
    } else {
        openMainView(false);
    }
});
