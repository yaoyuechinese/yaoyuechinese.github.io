// ==================== 《四大名著》经典小说在线阅读器（按册按需加载） ====================
(function () {
  const STORAGE_KEY = "yaoguang_four_classics_v1";

  const NOVELS_CATALOG = [
    {
      id: "hongloumeng",
      scriptSrc: "./classic_hongloumeng.js",
      titleZh: "红楼梦",
      titleVi: "Hồng Lâu Mộng",
      dynastyZh: "清代",
      authorZh: "曹雪芹 著 · 人民文学出版社定本",
      accentCls: "border-rose-400 hover:border-lanternRed",
      badgeCls: "bg-rose-800 text-amber-100",
      icon: "🏮",
      descZh: "以贾、史、王、薛四大家族的兴衰为背景，细腻描绘大观园中的世态人情与悲欢离合。",
      descVi: "Tái hiện sự thịnh suy của tứ đại gia tộc cùng bức tranh nhân sinh, thi ca và tâm lý tinh tế chốn Đại Quan Viên."
    },
    {
      id: "sanguoyanyi",
      scriptSrc: "./classic_sanguoyanyi.js",
      titleZh: "三国演义",
      titleVi: "Tam Quốc Diễn Nghĩa",
      dynastyZh: "明代",
      authorZh: "罗贯中 著 · 人民文学出版社定本",
      accentCls: "border-amber-400 hover:border-lanternRed",
      badgeCls: "bg-amber-800 text-amber-100",
      icon: "⚔️",
      descZh: "纵横汉末魏蜀吴风云百年，融历史宏图、谋略兵法与忠义豪情于一体。",
      descVi: "Bức sử thi hào hùng thời Tam Quốc với những trận chiến kinh điển, mưu lược quân sự và khí phách trung nghĩa."
    },
    {
      id: "shuihuzhuan",
      scriptSrc: "./classic_shuihuzhuan.js",
      titleZh: "水浒传",
      titleVi: "Thủy Hử Truyện",
      dynastyZh: "明代",
      authorZh: "施耐庵 著 · 人民文学出版社定本",
      accentCls: "border-emerald-400 hover:border-lanternRed",
      badgeCls: "bg-emerald-800 text-amber-100",
      icon: "⛰️",
      descZh: "刻画梁山好汉聚义江湖的传奇群像，语言质朴生动，极富市井烟火与侠义精神。",
      descVi: "Khắc họa sinh động hình tượng các anh hùng Lương Sơn Bạc bằng ngôn ngữ mộc mạc, giàu sức sống và nghĩa khí giang hồ."
    },
    {
      id: "xiyouji",
      scriptSrc: "./classic_xiyouji.js",
      titleZh: "西游记",
      titleVi: "Tây Du Ký",
      dynastyZh: "明代",
      authorZh: "吴承恩 著 · 人民文学出版社定本",
      accentCls: "border-sky-400 hover:border-lanternRed",
      badgeCls: "bg-sky-800 text-amber-100",
      icon: "☁️",
      descZh: "借唐僧师徒西天取经的奇幻历险，寓哲理于神魔想象，诙谐机智、雅俗共赏。",
      descVi: "Hành trình thỉnh kinh kỳ ảo của thầy trò Đường Tăng, kết hợp trí tưởng tượng phong phú, chất hài hước và triết lý nhân sinh."
    }
  ];

  const state = {
    viewMode: "shelf",      // "shelf" (4 cuốn) | "reader" (đọc tiểu thuyết)
    novelId: "hongloumeng",
    chapterIdx: 0,
    loadingNovel: false,
    loadError: "",
    tocOpen: false,
    tocSearch: "",
    fontSize: "md",         // "sm" | "md" | "lg"
    theme: "paper",         // "paper" | "light" | "night"
    speechRate: 0.92,
    readingFull: false,
    readingParaIdx: -1,
    localAudioOverrides: {} // `${novelId}:${chapterIdx}` -> { url, name }
  };

  const loadedScripts = {};
  let progress = loadSavedProgress();

  function loadSavedProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          lastChapter: p.lastChapter || {}, // novelId -> chapterIdx
          lastTitle: p.lastTitle || {},     // novelId -> chapter title
          readChapters: p.readChapters || {} // `${novelId}:${chNo}` -> true
        };
      }
    } catch (e) {}
    return { lastChapter: {}, lastTitle: {}, readChapters: {} };
  }

  function saveProgressLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isZh() {
    try {
      if (typeof isUiZhNow === "function") return isUiZhNow();
      return localStorage.getItem("yaoguang_site_lang_v1") === "zh";
    } catch (e) {
      return false;
    }
  }

  function getNovelMeta(id) {
    return NOVELS_CATALOG.find(n => n.id === id) || NOVELS_CATALOG[0];
  }

  function getNovelData(id) {
    const map = window.FOUR_CLASSICS_NOVELS || {};
    return map[id] || null;
  }

  function stopTts() {
    state.readingFull = false;
    state.readingParaIdx = -1;
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function speakText(text, rate, onEnd) {
    const clean = String(text || "").trim();
    if (!clean) {
      if (onEnd) onEnd();
      return;
    }
    const r = Number(rate || state.speechRate) || 0.92;
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = "zh-CN";
        u.rate = r;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const zhVoice = voices.find(v => /zh[-_]?CN/i.test(v.lang) && /tingting|xiaoxiao|yunxi|google|enhanced/i.test(v.name))
          || voices.find(v => /zh[-_]?CN/i.test(v.lang));
        if (zhVoice) u.voice = zhVoice;
        if (onEnd) {
          u.onend = () => onEnd();
          u.onerror = () => onEnd();
        }
        window.speechSynthesis.speak(u);
      } catch (e) {
        if (onEnd) onEnd();
      }
    } else if (onEnd) {
      onEnd();
    }
  }

  function loadNovelScript(novelMeta, cb) {
    if (getNovelData(novelMeta.id)) {
      cb(null);
      return;
    }
    if (loadedScripts[novelMeta.id] === "loading") return;
    loadedScripts[novelMeta.id] = "loading";
    const s = document.createElement("script");
    s.src = novelMeta.scriptSrc;
    s.async = true;
    s.onload = () => {
      loadedScripts[novelMeta.id] = "done";
      cb(getNovelData(novelMeta.id) ? null : new Error("Dữ liệu tiểu thuyết chưa sẵn sàng."));
    };
    s.onerror = () => {
      delete loadedScripts[novelMeta.id];
      cb(new Error("Không thể tải tệp dữ liệu tiểu thuyết."));
    };
    document.head.appendChild(s);
  }

  // ==================== RENDER: 4-NOVEL SHELF (四大名著) ====================
  function renderShelf() {
    const zh = isZh();
    return `
      <div class="space-y-5 font-sans" data-keep-vi="true">
        <div class="relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#3d1308] via-[#6b1d14] to-[#2b1008] text-white p-5 sm:p-7 shadow-xl">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="space-y-2 max-w-2xl">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">HSK 7–9</span>
                <span class="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-amber-100 text-[11px] font-bold">人民文学出版社 · 校注定本</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-baseline gap-2.5">
                <span class="font-hanzi text-amber-200">四大名著</span>
                <span class="text-base sm:text-lg font-bold text-rose-100">${zh ? "中国古典长篇小说珍藏读本" : "Tứ Đại Danh Tác Cổ Điển Trung Hoa"}</span>
              </h2>
              <p class="text-xs sm:text-[13px] text-amber-50/90 leading-relaxed pt-1">
                ${zh
                  ? "收录中国古典文学经典名著原著校注本，支持分回阅读、目录检索、护眼排版、原文校注与语音朗读。"
                  : "Tuyển tập nguyên tác tiểu thuyết cổ điển kinh điển kèm chú giải học thuật, hỗ trợ đọc theo hồi, tra mục lục, tùy chỉnh giao diện đọc và nghe đọc văn bản."}
              </p>
            </div>
            <button type="button" onclick="CapstoneTextbook.openShelf()"
              class="px-4 py-2 rounded-2xl bg-black/30 hover:bg-black/45 text-amber-100 border border-amber-300/50 font-extrabold text-xs sm:text-sm transition cursor-pointer shrink-0">
              ← ${zh ? "返回其他教材" : "Quay về Giáo trình khác"}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${NOVELS_CATALOG.map(n => {
            const lastIdx = progress.lastChapter[n.id];
            const lastTitle = progress.lastTitle && progress.lastTitle[n.id];
            const hasResume = typeof lastIdx === "number" && lastIdx >= 0;
            return `
              <button type="button" onclick="FourClassicsApp.openNovel('${esc(n.id)}')"
                class="scroll-card rounded-3xl p-5 sm:p-6 text-left border-2 ${n.accentCls} hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-4 shadow-md group">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-xl text-xs font-black ${n.badgeCls}">${n.icon} ${esc(n.dynastyZh)} · 古典名著</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                      🔓 ${zh ? "已开放" : "Đã mở"}
                    </span>
                  </div>
                  <div>
                    <div class="font-hanzi text-2xl font-black text-inkCharcoal group-hover:text-lanternRed transition">《${esc(n.titleZh)}》</div>
                    <div class="text-xs font-extrabold text-stone-600 mt-0.5">${esc(n.titleVi)}</div>
                    <div class="text-[11px] text-stone-500 mt-0.5 font-hanzi">${esc(n.authorZh)}</div>
                  </div>
                  <p class="text-xs text-stone-600 leading-relaxed">${esc(zh ? n.descZh : n.descVi)}</p>
                </div>
                <div class="pt-3 border-t border-bambooLine/70 flex items-center justify-between gap-2 text-xs font-black">
                  <span class="text-stone-500 font-bold truncate max-w-[65%]">
                    ${hasResume
                      ? (lastTitle
                        ? (zh ? `上次读到：${esc(lastTitle)}` : `Đang đọc: ${esc(lastTitle)}`)
                        : (zh ? `上次读到：第 ${lastIdx + 1} 节` : `Đang đọc: Hồi ${lastIdx + 1}`))
                      : (zh ? "原文校注 · 分回精读" : "Nguyên tác & chú giải")}
                  </span>
                  <span class="text-lanternRed shrink-0">${zh ? `阅读《${n.titleZh}》→` : `Đọc 《${n.titleZh}》 →`}</span>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ==================== RENDER: IMMERSIVE NOVEL READER ====================
  function renderReader() {
    const zh = isZh();
    const meta = getNovelMeta(state.novelId);
    const novel = getNovelData(state.novelId);

    if (state.loadingNovel) {
      return `
        <div class="scroll-card rounded-3xl p-10 text-center border-2 border-amber-300 space-y-3 font-sans" data-keep-vi="true">
          <div class="text-4xl animate-bounce">${meta.icon}</div>
          <div class="font-hanzi text-lg font-black text-inkCharcoal">正在加载《${esc(meta.titleZh)}》原著正文……</div>
          <div class="text-xs text-stone-500">${zh ? "首次打开该名著需加载全文，请稍候片刻。" : "Đang tải nguyên tác tiểu thuyết, vui lòng chờ trong giây lát…"}</div>
        </div>
      `;
    }

    if (state.loadError || !novel || !Array.isArray(novel.chapters) || !novel.chapters.length) {
      return `
        <div class="scroll-card rounded-3xl p-8 text-center border-2 border-rose-300 space-y-3 font-sans" data-keep-vi="true">
          <div class="text-3xl">⚠️</div>
          <div class="font-bold text-sm text-rose-800">${esc(state.loadError || (zh ? "暂未加载到名著正文数据。" : "Chưa tải được dữ liệu tiểu thuyết."))}</div>
          <button type="button" onclick="FourClassicsApp.openShelf()"
            class="px-4 py-2 rounded-xl bg-[#1b4965] text-white text-xs font-extrabold cursor-pointer">← ${zh ? "返回四大名著" : "Quay về 四大名著"}</button>
        </div>
      `;
    }

    const totalCh = novel.chapters.length;
    const chIdx = Math.max(0, Math.min(state.chapterIdx, totalCh - 1));
    const ch = novel.chapters[chIdx];
    const hasPrev = chIdx > 0;
    const hasNext = chIdx < totalCh - 1;

    const fontCls = state.fontSize === "sm"
      ? "text-sm sm:text-base leading-8"
      : state.fontSize === "lg"
        ? "text-lg sm:text-xl leading-10"
        : "text-[16px] sm:text-[17.5px] leading-9";

    const paperBoxCls = state.theme === "night"
      ? "bg-[#1a1c23] text-[#e5e0d5] border-slate-700"
      : state.theme === "light"
        ? "bg-white text-slate-900 border-stone-200"
        : "bg-[#fbf6ea] text-[#2b2118] border-amber-300/80";

    const audioKey = `${novel.id}:${chIdx}`;
    const override = state.localAudioOverrides[audioKey];
    const audioSrc = String((override && override.url) || ch.audioUrl || "").trim();
    const isAdmin = typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin();

    return `
      <div class="space-y-4 font-sans" data-keep-vi="true">
        <!-- 顶部导航栏 -->
        <div class="rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-[#3d1308] via-[#6b1d14] to-[#2b1008] text-white p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="FourClassicsApp.openShelf()"
                class="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-amber-100 text-[11px] font-extrabold cursor-pointer">
                ← ${zh ? "返回四大名著" : "Về 四大名著"}
              </button>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">${meta.icon} 《${esc(novel.titleZh)}》</span>
            </div>
            <h2 class="font-hanzi text-lg sm:text-xl font-black text-amber-100">${esc(ch.title)}</h2>
            <div class="text-[11px] text-amber-100/80 font-hanzi">${esc(novel.author)} · ${esc(novel.publisher)}</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="FourClassicsApp.toggleToc()"
              class="px-3.5 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer shadow">
              📑 ${zh ? (state.tocOpen ? "收起回目目录" : "展开回目目录") : (state.tocOpen ? "Ẩn mục lục hồi" : "Mục lục các hồi")}
            </button>
          </div>
        </div>

        <!-- 回目目录抽屉 -->
        ${state.tocOpen ? `
          <div class="scroll-card rounded-3xl p-4 sm:p-5 border-2 border-amber-300 bg-paperWarm/95 space-y-3 shadow-md">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-extrabold text-sm text-inkCharcoal">📑 《${esc(novel.titleZh)}》目录</div>
              <input type="text" value="${esc(state.tocSearch)}" oninput="FourClassicsApp.setTocSearch(this.value)"
                placeholder="${zh ? "搜索回目名称或回次（如：悟空、黛玉、第三回）..." : "Tìm tên hồi hoặc số hồi (vd: 黛玉, 桃园, 第一回)..."}"
                class="flex-1 min-w-[200px] max-w-md px-3 py-1.5 rounded-xl border border-bambooLine bg-white text-xs font-hanzi focus:outline-none focus:border-amber-500" />
            </div>
            <div id="fc-toc-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
              ${renderTocItems(novel, chIdx)}
            </div>
          </div>
        ` : ""}

        <!-- 听书音频与阅读偏好控制条（预留每回独立 audioUrl） -->
        <div class="rounded-2xl border-2 ${audioSrc ? "border-sky-300 bg-sky-50/75" : "border-bambooLine bg-white/95"} p-3.5 space-y-2.5 shadow-2xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-black text-[#3d1308]">
                ${audioSrc
                  ? `🎧 ${zh ? "本回有声读物（原声录音）" : "Âm thanh hồi truyện (Bản thu riêng)"}`
                  : (isAdmin
                    ? `🔊 ${zh ? "听书朗读（语音合成 · 已预留原声音频位）" : "Nghe đọc hồi truyện (Giọng máy • Đã chừa sẵn vị trí gắn bản thu riêng)"}`
                    : `🔊 ${zh ? "听书朗读" : "Nghe đọc hồi truyện"}`)}
              </span>
              ${override && override.name ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-[10px] font-bold text-sky-900">${esc(override.name)}</span>` : ""}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <!-- 语速 -->
              <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                ${[0.75, 0.92, 1.05, 1.2].map(r => `
                  <button type="button" onclick="FourClassicsApp.setSpeechRate(${r})"
                    class="px-2 py-1 rounded-lg cursor-pointer ${state.speechRate === r ? "bg-sky-600 text-white" : "text-stone-600 hover:bg-white"}">${r}x</button>
                `).join("")}
              </div>
              <!-- 护眼底色 -->
              <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                ${[["paper", zh ? "古纸" : "Giấy cổ"], ["light", zh ? "白底" : "Sáng"], ["night", zh ? "夜间" : "Đêm"]].map(([th, lb]) => `
                  <button type="button" onclick="FourClassicsApp.setTheme('${th}')"
                    class="px-2 py-1 rounded-lg cursor-pointer ${state.theme === th ? "bg-[#6b1d14] text-amber-100" : "text-stone-600 hover:bg-white"}">${lb}</button>
                `).join("")}
              </div>
              <!-- 字号 -->
              <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                ${[["sm", "A-"], ["md", "A"], ["lg", "A+"]].map(([sz, lb]) => `
                  <button type="button" onclick="FourClassicsApp.setFontSize('${sz}')"
                    class="px-2 py-1 rounded-lg cursor-pointer ${state.fontSize === sz ? "bg-[#059669] text-white" : "text-stone-600 hover:bg-white"}">${lb}</button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            ${audioSrc ? `
              <audio id="fc-chapter-audio" controls preload="metadata" src="${esc(audioSrc)}"
                onloadedmetadata="this.playbackRate=${state.speechRate}"
                class="flex-1 min-w-[220px] h-9"></audio>
              ${state.readingFull
                ? `<button type="button" onclick="FourClassicsApp.stopReading()" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold cursor-pointer">⏹ ${zh ? "停止机读" : "Dừng đọc máy"}</button>`
                : `<button type="button" onclick="FourClassicsApp.readFullChapter()" class="px-3 py-1.5 rounded-xl bg-white text-stone-700 border border-bambooLine text-xs font-extrabold cursor-pointer">🤖 ${zh ? "机器朗读" : "Giọng máy"}</button>`}
            ` : `
              ${state.readingFull
                ? `<button type="button" onclick="FourClassicsApp.stopReading()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer">⏹ ${zh ? "停止朗读" : "Dừng đọc"}</button>`
                : `<button type="button" onclick="FourClassicsApp.readFullChapter()" class="px-4 py-2 rounded-xl bg-[#6b1d14] hover:bg-[#3d1308] text-amber-100 text-xs font-black cursor-pointer shadow-xs">▶ ${zh ? "听本回朗读" : "Nghe đọc hồi này"}</button>`}
            `}
            ${isAdmin ? `
              <label class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1">
                <span>📎 ${zh ? "试听本地音频" : "Gắn thử file Audio"}</span>
                <input type="file" accept="audio/*" class="hidden" data-akey="${esc(audioKey)}" onchange="FourClassicsApp.attachLocalAudio(this.dataset.akey, this)" />
              </label>
            ` : ""}
          </div>
        </div>

        <!-- 正文阅读区 -->
        <div class="rounded-3xl p-5 sm:p-8 border-2 shadow-sm space-y-5 transition-colors ${paperBoxCls}">
          <div class="border-b ${state.theme === "night" ? "border-slate-700" : "border-amber-200"} pb-3 text-center space-y-1">
            <h3 class="font-hanzi text-xl sm:text-2xl font-black">${esc(ch.title)}</h3>
          </div>
          <div class="space-y-4 font-hanzi ${fontCls}">
            ${(ch.paragraphs || []).map((p, idx) => {
              const isPlaying = state.readingFull && state.readingParaIdx === idx;
              const hiCls = isPlaying
                ? (state.theme === "night" ? "bg-amber-900/50 ring-1 ring-amber-400" : "bg-amber-100 ring-1 ring-amber-400")
                : "";
              return `<p class="indent-8 text-justify rounded-xl px-2 py-0.5 transition ${hiCls}">${esc(p)}</p>`;
            }).join("")}
          </div>
        </div>

        <!-- 权威校注区（折叠式，不打断正文阅读） -->
        ${Array.isArray(ch.notes) && ch.notes.length ? `
          <details class="scroll-card rounded-3xl p-5 border-2 border-amber-200 bg-amber-50/50">
            <summary class="cursor-pointer font-extrabold text-sm text-amber-950 select-none flex items-center justify-between">
              <span>📌 本回校注 · ${zh ? "人民文学出版社权威注释（点击展开）" : "Chú giải văn bản học thuật (bấm để xem)"}</span>
              <span class="text-xs text-amber-800">${ch.notes.length} 条</span>
            </summary>
            <div class="mt-3 space-y-2 font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed">
              ${ch.notes.map(nt => `<div class="bg-white rounded-xl p-2.5 border border-amber-200/70">${esc(nt)}</div>`).join("")}
            </div>
          </details>
        ` : ""}

        <!-- 上一回 / 目录 / 下一回 导航条 -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button type="button" ${hasPrev ? "" : "disabled"} onclick="FourClassicsApp.goToChapter(${chIdx - 1})"
            class="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black border-2 transition ${hasPrev ? "bg-white hover:bg-amber-50 text-inkCharcoal border-bambooLine cursor-pointer" : "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed"}">
            ← ${zh ? "上一回" : "Hồi trước"}
          </button>
          <button type="button" onclick="FourClassicsApp.toggleToc()"
            class="px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 text-xs sm:text-sm font-black cursor-pointer">
            📑 ${zh ? "回目目录" : "Mục lục"}
          </button>
          <button type="button" ${hasNext ? "" : "disabled"} onclick="FourClassicsApp.goToChapter(${chIdx + 1})"
            class="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black border-2 transition ${hasNext ? "bg-[#6b1d14] hover:bg-[#3d1308] text-amber-100 border-amber-400 cursor-pointer shadow" : "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed"}">
            ${zh ? "下一回" : "Hồi tiếp"} →
          </button>
        </div>
      </div>
    `;
  }

  function renderTocItems(novel, chIdx) {
    const q = state.tocSearch.trim();
    const filtered = (novel.chapters || [])
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !q || c.title.includes(q) || String(c.no).includes(q));
    if (!filtered.length) {
      const zh = isZh();
      return `<div class="col-span-full text-center text-xs text-stone-500 py-4">${zh ? "未找到匹配的回目。" : "Không tìm thấy hồi phù hợp."}</div>`;
    }
    return filtered.map(({ c, idx }) => {
      const active = idx === chIdx;
      const done = Boolean(progress.readChapters[`${novel.id}:${c.no}`]);
      return `
        <button type="button" onclick="FourClassicsApp.goToChapter(${idx})"
          class="px-3 py-2 rounded-xl border text-left font-hanzi text-xs transition cursor-pointer flex items-center justify-between gap-2 ${active ? "bg-[#6b1d14] text-amber-100 border-amber-400 font-black" : "bg-white hover:bg-amber-50 text-inkCharcoal border-bambooLine"}">
          <span class="truncate">${esc(c.title)}</span>
          ${done ? `<span class="text-[10px] shrink-0 ${active ? "text-amber-300" : "text-emerald-600"}">✓</span>` : ""}
        </button>
      `;
    }).join("");
  }

  function render() {
    window.__activeCapstoneSubApp = "classics";
    const root = document.getElementById("capstone-textbook-root");
    if (!root) return;
    if (state.viewMode === "reader") root.innerHTML = renderReader();
    else root.innerHTML = renderShelf();
  }

  const api = {
    openShelf() {
      stopTts();
      state.viewMode = "shelf";
      state.tocOpen = false;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openNovel(novelId) {
      const meta = getNovelMeta(novelId);
      stopTts();
      state.novelId = meta.id;
      state.viewMode = "reader";
      state.tocOpen = false;
      state.tocSearch = "";
      state.loadError = "";
      const savedIdx = progress.lastChapter[meta.id];
      state.chapterIdx = typeof savedIdx === "number" && savedIdx >= 0 ? savedIdx : 0;

      if (getNovelData(meta.id)) {
        const nv = getNovelData(meta.id);
        if (nv && nv.chapters && nv.chapters[state.chapterIdx]) {
          progress.lastTitle[meta.id] = nv.chapters[state.chapterIdx].title;
          progress.readChapters[`${meta.id}:${nv.chapters[state.chapterIdx].no}`] = true;
          saveProgressLocal();
        }
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      state.loadingNovel = true;
      render();
      loadNovelScript(meta, (err) => {
        state.loadingNovel = false;
        if (err) {
          state.loadError = err.message;
        } else {
          const nv = getNovelData(meta.id);
          if (nv && nv.chapters && nv.chapters.length) {
            state.chapterIdx = Math.min(state.chapterIdx, nv.chapters.length - 1);
            progress.lastChapter[meta.id] = state.chapterIdx;
            progress.lastTitle[meta.id] = nv.chapters[state.chapterIdx].title;
            progress.readChapters[`${meta.id}:${nv.chapters[state.chapterIdx].no}`] = true;
            saveProgressLocal();
          }
        }
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    },
    goToChapter(idx) {
      const novel = getNovelData(state.novelId);
      if (!novel || !Array.isArray(novel.chapters)) return;
      const safe = Math.max(0, Math.min(Number(idx) || 0, novel.chapters.length - 1));
      stopTts();
      state.chapterIdx = safe;
      state.tocOpen = false;
      progress.lastChapter[novel.id] = safe;
      progress.lastTitle[novel.id] = novel.chapters[safe].title;
      progress.readChapters[`${novel.id}:${novel.chapters[safe].no}`] = true;
      saveProgressLocal();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    toggleToc() {
      state.tocOpen = !state.tocOpen;
      render();
    },
    setTocSearch(q) {
      state.tocSearch = String(q || "");
      const grid = document.getElementById("fc-toc-grid");
      const novel = getNovelData(state.novelId);
      if (grid && novel) {
        const chIdx = Math.max(0, Math.min(state.chapterIdx, (novel.chapters || []).length - 1));
        grid.innerHTML = renderTocItems(novel, chIdx);
      } else {
        render();
      }
    },
    setFontSize(sz) {
      state.fontSize = sz;
      render();
    },
    setTheme(th) {
      state.theme = th;
      render();
    },
    setSpeechRate(r) {
      state.speechRate = Number(r) || 0.92;
      const aud = document.getElementById("fc-chapter-audio");
      if (aud) aud.playbackRate = state.speechRate;
      render();
    },
    attachLocalAudio(aKey, inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file || !aKey) return;
      stopTts();
      if (state.localAudioOverrides[aKey] && state.localAudioOverrides[aKey].url) {
        try { URL.revokeObjectURL(state.localAudioOverrides[aKey].url); } catch (e) {}
      }
      state.localAudioOverrides[aKey] = { url: URL.createObjectURL(file), name: file.name };
      if (typeof window.showToast === "function") window.showToast(`🎧 Đã gắn audio nghe thử: ${file.name}`, "lantern");
      render();
    },
    readFullChapter() {
      const novel = getNovelData(state.novelId);
      if (!novel || !novel.chapters || !novel.chapters[state.chapterIdx]) return;
      const paras = novel.chapters[state.chapterIdx].paragraphs || [];
      if (!paras.length) return;
      stopTts();
      state.readingFull = true;
      const playAt = (i) => {
        if (!state.readingFull || i >= paras.length) {
          state.readingFull = false;
          state.readingParaIdx = -1;
          render();
          return;
        }
        state.readingParaIdx = i;
        render();
        speakText(paras[i], state.speechRate, () => {
          if (state.readingFull) playAt(i + 1);
        });
      };
      playAt(0);
    },
    stopReading() {
      stopTts();
      render();
    },
    rerender() {
      render();
    }
  };

  window.FourClassicsApp = api;
})();
