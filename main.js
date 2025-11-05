// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('#nav-menu');
if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navMenu.classList.toggle('show');
  });
}

// Accessible hero slider (vanilla JS)
const slides = Array.from(document.querySelectorAll('.hero .slide'));
const tabs = Array.from(document.querySelectorAll('.hero-tabs [role="tab"]'));
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pauseBtn = document.getElementById('pause');

let index = 0;
let autoplay = true;
let timer = null;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setSlide(newIndex, user = false) {
  if (newIndex === index) return;
  const old = slides[index];
  const next = slides[newIndex];

  // ARIA states
  tabs[index].setAttribute('aria-selected', 'false');
  tabs[newIndex].setAttribute('aria-selected', 'true');
  old.setAttribute('aria-hidden', 'true');
  next.removeAttribute('aria-hidden');

  // Visual switch
  old.classList.remove('current');
  next.classList.add('current');

  // Optional motion
  if (!prefersReducedMotion) {
    old.classList.remove('slide-enter'); old.classList.add('slide-exit');
    next.classList.remove('slide-exit'); next.classList.add('slide-enter');
    setTimeout(() => { old.classList.remove('slide-exit'); }, 500);
  }

  index = newIndex;

  // If user interacted, pause autoplay for a bit
  if (user) kickAutoplayPause();
}

function goNext(user=false){ setSlide((index+1)%slides.length, user); }
function goPrev(user=false){ setSlide((index-1+slides.length)%slides.length, user); }

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => setSlide(i, true));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); tabs[(i+1)%tabs.length].focus(); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); tabs[(i-1+tabs.length)%tabs.length].focus(); }
  });
});

prevBtn?.addEventListener('click', () => goPrev(true));
nextBtn?.addEventListener('click', () => goNext(true));

function startAutoplay(){
  if (prefersReducedMotion) return; // respect user pref
  if (timer) clearInterval(timer);
  if (autoplay) timer = setInterval(() => goNext(false), 8000);
}
function stopAutoplay(){
  if (timer) clearInterval(timer);
  timer = null;
}
function kickAutoplayPause(){
  stopAutoplay();
  setTimeout(startAutoplay, 12000);
}

pauseBtn?.addEventListener('click', () => {
  autoplay = !autoplay;
  pauseBtn.setAttribute('aria-pressed', String(!autoplay));
  if (autoplay) startAutoplay(); else stopAutoplay();
});

// Touch swipe support (simple)
let startX = 0;
const heroViewport = document.querySelector('.hero-viewport');
heroViewport?.addEventListener('touchstart', (e)=>{ startX = e.touches[0].clientX; }, {passive:true});
heroViewport?.addEventListener('touchend', (e)=>{
  const endX = e.changedTouches[0].clientX;
  const diff = startX - endX;
  const threshold = 50;
  if (Math.abs(diff) > threshold) diff > 0 ? goNext(true) : goPrev(true);
}, {passive:true});

startAutoplay();
