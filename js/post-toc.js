(() => {
  const contents = document.querySelector(".post-toc");
  if (!contents) return;

  const compactLayout = window.matchMedia("(max-width: 79.9375rem)");
  const sectionLinks = Array.from(contents.querySelectorAll('a[href^="#"]'))
    .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);
  const branchControls = new Map();

  for (const button of contents.querySelectorAll(".toc-toggle")) {
    const branch = button.closest(".toc-branch");
    const list = document.getElementById(button.getAttribute("aria-controls"));

    branchControls.set(branch, { button, list });
    setExpanded(branch, false);
    button.hidden = false;
    button.addEventListener("click", () => setExpanded(branch, list.hidden));
  }

  let currentLink;
  let currentBranch;
  let updatePending = false;

  function setExpanded(branch, expanded) {
    const { button, list } = branchControls.get(branch);
    button.setAttribute("aria-expanded", String(expanded));
    list.hidden = !expanded;
  }

  function updateCurrentSection() {
    updatePending = false;
    const readingLine = Math.min(window.innerHeight / 3, 160);
    const atPageEnd = window.scrollY > 0
      && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let nextLink = sectionLinks[0]?.link;

    for (const { link, section } of sectionLinks) {
      if (!atPageEnd && section.getBoundingClientRect().top > readingLine) break;
      nextLink = link;
    }

    if (nextLink === currentLink) return;
    currentLink?.removeAttribute("aria-current");
    nextLink?.setAttribute("aria-current", "location");
    currentLink = nextLink;

    const nextBranch = nextLink?.closest(".toc-branch");
    if (nextBranch === currentBranch) return;

    if (currentBranch) {
      currentBranch.removeAttribute("data-current");
      if (!currentBranch.contains(document.activeElement)) setExpanded(currentBranch, false);
    }

    if (nextBranch) {
      nextBranch.setAttribute("data-current", "");
      setExpanded(nextBranch, true);
    }
    currentBranch = nextBranch;
  }

  function scheduleUpdate() {
    if (updatePending) return;
    updatePending = true;
    window.requestAnimationFrame(updateCurrentSection);
  }

  function syncContentsLayout() {
    contents.open = !compactLayout.matches;
    scheduleUpdate();
  }

  syncContentsLayout();
  compactLayout.addEventListener("change", syncContentsLayout);
  contents.addEventListener("toggle", scheduleUpdate);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);
})();
