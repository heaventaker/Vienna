// Mobile nav toggle
const hamburger = document.getElementById('navHamburger');
const mobileNav = document.getElementById('mobileNav');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.style.overflow = open ? 'hidden' : '';
  });
}

// Active nav link
const currentPath = window.location.pathname;
document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
  if (link.getAttribute('href') === currentPath) {
    link.classList.add('active');
  }
});

// Sub-nav pill filter (community / projects / freelancers pages)
document.querySelectorAll('.sub-nav-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    pill.closest('.sub-nav-pills')
      .querySelectorAll('.sub-nav-pill')
      .forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
  });
});
