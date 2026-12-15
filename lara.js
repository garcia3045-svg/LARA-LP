// The complete transcript remains readable without JavaScript or motion.
const play = document.querySelector('#play');
const chat = document.querySelector('.chat');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let sequence = [];

function finish() {
  sequence.forEach(animation => animation.cancel());
  sequence = [];
  play.textContent = '再生';
}

function start() {
  if (reduced.matches || document.hidden) return;
  sequence = Array.from(chat.children, (item, index) => item.animate(
    [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
    { duration: 360, delay: index * 1400, easing: 'ease-out', fill: 'backwards' }
  ));
  play.textContent = '停止';
  sequence[sequence.length - 1].onfinish = finish;
}

if (chat.animate && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      if (!sequence.length) start();
    }
  }, { threshold: 0.35 });
  function syncMotion() {
    observer.disconnect();
    finish();
    play.hidden = reduced.matches;
    if (!reduced.matches) observer.observe(chat);
  }
  play.addEventListener('click', () => {
    observer.disconnect();
    if (sequence.length) finish();
    else start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish();
  });
  reduced.addEventListener('change', syncMotion);
  syncMotion();
}
