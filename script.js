// Scroll with user interaction
// 固定 hero 和标题，直到其底部碰到 .projects 区块
document.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.hero');
  const fixedTitle = document.querySelector('.fixed-title');
  const projects = document.querySelector('.projects');
  const header = document.querySelector('header');
  if (!hero || !projects || !fixedTitle || !header) return;

  // 插入占位元素，防止固定定位时页面内容跳动
  const placeholder = document.createElement('div');
  placeholder.className = 'hero-placeholder';
  hero.parentNode.insertBefore(placeholder, hero.nextSibling);

  function updatePlaceholder(height) {
    // 根据计算高度设置占位高度；如果未提供高度则使用视口高度作为回退
    const h = (typeof height === 'number' && isFinite(height)) ? height : window.innerHeight;
    placeholder.style.height = h + 'px';
  }

  let stopOffset = 0;
  let titleGap = 0;
  let paddingBottom = 0;

  function refreshComputedValues() {
    const rootStyle = getComputedStyle(document.documentElement);
    const cssOffset = parseInt(rootStyle.getPropertyValue('--hero-stop-offset'), 10);
    const cssTitleGap = parseInt(rootStyle.getPropertyValue('--hero-title-gap'), 10);
    stopOffset = Number.isFinite(cssOffset) ? cssOffset : 0;
    titleGap = Number.isFinite(cssTitleGap) ? cssTitleGap : 0;
    paddingBottom = parseFloat(getComputedStyle(fixedTitle).paddingBottom) || 0;
  }
  refreshComputedValues();

  function update() {
    // 将 hero 顶部对齐到浏览器窗口顶部（top: 0），并使用整个视口高度
    const desiredHeight = window.innerHeight;

    // 同步 hero / fixedTitle 高度以便 margin-top: auto 生效
    hero.style.height = desiredHeight + 'px';
    fixedTitle.style.height = desiredHeight + 'px';

    // 每次滚动都更新占位符，保持高度同步
    updatePlaceholder(desiredHeight);

    // 我们希望标题停在 "My Works"（projects 的 h2）文字上方，而不是整个 projects 区块
    const heading = projects.querySelector('h2');
    const headingRect = heading ? heading.getBoundingClientRect() : projects.getBoundingClientRect();
    const headingTopDocument = window.scrollY + headingRect.top;

    // 计算停止位置：使 hero 的底部（heroTop + desiredHeight）位于 headingTopDocument 之上，
    // 同时考虑 fixedTitle 的 paddingBottom 和用户希望的 titleGap
    // 所以 heroTop = headingTopDocument - desiredHeight + paddingBottom - titleGap - stopOffset
    const stopY = headingTopDocument - desiredHeight + paddingBottom - titleGap - stopOffset;

    if (window.scrollY < stopY) {
      // 固定在视口顶部（对齐窗口顶部）
      hero.style.position = 'fixed';
      hero.style.top = '0';
      hero.style.bottom = 'auto';
      hero.style.left = '0';
      hero.style.right = '0';
      hero.style.width = '100%';
      hero.style.zIndex = '5';

      // 标题也固定在同一位置并占满同样高度
      fixedTitle.style.position = 'fixed';
      fixedTitle.style.top = '0';
      fixedTitle.style.bottom = 'auto';
      fixedTitle.style.left = '0';
      fixedTitle.style.width = '100%';
      fixedTitle.style.zIndex = '6';
      // 不要让 hero 拦截底下的交互（例如页面中的链接）
      hero.style.pointerEvents = 'none';
      // 但保留标题的交互（如果需要点击标题）
      fixedTitle.style.pointerEvents = 'auto';
      // 确保 hero 的 overlay 可见（在视口中）
      const overlay = hero.querySelector('.overlay');
      if (overlay) overlay.style.display = '';
    } else {
      // 停止：将 hero 和标题定位到 projects 上方
      const newStopY = stopY;
      hero.style.position = 'absolute';
      hero.style.top = newStopY + 'px';
      hero.style.bottom = 'auto';
      hero.style.left = '0';
      hero.style.right = '0';
      hero.style.width = '100%';
      hero.style.zIndex = '5';

      // 标题也定位到同一位置并占满同样高度
      fixedTitle.style.position = 'absolute';
      fixedTitle.style.top = newStopY + 'px';
      fixedTitle.style.bottom = 'auto';
      fixedTitle.style.left = '0';
      fixedTitle.style.width = '100%';
      fixedTitle.style.zIndex = '6';
      // hero 停止在 projects 上方时不应拦截鼠标事件，让下面的卡片可交互
      hero.style.pointerEvents = 'none';
      // 但保留标题的交互（如果需要点击标题）
      fixedTitle.style.pointerEvents = 'auto';
      // 当 hero 停止时隐藏 overlay，避免覆盖到 projects 顶部
      const overlay = hero.querySelector('.overlay');
      if (overlay) overlay.style.display = 'none';
    }
  }

  // 初始化并在滚动/调节尺寸时更新
  function recalc() {
    updatePlaceholder();
    update();
  }

  // 把 below-wrap 的遮罩顶部与 projects 的 h2（My Works 文本）对齐
  function updateBelowOverlay() {
    const belowWrap = document.querySelector('.below-wrap');
    const heading = projects.querySelector('h2');
    if (!belowWrap || !heading) return;
    const belowRect = belowWrap.getBoundingClientRect();
    const headRect = heading.getBoundingClientRect();
    // heading 在 belowWrap 内的相对 top
    const relTop = Math.max(headRect.top - belowRect.top, 0);
    document.documentElement.style.setProperty('--below-overlay-top', relTop + 'px');
  }

  // 确保在初始化、重计算与窗口调整时都更新 overlay 位置
  updateBelowOverlay();
  const handleResize = () => {
    refreshComputedValues();
    recalc();
    updateBelowOverlay();
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('load', updateBelowOverlay);

  recalc();
  window.addEventListener('scroll', update, { passive: true });

  const showcaseSection = document.querySelector('.work-showcase');
  if (showcaseSection) {
    const track = showcaseSection.querySelector('.showcase-track');
    const prevBtn = showcaseSection.querySelector('.showcase-nav--prev');
    const nextBtn = showcaseSection.querySelector('.showcase-nav--next');
    const scrollDistance = () => track ? Math.max(track.clientWidth * 0.7, 300) : 300;

    if (track && prevBtn && nextBtn) {
      const updateNavState = () => {
        const maxScroll = track.scrollWidth - track.clientWidth - 1;
        prevBtn.disabled = track.scrollLeft <= 0;
        nextBtn.disabled = track.scrollLeft >= maxScroll;
      };

      prevBtn.addEventListener('click', () => {
        track.scrollBy({ left: -scrollDistance(), behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: scrollDistance(), behavior: 'smooth' });
      });

      track.addEventListener('scroll', updateNavState, { passive: true });
      window.addEventListener('resize', updateNavState);
      updateNavState();
    }
  }
});
