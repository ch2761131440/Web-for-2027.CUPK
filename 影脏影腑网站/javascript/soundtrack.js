// 多页共用同一首背景乐。离页时记住位置，回退到旧页面也要重读。
(function () {
  var audio = document.getElementById('backgroundMusic');
  var button = document.getElementById('musicToggle');
  var sample = document.getElementById('recordSample');
  if (!audio) {
    audio = document.createElement('audio');
    audio.id = 'backgroundMusic';
    audio.loop = true;
    document.body.appendChild(audio);
    button = document.createElement('button');
    button.id = 'musicToggle';
    button.className = 'site-music';
    button.type = 'button';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18V5l11-2v13M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 16a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0"/><path d="M9 5v14M15 5v14" stroke-width="4"/></svg>';

  }
  document.querySelector('.topbar .topnav').prepend(button);
  var status = document.getElementById('musicStatus');
  function sync() {
    button.classList.toggle('is-playing', !audio.paused);
    button.title = audio.paused ? '播放背景音乐' : '暂停背景音乐';
    button.setAttribute('aria-label', button.title);
  }
  function play() {
    if (sample && !sample.paused) sample.pause();
    audio.play().then(function () {
      if (status) status.textContent = '';
    }).catch(function (e) {
      sync();
      if (e.name === 'AbortError') return;
      button.title = e.name === 'NotAllowedError' ? '点击播放背景音乐' : '背景音乐暂时无法播放';
      if (status) status.textContent = button.title;
    });
  }
  function remember(paused) {
    try {
      sessionStorage.setItem('yzMusicTime', audio.currentTime);
      sessionStorage.setItem('yzMusicPaused', paused ? 'yes' : 'no');
    } catch (e) { /* 禁用存储时仍能在当前页控制 */ }
  }
  audio.onplay = audio.onpause = sync;
  var resumeAfterSample = false;
  button.onclick = function () {
    resumeAfterSample = false;
    if (audio.paused) { remember(false); play(); }
    else { audio.pause(); remember(true); }
  };
  // 换唱片时会先触发 pause，只有真正结束或加载失败才交还播放权。
  if (sample) {
    sample.addEventListener('play', function () {
      if (sample.paused || audio.paused) return;
      resumeAfterSample = true;
      audio.pause();
    });
    function restore() {
      if (!resumeAfterSample || fade) return;
      resumeAfterSample = false;
      play();
    }
    sample.addEventListener('ended', restore);
    sample.addEventListener('error', restore);
  }
  // 仅拦截当前标签页进入静音区的普通链接
  var fade;
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    var path = new URL(link.href).pathname;
    if (!path.includes('/pages/account/') && !path.endsWith('/index.html')) return;
    var sound = sample && !sample.paused ? sample : audio;
    if (sound.paused) return;
    event.preventDefault();
    if (fade) return;
    var volume = sound.volume;
    var start = performance.now();
    fade = setInterval(function () {
      var remaining = Math.max(0, 1 - (performance.now() - start) / 360);
      sound.volume = volume * remaining;
      if (!remaining) {
        clearInterval(fade);
        fade = null;
        sound.pause();
        sound.volume = volume;
        location.href = link.href;
      }
    }, 20);
  });
  audio.src = audio.dataset.src || 'music/catalog-background.mp3';
  sync();
  window.addEventListener('pageshow', function () {
    var paused = false;
    try {
      audio.currentTime = Number(sessionStorage.getItem('yzMusicTime')) || 0;
      paused = sessionStorage.getItem('yzMusicPaused') === 'yes';
    } catch (e) {}
    if (!paused) play();
    sync();
  });
  window.addEventListener('pagehide', function () {
    resumeAfterSample = false;
    try { sessionStorage.setItem('yzMusicTime', audio.currentTime); } catch (e) {}
    audio.pause();
    if (sample) sample.pause();
  });
})();
