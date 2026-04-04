const NAV_HEIGHT = 72;

function $(sel, root = document) {
  return root.querySelector(sel);
}
function $all(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

async function sendRegistration(entry, statusEl) {
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = data && data.error ? data.error : 'Server error while saving registration.';
      if (statusEl) statusEl.textContent = msg;
      return false;
    }

    if (statusEl) statusEl.textContent = 'Your registration has been sent. We will contact you soon.';
    return true;
  } catch (err) {
    if (statusEl) {
      statusEl.textContent =
        'Could not reach the server. Make sure the app is running, or contact us directly.';
    }
    return false;
  }
}

function setAriaCurrent(activeId) {
  $all('.nav-links a').forEach((a) => {
    const isActive = a.getAttribute('href') === `#${activeId}`;
    if (isActive) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function smoothScrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;

  const y = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT + 8;
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
}

function initNav() {
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  if (!toggle || !links) return;

  const closeMenu = () => {
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  const openMenu = () => {
    links.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  };

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.contains('is-open');
    if (isOpen) closeMenu();
    else openMenu();
  });

  document.addEventListener('click', (e) => {
    if (!links.classList.contains('is-open')) return;
    const clickedInside = links.contains(e.target) || toggle.contains(e.target);
    if (!clickedInside) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  $all('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      const id = href?.slice(1);
      if (!id) return;

      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      closeMenu();
      history.pushState(null, '', `#${id}`);
      smoothScrollToId(id);
    });
  });
}

function initActiveSection() {
  const sectionIds = $all('section[id]').map((s) => s.id);
  if (!sectionIds.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      setAriaCurrent(visible.target.id);
    },
    { root: null, threshold: [0.2, 0.35, 0.5], rootMargin: `-${NAV_HEIGHT}px 0px -55% 0px` }
  );

  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

function initToTop() {
  const btn = $('#toTop');
  if (!btn) return;

  const onScroll = () => {
    if (window.scrollY > 600) btn.classList.add('is-visible');
    else btn.classList.remove('is-visible');
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initRegisterForm() {
  const form = $('#registerForm');
  const status = $('#formStatus');
  if (!form || !status) return;

  const program = $('#program');
  const phone = $('#phone');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (program && !program.value) {
      status.textContent = 'Please select a program.';
      program.focus();
      return;
    }

    if (phone && phone.value && phone.value.replace(/\D/g, '').length < 10) {
      status.textContent = 'Please enter a valid phone number.';
      phone.focus();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const selectedProgram = String(data.get('program') || '').trim();

    const entry = {
      ts: new Date().toISOString(),
      name,
      email: data.get('email') || '',
      phone: data.get('phone') || '',
      program: selectedProgram,
      message: data.get('message') || ''
    };

    sendRegistration(entry, status).then((ok) => {
      if (ok) {
        const waPhone = '919894167432';
        const msg = encodeURIComponent(
          `Hello! I'm ${name || 'a new student'} and I want to register for ${selectedProgram || 'Kudo training'}.`
        );
        const waUrl = `https://wa.me/${waPhone}?text=${msg}`;
        status.innerHTML = `
          Registration sent Successfully!<br>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer"
            style="display:inline-flex;align-items:center;gap:8px;margin-top:12px;padding:10px 20px;
                   background:#25d366;color:#fff;border-radius:10px;text-decoration:none;
                   font-weight:600;font-size:0.95rem;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2a10 10 0 0 0-8.66 14.99L2 22l5.2-1.33A10 10 0 1 0 12 2Z"
                stroke="white" stroke-width="1.6"/>
              <path d="M9.1 8.7c.2-.5.4-.5.6-.5h.5c.2 0 .4 0 .6.4.2.5.7 1.6.8 1.7.1.2.1.4 0 .6-.1.1-.2.3-.3.4-.1.1-.2.2-.1.4.1.2.5.9 1.2 1.5.8.7 1.5.9 1.7 1 .2.1.4 0 .5-.1.2-.2.7-.8.8-1 .1-.2.3-.2.5-.1.2.1 1.3.6 1.5.7.2.1.4.2.4.4 0 .2 0 .9-.4 1.4-.4.5-1.2 1-2.1.8-.9-.2-2.1-.7-3.3-1.7-1.2-1-2-2.3-2.3-3.2-.3-.9.1-1.7.5-2.2Z"
                fill="white"/>
            </svg>
            Chat on WhatsApp
          </a>`;
      }
    });

    form.reset();
  });
}

function initInitialHashScroll() {
  const hash = decodeURIComponent(location.hash || '').replace('#', '');
  if (!hash) return;

  const target = document.getElementById(hash);
  if (!target) return;

  setTimeout(() => smoothScrollToId(hash), 0);
}

function initIntro() {
  const intro = document.getElementById('intro');
  if (!intro) return;

  // If already shown this session, remove instantly without animation
  if (sessionStorage.getItem('introShown')) {
    intro.remove();
    return;
  }

  // Mark as shown so it won't play again this session
  sessionStorage.setItem('introShown', '1');

  // Wait for the window to load ensuring fonts and images are ready
  window.addEventListener('load', () => {
    // Keep it on screen for 2.2 seconds before fading out
    setTimeout(() => {
      intro.classList.add('hidden');
      // Completely remove from DOM after the 0.8s CSS fade transition
      setTimeout(() => intro.remove(), 800);
    }, 2200);
  });
}

function initLightbox() {
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxCaption = $('#lightboxCaption');
  const closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  if (!lightbox || !lightboxImg) return;

  // Open lightbox when any gallery image is clicked
  $all('.gallery figure').forEach((figure) => {
    const img = figure.querySelector('img');
    const caption = figure.querySelector('figcaption');
    if (!img) return;

    figure.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || 'Gallery image';
      if (lightboxCaption && caption) {
        lightboxCaption.textContent = caption.textContent;
      }
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; // Prevent scrolling behind
    });
  });

  // Close lightbox
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Close on clicking backdrop (but not the image itself)
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === closeBtn) {
      closeLightbox();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
}

function initReveal() {
  const reveals = $all('.reveal');
  if (!reveals.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        io.unobserve(entry.target); // strictly fade in once
      }
    });
  }, { root: null, rootMargin: '0px', threshold: 0.15 });

  reveals.forEach(el => io.observe(el));
}

initNav();
initActiveSection();
initToTop();
initRegisterForm();
initInitialHashScroll();
initIntro();
initLightbox();
initReveal();
