/* About Me: swipe between the two slides with a trackpad, mouse wheel or finger */

const swiper = document.getElementById('aboutme-swiper');
if (swiper) initSwiper(swiper);

function initSwiper(swiper) {
  const slides = swiper.querySelectorAll('.aboutme-slide');
  const WHEEL_THRESHOLD = 60;
  const TOUCH_THRESHOLD = 30;
  const TRANSITION_MS = 450;

  let current = 0;
  let isTransitioning = false;

  function goToSlide(index) {
    if (index < 0 || index >= slides.length || isTransitioning) return;

    isTransitioning = true;
    slides[current].classList.remove('aboutme-slide-active');
    slides[index].classList.add('aboutme-slide-active');
    current = index;
    clearTimeout(wheelResetTimer);

    setTimeout(() => {
      isTransitioning = false;
      wheelDistance = 0;
    }, TRANSITION_MS);
  }

  const nextSlide = () => goToSlide(current + 1);
  const prevSlide = () => goToSlide(current - 1);

  /* ---------- Trackpad and mouse wheel ---------- */

  let wheelDistance = 0;
  let wheelResetTimer;

  swiper.addEventListener('wheel', (e) => {
    const isSideways = Math.abs(e.deltaX) >= Math.abs(e.deltaY) * 0.7;
    if (!isSideways || Math.abs(e.deltaX) <= 3) return; // let the page scroll

    e.preventDefault();
    if (isTransitioning) return;

    wheelDistance += e.deltaX;

    if (wheelDistance >= WHEEL_THRESHOLD) {
      wheelDistance = 0;
      nextSlide();
    } else if (wheelDistance <= -WHEEL_THRESHOLD) {
      wheelDistance = 0;
      prevSlide();
    } else {
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => { wheelDistance = 0; }, 200);
    }
  }, { passive: false });

  /* ---------- Touch ---------- */

  let startX = 0;
  let startY = 0;

  swiper.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  swiper.addEventListener('touchend', (e) => {
    const distanceX = startX - e.changedTouches[0].clientX;
    const distanceY = Math.abs(startY - e.changedTouches[0].clientY);
    if (Math.abs(distanceX) <= TOUCH_THRESHOLD || Math.abs(distanceX) <= distanceY) return;

    if (distanceX > 0) nextSlide();
    else prevSlide();
  }, { passive: true });

  /* ---------- Click on the hint text ---------- */

  swiper.querySelectorAll('.swipe-hint').forEach((hint) => hint.addEventListener('click', nextSlide));
}
