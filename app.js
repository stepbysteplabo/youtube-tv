// --- Global Variables ---
let player;
let playlist = [];
let currentIndex = 0;
let controlsTimer;
let isPlaying = false;
let noiseAnimationId;
let repeatMode = 'off'; // 'off' | 'all' | 'one'

// --- 1. URL Parse ---
function extractVideoId(url) {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1) || null;
    }
    if (parsed.hostname === 'www.youtube.com' || parsed.hostname === 'youtube.com') {
      return parsed.searchParams.get('v') || null;
    }
    return null;
  } catch {
    return null;
  }
}

// --- 2. Start TV ---
function startTV() {
  const input = document.getElementById('url-input').value;
  const lines = input.split('\n');
  playlist = lines
    .map(line => extractVideoId(line))
    .filter(id => id !== null);

  if (playlist.length === 0) return;

  currentIndex = 0;
  document.getElementById('input-screen').style.display = 'none';
  document.getElementById('tv-screen').style.display = 'block';

  resizeNoiseCanvas();
  playVideo(0);
}

// --- 3. YouTube IFrame Player API ---
function onYouTubeIframeAPIReady() {
  player = new YT.Player('player', {
    width: '100%',
    height: '100%',
    playerVars: {
      autoplay: 0,
      controls: 0,
      modestbranding: 1,
      rel: 0,
      fs: 0
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange
    }
  });
}

function onPlayerReady() {
  // Player is ready
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    if (repeatMode === 'one') {
      playVideo(currentIndex);
    } else if (repeatMode === 'all') {
      playNext();
    } else {
      // off: stop at the end of playlist
      if (currentIndex < playlist.length - 1) {
        playVideo(currentIndex + 1);
      }
    }
  }
  if (event.data === YT.PlayerState.PLAYING) {
    isPlaying = true;
    updatePlayPauseButton();
  }
  if (event.data === YT.PlayerState.PAUSED) {
    isPlaying = false;
    updatePlayPauseButton();
  }
}

// --- 4. Playback Control ---
function playVideo(index) {
  if (index < 0 || index >= playlist.length) return;

  currentIndex = index;
  updateChannelInfo();
  startNoise();

  setTimeout(function () {
    player.loadVideoById(playlist[currentIndex]);
    stopNoise();
  }, 600);
}

function playNext() {
  const next = (currentIndex + 1) % playlist.length;
  playVideo(next);
}

function playPrev() {
  const prev = (currentIndex - 1 + playlist.length) % playlist.length;
  playVideo(prev);
}

function togglePlayPause() {
  if (isPlaying) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
}

// --- 5. UI Control ---
function updateChannelInfo() {
  document.getElementById('channel-info').textContent =
    (currentIndex + 1) + ' / ' + playlist.length;
}

function updatePlayPauseButton() {
  const btn = document.getElementById('play-pause-btn');
  btn.innerHTML = isPlaying ? '&#x23F8;' : '&#x25B6;';
}

function cycleRepeatMode() {
  if (repeatMode === 'off') {
    repeatMode = 'all';
  } else if (repeatMode === 'all') {
    repeatMode = 'one';
  } else {
    repeatMode = 'off';
  }
  updateRepeatButton();
}

function updateRepeatButton() {
  var btn = document.getElementById('repeat-btn');
  if (repeatMode === 'off') {
    btn.innerHTML = '&#x1F501;';
    btn.title = 'リピート: OFF';
    btn.classList.remove('repeat-active', 'repeat-one');
  } else if (repeatMode === 'all') {
    btn.innerHTML = '&#x1F501;';
    btn.title = 'リピート: 全曲';
    btn.classList.add('repeat-active');
    btn.classList.remove('repeat-one');
  } else {
    btn.innerHTML = '&#x1F502;';
    btn.title = 'リピート: 1曲';
    btn.classList.add('repeat-active', 'repeat-one');
  }
}

function showControls() {
  const controls = document.getElementById('controls');
  controls.classList.add('controls-visible');
  clearTimeout(controlsTimer);
  controlsTimer = setTimeout(function () {
    controls.classList.remove('controls-visible');
  }, 3000);
}

// --- 6. Static Noise Effect (canvas) ---
function resizeNoiseCanvas() {
  const canvas = document.getElementById('static-noise');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function drawNoise() {
  const canvas = document.getElementById('static-noise');
  const ctx = canvas.getContext('2d');
  const imageData = ctx.createImageData(canvas.width, canvas.height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);
}

function startNoise() {
  const canvas = document.getElementById('static-noise');
  canvas.classList.add('noise-active');

  function loop() {
    drawNoise();
    noiseAnimationId = requestAnimationFrame(loop);
  }
  loop();
}

function stopNoise() {
  cancelAnimationFrame(noiseAnimationId);
  const canvas = document.getElementById('static-noise');
  canvas.classList.remove('noise-active');
}

// --- 7. Event Listeners ---
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('start-btn').addEventListener('click', startTV);
  document.getElementById('next-btn').addEventListener('click', playNext);
  document.getElementById('prev-btn').addEventListener('click', playPrev);
  document.getElementById('play-pause-btn').addEventListener('click', togglePlayPause);
  document.getElementById('repeat-btn').addEventListener('click', cycleRepeatMode);

  document.getElementById('tv-screen').addEventListener('mousemove', showControls);

  document.addEventListener('keydown', function (e) {
    // Ignore keyboard shortcuts while typing in the textarea
    if (e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') playNext();
    if (e.key === 'ArrowLeft') playPrev();
    if (e.key === ' ') {
      e.preventDefault();
      togglePlayPause();
    }
  });

  window.addEventListener('resize', function () {
    if (document.getElementById('tv-screen').style.display !== 'none') {
      resizeNoiseCanvas();
    }
  });
});
