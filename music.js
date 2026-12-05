(function () {
  var VIDEO_ID = '4NdF5gRoL6k';
  var bar = document.getElementById('music-bar');
  var btn = document.getElementById('music-toggle');
  var player = null, ready = false, wantPlay = true, userPaused = false;

  function setPlaying(on) {
    bar.classList.toggle('playing', on);
    btn.setAttribute('aria-label', on ? 'Pause song' : 'Play song');
  }
  function play() { if (ready) { player.unMute(); player.setVolume(70); player.playVideo(); } }

  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(tag);

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('music-player', {
      width: 1, height: 1, videoId: VIDEO_ID, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 1, loop: 1, playlist: VIDEO_ID, controls: 0, playsinline: 1, rel: 0 },
      events: {
        onReady: function () { ready = true; if (wantPlay && !userPaused) play(); },
        onStateChange: function (e) {
          setPlaying(e.data === YT.PlayerState.PLAYING);
          if (e.data === YT.PlayerState.ENDED) { player.seekTo(0); player.playVideo(); }
        }
      }
    });
  };

  // Browsers block sound until the visitor interacts: start on first tap, click, key or scroll.
  function firstTouch(e) {
    if (e && e.target && btn.contains(e.target)) return cleanup();
    if (!userPaused) play();
    cleanup();
  }
  var evts = ['pointerdown', 'touchstart', 'keydown', 'scroll', 'wheel'];
  function cleanup() { evts.forEach(function (n) { window.removeEventListener(n, firstTouch, true); }); }
  evts.forEach(function (n) { window.addEventListener(n, firstTouch, { capture: true, passive: true }); });

  btn.addEventListener('click', function () {
    if (!ready) { wantPlay = true; return; }
    if (player.getPlayerState() === YT.PlayerState.PLAYING) { userPaused = true; player.pauseVideo(); }
    else { userPaused = false; play(); }
  });
})();
