/* 首页搜索：从影片清单匹配片名，命中后切镜并前往影片目录。 */
(function () {
  "use strict";

  var form = document.getElementById("filmSearch");
  var input = document.getElementById("filmQuery");
  var message = document.getElementById("searchMsg");
  var submitting = false;

  // 片名中间多打空格也能搜到
  function normalize(value) {
    return value.replace(/\s+/g, "").toLowerCase();
  }

  function findFilm(query) {
    var films = window.YZ.films;
    var match = null;
    var longest = 0;

    for (var i = 0; i < films.length; i++) {
      var film = films[i];
      var names = [film.title].concat(film.aliases || []);
      // 同时搜到长短两个片名时，优先用长的
      for (var j = 0; j < names.length; j++) {
        var name = normalize(names[j]);
        if (name.length > longest && query.includes(name)) {
          match = film;
          longest = name.length;
        }
      }
    }
    return match;
  }

  function openCatalog(path) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      location.href = path;
      return;
    }

    // 等闪光结束再换页。动画没播放时也能跳转
    var flash = document.querySelector(".cut-flash");
    var timer = setTimeout(finish, 600);
    flash.onanimationend = finish;
    document.body.classList.add("cut");

    function finish() {
      clearTimeout(timer);
      flash.onanimationend = null;
      try { sessionStorage.setItem("yz:cameraCut", Date.now()); } catch (e) {}
      location.href = path;
    }
  }

  // 从目录返回时把快门复位
  window.addEventListener("pageshow", function () {
    submitting = false;
    document.body.classList.remove("cut");
  });

  // 回车和点击相机都提交这个表单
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
    openCatalog(film.catalogPath);
  });

  input.addEventListener("input", function () {
    message.textContent = "";
  });
})();
