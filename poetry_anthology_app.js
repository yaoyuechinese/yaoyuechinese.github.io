// =========================================================================
// 🌸 THI CA TRUNG HOA (中国古典与近现代诗歌赏析) — 2-Level Era Hub & Serene Reader
// Màn hình chính: 4 mục lớn theo thời kỳ → Bấm vào từng mục xem danh sách thơ → Trang đọc thơ tĩnh tại
// =========================================================================
(function () {
  const SAVED_KEY = "yaoyue_poetry_saved_v1";
  const MASTERED_KEY = "yaoyue_poetry_mastered_v1";

  const ERA_CARDS = [
    {
      id: "xianqin_weijin",
      icon: "📜",
      vi: "Tiên Tần – Ngụy Tấn",
      zh: "先秦汉魏晋",
      subZh: "诗经 · 楚辞 · 汉乐府 · 魏晋风骨",
      descVi: "Từ Kinh Thi, Sở Từ, Hán Nhạc Phủ đến hào khí Kiến An và phong vị điền viên của Đào Uyên Minh.",
      descZh: "从《诗经》、楚辞、汉乐府到建安风骨与陶渊明田园诗境。",
      poets: "屈原 · 曹操 · 曹植 · 陶渊明…",
      badgeCls: "bg-amber-700 text-white",
      ringCls: "hover:border-amber-500",
      barCls: "bg-amber-600"
    },
    {
      id: "tang",
      icon: "🏮",
      vi: "Đường Thi",
      zh: "唐诗华章",
      subZh: "初唐 · 盛唐 · 中晚唐",
      descVi: "Đỉnh cao thi ca cổ điển Trung Hoa với sơn thủy hữu tình, khí phách biên tái và những vần luật bất hủ.",
      descZh: "中国古典诗歌巅峰，涵括山水田园、边塞豪情与千古律绝名篇。",
      poets: "李白 · 杜甫 · 王维 · 白居易 · 李商隐 · 杜牧…",
      badgeCls: "bg-rose-700 text-white",
      ringCls: "hover:border-rose-500",
      barCls: "bg-rose-600"
    },
    {
      id: "song_yuan_ming_qing",
      icon: "🎋",
      vi: "Tống – Minh Thanh",
      zh: "宋词明清",
      subZh: "宋词 · 宋诗 · 元曲 · 明清诗词",
      descVi: "Hào phóng lẫn uyển ước của Tống Từ, triết lý sâu sắc của Tống Thi cùng dư âm Nguyên, Minh, Thanh.",
      descZh: "豪放与婉约并举的宋词、理趣深远的宋诗，以及元明清佳作。",
      poets: "苏轼 · 辛弃疾 · 李清照 · 陆游 · 纳兰性德…",
      badgeCls: "bg-emerald-700 text-white",
      ringCls: "hover:border-emerald-500",
      barCls: "bg-[#059669]"
    },
    {
      id: "modern",
      icon: "🌿",
      vi: "Cận – Hiện Đại",
      zh: "近现代新诗",
      subZh: "新月派 · 现代诗 · 朦胧诗 · 当代诗心",
      descVi: "Thơ mới Trung Quốc giàu nhạc điệu, cảm thức tự do, tình yêu, hoài hương và suy tư thời đại.",
      descZh: "中国现当代新诗精选，融汇新月清韵、朦胧意象与现代诗心。",
      poets: "徐志摩 · 戴望舒 · 舒婷 · 海子 · 余光中 · 席慕蓉…",
      badgeCls: "bg-sky-700 text-white",
      ringCls: "hover:border-sky-500",
      barCls: "bg-sky-600"
    }
  ];

  const ERAS_WITH_ALL = [
    { id: "ALL", vi: "Tất cả thời kỳ", zh: "全部时期" },
    ...ERA_CARDS
  ];

  const THEMES = [
    { id: "ALL", vi: "Tất cả chủ đề", zh: "全部主题" },
    { id: "landscape", vi: "Sơn Thủy & Điền Viên", zh: "山水田园" },
    { id: "philosophy", vi: "Triết Lý Nhân Sinh", zh: "人生哲理" },
    { id: "heroic", vi: "Gia Quốc & Biên Tái", zh: "家国边塞" },
    { id: "nostalgia", vi: "Tư Hương & Lữ Thứ", zh: "思乡羁旅" },
    { id: "love_friendship", vi: "Tình Yêu & Tri Kỷ", zh: "爱情友情" },
    { id: "seasons", vi: "Tứ Quý & Vịnh Vật", zh: "四季咏物" },
    { id: "aspiration", vi: "Khí Tiết & Hoài Bão", zh: "咏志抒怀" },
    { id: "modern_soul", vi: "Tâm Hồn Hiện Đại", zh: "现代诗心" }
  ];

  function loadSet(k) {
    try {
      const raw = localStorage.getItem(k);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
      return new Set();
    }
  }
  function saveSet(k, s) {
    try { localStorage.setItem(k, JSON.stringify(Array.from(s))); } catch (e) {}
  }

  const state = {
    view: "hub",            // hub | era | saved | reader | arena
    returnView: "hub",      // where reader returns: hub | era | saved | arena
    arenaReturnView: "hub", // where arena returns: hub | era
    era: "tang",            // active era when view === "era"
    theme: "ALL",
    poet: "",
    query: "",              // search query inside active era
    hubQuery: "",           // global quick search on hub
    activePoemId: null,
    readerTab: "appreciation", // appreciation | glossary | quiz
    showPinyin: true,
    showVi: true,
    showViInZh: false,
    reciteBlur: false,
    ttsRate: 0.82,
    reciting: false,
    recitingLineIdx: -1,
    reciteToken: 0,
    poemQuizPicked: null,
    arenaMode: "quiz",      // quiz | relay | poet
    arenaEra: "ALL",
    arenaScore: 0,
    arenaStreak: 0,
    arenaCurrent: null,
    arenaAnswered: false,
    arenaPicked: null,
    saved: loadSet(SAVED_KEY),
    mastered: loadSet(MASTERED_KEY)
  };

  function isZh() {
    return typeof window.isUiZhNow === "function" && window.isUiZhNow();
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function getPoems() {
    return Array.isArray(window.POETRY_ANTHOLOGY_DATA) ? window.POETRY_ANTHOLOGY_DATA : [];
  }
  function getEraMeta(id) {
    return ERA_CARDS.find(e => e.id === id) || ERA_CARDS[0];
  }
  function getThemeMeta(id) {
    return THEMES.find(t => t.id === id) || THEMES[0];
  }
  function matchesKeyword(p, kw) {
    if (!kw) return true;
    const linesText = (p.lines || []).map(l => `${l.zh} ${l.py} ${l.vi}`).join(" ");
    const hay = `${p.title} ${p.titlePy} ${p.titleVi} ${p.author} ${p.authorPy} ${p.dynasty} ${p.form} ${p.famousLine} ${linesText}`.toLowerCase();
    return hay.includes(kw);
  }
  function getEraPoems(eraId) {
    return getPoems().filter(p => p.era === eraId);
  }
  function getFilteredEraPoems() {
    const kw = state.query.trim().toLowerCase();
    return getEraPoems(state.era).filter(p => {
      if (state.theme !== "ALL" && p.theme !== state.theme) return false;
      if (state.poet && p.author !== state.poet) return false;
      if (kw && !matchesKeyword(p, kw)) return false;
      return true;
    });
  }
  function getHubSearchPoems() {
    const kw = state.hubQuery.trim().toLowerCase();
    if (!kw) return [];
    return getPoems().filter(p => matchesKeyword(p, kw));
  }
  function getSavedPoems() {
    return getPoems().filter(p => state.saved.has(p.id));
  }
  function getEraThemes(eraId) {
    const present = new Set(getEraPoems(eraId).map(p => p.theme));
    return THEMES.filter(t => t.id === "ALL" || present.has(t.id));
  }
  function getEraPoets(eraId) {
    const map = {};
    getEraPoems(eraId).forEach(p => {
      if (p.author) map[p.author] = (map[p.author] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function stopRecitation() {
    state.reciteToken += 1;
    state.reciting = false;
    state.recitingLineIdx = -1;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    updateReciteLineHighlight();
  }

  function updateReciteLineHighlight() {
    const rows = document.querySelectorAll("[data-poetry-line]");
    rows.forEach(row => {
      const idx = parseInt(row.getAttribute("data-poetry-line"), 10);
      if (state.reciting && idx === state.recitingLineIdx) {
        row.classList.add("bg-amber-100/80", "ring-1", "ring-amber-400");
      } else {
        row.classList.remove("bg-amber-100/80", "ring-1", "ring-amber-400");
      }
    });
    const btn = document.getElementById("poetry-recite-toggle-btn");
    if (btn) {
      const zh = isZh();
      btn.textContent = state.reciting
        ? (zh ? "⏹ 停止朗诵" : "⏹ Dừng")
        : (zh ? "🔊 朗诵全诗" : "🔊 Ngâm thơ");
    }
  }

  function reciteFullPoem(poemId) {
    if (state.reciting) { stopRecitation(); return; }
    const poem = getPoems().find(p => p.id === poemId);
    if (!poem || !Array.isArray(poem.lines) || !poem.lines.length) return;
    if (!("speechSynthesis" in window)) {
      if (typeof window.speakChinese === "function") {
        window.speakChinese(poem.lines.map(l => l.zh).join("。"), state.ttsRate);
      }
      return;
    }
    stopRecitation();
    const myToken = state.reciteToken;
    state.reciting = true;
    const queue = [
      { idx: -1, text: `${poem.title}。${poem.dynasty}，${poem.author}。` },
      ...poem.lines.map((l, i) => ({ idx: i, text: l.zh }))
    ];

    const speakStep = (stepIdx) => {
      if (myToken !== state.reciteToken) return;
      if (stepIdx >= queue.length) {
        state.reciting = false;
        state.recitingLineIdx = -1;
        updateReciteLineHighlight();
        return;
      }
      const item = queue[stepIdx];
      state.recitingLineIdx = item.idx;
      updateReciteLineHighlight();
      try {
        const u = new SpeechSynthesisUtterance(item.text);
        u.lang = "zh-CN";
        u.rate = state.ttsRate;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const zhVoice = voices.find(v => /zh[-_]?CN/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang));
        if (zhVoice) u.voice = zhVoice;
        u.onend = () => {
          if (myToken !== state.reciteToken) return;
          setTimeout(() => speakStep(stepIdx + 1), item.idx === -1 ? 420 : 260);
        };
        u.onerror = () => {
          if (myToken !== state.reciteToken) return;
          state.reciting = false;
          state.recitingLineIdx = -1;
          updateReciteLineHighlight();
        };
        window.speechSynthesis.speak(u);
      } catch (e) {
        state.reciting = false;
        state.recitingLineIdx = -1;
        updateReciteLineHighlight();
      }
    };
    speakStep(0);
  }

  function speakSingleText(txt) {
    stopRecitation();
    if (typeof window.speakChinese === "function") {
      window.speakChinese(txt, state.ttsRate);
    }
  }

  function copyPoemText(txt) {
    const zh = isZh();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        if (typeof window.showToast === "function") {
          window.showToast(zh ? "📋 已复制！" : "📋 Đã chép vào bộ nhớ tạm!", "emerald");
        }
      }).catch(() => {});
    }
  }

  function toggleSaved(poemId) {
    const zh = isZh();
    if (state.saved.has(poemId)) {
      state.saved.delete(poemId);
      if (typeof window.showToast === "function") window.showToast(zh ? "已取消收藏" : "Đã bỏ lưu", "stone");
    } else {
      state.saved.add(poemId);
      if (typeof window.showToast === "function") window.showToast(zh ? "⭐ 已收藏！" : "⭐ Đã lưu vào sổ tay!", "gold");
    }
    saveSet(SAVED_KEY, state.saved);
    render();
  }

  function toggleMastered(poemId) {
    if (state.mastered.has(poemId)) {
      state.mastered.delete(poemId);
    } else {
      state.mastered.add(poemId);
      if (typeof window.addXP === "function") window.addXP(10, "Thuộc bài thơ Trung Hoa");
    }
    saveSet(MASTERED_KEY, state.mastered);
    render();
  }

  function renderPoemCard(p, zh) {
    const tMeta = getThemeMeta(p.theme);
    const isSaved = state.saved.has(p.id);
    const isDone = state.mastered.has(p.id);
    return `
      <article data-poem-id="${esc(p.id)}" onclick="PoetryAnthologyApp.openPoem(this.dataset.poemId)"
        class="scroll-card rounded-2xl p-4 sm:p-5 border ${isDone ? 'border-emerald-400/90 bg-emerald-50/35' : 'border-bambooLine'} hover:border-lanternRed hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 h-full">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-[11px] font-sans text-stone-500">
            <span class="font-bold">${esc(p.dynasty)} · <span class="text-inkCharcoal">${esc(p.author)}</span></span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span>${zh ? tMeta.zh : tMeta.vi}</span>
              ${isSaved ? `<span class="text-amber-500">★</span>` : ""}
              ${isDone ? `<span class="text-emerald-600 font-black">✓</span>` : ""}
            </div>
          </div>
          <h3 class="font-hanzi text-lg sm:text-xl font-black text-inkCharcoal leading-snug">《${esc(p.title)}》</h3>
          <div class="text-xs font-sans text-stone-500">${esc(zh ? (p.titlePy || p.form) : p.titleVi)}</div>
        </div>
        <div class="pt-2.5 border-t border-bambooLine/60 font-hanzi text-xs sm:text-sm text-emerald-950/90 leading-relaxed line-clamp-2">
          “${esc(p.famousLine)}”
        </div>
      </article>
    `;
  }

  // ==================== VIEW 1: 4-ERA CATEGORY HUB ====================
  function renderHubBody() {
    const zh = isZh();
    const kw = state.hubQuery.trim();
    if (kw) {
      const hits = getHubSearchPoems();
      if (hits.length === 0) {
        return `
          <div class="scroll-card rounded-3xl p-10 text-center space-y-2.5 font-sans">
            <div class="text-2xl">🍃</div>
            <div class="font-bold text-sm text-inkCharcoal">${zh ? "没有找到符合条件的诗作" : "Không tìm thấy bài thơ phù hợp"}</div>
            <button type="button" onclick="PoetryAnthologyApp.clearHubQuery()" class="px-4 py-1.5 rounded-xl bg-lanternRed text-white text-xs font-extrabold cursor-pointer">
              ${zh ? "返回时期分类" : "Quay về 4 thời kỳ"}
            </button>
          </div>
        `;
      }
      return `
        <div class="space-y-3">
          <div class="flex items-center justify-between px-1 font-sans text-xs font-bold text-amber-100/95">
            <span>${zh ? `搜索结果：${hits.length} 首` : `Kết quả tìm kiếm: ${hits.length} bài`}</span>
            <button type="button" onclick="PoetryAnthologyApp.clearHubQuery()" class="underline text-amber-200 hover:text-white cursor-pointer">
              ${zh ? "返回时期分类" : "Quay về 4 thời kỳ"}
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            ${hits.map(p => renderPoemCard(p, zh)).join("")}
          </div>
        </div>
      `;
    }

    const eraCardsHtml = ERA_CARDS.map(era => {
      const eraPoems = getEraPoems(era.id);
      const doneCount = eraPoems.filter(p => state.mastered.has(p.id)).length;
      const pct = eraPoems.length ? Math.round((doneCount / eraPoems.length) * 100) : 0;
      return `
        <article data-era="${era.id}" onclick="PoetryAnthologyApp.openEra(this.dataset.era)"
          class="scroll-card rounded-3xl p-5 sm:p-6 border-2 border-amber-200/90 ${era.ringCls} hover:shadow-lg transition cursor-pointer flex flex-col justify-between gap-4 h-full">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black font-sans ${era.badgeCls}">
                <span>${era.icon}</span>
                <span>${zh ? era.zh : era.vi}</span>
              </span>
              <span class="text-xs font-sans font-extrabold text-emerald-800">${pct}%</span>
            </div>
            <div>
              <h3 class="text-xl sm:text-2xl font-black text-inkCharcoal font-sans leading-snug">
                ${zh ? era.zh : era.vi}
              </h3>
              <div class="font-hanzi text-xs text-stone-500 mt-0.5">${esc(era.subZh)}</div>
            </div>
            <p class="text-xs sm:text-sm font-sans text-stone-600 leading-relaxed">
              ${esc(zh ? era.descZh : era.descVi)}
            </p>
            <div class="font-hanzi text-xs text-emerald-950/85 bg-paperWarm/75 border border-bambooLine/70 rounded-xl px-3 py-2">
              ${esc(era.poets)}
            </div>
          </div>

          <div class="space-y-2 pt-2 border-t border-bambooLine/60 font-sans">
            <div class="h-1.5 rounded-full bg-stone-200/90 overflow-hidden">
              <div class="h-full rounded-full ${era.barCls} transition-all" style="width:${pct}%"></div>
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-stone-500 font-semibold">${zh ? "已掌握进度" : "Tiến độ đã thuộc"}</span>
              <span class="font-extrabold text-lanternDark">${zh ? "进入品读 →" : "Mở tuyển tập →"}</span>
            </div>
          </div>
        </article>
      `;
    }).join("");

    return `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${eraCardsHtml}</div>`;
  }

  function renderHub() {
    const zh = isZh();
    return `
      <!-- Header chính gọn đẹp -->
      <div class="bg-[#059669] text-paper px-5 py-4 sm:px-6 sm:py-5 rounded-3xl border-2 border-amber-200 shadow-md flex flex-wrap items-center justify-between gap-3 font-sans" data-keep-vi="true">
        <div class="space-y-0.5">
          <h2 class="text-lg sm:text-2xl font-black text-white">🌸 ${zh ? "中国历代诗歌赏析" : "Thi Ca Trung Hoa"}</h2>
          <p class="text-xs text-emerald-50/95">
            ${zh
              ? "按历史时期分类品读 — 逐句朗诵、意境赏析与飞花令闯关。"
              : "Chọn thời kỳ để thưởng thức tuyển tập thơ — ngâm đọc từng câu, bình giảng & Phi Hoa Lệnh."}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="PoetryAnthologyApp.backToHsk79()"
            class="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-amber-100 border border-amber-300/40 font-extrabold text-xs transition cursor-pointer">
            ← ${zh ? "返回 HSK 7–9" : "HSK 7–9"}
          </button>
          <button type="button" onclick="PoetryAnthologyApp.openSaved()"
            class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-extrabold text-xs transition cursor-pointer">
            ★ ${zh ? "收藏" : "Sổ tay"}${state.saved.size ? ` (${state.saved.size})` : ""}
          </button>
          <button type="button" onclick="PoetryAnthologyApp.openArena('ALL')"
            class="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm transition cursor-pointer">
            🎯 ${zh ? "飞花令闯关" : "Đấu Trường Thi Ca"}
          </button>
        </div>
      </div>

      <!-- Thanh tìm nhanh toàn kho + Ngẫu nhiên -->
      <div class="scroll-card rounded-2xl p-2.5 sm:p-3 border border-bambooLine flex flex-col sm:flex-row items-stretch sm:items-center gap-2 font-sans" data-keep-vi="true">
        <div class="relative flex-1">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs">🔍</span>
          <input id="poetry-hub-search" type="text" value="${esc(state.hubQuery)}"
            oninput="PoetryAnthologyApp.setHubQuery(this.value)"
            placeholder="${zh ? "快速搜索诗名、诗人或名句（如：李白、春夜喜雨、黄河）…" : "Tìm nhanh tên bài, thi nhân hoặc câu thơ (VD: 李白, 春夜喜雨, 黄河)…"}"
            class="w-full pl-8 pr-8 py-2 rounded-xl bg-white border border-bambooLine focus:border-lanternRed focus:outline-none text-xs sm:text-sm text-inkCharcoal" />
          <button id="poetry-hub-search-clear" type="button" onclick="PoetryAnthologyApp.clearHubQuery()"
            class="${state.hubQuery ? '' : 'hidden '}absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-lanternRed text-xs font-black cursor-pointer">✕</button>
        </div>
        <button type="button" onclick="PoetryAnthologyApp.openRandomPoem('ALL')"
          class="px-4 py-2 rounded-xl bg-paperWarm hover:bg-emerald-50 border border-bambooLine hover:border-emerald-400 text-emerald-900 text-xs font-extrabold transition cursor-pointer whitespace-nowrap">
          🎲 ${zh ? "随机品一首" : "Ngẫu nhiên 1 bài"}
        </button>
      </div>

      <!-- 4 Mục lớn theo thời kỳ (hoặc kết quả tìm nhanh) -->
      <div id="poetry-hub-body" data-keep-vi="true">${renderHubBody()}</div>
    `;
  }

  // ==================== VIEW 2: ERA POEM LIST ====================
  function renderEraBody() {
    const zh = isZh();
    const list = getFilteredEraPoems();
    const hasFilter = state.theme !== "ALL" || Boolean(state.poet) || Boolean(state.query.trim());

    const cardsHtml = list.length === 0
      ? `<div class="col-span-full scroll-card rounded-3xl p-10 text-center space-y-2.5 font-sans">
           <div class="text-2xl">🍃</div>
           <div class="font-bold text-sm text-inkCharcoal">${zh ? "该分类下没有找到符合条件的诗作" : "Không tìm thấy bài thơ phù hợp trong mục này"}</div>
           <button type="button" onclick="PoetryAnthologyApp.resetEraFilters()" class="px-4 py-1.5 rounded-xl bg-lanternRed text-white text-xs font-extrabold cursor-pointer">
             ${zh ? "清除筛选" : "Xem lại tất cả"}
           </button>
         </div>`
      : list.map(p => renderPoemCard(p, zh)).join("");

    return `
      <div class="flex items-center justify-between px-1 mb-3 font-sans text-xs font-bold text-amber-100/95">
        <span>${zh ? `显示 ${list.length} 首诗作` : `${list.length} bài thơ`}</span>
        ${hasFilter ? `<button type="button" onclick="PoetryAnthologyApp.resetEraFilters()" class="underline text-amber-200 hover:text-white cursor-pointer">${zh ? "重置筛选" : "Xóa lọc"}</button>` : ""}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">${cardsHtml}</div>
    `;
  }

  function renderEraList() {
    const zh = isZh();
    const eraMeta = getEraMeta(state.era);
    const eraPoems = getEraPoems(state.era);
    const doneCount = eraPoems.filter(p => state.mastered.has(p.id)).length;
    const pct = eraPoems.length ? Math.round((doneCount / eraPoems.length) * 100) : 0;
    const themes = getEraThemes(state.era);
    const poets = getEraPoets(state.era);

    return `
      <!-- Header của thời kỳ đang chọn -->
      <div class="bg-[#059669] text-paper px-5 py-4 sm:px-6 sm:py-5 rounded-3xl border-2 border-amber-200 shadow-md flex flex-wrap items-center justify-between gap-3 font-sans" data-keep-vi="true">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black ${eraMeta.badgeCls}">${eraMeta.icon} ${zh ? eraMeta.zh : eraMeta.vi}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-black/20 text-amber-100 text-[11px] font-bold">${zh ? "已掌握" : "Đã thuộc"} ${pct}%</span>
          </div>
          <h2 class="text-lg sm:text-2xl font-black text-white">${zh ? eraMeta.zh : eraMeta.vi} <span class="font-hanzi font-normal text-sm sm:text-base text-emerald-100/90">${zh ? "" : "· " + eraMeta.zh}</span></h2>
          <p class="text-xs text-emerald-50/95">${esc(zh ? eraMeta.descZh : eraMeta.descVi)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="PoetryAnthologyApp.openIndex()"
            class="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-amber-100 border border-amber-300/40 font-extrabold text-xs transition cursor-pointer">
            ← ${zh ? "选择时期" : "Chọn thời kỳ"}
          </button>
          <button type="button" onclick="PoetryAnthologyApp.openRandomPoem(PoetryAnthologyApp.getActiveEra())"
            class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-extrabold text-xs transition cursor-pointer">
            🎲 ${zh ? "随机" : "Ngẫu nhiên"}
          </button>
          <button type="button" onclick="PoetryAnthologyApp.openArena(PoetryAnthologyApp.getActiveEra())"
            class="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm transition cursor-pointer">
            🎯 ${zh ? "本时期闯关" : "Đấu trường mục này"}
          </button>
        </div>
      </div>

      <!-- 1 dòng lọc siêu gọn trong thời kỳ này -->
      <div class="scroll-card rounded-2xl p-3 border border-bambooLine grid grid-cols-1 sm:grid-cols-12 gap-2 font-sans" data-keep-vi="true">
        <div class="relative sm:col-span-6">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs">🔍</span>
          <input id="poetry-era-search" type="text" value="${esc(state.query)}"
            oninput="PoetryAnthologyApp.setQuery(this.value)"
            placeholder="${zh ? "在此分类中搜索诗名、诗人或诗句…" : "Tìm bài thơ, thi nhân hoặc câu thơ trong mục này…"}"
            class="w-full pl-8 pr-8 py-2 rounded-xl bg-white border border-bambooLine focus:border-lanternRed focus:outline-none text-xs sm:text-sm text-inkCharcoal" />
          <button id="poetry-era-search-clear" type="button" onclick="PoetryAnthologyApp.clearEraQuery()"
            class="${state.query ? '' : 'hidden '}absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-lanternRed text-xs font-black cursor-pointer">✕</button>
        </div>
        <select onchange="PoetryAnthologyApp.setTheme(this.value)"
          class="sm:col-span-3 px-3 py-2 rounded-xl bg-white border border-bambooLine text-xs font-bold text-inkCharcoal cursor-pointer focus:border-lanternRed focus:outline-none">
          ${themes.map(t => `<option value="${t.id}" ${state.theme === t.id ? "selected" : ""}>${zh ? t.zh : t.vi}</option>`).join("")}
        </select>
        <select onchange="PoetryAnthologyApp.setPoet(this.value)"
          class="sm:col-span-3 px-3 py-2 rounded-xl bg-white border border-bambooLine text-xs font-bold text-inkCharcoal cursor-pointer focus:border-lanternRed focus:outline-none">
          <option value="">${zh ? "全部诗人" : "Tất cả thi nhân"}</option>
          ${poets.map(([nm, cnt]) => `<option value="${esc(nm)}" ${state.poet === nm ? "selected" : ""}>${esc(nm)} (${cnt})</option>`).join("")}
        </select>
      </div>

      <div id="poetry-era-body" data-keep-vi="true">${renderEraBody()}</div>
    `;
  }

  // ==================== VIEW 2B: SAVED POEMS ====================
  function renderSavedList() {
    const zh = isZh();
    const list = getSavedPoems();
    return `
      <div class="bg-[#059669] text-paper px-5 py-4 sm:px-6 sm:py-5 rounded-3xl border-2 border-amber-200 shadow-md flex flex-wrap items-center justify-between gap-3 font-sans" data-keep-vi="true">
        <div>
          <h2 class="text-lg sm:text-2xl font-black text-white">★ ${zh ? "我的诗词收藏" : "Sổ Tay Thơ Đã Lưu"}</h2>
          <p class="text-xs text-emerald-50/95">${zh ? "随时温习你珍藏的古今佳作。" : "Những bài thơ bạn đã đánh dấu yêu thích để ôn tập và thưởng thức."}</p>
        </div>
        <button type="button" onclick="PoetryAnthologyApp.openIndex()"
          class="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-amber-100 border border-amber-300/40 font-extrabold text-xs transition cursor-pointer">
          ← ${zh ? "选择时期" : "Chọn thời kỳ"}
        </button>
      </div>

      ${list.length === 0 ? `
        <div class="scroll-card rounded-3xl p-10 text-center space-y-3 font-sans" data-keep-vi="true">
          <div class="text-3xl">☆</div>
          <div class="font-bold text-sm text-inkCharcoal">${zh ? "还没有收藏任何诗作" : "Bạn chưa lưu bài thơ nào vào sổ tay"}</div>
          <p class="text-xs text-stone-500">${zh ? "在品读诗歌时点击右上角 ☆ 即可加入收藏。" : "Khi đọc thơ, bấm nút ☆ ở góc trên để lưu lại những bài tâm đắc."}</p>
          <button type="button" onclick="PoetryAnthologyApp.openIndex()" class="px-4 py-2 rounded-xl bg-lanternRed text-white text-xs font-extrabold cursor-pointer">
            ${zh ? "去逛逛诗集" : "Khám phá 4 thời kỳ"}
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5" data-keep-vi="true">
          ${list.map(p => renderPoemCard(p, zh)).join("")}
        </div>
      `}
    `;
  }

  // ==================== VIEW 3: SERENE POEM READER ====================
  function renderReader() {
    const zh = isZh();
    const allPoems = getPoems();
    const poem = allPoems.find(p => p.id === state.activePoemId) || allPoems[0];
    if (!poem) return renderHub();

    let navPool = allPoems;
    if (state.returnView === "era") {
      const eraFiltered = getFilteredEraPoems();
      navPool = eraFiltered.some(p => p.id === poem.id) ? eraFiltered : getEraPoems(poem.era);
    } else if (state.returnView === "saved") {
      const savedList = getSavedPoems();
      navPool = savedList.some(p => p.id === poem.id) ? savedList : allPoems;
    }
    const curPos = navPool.findIndex(p => p.id === poem.id);
    const prevPoem = curPos > 0 ? navPool[curPos - 1] : null;
    const nextPoem = curPos >= 0 && curPos < navPool.length - 1 ? navPool[curPos + 1] : null;
    const themeMeta = getThemeMeta(poem.theme);
    const isSaved = state.saved.has(poem.id);
    const isDone = state.mastered.has(poem.id);
    const fullCopy = `《${poem.title}》— ${poem.dynasty}·${poem.author}\n${(poem.lines || []).map(l => l.zh).join("\n")}`;

    let backLabel = zh ? "选择时期" : "Chọn thời kỳ";
    if (state.returnView === "era") {
      const em = getEraMeta(state.era);
      backLabel = zh ? em.zh : em.vi;
    } else if (state.returnView === "saved") {
      backLabel = zh ? "我的收藏" : "Sổ tay thơ";
    } else if (state.returnView === "arena") {
      backLabel = zh ? "飞花令闯关" : "Đấu Trường Thi Ca";
    }

    const showTranslation = zh ? state.showViInZh : state.showVi;
    const linesHtml = (poem.lines || []).map((line, i) => `
      <div data-poetry-line="${i}" data-speak="${esc(line.zh)}"
        onclick="if(${state.reciteBlur ? 'true' : 'false'}){this.querySelector('.pt-line-zh')?.classList.toggle('blur-sm');} else {PoetryAnthologyApp.speakLine(this.dataset.speak);}"
        title="${state.reciteBlur ? (zh ? "点击显示/隐藏" : "Bấm để lật chữ") : (zh ? "点击朗读此句" : "Bấm vào câu để nghe đọc")}"
        class="group rounded-xl px-4 py-2.5 text-center transition cursor-pointer hover:bg-paperWarm/85">
        ${state.showPinyin ? `<div class="text-[11.5px] font-sans font-semibold text-stone-500 tracking-wide mb-0.5">${esc(line.py)}</div>` : ""}
        <div class="pt-line-zh font-hanzi text-xl sm:text-2xl font-black text-inkCharcoal leading-relaxed tracking-widest transition ${state.reciteBlur ? 'blur-sm select-none' : ''}">${esc(line.zh)}</div>
        ${showTranslation ? `<div class="font-sans text-xs sm:text-[13px] text-emerald-900/85 font-medium leading-relaxed mt-0.5">${esc(line.vi)}</div>` : ""}
      </div>
    `).join("");

    let tabBodyHtml = "";
    if (state.readerTab === "appreciation") {
      tabBodyHtml = `
        <div class="space-y-3.5">
          <div class="rounded-2xl bg-paperWarm/80 border border-amber-300/80 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div class="text-[11px] font-sans font-bold text-stone-500">${zh ? "传世名句" : "Câu thơ đắt giá"}</div>
              <div class="font-hanzi text-base sm:text-lg font-black text-lanternRed mt-0.5">“${esc(poem.famousLine)}”</div>
            </div>
            <button type="button" data-copy="${esc(poem.famousLine + "——" + poem.author + "《" + poem.title + "》")}" onclick="PoetryAnthologyApp.copyText(this.dataset.copy)"
              class="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-bambooLine text-xs font-bold font-sans text-stone-700 shrink-0 cursor-pointer">📋</button>
          </div>
          <p class="font-sans text-sm text-inkCharcoal leading-relaxed">${esc(zh ? (poem.appreciationZh || poem.appreciation) : poem.appreciation)}</p>
          ${!zh && poem.appreciationZh ? `<p class="font-hanzi text-xs text-stone-600 leading-relaxed">${esc(poem.appreciationZh)}</p>` : ""}
          <div class="rounded-xl bg-emerald-50/85 border border-emerald-200 p-3.5 text-xs sm:text-[13px] font-sans text-emerald-950 leading-relaxed">
            <b>✍️ ${zh ? "HSK 7–9 写作与口语运用：" : "Vận dụng viết & nói HSK 7–9:"}</b> ${esc(zh ? (poem.writingTipZh || poem.writingTip) : poem.writingTip)}
          </div>
        </div>
      `;
    } else if (state.readerTab === "glossary") {
      tabBodyHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${(poem.glossary || []).map(g => `
            <div data-speak="${esc(g.word)}" onclick="PoetryAnthologyApp.speakLine(this.dataset.speak)"
              class="rounded-xl bg-paperWarm/70 hover:bg-paperWarm border border-bambooLine p-3.5 flex items-start justify-between gap-2 cursor-pointer transition">
              <div class="space-y-0.5">
                <div class="font-hanzi font-black text-base text-lanternRed">${esc(g.word)} <span class="text-xs font-sans font-semibold text-stone-500">(${esc(g.py)})</span></div>
                <div class="text-xs font-sans text-inkCharcoal leading-relaxed">${esc(zh ? (g.meaningZh || g.meaning) : g.meaning)}</div>
              </div>
              <span class="text-xs text-stone-400">🔊</span>
            </div>
          `).join("")}
        </div>
      `;
    } else {
      const q = poem.quiz;
      tabBodyHtml = q ? `
        <div class="space-y-3 font-sans">
          <div class="flex items-center justify-between gap-2">
            <div class="text-sm font-bold text-inkCharcoal">${esc(zh ? (q.promptZh || q.prompt) : q.prompt)}</div>
            ${state.poemQuizPicked !== null ? `<button type="button" onclick="PoetryAnthologyApp.resetPoemQuiz()" class="text-xs font-extrabold text-lanternRed underline cursor-pointer">${zh ? "重做" : "Làm lại"}</button>` : ""}
          </div>
          ${q.blankLine ? `<div class="font-hanzi text-lg font-black text-emerald-950 bg-paperWarm/80 px-4 py-3 rounded-xl border border-bambooLine text-center">${esc(q.blankLine)}</div>` : ""}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${(q.options || []).map(opt => {
              const picked = state.poemQuizPicked;
              let cls = "bg-white hover:border-lanternRed border-bambooLine text-inkCharcoal";
              if (picked !== null) {
                if (opt === q.answer) cls = "bg-[#059669] border-emerald-700 text-white";
                else if (opt === picked) cls = "bg-lanternRed border-lanternRed text-white";
                else cls = "bg-white/60 border-bambooLine/60 text-stone-400";
              }
              return `
                <button type="button" data-opt="${esc(opt)}" ${picked !== null ? "disabled" : ""}
                  onclick="PoetryAnthologyApp.answerPoemQuiz(this.dataset.opt)"
                  class="p-3 rounded-xl border-2 font-hanzi text-sm font-extrabold text-center transition cursor-pointer ${cls}">
                  ${esc(opt)}
                </button>
              `;
            }).join("")}
          </div>
          ${state.poemQuizPicked !== null ? `
            <div class="rounded-xl p-3 text-xs leading-relaxed border ${state.poemQuizPicked === q.answer ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-950'}">
              <b>${state.poemQuizPicked === q.answer ? (zh ? "✅ 回答正确！" : "✅ Chính xác!") : (zh ? `❌ 正确答案：${esc(q.answer)}` : `❌ Đáp án đúng: ${esc(q.answer)}`)}</b>
              <div class="mt-1">${esc(zh ? (q.explainZh || q.explain || "") : (q.explain || ""))}</div>
            </div>
          ` : ""}
        </div>
      ` : "";
    }

    const rateLabel = state.ttsRate <= 0.75 ? "0.7×" : state.ttsRate <= 0.88 ? "0.8×" : "1.0×";

    return `
      <div class="max-w-3xl mx-auto space-y-4" data-keep-vi="true">
        <div class="flex flex-wrap items-center justify-between gap-2 font-sans">
          <button type="button" onclick="PoetryAnthologyApp.backFromReader()"
            class="px-3.5 py-2 rounded-xl bg-black/35 hover:bg-black/50 text-amber-100 border border-amber-300/40 text-xs font-extrabold cursor-pointer transition">
            ← ${esc(backLabel)}
          </button>
          <div class="flex items-center gap-1.5">
            ${prevPoem ? `<button type="button" data-poem-id="${esc(prevPoem.id)}" onclick="PoetryAnthologyApp.openPoem(this.dataset.poemId, true)" class="px-3 py-2 rounded-xl bg-white/95 hover:border-lanternRed border border-bambooLine text-xs font-extrabold text-inkCharcoal cursor-pointer">‹ ${zh ? "上一首" : "Trước"}</button>` : ""}
            ${nextPoem ? `<button type="button" data-poem-id="${esc(nextPoem.id)}" onclick="PoetryAnthologyApp.openPoem(this.dataset.poemId, true)" class="px-3 py-2 rounded-xl bg-white/95 hover:border-lanternRed border border-bambooLine text-xs font-extrabold text-inkCharcoal cursor-pointer">${zh ? "下一首" : "Sau"} ›</button>` : ""}
            <button type="button" data-copy="${esc(fullCopy)}" onclick="PoetryAnthologyApp.copyText(this.dataset.copy)" title="${zh ? "复制全诗" : "Chép bài thơ"}"
              class="px-2.5 py-2 rounded-xl bg-white/95 hover:bg-amber-50 border border-bambooLine text-xs font-bold text-stone-700 cursor-pointer">📋</button>
            <button type="button" data-poem-id="${esc(poem.id)}" onclick="PoetryAnthologyApp.toggleSaved(this.dataset.poemId)" title="${zh ? "收藏" : "Lưu yêu thích"}"
              class="px-2.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ${isSaved ? 'bg-amber-400 border-amber-500 text-slate-950' : 'bg-white/95 border-bambooLine text-stone-600'}">${isSaved ? "★" : "☆"}</button>
            <button type="button" data-poem-id="${esc(poem.id)}" onclick="PoetryAnthologyApp.toggleMastered(this.dataset.poemId)"
              class="px-3 py-2 rounded-xl border text-xs font-extrabold cursor-pointer ${isDone ? 'bg-[#059669] border-emerald-700 text-white' : 'bg-white/95 border-bambooLine text-emerald-900 hover:border-emerald-500'}">
              ${isDone ? "✓ " + (zh ? "已背" : "Đã thuộc") : "○ " + (zh ? "记为已背" : "Thuộc")}
            </button>
          </div>
        </div>

        <div class="scroll-card rounded-3xl p-6 sm:p-8 border-2 border-amber-300/90 space-y-5">
          <div class="text-center space-y-1.5">
            <div class="text-xs font-sans font-bold text-stone-500">
              ${esc(poem.dynasty)} · ${esc(poem.form)} · ${zh ? themeMeta.zh : themeMeta.vi}
            </div>
            <h2 class="font-hanzi text-2xl sm:text-3xl font-black text-inkCharcoal">《${esc(poem.title)}》</h2>
            <div class="font-sans text-sm font-bold text-lanternDark">
              ${esc(poem.author)} <span class="text-stone-400 font-normal">(${esc(poem.authorPy)})</span>${zh ? (poem.titlePy ? ` · <span class="text-stone-500 font-normal">${esc(poem.titlePy)}</span>` : "") : ` · <span class="text-stone-600 font-semibold">${esc(poem.titleVi)}</span>`}
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-1.5 font-sans">
            <button id="poetry-recite-toggle-btn" type="button" data-poem-id="${esc(poem.id)}" onclick="PoetryAnthologyApp.reciteFull(this.dataset.poemId)"
              class="px-4 py-1.5 rounded-full bg-lanternRed hover:bg-lanternDark text-white text-xs font-extrabold cursor-pointer transition">
              ${state.reciting ? (zh ? "⏹ 停止朗诵" : "⏹ Dừng") : (zh ? "🔊 朗诵全诗" : "🔊 Ngâm thơ")}
            </button>
            <button type="button" onclick="PoetryAnthologyApp.cycleRate()" title="${zh ? "切换语速" : "Đổi tốc độ đọc"}"
              class="px-2.5 py-1.5 rounded-full bg-paperWarm hover:bg-white border border-bambooLine text-[11px] font-extrabold text-stone-700 cursor-pointer">
              ⏱ ${rateLabel}
            </button>
            <button type="button" onclick="PoetryAnthologyApp.toggleOption('showPinyin')"
              class="px-3 py-1.5 rounded-full border text-[11px] font-extrabold cursor-pointer transition ${state.showPinyin ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-white border-bambooLine text-stone-500'}">
              ${zh ? "拼音" : "Pinyin"}
            </button>
            <button type="button" onclick="PoetryAnthologyApp.toggleOption('${zh ? "showViInZh" : "showVi"}')"
              class="px-3 py-1.5 rounded-full border text-[11px] font-extrabold cursor-pointer transition ${showTranslation ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-white border-bambooLine text-stone-500'}">
              ${zh ? "越语译文" : "Dịch thơ"}
            </button>
            <button type="button" onclick="PoetryAnthologyApp.toggleOption('reciteBlur')"
              class="px-3 py-1.5 rounded-full border text-[11px] font-extrabold cursor-pointer transition ${state.reciteBlur ? 'bg-amber-400 border-amber-500 text-slate-950' : 'bg-white border-bambooLine text-stone-600'}">
              🧠 ${zh ? "遮字背" : "Che chữ"}
            </button>
          </div>

          <div class="rounded-2xl bg-white/90 border border-bambooLine/70 py-4 px-2 sm:px-6 divide-y divide-bambooLine/35">
            ${linesHtml}
          </div>
          <div class="text-center text-[11px] font-sans text-stone-400">
            ${state.reciteBlur
              ? (zh ? "提示：点击任意模糊诗句即可翻开核对" : "Mẹo: Bấm trực tiếp vào dòng thơ mờ để lật xem chữ")
              : (zh ? "提示：轻点任意一句诗即可单句朗读" : "Mẹo: Chạm vào bất kỳ dòng thơ nào để nghe đọc riêng câu đó")}
          </div>
        </div>

        <div class="scroll-card rounded-3xl p-4 sm:p-5 border border-bambooLine space-y-4">
          <div class="flex flex-wrap gap-1.5 bg-paperWarm p-1 rounded-2xl border border-bambooLine/80 font-sans">
            <button type="button" onclick="PoetryAnthologyApp.setReaderTab('appreciation')"
              class="flex-1 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${state.readerTab === 'appreciation' ? 'bg-[#059669] text-white shadow-2xs' : 'text-inkCharcoal hover:bg-white'}">
              🎨 ${zh ? "赏析与运用" : "Bình giảng & HSK"}
            </button>
            <button type="button" onclick="PoetryAnthologyApp.setReaderTab('glossary')"
              class="flex-1 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${state.readerTab === 'glossary' ? 'bg-[#059669] text-white shadow-2xs' : 'text-inkCharcoal hover:bg-white'}">
              🏷️ ${zh ? "字词意象" : "Từ khóa"} (${(poem.glossary || []).length})
            </button>
            <button type="button" onclick="PoetryAnthologyApp.setReaderTab('quiz')"
              class="flex-1 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${state.readerTab === 'quiz' ? 'bg-[#059669] text-white shadow-2xs' : 'text-inkCharcoal hover:bg-white'}">
              🎯 ${zh ? "随堂小测" : "Kiểm tra nhanh"}
            </button>
          </div>
          <div>${tabBodyHtml}</div>
        </div>
      </div>
    `;
  }

  // ==================== VIEW 4: PHI HOA LỆNH ARENA ====================
  function buildArenaQuestion() {
    const all = getPoems();
    const scoped = state.arenaEra === "ALL" ? all : all.filter(p => p.era === state.arenaEra);
    const pool = scoped.length >= 4 ? scoped : all;
    if (pool.length < 4) return null;

    if (state.arenaMode === "quiz") {
      const valid = pool.filter(p => p.quiz && p.quiz.answer && Array.isArray(p.quiz.options) && p.quiz.options.length >= 2);
      const target = valid[Math.floor(Math.random() * valid.length)];
      return {
        mode: "quiz", poem: target,
        badge: `《${target.title}》· ${target.author}`,
        promptVi: target.quiz.prompt,
        promptZh: target.quiz.promptZh || target.quiz.prompt,
        display: target.quiz.blankLine || target.famousLine,
        speak: target.famousLine,
        answer: target.quiz.answer,
        options: shuffle(target.quiz.options),
        explainVi: target.quiz.explain,
        explainZh: target.quiz.explainZh || target.quiz.explain
      };
    }

    if (state.arenaMode === "relay") {
      const valid = pool.filter(p => Array.isArray(p.lines) && p.lines.length >= 2);
      const target = valid[Math.floor(Math.random() * valid.length)];
      const lineIdx = Math.floor(Math.random() * (target.lines.length - 1));
      const givenLine = target.lines[lineIdx];
      const nextLine = target.lines[lineIdx + 1];
      const wrongLines = shuffle(
        all.filter(p => p.id !== target.id && Array.isArray(p.lines) && p.lines.length >= 2)
      ).slice(0, 3).map(p => p.lines[Math.min(1, p.lines.length - 1)].zh);
      return {
        mode: "relay", poem: target,
        badge: `🌸 飞花令 · 《${target.title}》(${target.author})`,
        promptVi: "Chọn đúng câu thơ nối tiếp:",
        promptZh: "请接出下一句诗：",
        display: `${givenLine.zh}\n↓\n__________`,
        speak: givenLine.zh,
        answer: nextLine.zh,
        options: shuffle([nextLine.zh, ...wrongLines]),
        explainVi: `${givenLine.zh} / ${nextLine.zh} — ${givenLine.vi} ${nextLine.vi}`,
        explainZh: `出自【${target.dynasty}】${target.author}《${target.title}》：${givenLine.zh} / ${nextLine.zh}`
      };
    }

    const target = pool[Math.floor(Math.random() * pool.length)];
    const distinctAuthors = Array.from(new Set(all.map(p => p.author).filter(a => a && a !== target.author)));
    const wrongAuthors = shuffle(distinctAuthors).slice(0, 3);
    const snippet = (target.lines || []).slice(0, 2).map(l => l.zh).join("\n");
    return {
      mode: "poet", poem: target,
      badge: `${target.dynasty} · ${target.form}`,
      promptVi: "Đoạn thơ sau của nhà thơ nào?",
      promptZh: "下列诗句出自哪位诗人/词人？",
      display: snippet || target.famousLine,
      speak: target.famousLine,
      answer: target.author,
      options: shuffle([target.author, ...wrongAuthors]),
      explainVi: `《${target.title}》（${target.titleVi}）— 【${target.dynasty}】${target.author} (${target.authorPy})`,
      explainZh: `《${target.title}》— 【${target.dynasty}】${target.author} (${target.authorPy})`
    };
  }

  function renderArena() {
    const zh = isZh();
    if (!state.arenaCurrent) {
      state.arenaCurrent = buildArenaQuestion();
      state.arenaAnswered = false;
    }
    const q = state.arenaCurrent;
    const modes = [
      { id: "quiz", label: zh ? "🖌️ 诗眼意境" : "🖌️ Nhãn tự & Ý cảnh" },
      { id: "relay", label: zh ? "🌸 飞花令接龙" : "🌸 Nối câu thơ" },
      { id: "poet", label: zh ? "👤 猜诗人" : "👤 Đoán thi nhân" }
    ];

    let arenaBackLabel = zh ? "选择时期" : "Chọn thời kỳ";
    if (state.arenaReturnView === "era") {
      const em = getEraMeta(state.era);
      arenaBackLabel = zh ? em.zh : em.vi;
    }

    return `
      <div class="max-w-3xl mx-auto space-y-4 font-sans" data-keep-vi="true">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="PoetryAnthologyApp.backFromArena()"
            class="px-3.5 py-2 rounded-xl bg-black/35 hover:bg-black/50 text-amber-100 border border-amber-300/40 text-xs font-extrabold cursor-pointer">
            ← ${esc(arenaBackLabel)}
          </button>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-black text-amber-950">🏆 ${state.arenaScore} • 🔥 ${state.arenaStreak}</span>
            <select onchange="PoetryAnthologyApp.setArenaEra(this.value)" class="px-3 py-1.5 rounded-xl bg-white border border-bambooLine text-xs font-bold text-inkCharcoal cursor-pointer">
              ${ERAS_WITH_ALL.map(e => `<option value="${e.id}" ${state.arenaEra === e.id ? "selected" : ""}>${zh ? e.zh : e.vi}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="scroll-card rounded-3xl p-5 sm:p-6 border-2 border-amber-300 space-y-4">
          <div class="flex flex-wrap gap-1.5 bg-paperWarm p-1 rounded-2xl border border-bambooLine/80">
            ${modes.map(m => `
              <button type="button" onclick="PoetryAnthologyApp.setArenaMode('${m.id}')"
                class="flex-1 px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${state.arenaMode === m.id ? 'bg-lanternRed text-white shadow-2xs' : 'text-inkCharcoal hover:bg-white'}">
                ${m.label}
              </button>
            `).join("")}
          </div>

          ${q ? `
            <div class="space-y-4 pt-1">
              <div class="text-center space-y-2 bg-white/95 p-5 rounded-2xl border border-bambooLine">
                <div class="text-[11px] font-extrabold text-goldDark">${esc(q.badge)}</div>
                <div class="text-xs font-bold text-stone-500">${esc(zh ? q.promptZh : q.promptVi)}</div>
                <div class="font-hanzi text-xl sm:text-2xl font-black text-inkCharcoal leading-relaxed whitespace-pre-line pt-1">${esc(q.display)}</div>
                <button type="button" data-speak="${esc(q.speak)}" onclick="PoetryAnthologyApp.speakLine(this.dataset.speak)"
                  class="px-3 py-1 rounded-full bg-paperWarm hover:bg-lanternRed hover:text-white border border-bambooLine text-xs font-bold cursor-pointer transition">
                  🔊 ${zh ? "听读" : "Nghe"}
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${q.options.map(opt => {
                  let cls = "bg-white hover:border-lanternRed border-bambooLine text-inkCharcoal";
                  if (state.arenaAnswered) {
                    if (opt === q.answer) cls = "bg-[#059669] border-emerald-700 text-white";
                    else if (opt === state.arenaPicked) cls = "bg-lanternRed border-lanternRed text-white";
                    else cls = "bg-white/60 border-bambooLine/60 text-stone-400";
                  }
                  return `
                    <button type="button" data-opt="${esc(opt)}" ${state.arenaAnswered ? "disabled" : ""}
                      onclick="PoetryAnthologyApp.answerArena(this.dataset.opt)"
                      class="p-3.5 rounded-xl border-2 font-hanzi text-sm sm:text-base font-extrabold text-center transition cursor-pointer ${cls}">
                      ${esc(opt)}
                    </button>
                  `;
                }).join("")}
              </div>
              ${state.arenaAnswered ? `
                <div class="rounded-2xl p-3.5 border text-xs leading-relaxed ${state.arenaPicked === q.answer ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-950'}">
                  <div class="font-black mb-1">${state.arenaPicked === q.answer ? (zh ? "✅ 回答正确！+10" : "✅ Chính xác! +10 điểm") : (zh ? `❌ 正确答案：${esc(q.answer)}` : `❌ Đáp án đúng: ${esc(q.answer)}`)}</div>
                  <div>${esc(zh ? q.explainZh : q.explainVi)}</div>
                  <button type="button" data-poem-id="${esc(q.poem.id)}" onclick="PoetryAnthologyApp.openPoem(this.dataset.poemId)" class="mt-2 inline-block underline font-extrabold text-lanternRed cursor-pointer">
                    📖 ${zh ? `精读《${esc(q.poem.title)}》→` : `Xem trọn bài 《${esc(q.poem.title)}》 →`}
                  </button>
                </div>
              ` : ""}
              <div class="flex justify-end">
                <button type="button" onclick="PoetryAnthologyApp.nextArena()" class="px-5 py-2 rounded-xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-extrabold cursor-pointer transition">
                  ${zh ? "下一题 →" : "Câu tiếp theo →"}
                </button>
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById("poetry-anthology-root");
    if (!root) return;
    if (state.view === "reader") root.innerHTML = renderReader();
    else if (state.view === "arena") root.innerHTML = renderArena();
    else if (state.view === "era") root.innerHTML = renderEraList();
    else if (state.view === "saved") root.innerHTML = renderSavedList();
    else root.innerHTML = renderHub();
  }

  window.PoetryAnthologyApp = {
    openIndex() {
      stopRecitation();
      state.view = "hub";
      render();
    },
    openEra(eraId) {
      stopRecitation();
      state.era = ERA_CARDS.some(e => e.id === eraId) ? eraId : "tang";
      state.theme = "ALL";
      state.poet = "";
      state.query = "";
      state.view = "era";
      render();
      const root = document.getElementById("poetry-anthology-root");
      if (root && root.scrollIntoView) root.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    getActiveEra() {
      return state.era;
    },
    openSaved() {
      stopRecitation();
      state.view = "saved";
      render();
    },
    openPoem(poemId, keepReturnView) {
      stopRecitation();
      if (!keepReturnView && state.view !== "reader") {
        state.returnView = state.view;
      }
      state.view = "reader";
      state.activePoemId = poemId;
      state.readerTab = "appreciation";
      state.poemQuizPicked = null;
      render();
      const root = document.getElementById("poetry-anthology-root");
      if (root && root.scrollIntoView) root.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    backFromReader() {
      stopRecitation();
      state.view = state.returnView || "hub";
      render();
    },
    openRandomPoem(scopeEra) {
      const pool = scopeEra && scopeEra !== "ALL"
        ? (state.view === "era" ? (getFilteredEraPoems().length ? getFilteredEraPoems() : getEraPoems(scopeEra)) : getEraPoems(scopeEra))
        : getPoems();
      if (!pool.length) return;
      this.openPoem(pool[Math.floor(Math.random() * pool.length)].id);
    },
    openArena(scopeEra) {
      stopRecitation();
      if (state.view !== "arena") {
        state.arenaReturnView = state.view === "era" ? "era" : "hub";
      }
      state.arenaEra = scopeEra && ERA_CARDS.some(e => e.id === scopeEra) ? scopeEra : "ALL";
      state.view = "arena";
      state.arenaCurrent = buildArenaQuestion();
      state.arenaAnswered = false;
      state.arenaPicked = null;
      render();
    },
    backFromArena() {
      stopRecitation();
      state.view = state.arenaReturnView === "era" ? "era" : "hub";
      render();
    },
    setHubQuery(q) {
      state.hubQuery = String(q || "");
      const body = document.getElementById("poetry-hub-body");
      const clr = document.getElementById("poetry-hub-search-clear");
      if (clr) clr.classList.toggle("hidden", !state.hubQuery);
      if (body) body.innerHTML = renderHubBody();
      else render();
    },
    clearHubQuery() {
      state.hubQuery = "";
      const inp = document.getElementById("poetry-hub-search");
      if (inp) inp.value = "";
      const clr = document.getElementById("poetry-hub-search-clear");
      if (clr) clr.classList.add("hidden");
      const body = document.getElementById("poetry-hub-body");
      if (body) body.innerHTML = renderHubBody();
      else render();
    },
    setQuery(q) {
      state.query = String(q || "");
      const body = document.getElementById("poetry-era-body");
      const clr = document.getElementById("poetry-era-search-clear");
      if (clr) clr.classList.toggle("hidden", !state.query);
      if (body) body.innerHTML = renderEraBody();
      else render();
    },
    clearEraQuery() {
      state.query = "";
      const inp = document.getElementById("poetry-era-search");
      if (inp) inp.value = "";
      const clr = document.getElementById("poetry-era-search-clear");
      if (clr) clr.classList.add("hidden");
      const body = document.getElementById("poetry-era-body");
      if (body) body.innerHTML = renderEraBody();
      else render();
    },
    setTheme(theme) { state.theme = theme || "ALL"; render(); },
    setPoet(author) { state.poet = String(author || ""); render(); },
    resetEraFilters() {
      state.theme = "ALL";
      state.poet = "";
      state.query = "";
      render();
    },
    setReaderTab(t) { state.readerTab = t || "appreciation"; render(); },
    toggleOption(k) { state[k] = !state[k]; render(); },
    cycleRate() {
      state.ttsRate = state.ttsRate <= 0.75 ? 0.82 : state.ttsRate <= 0.88 ? 0.98 : 0.72;
      render();
    },
    reciteFull(id) { reciteFullPoem(id); },
    speakLine(txt) { speakSingleText(txt); },
    copyText(txt) { copyPoemText(txt); },
    toggleSaved(id) { toggleSaved(id); },
    toggleMastered(id) { toggleMastered(id); },
    answerPoemQuiz(opt) {
      const poem = getPoems().find(p => p.id === state.activePoemId);
      if (!poem || !poem.quiz || state.poemQuizPicked !== null) return;
      state.poemQuizPicked = opt;
      if (opt === poem.quiz.answer && typeof window.addXP === "function") {
        window.addXP(10, "Đúng câu hỏi Thi Ca");
      }
      render();
    },
    resetPoemQuiz() { state.poemQuizPicked = null; render(); },
    setArenaMode(m) {
      state.arenaMode = m || "quiz";
      state.arenaCurrent = buildArenaQuestion();
      state.arenaAnswered = false;
      state.arenaPicked = null;
      render();
    },
    setArenaEra(e) {
      state.arenaEra = e || "ALL";
      state.arenaCurrent = buildArenaQuestion();
      state.arenaAnswered = false;
      state.arenaPicked = null;
      render();
    },
    answerArena(opt) {
      if (state.arenaAnswered || !state.arenaCurrent) return;
      state.arenaAnswered = true;
      state.arenaPicked = opt;
      if (opt === state.arenaCurrent.answer) {
        state.arenaScore += 10;
        state.arenaStreak += 1;
        if (typeof window.addXP === "function") window.addXP(10, "Đấu trường Thi Ca");
      } else {
        state.arenaStreak = 0;
      }
      render();
    },
    nextArena() {
      state.arenaCurrent = buildArenaQuestion();
      state.arenaAnswered = false;
      state.arenaPicked = null;
      render();
    },
    backToHsk79() {
      stopRecitation();
      if (typeof window.returnToHsk79Group === "function") window.returnToHsk79Group();
    },
    rerender() { render(); }
  };
})();
