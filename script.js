const dom = {
  nav: document.getElementById('navbar'),
  hamburger: document.getElementById('hamburger'),
  mobileMenu: document.getElementById('mobileMenu'),
  mobileMenuClose: document.getElementById('mobileMenuClose'),
  mobileNavLinks: document.querySelectorAll('.mobile-nav-link'),
  mobileNavButtons: document.querySelectorAll('.mobile-nav-btn'),
  revealItems: document.querySelectorAll('.reveal'),
  skillBarFills: document.querySelectorAll('.skill-bar-fill'),
  typingTarget: document.getElementById('typingTarget'),
  contactForm: document.getElementById('contactForm'),
  toast: document.getElementById('toast'),
};

const config = {
  typingPhrases: [
    'Manajemen Perkantoran',
    'Pelayanan Publik',
    'Kepemimpinan Organisasi',
    'Administrasi',
  ],
  typingPauseMs: 1400,
  typingSpeed: 100,
  deletingSpeed: 70,
  toastDurationMs: 3200,
  revealThreshold: 0.22,
  navbarOffset: 80,
};

const state = {
  phraseIndex: 0,
  charIndex: 0,
  deleting: false,
  toastTimer: null,
};

const supportsSmoothScroll = 'scrollBehavior' in document.documentElement.style;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections = Array.from(document.querySelectorAll('section[id]'));

const isElement = (node) => node instanceof Element;

const showToast = (message, type = 'success') => {
  if (!isElement(dom.toast)) return;

  dom.toast.textContent = message;
  dom.toast.className = `toast show ${type}`;
  clearTimeout(state.toastTimer);

  state.toastTimer = setTimeout(() => {
    dom.toast.classList.remove('show');
  }, config.toastDurationMs);
};

const toggleClass = (element, className, force) => {
  if (!isElement(element)) return;
  element.classList.toggle(className, force);
};

const updateNavbarShadow = () => {
  if (!isElement(dom.nav)) return;
  toggleClass(dom.nav, 'scrolled', window.scrollY > 32);
};

const scrollToSection = (selector) => {
  const target = document.querySelector(selector);
  if (!isElement(target)) return;

  const targetY = target.getBoundingClientRect().top + window.scrollY - config.navbarOffset;
  window.scrollTo({ top: targetY, behavior: supportsSmoothScroll ? 'smooth' : 'auto' });
};

const closeMobileMenu = () => {
  if (!isElement(dom.hamburger) || !isElement(dom.mobileMenu)) return;

  dom.hamburger.classList.remove('open');
  dom.mobileMenu.classList.remove('open');
  dom.hamburger.setAttribute('aria-expanded', 'false');
  dom.mobileMenu.setAttribute('aria-hidden', 'true');
};

const openMobileMenu = () => {
  if (!isElement(dom.hamburger) || !isElement(dom.mobileMenu)) return;

  dom.hamburger.classList.add('open');
  dom.mobileMenu.classList.add('open');
  dom.hamburger.setAttribute('aria-expanded', 'true');
  dom.mobileMenu.setAttribute('aria-hidden', 'false');
};

const toggleMobileMenu = () => {
  if (!isElement(dom.mobileMenu)) return;
  dom.mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
};

const getActiveSection = () => {
  const scrollCenter = window.scrollY + window.innerHeight * 0.45;

  return sections.find((section) => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    return scrollCenter >= top && scrollCenter < bottom;
  });
};

const updateMobileNavState = () => {
  const active = getActiveSection();

  dom.mobileNavButtons.forEach((button) => {
    const isActive = active && button.dataset.target === `#${active.id}`;
    toggleClass(button, 'active', isActive);
  });
};

const typeText = () => {
  if (!isElement(dom.typingTarget) || prefersReducedMotion) return;

  const currentPhrase = config.typingPhrases[state.phraseIndex];
  const isComplete = !state.deleting && state.charIndex >= currentPhrase.length;
  const isCleared = state.deleting && state.charIndex === 0;

  if (isComplete) {
    state.deleting = true;
    state.charIndex = currentPhrase.length;
    setTimeout(typeText, config.typingPauseMs);
    return;
  }

  if (isCleared) {
    state.deleting = false;
    state.phraseIndex = (state.phraseIndex + 1) % config.typingPhrases.length;
  }

  const nextIndex = state.deleting ? state.charIndex - 1 : state.charIndex + 1;
  dom.typingTarget.textContent = currentPhrase.slice(0, nextIndex);
  state.charIndex = nextIndex;

  const delay = state.deleting ? config.deletingSpeed : config.typingSpeed;
  setTimeout(typeText, delay);
};

const animateSkillBars = () => {
  dom.skillBarFills.forEach((bar) => {
    const width = bar.dataset.width ?? '0%';
    bar.style.width = width;
  });
};

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  },
  { threshold: config.revealThreshold }
);

const observeRevealAnimations = () => {
  if (prefersReducedMotion) {
    dom.revealItems.forEach((item) => item.classList.add('visible'));
    return;
  }

  dom.revealItems.forEach((item) => revealObserver.observe(item));
};

const handleFormValidation = (name, email, message) => {
  if (!name.trim() || !email.trim() || !message.trim()) {
    showToast('Mohon lengkapi semua kolom sebelum mengirim.', 'error');
    return false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showToast('Alamat email tidak valid.', 'error');
    return false;
  }

  return true;
};

const handleContactSubmit = (event) => {
  const nameInput = document.getElementById('fname');
  const emailInput = document.getElementById('femail');
  const messageInput = document.getElementById('fmsg');

  if (!nameInput || !emailInput || !messageInput) return;

  const name = nameInput.value;
  const email = emailInput.value;
  const message = messageInput.value;

  if (!handleFormValidation(name, email, message)) {
    event.preventDefault();
  }
};

const bindEventListeners = () => {
  if (isElement(dom.hamburger)) {
    dom.hamburger.addEventListener('click', toggleMobileMenu);
  }

  if (isElement(dom.mobileMenuClose)) {
    dom.mobileMenuClose.addEventListener('click', closeMobileMenu);
  }

  dom.mobileNavLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href?.startsWith('#')) return;
      event.preventDefault();
      closeMobileMenu();
      scrollToSection(href);
    });
  });

  dom.mobileNavButtons.forEach((button) => {
    button.addEventListener('click', () => scrollToSection(button.dataset.target));
  });

  if (isElement(dom.contactForm)) {
    dom.contactForm.addEventListener('submit', handleContactSubmit);
  }

  window.addEventListener('scroll', () => {
    updateNavbarShadow();
    updateMobileNavState();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
    }
  });
};

const initialize = () => {
  bindEventListeners();
  observeRevealAnimations();
  animateSkillBars();
  typeText();
  updateNavbarShadow();
  updateMobileNavState();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
