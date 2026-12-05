(function () {
  var SONGS = [
    { title: 'Sword of the Spirit', src: './assets/sword-of-the-spirit.mp3' },
    { title: 'Jesus Saves', src: './assets/jesus-saves.mp3' }
  ];
  var ARTIST = 'Sword of the Spirit Ministry';
  var bar = document.getElementById('music-bar');
  var btn = document.getElementById('music-toggle');
  var next = document.getElementById('music-next');
  var titleEl = document.getElementById('music-title');
  var audio = document.getElementById('music-audio');
  var i = 0, userPaused = false;

  function load(n) {
    i = (n + SONGS.length) % SONGS.length;
    audio.src = SONGS[i].src;
    titleEl.innerHTML = '';
    titleEl.appendChild(document.createTextNode(SONGS[i].title + ' '));
    var em = document.createElement('em'); em.textContent = ARTIST; titleEl.appendChild(em);
  }
  function play() { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
  function setPlaying(on) { bar.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? 'Pause song' : 'Play song'); }

  audio.volume = 0.7;
  audio.addEventListener('play', function () { setPlaying(true); cleanup(); });
  audio.addEventListener('pause', function () { setPlaying(false); });
  audio.addEventListener('ended', function () { load(i + 1); play(); });
  load(0);

  // Try right away (works only where the browser allows it), then start on the first tap, key or scroll.
  play();
  // Browsers only allow sound after a real tap, click or key press (scrolling doesn't count),
  // so keep listening until playback actually starts.
  var evts = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  function cleanup() { evts.forEach(function (n) { window.removeEventListener(n, firstTouch, true); }); }
  function firstTouch(e) {
    if (e && e.target && bar.contains(e.target)) return cleanup();
    if (userPaused || !audio.paused) return cleanup();
    var p = audio.play();
    if (p && p.then) p.then(cleanup).catch(function () {}); else cleanup();
  }
  evts.forEach(function (n) { window.addEventListener(n, firstTouch, { capture: true, passive: true }); });

  btn.addEventListener('click', function () {
    if (audio.paused) { userPaused = false; play(); } else { userPaused = true; audio.pause(); }
  });
  next.addEventListener('click', function () { userPaused = false; load(i + 1); play(); });
})();
