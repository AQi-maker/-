const tracks = [
  { title: '梦游', file: 'dreamwalk.mp3' },
  { title: '遇见', artist: '孙燕姿', file: 'meet.mp3', ogg: 'meet.ogg' },
  { title: '你呀你呀你', file: 'ni-ya-ni-ya-ni.mp3' }
];

const template = document.querySelector('#music-template');
const player = template.content.firstElementChild.cloneNode(true);
document.querySelector('.masthead').after(player);

const audio = player.querySelector('audio');
const toggle = player.querySelector('.music-toggle');
const previous = player.querySelector('.music-previous');
const next = player.querySelector('.music-next');
const mute = player.querySelector('.music-mute');
const trackTitle = player.querySelector('.track-name strong');
const trackDetails = player.querySelector('.track-name > span');
const status = player.querySelector('[role=status]');
let trackIndex = 0;
let wantsPlayback = true;
let awaitingGesture = true;
let playAttempt = 0;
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
  const attempt = ++playAttempt;
  awaitingGesture = false;
  try {
    await audio.play();
    if (attempt === playAttempt) status.textContent = '';
  } catch (error) {
    if (attempt !== playAttempt || error.name === 'AbortError') return;
    awaitingGesture = error.name === 'NotAllowedError';
    status.textContent = awaitingGesture ? '点按播放音乐' : '背景音乐加载失败';
    syncButtons();
  }
}

function selectTrack(index) {
  trackIndex = (index + tracks.length) % tracks.length;
  const track = tracks[trackIndex];
  trackTitle.textContent = track.title;
  trackDetails.textContent = track.artist ?? `${trackIndex + 1} / ${tracks.length}`;
  status.textContent = '';
  const file = track.ogg && audio.canPlayType('audio/ogg; codecs="vorbis"') ? track.ogg : track.file;
  ++playAttempt;
  audio.src = './assets/' + file;
  audio.load();
  if (wantsPlayback) start();
  syncButtons();
}

function onGesture(event) {
  if (!awaitingGesture || player.contains(event.target)) return;
  if (event.type === 'keydown' && !['Space','ArrowRight','ArrowLeft','Enter'].includes(event.code)) return;
  start();
}

toggle.addEventListener('click', () => {
  wantsPlayback = audio.paused;
  if (wantsPlayback) {
    start();
  } else {
    ++playAttempt;
    awaitingGesture = false;
    audio.pause();
  }
});
previous.addEventListener('click', () => selectTrack(trackIndex - 1));
next.addEventListener('click', () => selectTrack(trackIndex + 1));
mute.addEventListener('click', () => {
  audio.muted = !audio.muted;
  syncButtons();
});
for (const event of ['play','playing','pause','volumechange','emptied']) audio.addEventListener(event,syncButtons);
audio.addEventListener('ended', () => selectTrack(trackIndex + 1));
audio.addEventListener('error', () => { status.textContent = '背景音乐加载失败'; });
window.addEventListener('click',onGesture,{capture:true});
window.addEventListener('keydown',onGesture,{capture:true});
selectTrack(0);
