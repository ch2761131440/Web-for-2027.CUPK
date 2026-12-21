/* 首页搜索：从影片清单匹配片名，命中后切镜并前往影片目录。 */
(function () {
  "use strict";

  var form = document.getElementById("filmSearch");
  var input = document.getElementById("filmQuery");
  var message = document.getElementById("searchMsg");
  var submitting = false;

  function normalize(value) {
    return value.replace(/\s+/g, "").toLowerCase();
  }

  function findFilm(query) {
    var match = null;
    var matchLength = 0;

    // 保留收录片名包含在查询中的匹配方式。多项命中时优先更长的片名或别名。
    window.YZ.films.forEach(function (film) {
      [film.title].concat(film.aliases || []).forEach(function (name) {
        var key = normalize(name);
        if (key.length > matchLength && query.indexOf(key) >= 0) {
          match = film;
          matchLength = key.length;
        }
      });
    });

    return match;
  }

  function playCut(onComplete) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }
    var flash = document.querySelector(".cut-flash");
    function finish() {
      clearTimeout(fallback);
      flash.removeEventListener("animationend", finish);
      try { sessionStorage.setItem("yz:cameraCut", String(Date.now())); } catch (e) {}
      onComplete();
    }
    var fallback = setTimeout(finish, 600);
    flash.addEventListener("animationend", finish);
    document.body.classList.add("cut");
  }

  window.addEventListener("pageshow", function () {
    submitting = false;
    document.body.classList.remove("cut");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitting) return;

    var query = normalize(input.value);
    var film = query ? findFilm(query) : null;
    if (!film) {
      message.textContent = query ? "暂未收录这部影片。" : "请输入片名。";
      input.focus();
      return;
    }

    message.textContent = "";
    submitting = true;
    playCut(function () {
      window.location.href = film.catalogPath;
    });
  });

  input.addEventListener("input", function () {
    message.textContent = "";
  });
})();
