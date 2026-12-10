const template = document.querySelector('#music-template');
const player = template.content.firstElementChild.cloneNode(true);
document.querySelector('.masthead').after(player);

const audio = player.querySelector('audio');
const toggle = player.querySelector('.music-toggle');
const restart = player.querySelector('.music-restart');
const mute = player.querySelector('.music-mute');
const status = player.querySelector('[role=status]');
let awaitingGesture = true;
audio.volume = .37;

function syncButtons() {
  const playing = !audio.paused;
  toggle.toggleAttribute('data-playing', playing);
  toggle.title = playing ? '暂停音乐' : '播放音乐';
  toggle.setAttribute('aria-label', toggle.title);
  mute.setAttribute('aria-pressed', String(audio.muted));
  mute.title = audio.muted ? '取消静音' : '静音';
  mute.setAttribute('aria-label', mute.title);
}

async function start() {
  try {
    await audio.play();
    awaitingGesture = false;
    status.textContent = '';
  } catch (error) {
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
      status.textContent = '背景音乐加载失败';
    }
    syncButtons();
  }
}

function onGesture(event) {
  if (!awaitingGesture || player.contains(event.target)) return;
  if (event.type === 'keydown' && !['Space','ArrowRight','ArrowLeft','Enter'].includes(event.code)) return;
  awaitingGesture = false;
  start();
}

toggle.addEventListener('click', () => {
  awaitingGesture = false;
  if (audio.paused) start();
  else audio.pause();
});
restart.addEventListener('click', () => {
  awaitingGesture = false;
  audio.currentTime = 0;
  start();
});
mute.addEventListener('click', () => {
  audio.muted = !audio.muted;
  syncButtons();
});
for (const event of ['play','playing','pause','volumechange','emptied']) audio.addEventListener(event,syncButtons);
audio.addEventListener('error', () => { status.textContent = '背景音乐加载失败'; });
window.addEventListener('click',onGesture,{capture:true});
window.addEventListener('keydown',onGesture,{capture:true});
syncButtons();
start();
