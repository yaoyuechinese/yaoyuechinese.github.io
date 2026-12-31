// ==================== 《成语学习手册》交互式成语学习模块 ====================
(function () {
  const STORAGE_KEY = "yaoguang_idiom_handbook_v1";

  const state = {
    viewMode: "index",       // "index" (30 bài theo chủ đề) | "lesson" (bên trong 1 bài)
    lessonNo: 1,
    activeTab: "study",      // "study" | "flashcard" | "practice"
    filterKind: "all",       // "all" | "topic" | "story"
    searchQuery: "",
    fcIdx: 0,
    fcFlipped: false,
    fcOrder: [],
    exAnswers: {},           // key -> selected value
    exGraded: {},            // sectionKey -> { ok, total }
    revealedDialogues: {},   // key -> true
    revealedStoriesVi: {}    // `${lessonNo}:${word}` -> true
  };

  let progress = loadProgress();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          mastered: p.mastered || {},
          completedEx: p.completedEx || {}
        };
      }
    } catch (e) {}
    return { mastered: {}, completedEx: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function isZh() {
    try {
      if (typeof window.isUiZhNow === "function") return window.isUiZhNow();
      return localStorage.getItem("yaoguang_site_lang_v1") === "zh";
    } catch (e) {
      return false;
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getLessons() {
    return Array.isArray(window.IDIOM_HANDBOOK_DATA) ? window.IDIOM_HANDBOOK_DATA : [];
  }

  function getLesson(no) {
    const list = getLessons();
    return list.find(l => Number(l.lessonNo) === Number(no)) || list[0] || null;
  }

  function speakZh(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (typeof window.speakChinese === "function") {
      try { window.speakChinese(clean); return; } catch (e) {}
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = "zh-CN";
        u.rate = 0.92;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const zhV = voices.find(v => /zh[-_]?CN/i.test(v.lang) && /tingting|xiaoxiao|yunxi|google|enhanced/i.test(v.name))
          || voices.find(v => /zh[-_]?CN/i.test(v.lang));
        if (zhV) u.voice = zhV;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function computeLessonStats(lesson) {
    const idioms = (lesson && Array.isArray(lesson.idioms)) ? lesson.idioms : [];
    const total = idioms.length;
    let mastered = 0;
    idioms.forEach(it => {
      if (progress.mastered[it.word]) mastered++;
    });
    const ex = lesson && lesson.exercises ? lesson.exercises : {};
    let exTotal = 0, exDone = 0;
    if (Array.isArray(ex.matchDef) && ex.matchDef.length) {
      exTotal++;
      if (progress.completedEx[`${lesson.id}:matchDef`]) exDone++;
    }
    if (Array.isArray(ex.morphemeMcq) && ex.morphemeMcq.length) {
      exTotal++;
      if (progress.completedEx[`${lesson.id}:morpheme`]) exDone++;
    }
    if (Array.isArray(ex.fillBlanks) && ex.fillBlanks.length) {
      exTotal++;
      if (progress.completedEx[`${lesson.id}:fill`]) exDone++;
    }
    if (Array.isArray(ex.judgeReview) && ex.judgeReview.length) {
      exTotal++;
      if (progress.completedEx[`${lesson.id}:judge`]) exDone++;
    }
    const wVocab = total ? (mastered / total) * 60 : 0;
    const wEx = exTotal ? (exDone / exTotal) * 40 : (total && mastered === total ? 40 : 0);
    return { mastered, total, exDone, exTotal, pct: Math.min(100, Math.round(wVocab + wEx)) };
  }

  function highlightCharInIdiom(idiom, ch) {
    const s = String(idiom || "");
    const t = String(ch || "").trim();
    if (!t) return esc(s);
    const idx = s.indexOf(t);
    if (idx < 0) return esc(s);
    return esc(s.slice(0, idx))
      + `<span class="underline decoration-2 decoration-rose-600 text-rose-700 font-black px-0.5 bg-rose-50 rounded">${esc(t)}</span>`
      + esc(s.slice(idx + t.length));
  }

  // ==================== RENDER: INDEX (30 BÀI THEO CHỦ ĐỀ) ====================
  function renderSearchResultsHtml(qRaw) {
    const zh = isZh();
    const q = String(qRaw || "").trim().toLowerCase();
    if (!q) return "";
    const hits = [];
    getLessons().forEach(l => {
      (l.idioms || []).forEach(it => {
        const hay = `${it.word} ${it.pinyin || ""} ${it.meaningVi || ""} ${it.meaningZh || ""}`.toLowerCase();
        if (hay.includes(q)) hits.push({ lesson: l, item: it });
      });
    });
    if (!hits.length) {
      return `
        <div class="scroll-card rounded-2xl p-6 text-center border border-bambooLine text-xs text-stone-500">
          ${zh ? "未找到匹配的成语，请尝试其他关键词。" : "Không tìm thấy thành ngữ phù hợp, hãy thử từ khóa khác."}
        </div>
      `;
    }
    return `
      <div class="scroll-card rounded-3xl p-4 sm:p-5 border-2 border-amber-300 bg-paperWarm/90 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs sm:text-sm font-black text-inkCharcoal">
            🔍 ${zh ? `搜索结果（${hits.length} 条）` : `Kết quả tra cứu (${hits.length} mục)`}
          </div>
          <button type="button" onclick="IdiomHandbookApp.clearSearch()"
            class="px-2.5 py-1 rounded-xl bg-white hover:bg-amber-50 border border-bambooLine text-[11px] font-bold text-stone-600 cursor-pointer">
            ✕ ${zh ? "清除搜索" : "Xóa tìm kiếm"}
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          ${hits.slice(0, 60).map(({ lesson, item }) => `
            <div class="rounded-2xl bg-white border border-bambooLine p-3.5 flex flex-col justify-between gap-2 shadow-2xs">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-hanzi text-lg font-black text-inkCharcoal">${esc(item.word)}</span>
                    <span class="text-xs font-semibold text-amber-800">${esc(item.pinyin)}</span>
                  </div>
                  ${!zh ? `<div class="text-xs font-semibold text-emerald-900 mt-1">${esc(item.meaningVi)}</div>` : ""}
                  <div class="font-hanzi text-xs text-stone-600 mt-0.5 leading-relaxed">${esc(item.meaningZh)}</div>
                </div>
                <button type="button" data-spk="${esc(item.word)}" onclick="IdiomHandbookApp.speak(this.dataset.spk)"
                  class="w-8 h-8 rounded-xl bg-paperWarm hover:bg-amber-200 border border-bambooLine flex items-center justify-center text-xs shrink-0 cursor-pointer" title="${zh ? "朗读成语" : "Nghe phát âm"}">🔊</button>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px]">
                <span class="font-bold text-stone-500">${esc(lesson.titleZh)} · ${esc(zh ? lesson.themeZh : lesson.themeVi)}</span>
                <button type="button" onclick="IdiomHandbookApp.openLesson(${lesson.lessonNo})"
                  class="font-black text-lanternRed hover:underline cursor-pointer">${zh ? "进入本课 →" : "Mở bài →"}</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderLessonsGridHtml() {
    const zh = isZh();
    const lessons = getLessons().filter(l => {
      if (state.filterKind === "topic") return !l.isStoryLesson;
      if (state.filterKind === "story") return Boolean(l.isStoryLesson);
      return true;
    });
    if (!lessons.length) {
      return `
        <div class="scroll-card rounded-3xl p-8 text-center border-2 border-bambooLine text-sm text-stone-600">
          ${zh ? "正在加载成语课程数据……" : "Đang tải dữ liệu bài học thành ngữ…"}
        </div>
      `;
    }
    return `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        ${lessons.map(l => {
          const st = computeLessonStats(l);
          const isStory = Boolean(l.isStoryLesson);
          const borderCls = isStory
            ? "border-rose-300 hover:border-rose-500 bg-gradient-to-br from-rose-50/70 via-paper to-amber-50/60"
            : "border-bambooLine hover:border-lanternRed";
          const badgeCls = isStory
            ? "bg-[#7f1d1d] text-amber-100"
            : "bg-[#047857] text-white";
          const previewWords = (l.idioms || []).slice(0, 6).map(i => i.word);
          return `
            <button type="button" onclick="IdiomHandbookApp.openLesson(${l.lessonNo})"
              class="scroll-card rounded-3xl p-4 sm:p-5 text-left border-2 ${borderCls} hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-3 shadow-sm group">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-xl text-[11px] font-black ${badgeCls}">
                    ${isStory ? `📜 ${zh ? "成语故事" : "Truyện thành ngữ"}` : `📘 ${esc(l.titleZh)}`}
                  </span>
                  <span class="text-[11px] font-extrabold ${st.pct >= 100 ? "text-emerald-700" : "text-stone-500"}">
                    ${st.pct >= 100 ? "✅" : ""} ${st.mastered}/${st.total} ${zh ? "条" : "thành ngữ"}
                  </span>
                </div>
                <div>
                  <div class="font-hanzi text-lg font-black text-inkCharcoal group-hover:text-lanternRed transition">
                    ${esc(l.titleZh)} · ${esc(l.themeZh)}
                  </div>
                  ${!zh ? `<div class="text-xs font-bold text-stone-600 mt-0.5">${esc(l.themeVi)}</div>` : ""}
                </div>
                <div class="flex flex-wrap gap-1 pt-0.5">
                  ${previewWords.map(w => `
                    <span class="px-2 py-0.5 rounded-lg text-[11px] font-hanzi font-semibold ${progress.mastered[w] ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-paperWarm text-stone-700 border border-bambooLine/80"}">${esc(w)}</span>
                  `).join("")}
                  ${(l.idioms || []).length > 6 ? `<span class="px-1.5 py-0.5 text-[11px] text-stone-400 font-bold">…</span>` : ""}
                </div>
              </div>
              <div class="space-y-1.5 pt-2.5 border-t border-bambooLine/60">
                <div class="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                  <div class="h-full ${isStory ? "bg-gradient-to-r from-rose-600 to-amber-500" : "bg-gradient-to-r from-emerald-600 to-amber-400"} rounded-full transition-all" style="width:${st.pct}%"></div>
                </div>
                <div class="flex items-center justify-between text-[11px] font-extrabold">
                  <span class="text-stone-500">${zh ? `学习进度 ${st.pct}%` : `Tiến độ ${st.pct}%`}</span>
                  <span class="text-lanternRed">${zh ? "进入学习 →" : "Mở bài học →"}</span>
                </div>
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderIndex() {
    const zh = isZh();
    const allLessons = getLessons();
    let totalIdioms = 0, masteredIdioms = 0;
    allLessons.forEach(l => {
      (l.idioms || []).forEach(it => {
        totalIdioms++;
        if (progress.mastered[it.word]) masteredIdioms++;
      });
    });
    const overallPct = totalIdioms ? Math.round((masteredIdioms / totalIdioms) * 100) : 0;

    return `
      <div class="space-y-5 font-sans" data-keep-vi="true">
        <!-- Banner chủ đạo -->
        <div class="relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#134e4a] text-white p-5 sm:p-7 shadow-xl">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="space-y-2 max-w-2xl">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">HSK 3.0 • 成语专栏</span>
                <span class="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-amber-100 text-[11px] font-bold">
                  ${zh ? "北京语言大学出版社 · 国际中文教育等级标准" : "Chuẩn năng lực Hán ngữ Quốc tế"}
                </span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-baseline gap-2.5">
                <span class="font-hanzi text-amber-200">成语学习手册</span>
                <span class="text-base sm:text-lg font-bold text-emerald-100">${zh ? "主题分级互动成语课堂" : "Chuyên Mục Học Thành Ngữ Theo Chủ Đề"}</span>
              </h2>
              <p class="text-xs sm:text-[13px] text-emerald-50/90 leading-relaxed">
                ${zh
                  ? "按语义主题分课编排，每课配套核心释义、用法与色彩辨析、情景例句、成语故事、记忆卡片与多题型互动自测。"
                  : "Hệ thống thành ngữ chia theo từng bài chủ đề và truyện điển tích, kèm giải nghĩa tiếng Việt – tiếng Trung, cách dùng, câu ví dụ, thẻ ghi nhớ và bài tập tự chấm tương tác."}
              </p>
            </div>
            <div class="rounded-2xl bg-black/25 border border-amber-300/40 px-4 py-3 text-right shrink-0 min-w-[175px]">
              <div class="text-[11px] font-bold text-amber-200">${zh ? "总体掌握进度" : "Tiến độ tích lũy"}</div>
              <div class="text-2xl font-black text-white">${overallPct}%</div>
              <div class="w-full h-1.5 rounded-full bg-white/20 overflow-hidden mt-1">
                <div class="h-full bg-amber-400 rounded-full" style="width:${overallPct}%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Thanh tìm kiếm & bộ lọc -->
        <div class="scroll-card rounded-2xl p-3.5 border border-bambooLine flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div class="relative flex-1">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs">🔍</span>
            <input id="idiom-global-search" type="text" value="${esc(state.searchQuery)}"
              oninput="IdiomHandbookApp.setSearch(this.value)"
              placeholder="${zh ? "搜索成语、拼音或中文释义（如：开天辟地、亡羊补牢）..." : "Tìm thành ngữ, Pinyin hoặc nghĩa tiếng Việt (vd: 开天辟地, bình tĩnh)..."}"
              class="w-full pl-8 pr-3 py-2 rounded-xl border border-bambooLine bg-white text-xs sm:text-sm focus:outline-none focus:border-lanternRed" />
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${[
              ["all", zh ? "全部课程" : "Tất cả bài"],
              ["topic", zh ? "主题精讲" : "Bài chủ đề"],
              ["story", zh ? "成语故事" : "Truyện thành ngữ"]
            ].map(([k, lb]) => `
              <button type="button" onclick="IdiomHandbookApp.setFilter('${k}')"
                class="px-3 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${state.filterKind === k ? "bg-lanternRed text-white shadow-xs" : "bg-white hover:bg-paperWarm text-inkCharcoal border border-bambooLine"}">
                ${lb}
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Khu kết quả tìm kiếm -->
        <div id="idiom-search-results">${renderSearchResultsHtml(state.searchQuery)}</div>

        <!-- Lưới các bài theo chủ đề -->
        <div id="idiom-lessons-grid">${renderLessonsGridHtml()}</div>
      </div>
    `;
  }

  // ==================== RENDER: LESSON DETAIL ====================
  function renderStudyTab(lesson) {
    const zh = isZh();
    const idioms = lesson.idioms || [];
    return `
      <div class="space-y-4">
        ${idioms.map((it, idx) => {
          const isMastered = Boolean(progress.mastered[it.word]);
          const storyKey = `${lesson.lessonNo}:${it.word}`;
          const showStoryVi = Boolean(state.revealedStoriesVi[storyKey]);
          return `
            <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 ${isMastered ? "border-emerald-400 bg-emerald-50/30" : "border-bambooLine bg-white"} shadow-xs space-y-3">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2.5 flex-wrap">
                    <span class="w-7 h-7 rounded-xl bg-lanternRed/10 text-lanternRed border border-lanternRed/30 flex items-center justify-center text-xs font-black">${idx + 1}</span>
                    <span class="font-hanzi text-2xl sm:text-[26px] font-black text-inkCharcoal tracking-wide">${esc(it.word)}</span>
                    <span class="px-2.5 py-0.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-900">${esc(it.pinyin)}</span>
                  </div>
                  ${!zh && it.meaningVi ? `
                    <div class="text-sm font-extrabold text-emerald-900 pt-1">🇻🇳 ${esc(it.meaningVi)}</div>
                  ` : ""}
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button type="button" data-spk="${esc(it.word)}" onclick="IdiomHandbookApp.speak(this.dataset.spk)"
                    class="px-3 py-1.5 rounded-xl bg-paperWarm hover:bg-amber-200 border border-bambooLine text-xs font-extrabold text-inkCharcoal cursor-pointer">
                    🔊 ${zh ? "朗读" : "Nghe đọc"}
                  </button>
                  <button type="button" data-w="${esc(it.word)}" onclick="IdiomHandbookApp.toggleMastered(this.dataset.w)"
                    class="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${isMastered ? "bg-emerald-600 text-white border-emerald-600" : "bg-white hover:bg-emerald-50 text-stone-700 border-bambooLine"}">
                    ${isMastered ? (zh ? "✓ 已掌握" : "✓ Đã thuộc") : (zh ? "○ 标记已掌握" : "○ Đánh dấu thuộc")}
                  </button>
                </div>
              </div>

              <!-- 释义 & 用法 -->
              <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-1">
                <div class="md:col-span-8 rounded-2xl bg-paperWarm/70 border border-bambooLine/80 p-3 space-y-1">
                  <div class="text-[11px] font-black text-amber-900">📖 ${zh ? "中文释义" : "Giải thích tiếng Trung (释义)"}</div>
                  <div class="font-hanzi text-sm text-inkCharcoal leading-relaxed">${esc(it.meaningZh)}</div>
                </div>
                <div class="md:col-span-4 rounded-2xl bg-sky-50/70 border border-sky-200 p-3 space-y-1">
                  <div class="text-[11px] font-black text-sky-900">🧩 ${zh ? "语法用法" : "Cách dùng (用法)"}</div>
                  <div class="font-hanzi text-xs sm:text-sm text-sky-950 leading-relaxed">${esc(it.usageZh || (zh ? "常用成语，请结合语境灵活运用。" : "Thành ngữ thông dụng, vận dụng linh hoạt theo ngữ cảnh."))}</div>
                </div>
              </div>

              <!-- 情景例句 -->
              ${Array.isArray(it.examples) && it.examples.length ? `
                <div class="rounded-2xl bg-white border border-stone-200 p-3 space-y-2">
                  <div class="text-[11px] font-black text-stone-500">💬 ${zh ? "情景例句" : "Câu ví dụ ngữ cảnh (例句)"}</div>
                  <div class="space-y-1.5">
                    ${it.examples.map((ex, eIdx) => `
                      <div class="flex items-start justify-between gap-2 text-sm font-hanzi text-inkCharcoal leading-relaxed">
                        <span><b class="text-lanternRed mr-1">${eIdx + 1}.</b>${esc(ex)}</span>
                        <button type="button" data-spk="${esc(ex)}" onclick="IdiomHandbookApp.speak(this.dataset.spk)"
                          class="px-2 py-0.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-[11px] shrink-0 cursor-pointer" title="${zh ? "朗读例句" : "Nghe câu ví dụ"}">🔊</button>
                      </div>
                    `).join("")}
                  </div>
                </div>
              ` : ""}

              <!-- 成语故事（第8、15、23、30课） -->
              ${it.storyZh ? `
                <div class="rounded-2xl bg-gradient-to-br from-rose-50/80 via-amber-50/60 to-paper border-2 border-rose-200 p-4 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="text-xs sm:text-sm font-black text-rose-900">📜 ${zh ? `成语故事：《${it.word}》` : `Truyện điển tích: 《${it.word}》`}</div>
                    <div class="flex items-center gap-1.5">
                      <button type="button" data-spk="${esc(it.storyZh)}" onclick="IdiomHandbookApp.speak(this.dataset.spk)"
                        class="px-2.5 py-1 rounded-xl bg-white hover:bg-rose-100 border border-rose-200 text-[11px] font-extrabold text-rose-900 cursor-pointer">
                        🔊 ${zh ? "听故事" : "Nghe kể chuyện"}
                      </button>
                      ${!zh && it.storyVi ? `
                        <button type="button" data-skey="${esc(storyKey)}" onclick="IdiomHandbookApp.toggleStoryVi(this.dataset.skey)"
                          class="px-2.5 py-1 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-extrabold cursor-pointer">
                          ${showStoryVi ? "Ẩn bản dịch" : "Xem bản dịch tiếng Việt"}
                        </button>
                      ` : ""}
                    </div>
                  </div>
                  <div class="font-hanzi text-sm sm:text-[15px] text-inkCharcoal leading-8 whitespace-pre-line">${esc(it.storyZh)}</div>
                  ${!zh && showStoryVi && it.storyVi ? `
                    <div class="pt-2.5 border-t border-rose-200 text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line bg-white/85 rounded-xl p-3">
                      <div class="font-extrabold text-rose-900 mb-1">🇻🇳 Bản dịch tiếng Việt</div>
                      ${esc(it.storyVi)}
                    </div>
                  ` : ""}
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderFlashcardTab(lesson) {
    const zh = isZh();
    const idioms = lesson.idioms || [];
    if (!idioms.length) return "";
    if (!state.fcOrder.length || state.fcOrder.length !== idioms.length) {
      state.fcOrder = idioms.map((_, i) => i);
    }
    const safePos = Math.max(0, Math.min(state.fcIdx, state.fcOrder.length - 1));
    const item = idioms[state.fcOrder[safePos]];
    const isMastered = Boolean(progress.mastered[item.word]);

    return `
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="flex items-center justify-between text-xs font-extrabold text-stone-600">
          <span>🎴 ${zh ? `第 ${safePos + 1} / ${idioms.length} 张` : `Thẻ ${safePos + 1} / ${idioms.length}`}</span>
          <button type="button" onclick="IdiomHandbookApp.shuffleCards()"
            class="px-3 py-1.5 rounded-xl bg-white hover:bg-paperWarm border border-bambooLine text-xs font-extrabold cursor-pointer">
            🔀 ${zh ? "随机洗牌" : "Xáo trộn thẻ"}
          </button>
        </div>

        <div onclick="IdiomHandbookApp.flipCard()"
          class="scroll-card rounded-3xl p-6 sm:p-8 border-2 ${state.fcFlipped ? "border-emerald-400 bg-gradient-to-br from-emerald-50/70 via-white to-paperWarm" : "border-amber-300 bg-gradient-to-br from-paperWarm via-white to-amber-50/70"} shadow-lg min-h-[280px] flex flex-col items-center justify-center text-center space-y-4 cursor-pointer select-none transition">
          ${!state.fcFlipped ? `
            <div class="text-[11px] font-bold uppercase tracking-wider text-stone-400">${zh ? "点击卡片查看释义与例句" : "Bấm vào thẻ để lật xem giải nghĩa & ví dụ"}</div>
            <div class="font-hanzi text-4xl sm:text-5xl font-black text-inkCharcoal tracking-widest">${esc(item.word)}</div>
            <button type="button" data-spk="${esc(item.word)}" onclick="event.stopPropagation(); IdiomHandbookApp.speak(this.dataset.spk)"
              class="px-4 py-2 rounded-2xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-extrabold shadow cursor-pointer">
              🔊 ${zh ? "点击听读音" : "Nghe phát âm"}
            </button>
          ` : `
            <div class="space-y-2.5 w-full text-left">
              <div class="flex items-center justify-between gap-2 flex-wrap border-b border-bambooLine pb-2">
                <div>
                  <span class="font-hanzi text-2xl font-black text-inkCharcoal">${esc(item.word)}</span>
                  <span class="ml-2 text-sm font-bold text-amber-800">${esc(item.pinyin)}</span>
                </div>
                <button type="button" data-spk="${esc(item.word)}" onclick="event.stopPropagation(); IdiomHandbookApp.speak(this.dataset.spk)"
                  class="px-2.5 py-1 rounded-xl bg-white border border-bambooLine text-xs font-extrabold cursor-pointer">🔊</button>
              </div>
              ${!zh && item.meaningVi ? `<div class="text-sm font-extrabold text-emerald-900">🇻🇳 ${esc(item.meaningVi)}</div>` : ""}
              <div class="font-hanzi text-sm text-inkCharcoal leading-relaxed"><b>${zh ? "释义：" : "释义："}</b>${esc(item.meaningZh)}</div>
              ${item.usageZh ? `<div class="font-hanzi text-xs text-sky-900 bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200"><b>用法：</b>${esc(item.usageZh)}</div>` : ""}
              ${Array.isArray(item.examples) && item.examples[0] ? `
                <div class="font-hanzi text-xs sm:text-sm text-stone-700 bg-white px-3 py-2 rounded-xl border border-stone-200">
                  <b>例句：</b>${esc(item.examples[0])}
                </div>
              ` : ""}
            </div>
          `}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="IdiomHandbookApp.moveCard(-1)"
            class="px-4 py-2.5 rounded-2xl bg-white hover:bg-paperWarm border-2 border-bambooLine text-xs sm:text-sm font-black cursor-pointer">
            ← ${zh ? "上一张" : "Thẻ trước"}
          </button>
          <button type="button" data-w="${esc(item.word)}" onclick="IdiomHandbookApp.toggleMastered(this.dataset.w)"
            class="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black border-2 cursor-pointer ${isMastered ? "bg-emerald-600 text-white border-emerald-600" : "bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300"}">
            ${isMastered ? (zh ? "✓ 已掌握此成语" : "✓ Đã thuộc thành ngữ này") : (zh ? "✓ 标记为已掌握" : "✓ Đánh dấu đã thuộc")}
          </button>
          <button type="button" onclick="IdiomHandbookApp.moveCard(1)"
            class="px-4 py-2.5 rounded-2xl bg-lanternRed hover:bg-lanternDark text-white text-xs sm:text-sm font-black shadow cursor-pointer">
            ${zh ? "下一张" : "Thẻ tiếp"} →
          </button>
        </div>
      </div>
    `;
  }

  function renderPracticeTab(lesson) {
    const zh = isZh();
    const ex = lesson.exercises || {};
    const idiomWords = (lesson.idioms || []).map(i => i.word);
    const sections = [];

    // 1. 一、根据意思写出成语 (matchDef)
    if (Array.isArray(ex.matchDef) && ex.matchDef.length) {
      const gKey = `${lesson.id}:matchDef`;
      const graded = state.exGraded[gKey];
      const pool = Array.from(new Set([...idiomWords, ...ex.matchDef.map(x => x.ans).filter(Boolean)]));
      sections.push(`
        <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 border-bambooLine space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-inkCharcoal">📝 ${zh ? "一、根据意思选择对应成语" : "Phần 1 · Nhìn giải nghĩa chọn thành ngữ tương ứng"}</h3>
              <p class="text-xs text-stone-500">${zh ? "阅读下列解释，从本课成语中选出最匹配的一项。" : "Đọc lời giải thích tiếng Trung và chọn thành ngữ phù hợp nhất trong bài."}</p>
            </div>
            ${graded ? `<span class="px-3 py-1 rounded-full text-xs font-black ${graded.ok === graded.total ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-900 border border-amber-300"}">${zh ? `得分：${graded.ok}/${graded.total}` : `Kết quả: ${graded.ok}/${graded.total}`}</span>` : ""}
          </div>
          <div class="space-y-2.5">
            ${ex.matchDef.map((item, idx) => {
              const aKey = `${gKey}:${idx}`;
              const val = state.exAnswers[aKey] || "";
              const isRight = graded && val === item.ans;
              const isWrong = graded && val !== item.ans;
              return `
                <div class="rounded-2xl p-3 border ${isRight ? "border-emerald-400 bg-emerald-50/50" : isWrong ? "border-rose-300 bg-rose-50/40" : "border-stone-200 bg-white"} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div class="font-hanzi text-sm text-inkCharcoal leading-relaxed">
                    <b class="text-lanternRed mr-1">${idx + 1}.</b>${esc(item.prompt)}
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <select data-akey="${esc(aKey)}" onchange="IdiomHandbookApp.setExAnswer(this.dataset.akey, this.value)"
                      class="px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm font-hanzi text-sm font-bold text-inkCharcoal focus:outline-none focus:border-lanternRed">
                      <option value="">${zh ? "— 请选择 —" : "— Chọn thành ngữ —"}</option>
                      ${pool.map(w => `<option value="${esc(w)}" ${val === w ? "selected" : ""}>${esc(w)}</option>`).join("")}
                    </select>
                    ${graded ? `<span class="text-xs font-black ${isRight ? "text-emerald-700" : "text-rose-700"}">${isRight ? "✓" : `✗ ${esc(item.ans)}`}</span>` : ""}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="flex justify-end">
            <button type="button" onclick="IdiomHandbookApp.gradeSection('matchDef')"
              class="px-4 py-2 rounded-xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-black shadow cursor-pointer">
              ✅ ${zh ? "检查本大题答案" : "Chấm điểm phần này"}
            </button>
          </div>
        </div>
      `);
    }

    // 2. 二、选出画线字在成语中的意思 (morphemeMcq)
    if (Array.isArray(ex.morphemeMcq) && ex.morphemeMcq.length) {
      const gKey = `${lesson.id}:morpheme`;
      const graded = state.exGraded[gKey];
      sections.push(`
        <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 border-bambooLine space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-inkCharcoal">🔎 ${zh ? "二、选出画线字在成语中的意思" : "Phần 2 · Chọn nghĩa của chữ gạch chân trong thành ngữ"}</h3>
              <p class="text-xs text-stone-500">${zh ? "根据成语整体意义，辨析画线语素的准确含义。" : "Căn cứ nghĩa toàn câu thành ngữ, chọn nghĩa đúng của từ tố gạch chân."}</p>
            </div>
            ${graded ? `<span class="px-3 py-1 rounded-full text-xs font-black ${graded.ok === graded.total ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-900 border border-amber-300"}">${zh ? `得分：${graded.ok}/${graded.total}` : `Kết quả: ${graded.ok}/${graded.total}`}</span>` : ""}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${ex.morphemeMcq.map((item, idx) => {
              const aKey = `${gKey}:${idx}`;
              const val = state.exAnswers[aKey] || "";
              const ansLetter = String(item.ans || "").trim().charAt(0).toUpperCase();
              return `
                <div class="rounded-2xl p-3.5 border border-stone-200 bg-white space-y-2.5">
                  <div class="font-hanzi text-base font-black text-inkCharcoal">
                    <span class="text-lanternRed mr-1">${idx + 1}.</span>${highlightCharInIdiom(item.idiom, item.targetChar)}
                  </div>
                  <div class="space-y-1.5">
                    ${(item.options || []).map((opt, oIdx) => {
                      const letter = String(opt).trim().match(/^([A-D])/i)?.[1]?.toUpperCase() || ["A", "B", "C", "D"][oIdx];
                      const picked = val === letter;
                      let cls = "bg-paperWarm/50 hover:bg-amber-50 border-bambooLine text-inkCharcoal";
                      if (graded) {
                        if (letter === ansLetter) cls = "bg-emerald-100 border-emerald-500 text-emerald-950 font-black";
                        else if (picked) cls = "bg-rose-100 border-rose-400 text-rose-900";
                      } else if (picked) {
                        cls = "bg-lanternRed text-white border-lanternRed font-bold";
                      }
                      return `
                        <button type="button" data-akey="${esc(aKey)}" data-val="${esc(letter)}"
                          onclick="IdiomHandbookApp.setExAnswer(this.dataset.akey, this.dataset.val, true)"
                          class="w-full text-left px-3 py-2 rounded-xl border text-xs sm:text-sm font-hanzi transition cursor-pointer ${cls}">
                          ${esc(opt)}
                        </button>
                      `;
                    }).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="flex justify-end">
            <button type="button" onclick="IdiomHandbookApp.gradeSection('morpheme')"
              class="px-4 py-2 rounded-xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-black shadow cursor-pointer">
              ✅ ${zh ? "检查本大题答案" : "Chấm điểm phần này"}
            </button>
          </div>
        </div>
      `);
    }

    // 3. 三、选择合适的成语填空 (fillBlanks)
    if (Array.isArray(ex.fillBlanks) && ex.fillBlanks.length) {
      const gKey = `${lesson.id}:fill`;
      const graded = state.exGraded[gKey];
      sections.push(`
        <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 border-bambooLine space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-inkCharcoal">✍️ ${zh ? "三、选择合适的成语填空" : "Phần 3 · Chọn thành ngữ thích hợp điền vào chỗ trống"}</h3>
              <p class="text-xs text-stone-500">${zh ? "从每组备选词库中选出最符合句意的成语。" : "Chọn thành ngữ phù hợp nhất từ kho từ gợi ý cho mỗi câu."}</p>
            </div>
            ${graded ? `<span class="px-3 py-1 rounded-full text-xs font-black ${graded.ok === graded.total ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-900 border border-amber-300"}">${zh ? `得分：${graded.ok}/${graded.total}` : `Kết quả: ${graded.ok}/${graded.total}`}</span>` : ""}
          </div>
          ${ex.fillBlanks.map((grp, gIdx) => `
            <div class="rounded-2xl bg-paperWarm/50 border border-bambooLine p-3.5 space-y-2.5">
              <div class="flex flex-wrap gap-1.5 pb-2 border-b border-bambooLine/70">
                <span class="text-[11px] font-black text-amber-900 mr-1">${zh ? `备选词组 ${gIdx + 1}：` : `Kho từ ${gIdx + 1}:`}</span>
                ${(grp.bank || []).map((w, bIdx) => `
                  <span class="px-2 py-0.5 rounded-lg bg-white border border-amber-300 font-hanzi text-xs font-bold text-inkCharcoal">${String.fromCharCode(65 + bIdx)}. ${esc(w)}</span>
                `).join("")}
              </div>
              <div class="space-y-2">
                ${(grp.items || []).map((it, iIdx) => {
                  const aKey = `${gKey}:${gIdx}:${iIdx}`;
                  const val = state.exAnswers[aKey] || "";
                  const isRight = graded && val === it.ans;
                  const isWrong = graded && val !== it.ans;
                  return `
                    <div class="rounded-xl p-2.5 border ${isRight ? "border-emerald-400 bg-emerald-50/60" : isWrong ? "border-rose-300 bg-rose-50/50" : "border-stone-200 bg-white"} flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div class="font-hanzi text-sm text-inkCharcoal leading-relaxed">
                        <b class="text-lanternRed mr-1">${iIdx + 1}.</b>${esc(it.sentence)}
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        <select data-akey="${esc(aKey)}" onchange="IdiomHandbookApp.setExAnswer(this.dataset.akey, this.value)"
                          class="px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm font-hanzi text-sm font-bold text-inkCharcoal focus:outline-none focus:border-lanternRed">
                          <option value="">${zh ? "— 选择成语 —" : "— Chọn thành ngữ —"}</option>
                          ${(grp.bank || []).map(w => `<option value="${esc(w)}" ${val === w ? "selected" : ""}>${esc(w)}</option>`).join("")}
                        </select>
                        ${graded ? `<span class="text-xs font-black ${isRight ? "text-emerald-700" : "text-rose-700"}">${isRight ? "✓" : `✗ ${esc(it.ans)}`}</span>` : ""}
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          `).join("")}
          <div class="flex justify-end">
            <button type="button" onclick="IdiomHandbookApp.gradeSection('fill')"
              class="px-4 py-2 rounded-xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-black shadow cursor-pointer">
              ✅ ${zh ? "检查本大题答案" : "Chấm điểm phần này"}
            </button>
          </div>
        </div>
      `);
    }

    // 4. 综合练习：判断下列成语的使用是否正确 (judgeReview - for Story Lessons)
    if (Array.isArray(ex.judgeReview) && ex.judgeReview.length) {
      const gKey = `${lesson.id}:judge`;
      const graded = state.exGraded[gKey];
      sections.push(`
        <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 border-rose-200 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-inkCharcoal">⚖️ ${zh ? "综合练习 · 判断下列成语的使用是否正确" : "Ôn tập tổng hợp · Phán đoán cách dùng thành ngữ đúng hay sai"}</h3>
            </div>
            ${graded ? `<span class="px-3 py-1 rounded-full text-xs font-black ${graded.ok === graded.total ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-900 border border-amber-300"}">${zh ? `得分：${graded.ok}/${graded.total}` : `Kết quả: ${graded.ok}/${graded.total}`}</span>` : ""}
          </div>
          <div class="space-y-2.5">
            ${ex.judgeReview.map((item, idx) => {
              const aKey = `${gKey}:${idx}`;
              const val = state.exAnswers[aKey] || "";
              const expVal = item.ans ? "T" : "F";
              const isRight = graded && val === expVal;
              return `
                <div class="rounded-2xl p-3.5 border ${graded ? (isRight ? "border-emerald-400 bg-emerald-50/50" : "border-rose-300 bg-rose-50/40") : "border-stone-200 bg-white"} space-y-2">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div class="font-hanzi text-sm text-inkCharcoal leading-relaxed"><b class="text-lanternRed mr-1">${idx + 1}.</b>${esc(item.sentence)}</div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" data-akey="${esc(aKey)}" onclick="IdiomHandbookApp.setExAnswer(this.dataset.akey, 'T', true)"
                        class="px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${val === "T" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white hover:bg-emerald-50 text-stone-700 border-bambooLine"}">
                        ✓ ${zh ? "正确" : "Đúng"}
                      </button>
                      <button type="button" data-akey="${esc(aKey)}" onclick="IdiomHandbookApp.setExAnswer(this.dataset.akey, 'F', true)"
                        class="px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${val === "F" ? "bg-rose-600 text-white border-rose-600" : "bg-white hover:bg-rose-50 text-stone-700 border-bambooLine"}">
                        ✗ ${zh ? "错误" : "Sai"}
                      </button>
                    </div>
                  </div>
                  ${graded ? `
                    <div class="text-xs text-stone-600 bg-white/80 rounded-xl px-3 py-1.5 border border-stone-200">
                      <b class="${isRight ? "text-emerald-700" : "text-rose-700"}">${item.ans ? (zh ? "参考答案：正确" : "Đáp án: Đúng") : (zh ? "参考答案：错误" : "Đáp án: Sai")}</b>
                      ${(zh ? item.explainZh : item.explainVi) ? ` — ${esc(zh ? item.explainZh : item.explainVi)}` : ""}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
          <div class="flex justify-end">
            <button type="button" onclick="IdiomHandbookApp.gradeSection('judge')"
              class="px-4 py-2 rounded-xl bg-lanternRed hover:bg-lanternDark text-white text-xs font-black shadow cursor-pointer">
              ✅ ${zh ? "检查本大题答案" : "Chấm điểm phần này"}
            </button>
          </div>
        </div>
      `);
    }

    // 5. 四、根据对话情景，用所给成语造句 (dialogues)
    if (Array.isArray(ex.dialogues) && ex.dialogues.length) {
      sections.push(`
        <div class="scroll-card rounded-3xl p-4 sm:p-6 border-2 border-bambooLine space-y-3.5">
          <div>
            <h3 class="font-extrabold text-sm sm:text-base text-inkCharcoal">💬 ${zh ? "四、情景对话造句运用" : "Phần 4 · Đặt câu vận dụng theo tình huống hội thoại"}</h3>
            <p class="text-xs text-stone-500">${zh ? "结合具体情景，用指定成语完成对话，并对照参考范例检查表达。" : "Vận dụng thành ngữ cho sẵn để hoàn thành hội thoại, sau đó đối chiếu câu tham khảo."}</p>
          </div>
          <div class="space-y-3">
            ${ex.dialogues.map((d, idx) => {
              const dKey = `${lesson.id}:dlg:${idx}`;
              const revealed = Boolean(state.revealedDialogues[dKey]);
              const userDraft = state.exAnswers[dKey] || "";
              return `
                <div class="rounded-2xl p-4 border border-bambooLine bg-paperWarm/40 space-y-2.5">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="px-2.5 py-0.5 rounded-xl bg-amber-200 text-amber-950 font-hanzi text-xs font-black">${idx + 1}. ${esc(d.targetIdiom)}</span>
                    <button type="button" data-dkey="${esc(dKey)}" onclick="IdiomHandbookApp.toggleDialogueSample(this.dataset.dkey)"
                      class="px-3 py-1 rounded-xl bg-white hover:bg-amber-50 border border-bambooLine text-xs font-extrabold text-lanternDark cursor-pointer">
                      ${revealed ? (zh ? "隐藏参考答案" : "Ẩn câu mẫu") : (zh ? "查看参考答案" : "Xem câu mẫu")}
                    </button>
                  </div>
                  ${d.contextZh ? `<div class="font-hanzi text-xs text-stone-600 bg-white rounded-xl p-2.5 border border-stone-200"><b>${zh ? "情景：" : "Tình huống:"}</b> ${esc(d.contextZh)}</div>` : ""}
                  <div class="font-hanzi text-sm text-inkCharcoal whitespace-pre-line leading-relaxed">${esc(d.dialoguePrompt)}</div>
                  <textarea rows="2" data-akey="${esc(dKey)}" oninput="IdiomHandbookApp.setExAnswer(this.dataset.akey, this.value)"
                    placeholder="${zh ? `请用“${d.targetIdiom}”补全对话……` : `Nhập câu hội thoại có sử dụng “${d.targetIdiom}”…`}"
                    class="w-full p-2.5 rounded-xl border border-bambooLine bg-white font-hanzi text-sm focus:outline-none focus:border-lanternRed">${esc(userDraft)}</textarea>
                  ${revealed && d.sampleAns ? `
                    <div class="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 font-hanzi text-xs sm:text-sm text-emerald-950">
                      <b>${zh ? "参考表达：" : "Gợi ý tham khảo:"}</b> ${esc(d.sampleAns)}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `);
    }

    return sections.length
      ? `<div class="space-y-4">${sections.join("")}</div>`
      : `<div class="scroll-card rounded-3xl p-8 text-center text-sm text-stone-500">${zh ? "本课暂无练习题。" : "Bài này chưa có bài tập."}</div>`;
  }

  function renderLesson() {
    const zh = isZh();
    const lesson = getLesson(state.lessonNo);
    if (!lesson) return renderIndex();
    const lessons = getLessons();
    const curIdx = lessons.findIndex(l => l.lessonNo === lesson.lessonNo);
    const prevL = curIdx > 0 ? lessons[curIdx - 1] : null;
    const nextL = curIdx >= 0 && curIdx < lessons.length - 1 ? lessons[curIdx + 1] : null;
    const st = computeLessonStats(lesson);

    return `
      <div class="space-y-4 font-sans" data-keep-vi="true">
        <!-- Header bài học -->
        <div class="rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r ${lesson.isStoryLesson ? "from-[#450a0a] via-[#7f1d1d] to-[#3d1308]" : "from-[#064e3b] via-[#065f46] to-[#134e4a]"} text-white p-4 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="IdiomHandbookApp.openIndex()"
                class="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-amber-100 text-[11px] font-extrabold cursor-pointer">
                ← ${zh ? "返回成语目录" : "Về mục lục Thành Ngữ"}
              </button>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">
                ${lesson.isStoryLesson ? (zh ? "成语故事单元" : "Bài truyện thành ngữ") : esc(lesson.titleZh)}
              </span>
              <span class="text-[11px] font-bold text-amber-100">${st.mastered}/${st.total} ${zh ? "条已掌握" : "đã thuộc"}</span>
            </div>
            <h2 class="font-hanzi text-xl sm:text-2xl font-black text-amber-100">${esc(lesson.titleZh)} · ${esc(lesson.themeZh)}</h2>
            ${!zh ? `<div class="text-xs sm:text-sm font-bold text-emerald-100/90">${esc(lesson.themeVi)}</div>` : ""}
          </div>
          <div class="flex items-center gap-1.5">
            ${prevL ? `<button type="button" onclick="IdiomHandbookApp.openLesson(${prevL.lessonNo})" class="px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 text-xs font-extrabold cursor-pointer">← ${esc(prevL.titleZh)}</button>` : ""}
            ${nextL ? `<button type="button" onclick="IdiomHandbookApp.openLesson(${nextL.lessonNo})" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer">${esc(nextL.titleZh)} →</button>` : ""}
          </div>
        </div>

        <!-- Tabs tương tác -->
        <div class="grid grid-cols-3 gap-2 bg-paperWarm p-1.5 rounded-2xl border border-bambooLine">
          ${[
            ["study", lesson.isStoryLesson ? (zh ? "📜 故事与精讲" : "📜 Truyện & Giải nghĩa") : (zh ? "📖 成语精讲" : "📖 Học Thành Ngữ")],
            ["flashcard", zh ? "🎴 记忆卡片" : "🎴 Thẻ Ghi Nhớ"],
            ["practice", zh ? "✍️ 互动练习" : "✍️ Luyện Tập Tự Chấm"]
          ].map(([tKey, tLabel]) => `
            <button type="button" onclick="IdiomHandbookApp.setTab('${tKey}')"
              class="py-2.5 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${state.activeTab === tKey ? "bg-lanternRed text-white shadow" : "text-inkCharcoal hover:bg-white"}">
              ${tLabel}
            </button>
          `).join("")}
        </div>

        ${state.activeTab === "study" ? renderStudyTab(lesson) : state.activeTab === "flashcard" ? renderFlashcardTab(lesson) : renderPracticeTab(lesson)}
      </div>
    `;
  }

  function render() {
    const root = document.getElementById("idiom-handbook-root");
    if (!root) return;
    if (state.viewMode === "lesson") root.innerHTML = renderLesson();
    else root.innerHTML = renderIndex();
  }

  const api = {
    openIndex() {
      state.viewMode = "index";
      render();
    },
    openLesson(no) {
      state.lessonNo = Number(no) || 1;
      state.viewMode = "lesson";
      state.activeTab = "study";
      state.fcIdx = 0;
      state.fcFlipped = false;
      state.fcOrder = [];
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    setTab(tab) {
      state.activeTab = tab;
      state.fcFlipped = false;
      render();
    },
    setFilter(kind) {
      state.filterKind = kind;
      render();
    },
    setSearch(q) {
      state.searchQuery = String(q || "");
      const box = document.getElementById("idiom-search-results");
      if (box) box.innerHTML = renderSearchResultsHtml(state.searchQuery);
    },
    clearSearch() {
      state.searchQuery = "";
      const inp = document.getElementById("idiom-global-search");
      if (inp) inp.value = "";
      const box = document.getElementById("idiom-search-results");
      if (box) box.innerHTML = "";
    },
    speak(text) {
      speakZh(text);
    },
    toggleMastered(word) {
      if (!word) return;
      if (progress.mastered[word]) delete progress.mastered[word];
      else progress.mastered[word] = true;
      saveProgress();
      render();
    },
    flipCard() {
      state.fcFlipped = !state.fcFlipped;
      render();
    },
    moveCard(delta) {
      const lesson = getLesson(state.lessonNo);
      const len = (lesson && lesson.idioms) ? lesson.idioms.length : 0;
      if (!len) return;
      state.fcIdx = (state.fcIdx + delta + len) % len;
      state.fcFlipped = false;
      render();
    },
    shuffleCards() {
      const lesson = getLesson(state.lessonNo);
      const len = (lesson && lesson.idioms) ? lesson.idioms.length : 0;
      if (!len) return;
      const arr = Array.from({ length: len }, (_, i) => i);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      state.fcOrder = arr;
      state.fcIdx = 0;
      state.fcFlipped = false;
      render();
    },
    setExAnswer(aKey, val, rerenderNow) {
      state.exAnswers[aKey] = val;
      if (rerenderNow) render();
    },
    toggleDialogueSample(dKey) {
      state.revealedDialogues[dKey] = !state.revealedDialogues[dKey];
      render();
    },
    toggleStoryVi(sKey) {
      state.revealedStoriesVi[sKey] = !state.revealedStoriesVi[sKey];
      render();
    },
    gradeSection(sec) {
      const lesson = getLesson(state.lessonNo);
      if (!lesson || !lesson.exercises) return;
      const ex = lesson.exercises;
      const gKey = `${lesson.id}:${sec}`;
      let ok = 0, total = 0;
      if (sec === "matchDef") {
        (ex.matchDef || []).forEach((it, idx) => {
          total++;
          if ((state.exAnswers[`${gKey}:${idx}`] || "") === it.ans) ok++;
        });
      } else if (sec === "morpheme") {
        (ex.morphemeMcq || []).forEach((it, idx) => {
          total++;
          const exp = String(it.ans || "").trim().charAt(0).toUpperCase();
          if ((state.exAnswers[`${gKey}:${idx}`] || "") === exp) ok++;
        });
      } else if (sec === "fill") {
        (ex.fillBlanks || []).forEach((grp, gIdx) => {
          (grp.items || []).forEach((it, iIdx) => {
            total++;
            if ((state.exAnswers[`${gKey}:${gIdx}:${iIdx}`] || "") === it.ans) ok++;
          });
        });
      } else if (sec === "judge") {
        (ex.judgeReview || []).forEach((it, idx) => {
          total++;
          const exp = it.ans ? "T" : "F";
          if ((state.exAnswers[`${gKey}:${idx}`] || "") === exp) ok++;
        });
      }
      state.exGraded[gKey] = { ok, total };
      if (total > 0 && ok / total >= 0.7) {
        progress.completedEx[gKey] = true;
        saveProgress();
      }
      render();
    },
    rerender() {
      render();
    }
  };

  window.IdiomHandbookApp = api;
})();
