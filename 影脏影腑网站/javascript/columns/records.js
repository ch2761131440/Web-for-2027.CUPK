// 唱片集。选曲改变 HTML 内容，封面移动、黑胶旋转由 CSS 完成。
(function () {
  // 两个专栏各自使用局部变量，避免覆盖公共导航和文章脚本的变量。
  function id(name) {
    return document.getElementById(name);
  }

  // 元素在页面底部加载脚本时已经存在，常用的只查找一次。
  const stage = id("stage");
  // 全站的背景音乐脚本用这个编号识别唱片，播放时两者互斥。
  const audio = id("recordSample");
  audio.volume = 0.72;
  const seek = id("seek");
  const library = id("library");
  const tracks = document.querySelectorAll(".tune");
  const covers = document.querySelectorAll(".sleeve");
  const featured = [];  // 按封面顺序记录曲目下标
  // HTML 中的曲序从 1 开始，数组下标从 0 开始。
  let preview = Number(covers[0].dataset.number) - 1;
  let current = -1;     // 尚未播放

  // 浏览封面时只更新文字，不改变当前音频。
  function describe(index) {
    const item = tracks[index];
    id("trackName").textContent = item.querySelector("span").textContent;
    id("credit").textContent = item.dataset.credit;
    // 七首精选有两行介绍，其他曲目共用一条专辑说明。
    id("notes").textContent = item.dataset.notes || "《霸王别姬》电影原声带";
  }

  // 七张封面共享同一套事件，Tab 键聚焦时也能预览。
  covers.forEach(function (button) {
    const index = Number(button.dataset.number) - 1;
    featured.push(index);
    button.onmouseenter = button.onfocus = function () {
      // 点击展开后，淡出中的封面不再改写曲名。
      if (stage.classList.contains("listening")) return;
      preview = index;
      describe(index);
    };
    button.onclick = function () {
      selectTrack(index);
    };
  });

  // 换曲才换地址。收起后重新打开同一张封面，保留原进度。
  function selectTrack(index) {
    // 展开时显示所选曲目，收起后仍能回到上次预览的封面。
    stage.classList.add("listening");
    describe(index);
    if (featured.includes(index)) preview = index;
    const item = tracks[index];
    // 浏览时裁成方形的海报和横幅，展开时按原比例显示。
    id("jacket").src = item.dataset.cover;
    id("album").className = item.dataset.shape || "square";
    if (index !== current) {
      current = index;
      // 有自选文件就优先使用，否则读取站内音频。
      audio.src = item.dataset.local || item.dataset.src;
      seek.value = 0;
    }
    play();
  }

  // 浏览器可能拒绝播放，出错时让用户可以重新选歌。
  function play() {
    id("notice").hidden = true;
    // 播完停在当前曲目。再次点击播放，从本曲开头重听。
    if (audio.ended) audio.currentTime = 0;
    audio.play().catch(function (error) {
      // 快速切换歌曲时，上一段加载会自然中止。
      if (error.name === "AbortError") return;
      id("notice").textContent = "暂时无法播放，请重试或按 / 换入其他音频。";
      id("notice").hidden = false;
    });
  }

  // 暂停只改变播放状态，不会清空进度。
  function toggle() {
    if (audio.paused) play();
    else audio.pause();
  }
  // 播放键和封面按钮绑定同一个函数，操作位置不同，效果相同。
  id("play").onclick = toggle;
  id("album").onclick = toggle;

  // 按钮和唱片都跟随音频的真实状态。离开当前文档时暂停。
  audio.onplay = audio.onpause = function () {
    stage.classList.toggle("playing", !audio.paused);
    // 图标由 CSS 切换，同时更新朗读软件使用的按钮名称。
    const label = audio.paused ? "播放" : "暂停";
    id("play").setAttribute("aria-label", label);
    id("album").setAttribute("aria-label", label);
  };
  // 页面进入浏览器的返回缓存，也要暂停。
  window.addEventListener("pagehide", function () { audio.pause(); });

  // 用整分钟和剩余秒数组成分秒显示。滑块直接用秒作单位。
  function clock(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    // 不足两位时前面补 0，例如 8 秒显示为 00:08。
    return String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
  }
  // 加载到音频信息后，才能取得实际时长。
  audio.onloadedmetadata = function () {
    seek.max = audio.duration;
    id("duration").textContent = clock(audio.duration);
  };
  // 音频有自己的进度事件，页面无需设置计时器。
  audio.ontimeupdate = function () {
    seek.value = audio.currentTime;
    id("elapsed").textContent = clock(audio.currentTime);
  };
  // 反方向操作时，由滑块设置音频的当前秒数。
  seek.oninput = function () { audio.currentTime = Number(seek.value); };

  // 点空白区域收起唱片，滚动页面不影响当前播放。
  function collapse() {
    stage.classList.remove("listening");
    id("notice").hidden = true;
    describe(preview);
  }
  // 从子元素传来的点击事件要先排除按钮、进度条等可操作区域。
  stage.onclick = function (event) {
    if (!event.target.closest("button,#controls")) collapse();
  };
  // 曲库独立于首屏。每一行已经写在 HTML 里，搜索时只需显示或隐藏。
  function filterSongs() {
    // 忽略搜索词里的书名号和空格。
    const word = id("filter").value.replace(/[《》\s]/g, "");
    let matches = 0;
    tracks.forEach(function (item) {
      // 搜索范围包括曲序、曲名、署名和当前文件名。
      const text = item.textContent + item.dataset.credit;
      const found = text.replace(/\s/g, "").includes(word);
      item.parentElement.hidden = !found;
      if (found) matches++;
    });
    // 没有匹配项时才显示提示，每次检索都从首行看起。
    id("none").hidden = matches === 0;
    id("picks").scrollTop = 0;
  }
  id("filter").oninput = filterSongs;
  id("close").onclick = function () { library.close(); };

  // 临时换入音频只在本页有效，原始 mp3 地址始终保留在 data-src 中。
  let target;
  tracks.forEach(function (item, index) {
    // 点击曲名后关闭对话框，仍然使用上面的 selectTrack。
    item.onclick = function () {
      library.close();
      selectTrack(index);
      window.scrollTo(0, 0);
    };
    // 同一行的第二个按钮打开文件选择框，target 记录要替换的下标。
    item.nextElementSibling.onclick = function () {
      target = index;
      id("choose").click();
    };
  });

  // 文件地址由浏览器生成，替换或重置后释放旧地址。
  function replace(index, file) {
    const item = tracks[index];
    if (item.dataset.local) URL.revokeObjectURL(item.dataset.local);
    // 恢复原曲时只清空临时地址，本地文件的内容保持原样。
    item.dataset.local = file ? URL.createObjectURL(file) : "";
    item.querySelector("em").textContent = file ? file.name : "合成小样";
    // 修改其他曲目不打断当前播放。
    if (current === index) {
      const resume = !audio.paused;
      audio.src = item.dataset.local || item.dataset.src;
      if (resume) play();
    }
  }
  id("choose").onchange = function () {
    if (!this.files.length) return;
    replace(target, this.files[0]);
    // 清空选择框后，下一次仍可以选择同一个文件。
    this.value = "";
    id("msg").textContent = "已换入本地音频，仅在本页生效。";
  };
  // 没换过的曲目跳过，避免无意义地重新加载音频。
  id("reset").onclick = function () {
    tracks.forEach(function (item, index) {
      if (item.dataset.local) replace(index, null);
    });
    id("msg").textContent = "已恢复全部合成小样。";
  };

  // 目录和输入框使用各自的键盘操作。斜杠打开曲库，Esc 收起唱片。
  document.addEventListener("keydown", function (event) {
    if (library.open || id("contents").open || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === "/") {
      event.preventDefault();
      id("filter").value = "";
      filterSongs();
      // 用 data-current 标记在播曲目，曲库按此改变文字颜色。
      tracks.forEach(function (item, index) {
        item.parentElement.dataset.current = current === index ? "yes" : "no";
      });
      // 用浏览器自带的对话框，打开后可以直接输入。
      library.showModal();
      id("filter").focus();
    } else if (event.key === "Escape") {
      collapse();
    } else if (!event.target.closest("input,button,a,.shelf")) {
      // 按钮和输入框保留默认行为，页面空白处的空格键用于播放。
      if (event.code === "Space") {
        event.preventDefault();
        if (current < 0) covers[featured.indexOf(preview)].click();
        else toggle();
      }
      if (event.key === "Enter" && !stage.classList.contains("listening")) {
        covers[featured.indexOf(preview)].click();
      }
    }
  });
})();
