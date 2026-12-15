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
    [{ opacity: 0, transform: index === 4 ? 'translateY(8px) scale(.97)' : 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
    { duration: index === 4 ? 620 : 460, delay: [0, 1100, 2600, 4100, 6000][index], easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
  ));
  play.textContent = '停止';
  sequence[sequence.length - 1].onfinish = finish;
}

if (chat.animate && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && entry.intersectionRatio >= .35) {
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

// Draft stays in this page. No form submission, storage or CRM calls.
const copy = document.querySelector('#copy');
const draft = document.querySelector('#draft');
const result = document.querySelector('#result');
if (copy && navigator.clipboard?.writeText) {
  copy.hidden = false;
  draft.addEventListener('input', () => { result.textContent = ''; });
  copy.addEventListener('click', async () => {
    if (!draft.value.trim()) {
      result.textContent = '相談内容を入力してください。';
      draft.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft.value);
      result.textContent = 'コピーしました。送信はされていません。';
    } catch {
      draft.select();
      result.textContent = '選択した文章を手動でコピーしてください。';
    }
  });
}
