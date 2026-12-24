// 五个专栏共用的精选轮播。三篇文章已经写在 HTML 中，切换时只调整排列顺序
(function () {
  const reel = document.querySelector(".reel");
  const track = document.getElementById("featuredGrid");
  const previous = reel.querySelector(".turn-prev");
  const next = reel.querySelector(".turn-next");
  const status = reel.querySelector(".reel-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // children 只包含元素节点，顺序会随卡片的移动自动更新
  const cards = track.children;

  // 返回链接用 #slot-N 定位文章，精选卡片还需调整横向顺序
  function centerReturnedCard() {
    // 默认顺序是 1、2、3。把最后一张移到开头，就得到 3、1、2
    if (location.hash === "#slot-1") {
      track.prepend(track.lastElementChild);
    } else if (location.hash === "#slot-3") {
      track.append(track.firstElementChild);
    }
    // 第 2 篇原本居中，第 4、5 篇在普通列表中，都无需调整顺序
    cards[1].classList.add("center");
  }

  // 箭头对准图片中心。若用整张卡片的高度，标题换行就会让箭头下移
  function alignArrows() {
    const cover = track.querySelector(".frame");
    // 轨道顶部到轮播区顶部还有一段留白，测量时需要加上这段距离
    const center = track.offsetTop + cover.offsetHeight / 2;
    reel.style.setProperty("--arrow-y", center + "px");
  }

  // 平移时，轨道边缘用即将移出画面的卡片副本补位
  function createPlaceholder(card) {
    // true 表示连图片和标题一起复制。移除 id，保证返回链接只指向原件
    const copy = card.cloneNode(true);
    copy.removeAttribute("id");
    copy.querySelector("a").removeAttribute("href");
    // 副本只负责显示，跳过点击和键盘聚焦
    copy.inert = true;
    return copy;
  }

  function move(direction) {
    // data-move 既告诉 CSS 往哪边移，也表示本次动画尚未结束
    if (track.dataset.move) return;

    const forward = direction === "next";
    // 前进时第三张居中，后退时第一张居中。原来的中间卡片恢复为侧边样式
    const middle = forward ? cards[2] : cards[0];
    const edge = forward ? cards[0] : cards[2];
    cards[1].classList.remove("center");
    middle.classList.add("center");
    status.textContent = middle.querySelector("h3").textContent;

    // 减少动态效果时直接移动原节点，无需副本，也不用等待动画结束
    if (reducedMotion.matches) {
      if (forward) track.append(edge);
      else track.prepend(edge);
      return;
    }

    const copy = createPlaceholder(edge);

    // 副本放到移动方向的另一端，保证平移过程中没有空白
    if (forward) {
      track.append(copy);
    } else {
      track.prepend(copy);
    }

    // 动画结束或中途取消时都要清理副本，保证下次点击仍然有效
    function finishMove() {
      // replaceWith 会把原节点从旧位置移过来。前进一次后就只剩 2、3、1
      copy.replaceWith(edge);
      delete track.dataset.move;

      // 本次的监听器引用了这张副本，结束后及时解除绑定
      track.removeEventListener("animationend", finishMove);
      track.removeEventListener("animationcancel", finishMove);
    }

    track.addEventListener("animationend", finishMove);
    track.addEventListener("animationcancel", finishMove);
    track.dataset.move = direction;
  }

  previous.addEventListener("click", function () {
    move("prev");
  });
  next.addEventListener("click", function () {
    move("next");
  });
  window.addEventListener("resize", alignArrows);

  // 先按返回位置排列卡片，再测量当前封面高度
  centerReturnedCard();
  alignArrows();
})();
