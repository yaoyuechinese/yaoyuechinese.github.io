// ==================== 《顶石中文》立体化数字教材交互引擎 ====================
(function () {
  const STORAGE_KEY = "yaoguang_capstone_state_v1";

  const state = {
    viewMode: "books",       // "books" (Giáo trình khác) | "units" (5 单元 顶石中文) | "unit" (Bài học)
    unitId: "unit1",
    sectionKey: "u1_l1",     // lesson.id | "unit_practice"
    lessonTab: "read",       // "read" | "vocab" | "grammar" | "exercise"
    practiceTab: "investigations", // "investigations" | "discussions" | "debates" | "writings" | "presentation"
    vocabView: "list",       // "list" | "flashcard"
    vocabFilter: "all",      // "all" | "star" | "unmastered" | "mastered"
    vocabSearch: "",
    flashIdx: 0,
    flashFlipped: false,
    grammarFilter: "all",    // "all" | "grammar" | "collocations" | "idioms"
    highlightVocab: true,
    fontSize: "md",          // "sm" | "md" | "lg"
    speechRate: 0.92,
    readingFull: false,
    readingParaIdx: -1,
    activeGlossWord: null,
    selectedFillWord: null,
    debateTimerSec: 120,
    debateTimerLeft: 120,
    debateTimerId: null,
    localAudioOverrides: {}, // lesson.id -> { url, name } (dùng cho Admin thử file MP3/M4A trực tiếp)
    recorders: {}            // key -> { mr, chunks, url, recording }
  };

  let progress = loadSavedProgress();

  function loadSavedProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          masteredWords: p.masteredWords || {},
          notes: p.notes || {},
          answers: p.answers || {},
          graded: p.graded || {},
          xpAwarded: p.xpAwarded || {}
        };
      }
    } catch (e) {}
    return { masteredWords: {}, notes: {}, answers: {}, graded: {}, xpAwarded: {} };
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

  function getBook() {
    return window.CAPSTONE_CHINESE_BOOK || { units: [] };
  }

  function getActiveUnit() {
    const book = getBook();
    return (book.units || []).find(u => u.id === state.unitId) || (book.units || [])[0] || null;
  }

  function getActiveLesson() {
    const u = getActiveUnit();
    if (!u || !Array.isArray(u.lessons)) return null;
    return u.lessons.find(l => l.id === state.sectionKey) || u.lessons[0] || null;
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
    if (typeof window.speakChinese === "function" && !onEnd) {
      window.speakChinese(clean, r);
      return;
    }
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

  function awardExerciseXpOnce(key, pts, label) {
    if (progress.xpAwarded[key]) return;
    progress.xpAwarded[key] = true;
    saveProgressLocal();
    if (typeof window.addXP === "function") {
      window.addXP(pts, label);
    } else if (typeof window.showToast === "function") {
      window.showToast(`🎉 +${pts} XP · ${label}`, "lantern");
    }
  }

  function getLessonClozes(lesson) {
    if (!lesson || !lesson.exercises || !lesson.exercises.cloze) return [];
    const c = lesson.exercises.cloze;
    return Array.isArray(c) ? c.filter(Boolean) : [c];
  }

  function getFillAnswers(item) {
    if (!item) return [];
    return Array.isArray(item.ans) ? item.ans : [item.ans];
  }

  function safeExternalUrl(url) {
    const s = String(url || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  function getUnitPracticeTabs(up) {
    if (!up) return [];
    const tabs = [];
    if (Array.isArray(up.newsReports) && up.newsReports.length) tabs.push(["newsReports", "📰 新闻报告"]);
    if (Array.isArray(up.investigations) && up.investigations.length) tabs.push(["investigations", "🔍 明察暗访"]);
    if (Array.isArray(up.discussions) && up.discussions.length) tabs.push(["discussions", "💬 众说纷纭"]);
    if (Array.isArray(up.suggestions) && up.suggestions.length) tabs.push(["suggestions", "💡 建言献策"]);
    if (Array.isArray(up.debates) && up.debates.length) tabs.push(["debates", "⚖️ 针锋相对"]);
    if (Array.isArray(up.writings) && up.writings.length) tabs.push(["writings", "🖋️ 妙笔生花"]);
    if (up.presentationTask) tabs.push(["presentation", up.presentationTask.tabLabel || "🎬 实践任务"]);
    return tabs;
  }

  function computeUnitProgress(unit) {
    if (!unit || !unit.unlocked || !Array.isArray(unit.lessons)) {
      return { mastered: 0, totalVocab: 0, exDone: 0, exTotal: 0, pct: 0 };
    }
    let totalVocab = 0;
    let mastered = 0;
    let exTotal = 0;
    let exDone = 0;
    unit.lessons.forEach(l => {
      (l.vocab || []).forEach(v => {
        totalVocab++;
        if (progress.masteredWords[`${l.id}:${v.word}`]) mastered++;
      });
      if (l.exercises && l.exercises.fillWords && Array.isArray(l.exercises.fillWords.items) && l.exercises.fillWords.items.length) {
        exTotal++;
        if (progress.graded[`${l.id}:fill`]) exDone++;
      }
      if (l.exercises && Array.isArray(l.exercises.mcq) && l.exercises.mcq.length) {
        exTotal++;
        if (progress.graded[`${l.id}:mcq`]) exDone++;
      }
      const clozes = getLessonClozes(l);
      clozes.forEach((_, cIdx) => {
        exTotal++;
        const ck = clozes.length === 1 ? `${l.id}:cloze` : `${l.id}:cloze:${cIdx}`;
        if (progress.graded[ck]) exDone++;
      });
    });
    const vocabWeight = totalVocab ? (mastered / totalVocab) * 50 : 0;
    const exWeight = exTotal ? (exDone / exTotal) * 50 : 0;
    return {
      mastered,
      totalVocab,
      exDone,
      exTotal,
      pct: Math.min(100, Math.round(vocabWeight + exWeight))
    };
  }

  function computeBookProgress(book) {
    const unlocked = (book && Array.isArray(book.units) ? book.units : []).filter(u => u.unlocked);
    if (!unlocked.length) return { pct: 0 };
    const sum = unlocked.reduce((acc, u) => acc + computeUnitProgress(u).pct, 0);
    return { pct: Math.round(sum / unlocked.length) };
  }

  function countChineseChars(str) {
    const matches = String(str || "").match(/[\u4e00-\u9fff0-9A-Za-z]/g);
    return matches ? matches.length : 0;
  }

  // Highlight vocabulary & idioms inside a paragraph with safe data-word attributes
  function highlightParagraphHtml(paraText, lesson) {
    if (!state.highlightVocab) return esc(paraText);
    const terms = [];
    const lookup = {};
    (lesson.vocab || []).forEach(v => {
      if (v.word && !lookup[v.word]) {
        lookup[v.word] = v;
        terms.push(v.word);
      }
    });
    (lesson.idioms || []).forEach(id => {
      if (id.word && !lookup[id.word]) {
        lookup[id.word] = { word: id.word, pinyin: id.pinyin, pos: "成语", def: id.explain, star: id.star };
        terms.push(id.word);
      }
    });
    terms.sort((a, b) => b.length - a.length);
    if (terms.length === 0) return esc(paraText);

    const escapedRe = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const re = new RegExp(`(${escapedRe})`, "g");
    const parts = String(paraText || "").split(re);
    return parts.map(seg => {
      if (lookup[seg]) {
        const isMast = Boolean(progress.masteredWords[`${lesson.id}:${seg}`]);
        const isActive = state.activeGlossWord && state.activeGlossWord.word === seg;
        const cls = isActive
          ? "bg-amber-300 text-slate-950 border-b-2 border-lanternRed"
          : isMast
            ? "bg-emerald-100/80 text-emerald-950 border-b border-dashed border-emerald-500 hover:bg-emerald-200"
            : "bg-sky-100/85 text-sky-950 border-b-2 border-sky-400/80 hover:bg-amber-200";
        return `<button type="button" data-cap-gloss="${esc(seg)}" onclick="CapstoneTextbook.showWordGloss(this.dataset.capGloss)" class="inline px-0.5 rounded cursor-pointer transition font-semibold ${cls}" title="点击查看词义与读音">${esc(seg)}</button>`;
      }
      return esc(seg);
    }).join("");
  }

  // ==================== RENDER: BOOKSHELF ("GIÁO TRÌNH KHÁC") ====================
  function renderBooksShelf() {
    const book = getBook();
    const zh = isZh();
    const bookStats = computeBookProgress(book);
    const rtsBook = window.ROAD_TO_SUCCESS_BOOK || null;
    const rtsStats = (window.RoadToSuccessApp && typeof window.RoadToSuccessApp.getSeriesProgress === "function")
      ? window.RoadToSuccessApp.getSeriesProgress()
      : { pct: 0 };

    return `
      <div class="space-y-5 font-sans" data-keep-vi="true">
        <div class="rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-[#13315c] via-[#1b4965] to-[#0f3d3e] text-white p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1 max-w-2xl">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300 text-amber-200 text-[11px] font-extrabold">HSK 7–9 • ${zh ? "其他教材" : "Giáo Trình Khác"}</span>
            </div>
            <h2 class="text-lg sm:text-2xl font-black text-white">📖 ${zh ? "HSK 7–9 其他高阶教材" : "Giáo Trình Khác (HSK 7–9)"}</h2>
            <p class="text-xs text-sky-100 leading-relaxed">
              ${zh
                ? "选择下方读本进入精读课文、课后练习或原著阅读。"
                : "Chọn đầu sách bên dưới để vào nội dung bài học, luyện tập hoặc đọc nguyên tác."}
            </p>
          </div>
          <button type="button" onclick="returnToHsk79Group()"
            class="px-3.5 py-2 rounded-2xl bg-black/30 hover:bg-black/45 text-amber-100 border border-amber-300/50 font-extrabold text-xs sm:text-sm transition cursor-pointer">
            ← ${zh ? "返回 HSK 7–9" : "Quay về HSK 7–9"}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Đầu sách 1: 顶石中文 -->
          <button type="button" onclick="CapstoneTextbook.openBook()"
            class="scroll-card rounded-3xl p-5 text-left border-2 border-sky-400 hover:border-lanternRed hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-4 shadow-md group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-xl bg-[#1b4965] text-white text-xs font-black">📘 ${zh ? "综合教材" : "Giáo trình cao cấp"}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                  🔓 ${zh ? "已开放" : "Đã mở"}
                </span>
              </div>
              <div>
                <div class="font-hanzi text-2xl font-black text-inkCharcoal group-hover:text-lanternRed transition">${esc(book.titleZh)}</div>
                <div class="font-hanzi text-xs font-bold text-sky-800 mt-0.5">${esc(book.subtitleZh)}</div>
                <div class="text-[11px] text-stone-500 mt-0.5">${esc(book.publisher)}</div>
              </div>
              <p class="text-xs text-stone-600 leading-relaxed">
                ${zh
                  ? "高阶汉语综合教材：涵盖主题课文精读、核心词汇、句型搭配、成语运用、课后练习与专题实践。"
                  : "Giáo trình Hán ngữ tổng hợp cao cấp gồm bài khóa chuyên đề, từ mới, trọng điểm ngữ pháp – thành ngữ, bài tập và phần thực hành cuối đơn nguyên."}
              </p>
            </div>
            <div class="space-y-1.5 pt-3 border-t border-bambooLine/70">
              <div class="flex items-center justify-between text-[11px] font-extrabold">
                <span class="text-stone-500">${zh ? "学习进度" : "Tiến độ học tập"}</span>
                <span class="text-emerald-700">${bookStats.pct}%</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                <div class="h-full bg-gradient-to-r from-sky-600 to-emerald-500 rounded-full" style="width:${bookStats.pct}%"></div>
              </div>
              <div class="text-right text-xs font-black text-lanternRed pt-1">${zh ? "进入《顶石中文》→" : "Mở 顶石中文 →"}</div>
            </div>
          </button>

          <!-- Đầu sách 2: 成功之路 -->
          ${rtsBook ? `
            <button type="button" onclick="RoadToSuccessApp.openBook()"
              class="scroll-card rounded-3xl p-5 text-left border-2 border-amber-400 hover:border-lanternRed hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-4 shadow-md group">
              <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-xl bg-[#2d1b4e] text-white text-xs font-black">📘 ${zh ? "系列教材" : "Bộ giáo trình theo bậc"}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                    🔓 ${zh ? "已开放" : "Đã mở"}
                  </span>
                </div>
                <div>
                  <div class="font-hanzi text-2xl font-black text-inkCharcoal group-hover:text-lanternRed transition">${esc(rtsBook.titleZh)}</div>
                  <div class="font-hanzi text-xs font-bold text-amber-800 mt-0.5">${esc(rtsBook.subtitleZh)}</div>
                  <div class="text-[11px] text-stone-500 mt-0.5">${esc(rtsBook.publisher)}</div>
                </div>
                <p class="text-xs text-stone-600 leading-relaxed">
                  ${zh
                    ? "进阶式对外汉语系列教材：按水平分篇编排，涵盖背景阅读、课文精读、核心词汇、词语辨析与语法修辞训练。"
                    : "Bộ giáo trình Hán ngữ tăng tiến chia theo từng bậc trình độ, gồm đọc hiểu nền, bài khóa tinh đọc, từ mới, biện biệt từ và ngữ pháp – tu từ."}
                </p>
              </div>
              <div class="space-y-1.5 pt-3 border-t border-bambooLine/70">
                <div class="flex items-center justify-between text-[11px] font-extrabold">
                  <span class="text-stone-500">${zh ? "学习进度" : "Tiến độ học tập"}</span>
                  <span class="text-emerald-700">${rtsStats.pct}%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full" style="width:${rtsStats.pct}%"></div>
                </div>
                <div class="text-right text-xs font-black text-lanternRed pt-1">${zh ? "进入《成功之路》→" : "Mở 成功之路 →"}</div>
              </div>
            </button>
          ` : ""}

          <!-- Đầu sách 3: 四大名著 -->
          <button type="button" onclick="CapstoneTextbook.openFourClassics()"
            class="scroll-card rounded-3xl p-5 text-left border-2 border-rose-400 hover:border-lanternRed hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-4 shadow-md group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-xl bg-[#6b1d14] text-amber-100 text-xs font-black">🏮 ${zh ? "古典名著" : "Văn học cổ điển"}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                  🔓 ${zh ? "已开放" : "Đã mở"}
                </span>
              </div>
              <div>
                <div class="font-hanzi text-2xl font-black text-inkCharcoal group-hover:text-lanternRed transition">四大名著</div>
                <div class="font-hanzi text-xs font-bold text-rose-800 mt-0.5">${zh ? "中国古典长篇小说珍藏读本" : "Tứ Đại Danh Tác Cổ Điển Trung Hoa"}</div>
                <div class="text-[11px] text-stone-500 mt-0.5">人民文学出版社 · 权威校注定本</div>
              </div>
              <p class="text-xs text-stone-600 leading-relaxed">
                ${zh
                  ? "收录中国古典文学经典原著校注本，支持分回阅读、目录检索、护眼排版、原文校注与听书朗读。"
                  : "Tuyển tập nguyên tác tiểu thuyết cổ điển kinh điển kèm chú giải học thuật, hỗ trợ đọc theo hồi, tra mục lục, tùy chỉnh giao diện và nghe đọc văn bản."}
              </p>
            </div>
            <div class="space-y-1.5 pt-3 border-t border-bambooLine/70">
              <div class="flex items-center justify-between text-[11px] font-bold text-stone-500">
                <span>${zh ? "原文校注 · 分回精读" : "Nguyên tác & chú giải"}</span>
                <span class="text-xs font-black text-lanternRed">${zh ? "进入《四大名著》→" : "Mở 四大名著 →"}</span>
              </div>
            </div>
          </button>

          <!-- Vùng xám: Sắp ra mắt -->
          <div aria-disabled="true"
            class="rounded-3xl p-5 text-left border-2 border-dashed border-stone-300 bg-stone-100/90 opacity-70 grayscale select-none cursor-not-allowed flex flex-col justify-between gap-4">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-xl bg-stone-400 text-white text-xs font-black">📖 ${zh ? "拓展教材" : "Giáo trình mới"}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[10px] font-black">${zh ? "敬请期待" : "Sắp ra mắt"}</span>
              </div>
              <div class="text-lg font-extrabold text-stone-500">${zh ? "更多高阶教材（敬请期待）" : "Sắp ra mắt"}</div>
              <p class="text-xs text-stone-500 leading-relaxed">
                ${zh
                  ? "更多 HSK 7–9 配套阅读、写作与翻译教材正在陆续整理上线。"
                  : "Các đầu sách giáo trình HSK 7–9 khác đang được biên soạn và sẽ cập nhật trong thời gian tới."}
              </p>
            </div>
            <div class="text-[11px] font-bold text-stone-400 pt-2 border-t border-stone-200">
              ${zh ? "敬请期待" : "Sắp ra mắt"}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: 5-UNIT BOOK SHELF (顶石中文) ====================
  function renderUnitsOverview() {
    const book = getBook();
    const zh = isZh();

    return `
      <div class="space-y-5 font-sans" data-keep-vi="true">
        <!-- 顶石中文 书封主横幅 -->
        <div class="relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#13315c] via-[#1b4965] to-[#0f2942] text-white p-5 sm:p-7 shadow-xl">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">HSK 7–9</span>
                <span class="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-[11px] font-bold">${esc(book.publisher)}</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-baseline gap-2.5">
                <span class="font-hanzi text-amber-200">${esc(book.titleZh)}</span>
                <span class="text-base sm:text-lg font-bold text-sky-100">${esc(book.subtitleZh)}</span>
              </h2>
              <p class="text-xs sm:text-[13px] text-sky-50/90 leading-relaxed pt-1">
                ${zh
                  ? "高阶综合汉语学习板块：涵盖主题课文朗读、生词点查与记忆、重点句型搭配成语、课后练习与单元学以致用。"
                  : "Đọc bài khóa kèm âm thanh, tra từ trực tiếp trong văn bản, thẻ ghi nhớ, trọng điểm ngữ pháp – thành ngữ, bài tập tự chấm và phần thực hành cuối đơn nguyên."}
              </p>
            </div>
            <div class="flex flex-col items-stretch sm:items-end gap-2 shrink-0 w-full md:w-auto">
              <button type="button" onclick="CapstoneTextbook.openShelf()"
                class="px-4 py-2 rounded-2xl bg-black/30 hover:bg-black/45 text-amber-100 border border-amber-300/50 font-extrabold text-xs sm:text-sm transition cursor-pointer">
                ← ${zh ? "返回其他教材" : "Quay về Giáo trình khác"}
              </button>
            </div>
          </div>
        </div>

        <!-- 5 单元目录卡片 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${(book.units || []).map(u => {
            if (u.unlocked) {
              const st = computeUnitProgress(u);
              return `
                <button type="button" onclick="CapstoneTextbook.openUnit('${esc(u.id)}')"
                  class="scroll-card rounded-3xl p-5 text-left border-2 border-sky-400 hover:border-lanternRed hover:scale-[1.01] transition cursor-pointer flex flex-col justify-between gap-4 shadow-md group">
                  <div class="space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="px-2.5 py-0.5 rounded-xl bg-[#1b4965] text-white text-xs font-black">第 ${u.number} 单元</span>
                      <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-extrabold">
                        🔓 ${zh ? "已开放" : "Đã mở"}
                      </span>
                    </div>
                    <div>
                      <div class="font-hanzi text-xl font-black text-inkCharcoal group-hover:text-lanternRed transition">${esc(u.titleZh)}</div>
                      <div class="text-xs font-extrabold text-sky-800 mt-0.5">${esc(u.titleVi)}</div>
                    </div>
                    <div class="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1 inline-block">
                      🏷️ ${esc(u.themeBadge)}
                    </div>
                    <p class="text-xs text-stone-600 leading-relaxed">${esc(zh ? u.summaryZh : u.summaryVi)}</p>
                    <div class="flex flex-wrap gap-1.5 pt-1 text-[10.5px] font-bold text-stone-700">
                      <span class="px-2 py-0.5 rounded-lg bg-sky-50 border border-sky-200">📖 课文精读</span>
                      <span class="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200">📝 生词记忆</span>
                      <span class="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200">✍️ 课后练习</span>
                      <span class="px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200">🎓 学以致用</span>
                    </div>
                  </div>
                  <div class="space-y-1.5 pt-3 border-t border-bambooLine/70">
                    <div class="flex items-center justify-between text-[11px] font-extrabold">
                      <span class="text-stone-600">${zh ? "本单元学习进度" : "Tiến độ học tập"}</span>
                      <span class="text-emerald-700">${st.pct}%</span>
                    </div>
                    <div class="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div class="h-full bg-gradient-to-r from-sky-600 to-emerald-500 rounded-full transition-all" style="width:${st.pct}%"></div>
                    </div>
                    <div class="text-right text-xs font-black text-lanternRed pt-1">${zh ? "进入本单元 →" : `Mở Đơn nguyên ${u.number} →`}</div>
                  </div>
                </button>
              `;
            }
            return `
              <div class="rounded-3xl p-5 text-left border-2 border-dashed border-stone-300 bg-stone-100/85 opacity-70 grayscale select-none flex flex-col justify-between gap-3">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-xl bg-stone-500 text-white text-xs font-black">第 ${u.number} 单元</span>
                    <span class="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[10px] font-black">🔒 ${zh ? "敬请期待" : "Sắp ra mắt"}</span>
                  </div>
                  <div class="font-hanzi text-lg font-black text-stone-600">${esc(u.titleZh)}</div>
                  <div class="text-xs font-bold text-stone-500">${esc(u.titleVi)}</div>
                  <p class="text-xs text-stone-500 leading-relaxed">${esc(zh ? u.summaryZh : u.summaryVi)}</p>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ==================== RENDER: LESSON TAB 1 — 课文精读 ====================
  function renderLessonReadingTab(lesson) {
    const zh = isZh();
    const fontCls = state.fontSize === "sm"
      ? "text-sm sm:text-base leading-8"
      : state.fontSize === "lg"
        ? "text-lg sm:text-xl leading-10"
        : "text-[15.5px] sm:text-[17px] leading-9";

    const gloss = state.activeGlossWord;
    const glossCardHtml = gloss ? (() => {
      const mKey = `${lesson.id}:${gloss.word}`;
      const isMast = Boolean(progress.masteredWords[mKey]);
      return `
        <div class="sticky top-2 z-20 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 to-sky-50 p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3 animate-fade-in">
          <div class="space-y-0.5 min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-hanzi text-xl font-black text-inkCharcoal">${esc(gloss.word)}</span>
              <span class="text-xs sm:text-sm font-extrabold text-sky-800">${esc(gloss.pinyin || "")}</span>
              ${gloss.pos ? `<span class="px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black">${esc(gloss.pos)}</span>` : ""}
              ${gloss.star ? `<span class="px-2 py-0.5 rounded-md bg-amber-200 text-amber-950 text-[10px] font-black">★ 高阶重点</span>` : ""}
            </div>
            <div class="text-xs sm:text-sm text-stone-700 leading-relaxed font-hanzi">${esc(gloss.def || "")}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-speak="${esc(gloss.word)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
              class="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer">🔊 ${zh ? "发音" : "Đọc"}</button>
            <button type="button" data-mkey="${esc(mKey)}" onclick="CapstoneTextbook.toggleMastered(this.dataset.mkey)"
              class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300"}">
              ${isMast ? "✓ 已掌握" : "+ 标记掌握"}
            </button>
            <button type="button" onclick="CapstoneTextbook.closeGloss()"
              class="w-7 h-7 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-black cursor-pointer">✕</button>
          </div>
        </div>
      `;
    })() : "";

    return `
      <div class="space-y-4">
        <!-- 课前思考（折叠式 + 自动保存笔记） -->
        <details class="rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4">
          <summary class="cursor-pointer font-extrabold text-sm text-sky-950 flex items-center justify-between select-none">
            <span>💭 课前思考 · ${zh ? "导入讨论（点击展开写下你的想法）" : "Suy ngẫm trước bài học (bấm mở ghi chú)"}</span>
            <span class="text-[11px] font-bold text-sky-700">${lesson.preReading.length} 题</span>
          </summary>
          <div class="mt-3 space-y-3">
            ${lesson.preReading.map((q, idx) => {
              const nKey = `${lesson.id}:pre:${idx}`;
              const val = progress.notes[nKey] || "";
              return `
                <div class="bg-white/90 rounded-xl p-3 border border-sky-200/80 space-y-1.5">
                  <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal">${idx + 1}. ${esc(q)}</div>
                  <textarea rows="2" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                    placeholder="${zh ? "写下你的思考笔记（自动保存）..." : "Ghi nhanh suy nghĩ của bạn (tự động lưu)..."}"
                    class="w-full px-3 py-1.5 rounded-lg border border-bambooLine bg-paperWarm/50 text-xs font-hanzi focus:outline-none focus:border-sky-500">${esc(val)}</textarea>
                </div>
              `;
            }).join("")}
          </div>
        </details>

        <!-- Khung phát Audio thống nhất cho toàn bài khóa (tự dùng file audio riêng khi có audioUrl, nếu chưa có thì dùng máy đọc TTS) -->
        ${(() => {
          const override = state.localAudioOverrides[lesson.id];
          const audioSrc = String((override && override.url) || lesson.audioUrl || "").trim();
          const isAdmin = typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin();
          return `
            <div class="rounded-2xl border-2 ${audioSrc ? "border-sky-300 bg-sky-50/75" : "border-bambooLine bg-white/95"} p-3.5 space-y-2.5 shadow-2xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-black text-[#13315c]">
                    ${audioSrc
                      ? `🎧 ${zh ? "课文音频（原声录音）" : "Âm thanh bài khóa (Bản thu riêng)"}`
                      : (isAdmin
                        ? `🔊 ${zh ? "课文朗读（当前语音合成 · 已预留原声音频位）" : "Nghe bài khóa (Giọng máy • Đã chừa sẵn vị trí gắn bản thu riêng)"}`
                        : `🔊 ${zh ? "课文朗读" : "Nghe đọc bài khóa"}`)}
                  </span>
                  ${override && override.name ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-[10px] font-bold text-sky-900">${esc(override.name)}</span>` : ""}
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                    ${[0.75, 0.92, 1.05, 1.2].map(r => `
                      <button type="button" onclick="CapstoneTextbook.setSpeechRate(${r})"
                        class="px-2 py-1 rounded-lg cursor-pointer transition ${state.speechRate === r ? "bg-sky-600 text-white" : "text-stone-600 hover:bg-white"}">${r}x</button>
                    `).join("")}
                  </div>
                  <button type="button" onclick="CapstoneTextbook.toggleHighlight()"
                    class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${state.highlightVocab ? "bg-amber-100 text-amber-950 border-amber-400" : "bg-stone-100 text-stone-600 border-stone-300"}">
                    ✨ ${zh ? (state.highlightVocab ? "生词高亮：开" : "生词高亮：关") : (state.highlightVocab ? "Tô từ mới: Bật" : "Tô từ mới: Tắt")}
                  </button>
                  <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                    ${[["sm", "A-"], ["md", "A"], ["lg", "A+"]].map(([sz, lb]) => `
                      <button type="button" onclick="CapstoneTextbook.setFontSize('${sz}')"
                        class="px-2 py-1 rounded-lg cursor-pointer ${state.fontSize === sz ? "bg-[#059669] text-white" : "text-stone-600 hover:bg-white"}">${lb}</button>
                    `).join("")}
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2.5">
                ${audioSrc ? `
                  <audio id="cap-lesson-audio" controls preload="metadata" src="${esc(audioSrc)}"
                    onloadedmetadata="this.playbackRate=${state.speechRate}"
                    class="flex-1 min-w-[220px] h-9"></audio>
                  ${state.readingFull
                    ? `<button type="button" onclick="CapstoneTextbook.stopReading()" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer">⏹ ${zh ? "停止机读" : "Dừng đọc máy"}</button>`
                    : `<button type="button" onclick="CapstoneTextbook.readFullLesson()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-paperWarm text-stone-700 border border-bambooLine text-xs font-extrabold cursor-pointer" title="${zh ? "备用机器朗读" : "Dự phòng giọng máy"}">🤖 ${zh ? "机器朗读" : "Giọng máy"}</button>`}
                ` : `
                  ${state.readingFull
                    ? `<button type="button" onclick="CapstoneTextbook.stopReading()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer">⏹ ${zh ? "停止朗读" : "Dừng đọc bài khóa"}</button>`
                    : `<button type="button" onclick="CapstoneTextbook.readFullLesson()" class="px-4 py-2 rounded-xl bg-[#1b4965] hover:bg-[#13315c] text-white text-xs font-black cursor-pointer shadow-xs">▶ ${zh ? "播放课文朗读" : "Nghe đọc toàn bài khóa"}</button>`}
                `}
                ${isAdmin ? `
                  <label class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold cursor-pointer transition inline-flex items-center gap-1" title="${zh ? "选择本地 MP3/M4A 音频直接试听；正式部署时请放入 audio/ 目录并在数据中填写 audioUrl" : "Chọn file MP3/M4A từ máy để nghe thử trực tiếp; để lưu cố định trên web, đặt file vào thư mục audio/ và điền vào trường audioUrl trong capstone_chinese_data.js"}">
                    <span>📎 ${zh ? "试听本地音频" : "Gắn thử file Audio"}</span>
                    <input type="file" accept="audio/*" class="hidden" data-lid="${esc(lesson.id)}" onchange="CapstoneTextbook.attachLocalAudio(this.dataset.lid, this)" />
                  </label>
                ` : ""}
              </div>
            </div>
          `;
        })()}

        ${glossCardHtml}

        <!-- 课文正文（整篇连贯排版 + 点词查义） -->
        <div class="scroll-card rounded-3xl p-5 sm:p-7 border-2 border-bambooLine space-y-5">
          <div class="border-b border-bambooLine pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs font-black text-sky-700">${esc(lesson.labelZh)}</span>
              <h3 class="font-hanzi text-xl sm:text-2xl font-black text-inkCharcoal">${esc(lesson.titleZh)}</h3>
              <div class="text-xs font-bold text-stone-500 mt-0.5">${esc(lesson.titleVi)} · ${esc(lesson.author)}</div>
            </div>
            <div class="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full font-bold">
              💡 ${zh ? "点击蓝色高亮生词可立即查义并听发音" : "Bấm vào từ tô xanh để tra nghĩa & nghe phát âm"}
            </div>
          </div>

          <div class="space-y-4 font-hanzi text-inkCharcoal ${fontCls}">
            ${lesson.paragraphs.map((p, idx) => {
              const isPlaying = state.readingFull && state.readingParaIdx === idx;
              return `<p class="indent-8 text-justify rounded-xl px-2.5 py-1 transition ${isPlaying ? "bg-amber-50 ring-1 ring-amber-300" : ""}">${highlightParagraphHtml(p, lesson)}</p>`;
            }).join("")}
          </div>
        </div>

        <!-- 文化与背景注释 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-sky-200 bg-sky-50/50 space-y-3">
          <h4 class="font-extrabold text-sm sm:text-base text-sky-950 flex items-center gap-2">
            <span>📌 注释 · ${zh ? "文化背景与专有名词" : "Chú thích văn hóa & thuật ngữ"}</span>
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${lesson.notes.map((n, idx) => `
              <div class="bg-white rounded-2xl p-3.5 border border-sky-200/80 space-y-1.5">
                <div class="font-hanzi font-black text-sm text-[#1b4965]">${idx + 1}. ${esc(n.title)}</div>
                <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed whitespace-pre-line">${esc(n.body)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: LESSON TAB 2 — 生词 & 3D 闪卡 ====================
  function getFilteredVocab(lesson) {
    const q = state.vocabSearch.trim().toLowerCase();
    return (lesson.vocab || []).filter(v => {
      const mKey = `${lesson.id}:${v.word}`;
      const isMast = Boolean(progress.masteredWords[mKey]);
      if (state.vocabFilter === "star" && !v.star) return false;
      if (state.vocabFilter === "mastered" && !isMast) return false;
      if (state.vocabFilter === "unmastered" && isMast) return false;
      if (q && !v.word.includes(q) && !v.pinyin.toLowerCase().includes(q) && !v.def.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function renderLessonVocabTab(lesson) {
    const zh = isZh();
    const allVocab = lesson.vocab || [];
    const mastCnt = allVocab.filter(v => progress.masteredWords[`${lesson.id}:${v.word}`]).length;
    const filtered = getFilteredVocab(lesson);

    let bodyHtml = "";
    if (state.vocabView === "flashcard") {
      if (filtered.length === 0) {
        bodyHtml = `<div class="p-8 text-center text-stone-500 text-sm font-bold">${zh ? "当前筛选条件下没有生词。" : "Không có từ nào khớp bộ lọc hiện tại."}</div>`;
      } else {
        const idx = ((state.flashIdx % filtered.length) + filtered.length) % filtered.length;
        const cur = filtered[idx];
        const mKey = `${lesson.id}:${cur.word}`;
        const isMast = Boolean(progress.masteredWords[mKey]);
        bodyHtml = `
          <div class="max-w-xl mx-auto space-y-4 py-2">
            <div class="flex items-center justify-between text-xs font-extrabold text-stone-600">
              <span>${zh ? `闪卡 ${idx + 1} / ${filtered.length}` : `Thẻ ${idx + 1} / ${filtered.length}`}</span>
              <span>${isMast ? "✅ 已掌握" : "📌 学习中"}</span>
            </div>
            <div onclick="CapstoneTextbook.flipFlashcard()"
              class="min-h-[240px] rounded-3xl border-2 ${state.flashFlipped ? "border-emerald-400 bg-gradient-to-br from-emerald-50 to-amber-50" : "border-sky-400 bg-gradient-to-br from-[#13315c] to-[#1b4965] text-white"} p-6 shadow-xl cursor-pointer flex flex-col items-center justify-center text-center gap-3 transition select-none">
              ${!state.flashFlipped ? `
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-bold">#${cur.no}</span>
                  ${cur.star ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">★ 拓展高阶词</span>` : ""}
                </div>
                <div class="font-hanzi text-4xl sm:text-5xl font-black tracking-wider">${esc(cur.word)}</div>
                <div class="text-xs text-sky-200 mt-2">👆 ${zh ? "点击翻转查看拼音与释义" : "Bấm vào thẻ để lật xem Pinyin & giải thích"}</div>
              ` : `
                <div class="font-hanzi text-3xl font-black text-inkCharcoal">${esc(cur.word)}</div>
                <div class="flex items-center gap-2">
                  <span class="text-base font-extrabold text-sky-800">${esc(cur.pinyin)}</span>
                  <span class="px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">${esc(cur.pos)}</span>
                </div>
                <div class="font-hanzi text-sm sm:text-base text-stone-800 leading-relaxed max-w-md">${esc(cur.def)}</div>
                <div class="text-[11px] text-stone-500 mt-1">👆 ${zh ? "再次点击翻回正面" : "Bấm lại để về mặt trước"}</div>
              `}
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onclick="CapstoneTextbook.stepFlash(-1)" class="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-extrabold cursor-pointer">← ${zh ? "上一个" : "Trước"}</button>
              <button type="button" data-speak="${esc(cur.word)}" onclick="CapstoneTextbook.speak(this.dataset.speak)" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer">🔊 ${zh ? "听发音" : "Nghe"}</button>
              <button type="button" data-mkey="${esc(mKey)}" onclick="CapstoneTextbook.toggleMastered(this.dataset.mkey)"
                class="px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300"}">
                ${isMast ? "✓ 已掌握" : "✅ 标记已掌握"}
              </button>
              <button type="button" onclick="CapstoneTextbook.stepFlash(1)" class="px-4 py-2 rounded-xl bg-[#1b4965] hover:bg-[#13315c] text-white text-xs font-extrabold cursor-pointer">${zh ? "下一个" : "Tiếp"} →</button>
            </div>
          </div>
        `;
      }
    } else {
      bodyHtml = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${filtered.map(v => {
            const mKey = `${lesson.id}:${v.word}`;
            const isMast = Boolean(progress.masteredWords[mKey]);
            return `
              <div class="rounded-2xl border p-3.5 transition flex items-start justify-between gap-3 ${isMast ? "bg-emerald-50/70 border-emerald-300" : "bg-white border-bambooLine hover:border-sky-400"}">
                <div class="space-y-1 min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-[11px] font-black text-stone-400">${v.no}.</span>
                    <span class="font-hanzi text-lg font-black text-inkCharcoal">${v.star ? '<span class="text-amber-500 mr-0.5">*</span>' : ""}${esc(v.word)}</span>
                    <span class="text-xs font-bold text-sky-800">${esc(v.pinyin)}</span>
                    ${v.pos ? `<span class="px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200 text-[10px] font-extrabold text-stone-700">${esc(v.pos)}</span>` : ""}
                  </div>
                  <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed">${esc(v.def)}</div>
                </div>
                <div class="flex flex-col gap-1.5 shrink-0">
                  <button type="button" data-speak="${esc(v.word)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
                    class="w-8 h-8 rounded-xl bg-sky-100 hover:bg-sky-600 text-sky-800 hover:text-white text-xs cursor-pointer transition" title="发音">🔊</button>
                  <button type="button" data-mkey="${esc(mKey)}" onclick="CapstoneTextbook.toggleMastered(this.dataset.mkey)"
                    class="w-8 h-8 rounded-xl text-xs font-black cursor-pointer transition border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-white hover:bg-emerald-50 text-stone-400 border-stone-200"}"
                    title="${isMast ? "已掌握" : "标记为已掌握"}">✓</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    return `
      <div class="scroll-card rounded-3xl p-4 sm:p-5 border-2 border-bambooLine space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2.5 border-b border-bambooLine pb-3">
          <div>
            <h3 class="font-extrabold text-base text-inkCharcoal">📝 生词表（共 ${allVocab.length} 词 · 已掌握 <span class="text-emerald-700">${mastCnt}</span> 词）</h3>
            <p class="text-[11px] text-stone-500">${zh ? "标 * 号为高阶核心拓展词，点击发音图标可听标准朗读" : "Từ có dấu * là từ mở rộng cao cấp • Bấm 🔊 để nghe phát âm hoặc chuyển sang chế độ Thẻ lật 3D"}</p>
          </div>
          <div class="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-extrabold">
            <button type="button" onclick="CapstoneTextbook.setVocabView('list')" class="px-3 py-1 rounded-lg cursor-pointer ${state.vocabView === "list" ? "bg-[#1b4965] text-white" : "text-stone-600"}">📋 ${zh ? "词汇表" : "Danh sách"}</button>
            <button type="button" onclick="CapstoneTextbook.setVocabView('flashcard')" class="px-3 py-1 rounded-lg cursor-pointer ${state.vocabView === "flashcard" ? "bg-lanternRed text-white" : "text-stone-600"}">🃏 ${zh ? "3D 闪卡" : "Thẻ 3D"}</button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <input type="text" value="${esc(state.vocabSearch)}" oninput="CapstoneTextbook.setVocabSearch(this.value)"
            placeholder="${zh ? "搜索生词、拼音或释义..." : "Tìm từ mới, Pinyin hoặc nghĩa..."}"
            class="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl border border-bambooLine bg-white text-xs focus:outline-none focus:border-sky-500" />
          <div class="flex flex-wrap gap-1 text-[11px] font-extrabold">
            ${[
              ["all", zh ? "全部" : "Tất cả"],
              ["star", "★ 重点词"],
              ["unmastered", zh ? "未掌握" : "Chưa thuộc"],
              ["mastered", zh ? "已掌握" : "Đã thuộc"]
            ].map(([k, lb]) => `
              <button type="button" onclick="CapstoneTextbook.setVocabFilter('${k}')"
                class="px-2.5 py-1 rounded-xl border cursor-pointer ${state.vocabFilter === k ? "bg-sky-600 text-white border-sky-600" : "bg-white text-stone-600 border-bambooLine hover:bg-paperWarm"}">${lb}</button>
            `).join("")}
          </div>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  // ==================== RENDER: LESSON TAB 3 — 句型 · 搭配 · 成语 ====================
  function renderLessonGrammarTab(lesson) {
    const zh = isZh();
    const showG = state.grammarFilter === "all" || state.grammarFilter === "grammar";
    const showC = state.grammarFilter === "all" || state.grammarFilter === "collocations";
    const showI = state.grammarFilter === "all" || state.grammarFilter === "idioms";

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap gap-1.5 text-xs font-extrabold">
          ${[
            ["all", zh ? "全部模块" : "Tất cả"],
            ["grammar", `📌 重点句型与词汇 (${(lesson.grammar || []).length})`],
            ["collocations", `🔗 词语搭配 (${(lesson.collocations || []).length})`],
            ["idioms", `🏮 成语 (${(lesson.idioms || []).length})`]
          ].map(([k, lb]) => `
            <button type="button" onclick="CapstoneTextbook.setGrammarFilter('${k}')"
              class="px-3 py-1.5 rounded-xl border cursor-pointer transition ${state.grammarFilter === k ? "bg-[#1b4965] text-white border-[#1b4965]" : "bg-white text-stone-700 border-bambooLine hover:bg-paperWarm"}">${lb}</button>
          `).join("")}
        </div>

        ${showG ? `
          <div class="space-y-3">
            <h3 class="font-extrabold text-base text-[#1b4965] px-1">📌 重点句型与词汇</h3>
            ${(lesson.grammar || []).map((g, idx) => {
              const nKey = `${lesson.id}:g:${idx}`;
              const userSent = progress.notes[nKey] || "";
              return `
                <div class="scroll-card rounded-2xl p-4 border-2 border-sky-200/90 space-y-2.5">
                  <div class="flex flex-wrap items-baseline justify-between gap-2">
                    <div class="font-hanzi text-base sm:text-lg font-black text-[#13315c]">${idx + 1}. ${esc(g.title)}</div>
                  </div>
                  <div class="text-xs sm:text-sm font-bold text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2 font-hanzi">${esc(g.explain)}</div>
                  <div class="space-y-1.5">
                    ${(g.examples || []).map((ex, eIdx) => `
                      <div class="flex items-start gap-2 text-xs sm:text-[13.5px] font-hanzi text-stone-800 leading-relaxed">
                        <button type="button" data-speak="${esc(ex)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
                          class="mt-0.5 px-1.5 py-0.5 rounded bg-sky-100 hover:bg-sky-600 text-sky-800 hover:text-white text-[10px] cursor-pointer shrink-0">🔊</button>
                        <span>（${eIdx + 1}）${esc(ex)}</span>
                      </div>
                    `).join("")}
                  </div>
                  <div class="pt-2 border-t border-dashed border-bambooLine">
                    <input type="text" value="${esc(userSent)}" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                      placeholder="✍️ ${zh ? `试着用“${g.title}”造一个句子（自动保存）...` : `Thử tự đặt 1 câu với “${g.title}” (tự động lưu)...`}"
                      class="w-full px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm/60 text-xs font-hanzi focus:outline-none focus:border-emerald-500" />
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}

        ${showC ? `
          <div class="space-y-3">
            <h3 class="font-extrabold text-base text-emerald-900 px-1">🔗 词语搭配</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${(lesson.collocations || []).map((c, idx) => `
                <div class="scroll-card rounded-2xl p-4 border-2 border-emerald-200/90 space-y-2.5">
                  <div class="font-hanzi text-base font-black text-emerald-900">${idx + 1}. ${esc(c.head)}</div>
                  <div class="flex flex-wrap gap-1.5">
                    ${(c.patterns || []).map(pt => `<span class="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-950 font-hanzi text-xs font-bold">${esc(pt)}</span>`).join("")}
                  </div>
                  <div class="space-y-1.5 pt-1">
                    ${(c.examples || []).map((ex, eIdx) => `
                      <div class="flex items-start gap-1.5 text-xs font-hanzi text-stone-700 leading-relaxed">
                        <button type="button" data-speak="${esc(ex)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
                          class="mt-0.5 px-1.5 py-0.5 rounded bg-emerald-100 hover:bg-emerald-600 text-emerald-800 hover:text-white text-[10px] cursor-pointer shrink-0">🔊</button>
                        <span>（${eIdx + 1}）${esc(ex)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        ${showI ? `
          <div class="space-y-3">
            <h3 class="font-extrabold text-base text-amber-900 px-1">🏮 成语和惯用语</h3>
            <div class="space-y-3">
              ${(lesson.idioms || []).map((id, idx) => `
                <div class="scroll-card rounded-2xl p-4 border-2 border-amber-300/90 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-baseline gap-2">
                      <span class="font-hanzi text-lg font-black text-inkCharcoal">${idx + 1}. ${id.star ? '<span class="text-amber-500">*</span>' : ""}${esc(id.word)}</span>
                      <span class="text-xs font-extrabold text-amber-800">${esc(id.pinyin)}</span>
                    </div>
                    <button type="button" data-speak="${esc(id.word)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
                      class="px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-300 text-amber-950 text-xs font-extrabold cursor-pointer">🔊 发音</button>
                  </div>
                  <div class="text-xs sm:text-sm font-bold text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-hanzi">${esc(id.explain)}</div>
                  <div class="space-y-1">
                    ${(id.examples || []).map((ex, eIdx) => `
                      <div class="flex items-start gap-2 text-xs sm:text-[13px] font-hanzi text-stone-700 leading-relaxed">
                        <button type="button" data-speak="${esc(ex)}" onclick="CapstoneTextbook.speak(this.dataset.speak)"
                          class="mt-0.5 px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-500 text-amber-900 hover:text-white text-[10px] cursor-pointer shrink-0">🔊</button>
                        <span>（${eIdx + 1}）${esc(ex)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== RENDER: LESSON TAB 4 — 课后练习 · 趁热打铁 ====================
  function renderClozeBlockHtml(clozeObj, clozeKey, headingTitle, zh) {
    const clozeAns = progress.answers[clozeKey] || {};
    const clozeGraded = Boolean(progress.graded[clozeKey]);
    let clozeCorrect = 0;
    if (clozeGraded) {
      clozeObj.answers.forEach((a, idx) => {
        if (clozeAns[idx] === a) clozeCorrect++;
      });
    }
    const clozeSegments = clozeObj.passage.split("___");
    const clozeHtml = clozeSegments.map((seg, idx) => {
      if (idx >= clozeObj.answers.length) return esc(seg);
      const val = clozeAns[idx] || "";
      const right = clozeObj.answers[idx];
      const cls = clozeGraded
        ? (val === right ? "border-emerald-500 bg-emerald-100 text-emerald-950" : "border-rose-500 bg-rose-100 text-rose-900")
        : "border-sky-400 bg-sky-50 text-sky-950";
      const opts = [`<option value="">（${idx + 1}）选择词语</option>`]
        .concat(clozeObj.bank.map(w => `<option value="${esc(w)}" ${val === w ? "selected" : ""}>${esc(w)}</option>`))
        .join("");
      const corrBadge = (clozeGraded && val !== right)
        ? `<span class="ml-1 text-[11px] font-black text-emerald-700">[✓ ${esc(right)}]</span>`
        : "";
      return `${esc(seg)}<select data-ekey="${esc(clozeKey)}" data-idx="${idx}" onchange="CapstoneTextbook.setExerciseAnswer(this.dataset.ekey, this.dataset.idx, this.value)"
        class="inline-block mx-1 px-2 py-0.5 rounded-lg border-2 font-hanzi text-xs sm:text-sm font-bold cursor-pointer focus:outline-none ${cls}">${opts}</select>${corrBadge}`;
    }).join("");

    return `
      <div class="scroll-card rounded-3xl p-5 border-2 border-indigo-200 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
          <h4 class="font-extrabold text-sm sm:text-base text-indigo-950">${esc(headingTitle)}</h4>
          ${clozeGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${clozeCorrect === clozeObj.answers.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${clozeCorrect} / ${clozeObj.answers.length}</span>` : ""}
        </div>
        <div class="flex flex-wrap gap-1.5 bg-indigo-50 p-3 rounded-2xl border border-indigo-200">
          <span class="text-[11px] font-extrabold text-indigo-800 mr-1 self-center">词库：</span>
          ${clozeObj.bank.map(w => `<span class="px-2.5 py-1 rounded-xl bg-white border border-indigo-300 font-hanzi text-xs sm:text-sm font-black text-inkCharcoal">${esc(w)}</span>`).join("")}
        </div>
        <div class="p-4 rounded-2xl bg-white border border-bambooLine font-hanzi text-sm sm:text-[15.5px] leading-10 text-inkCharcoal text-justify whitespace-pre-line indent-8">
          ${clozeHtml}
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-ekey="${esc(clozeKey)}" onclick="CapstoneTextbook.gradeExercise(this.dataset.ekey, 'cloze')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
          <button type="button" data-ekey="${esc(clozeKey)}" onclick="CapstoneTextbook.revealExercise(this.dataset.ekey, 'cloze')" class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold border border-amber-300 cursor-pointer">👀 ${zh ? "填入答案" : "Xem đáp án"}</button>
          <button type="button" data-ekey="${esc(clozeKey)}" onclick="CapstoneTextbook.resetExercise(this.dataset.ekey)" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
        </div>
      </div>
    `;
  }

  function renderLessonExerciseTab(lesson) {
    const zh = isZh();
    const ex = lesson.exercises;
    if (!ex) return "";

    // Part 1: Fill Words (supports single or multiple blanks per item)
    const fillKey = `${lesson.id}:fill`;
    const fillAns = progress.answers[fillKey] || {};
    const fillGraded = Boolean(progress.graded[fillKey]);
    let fillCorrect = 0;
    let fillTotalBlanks = 0;
    (ex.fillWords && ex.fillWords.items || []).forEach((it, idx) => {
      const expected = getFillAnswers(it);
      expected.forEach((right, bIdx) => {
        fillTotalBlanks++;
        const k = expected.length === 1 ? String(idx) : `${idx}_${bIdx}`;
        if (fillGraded && fillAns[k] === right) fillCorrect++;
      });
    });

    // Part 2: MCQ
    const mcqKey = `${lesson.id}:mcq`;
    const mcqAns = progress.answers[mcqKey] || {};
    const mcqGraded = Boolean(progress.graded[mcqKey]);
    let mcqCorrect = 0;
    if (mcqGraded) {
      (ex.mcq || []).forEach((it, idx) => {
        if (Number(mcqAns[idx]) === it.ans) mcqCorrect++;
      });
    }

    // Part 4: Cloze (0, 1, or N passages)
    const clozes = getLessonClozes(lesson);

    return `
      <div class="space-y-5">
        <!-- 一、用所给的词语填空 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-sky-200 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
            <h4 class="font-extrabold text-sm sm:text-base text-[#13315c]">${esc((ex.fillWords && ex.fillWords.title) || "一、用所给的词语填空")}</h4>
            ${fillGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${fillCorrect === fillTotalBlanks ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${fillCorrect} / ${fillTotalBlanks}</span>` : ""}
          </div>
          <div class="flex flex-wrap gap-1.5 bg-sky-50 p-3 rounded-2xl border border-sky-200">
            <span class="text-[11px] font-extrabold text-sky-800 mr-1 self-center">词库：</span>
            ${ex.fillWords.bank.map(w => `<span class="px-2.5 py-1 rounded-xl bg-white border border-sky-300 font-hanzi text-xs sm:text-sm font-black text-inkCharcoal shadow-2xs">${esc(w)}</span>`).join("")}
          </div>
          <div class="space-y-2.5">
            ${ex.fillWords.items.map((it, idx) => {
              const expected = getFillAnswers(it);
              const parts = it.q.split("___");
              let rendered = "";
              parts.forEach((seg, pIdx) => {
                rendered += esc(seg);
                if (pIdx < expected.length) {
                  const k = expected.length === 1 ? String(idx) : `${idx}_${pIdx}`;
                  const right = expected[pIdx];
                  const val = fillAns[k] || "";
                  const isRight = fillGraded && val === right;
                  const isWrong = fillGraded && val !== right;
                  const selCls = isRight ? "border-emerald-500 bg-emerald-100 text-emerald-950" : isWrong ? "border-rose-500 bg-rose-100 text-rose-900" : "border-sky-400 bg-white text-sky-950";
                  rendered += `<select data-ekey="${esc(fillKey)}" data-idx="${esc(k)}" onchange="CapstoneTextbook.setExerciseAnswer(this.dataset.ekey, this.dataset.idx, this.value)"
                    class="inline-block mx-1 px-2 py-0.5 rounded-lg border-2 font-hanzi text-xs sm:text-sm font-bold cursor-pointer focus:outline-none ${selCls}">
                    <option value="">请选择...</option>
                    ${ex.fillWords.bank.map(w => `<option value="${esc(w)}" ${val === w ? "selected" : ""}>${esc(w)}</option>`).join("")}
                  </select>`;
                  if (isWrong) {
                    rendered += `<span class="ml-1 text-xs font-black text-emerald-700">[✓ ${esc(right)}]</span>`;
                  }
                }
              });
              return `
                <div class="p-3 rounded-xl bg-paperWarm/60 border border-bambooLine/70 font-hanzi text-sm leading-relaxed">
                  <span class="font-bold text-stone-500 mr-1">${idx + 1}.</span>
                  ${rendered}
                </div>
              `;
            }).join("")}
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-ekey="${esc(fillKey)}" onclick="CapstoneTextbook.gradeExercise(this.dataset.ekey, 'fill')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
            <button type="button" data-ekey="${esc(fillKey)}" onclick="CapstoneTextbook.revealExercise(this.dataset.ekey, 'fill')" class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold border border-amber-300 cursor-pointer">👀 ${zh ? "填入答案" : "Xem đáp án"}</button>
            <button type="button" data-ekey="${esc(fillKey)}" onclick="CapstoneTextbook.resetExercise(this.dataset.ekey)" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
          </div>
        </div>

        <!-- 二、单项选择 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-emerald-200 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
            <h4 class="font-extrabold text-sm sm:text-base text-emerald-950">${esc(ex.mcqTitle || "二、单项选择")}</h4>
            ${mcqGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${mcqCorrect === ex.mcq.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${mcqCorrect} / ${ex.mcq.length}</span>` : ""}
          </div>
          <div class="space-y-3.5">
            ${ex.mcq.map((it, idx) => {
              const chosen = mcqAns[idx] !== undefined ? Number(mcqAns[idx]) : -1;
              const letters = ["A", "B", "C", "D"];
              return `
                <div class="p-3.5 rounded-2xl bg-white border border-bambooLine space-y-2.5">
                  <div class="font-hanzi text-sm font-bold text-inkCharcoal leading-relaxed">${idx + 1}. ${esc(it.q)}</div>
                  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    ${it.options.map((opt, oIdx) => {
                      let cls = "bg-paperWarm/60 hover:bg-sky-50 border-bambooLine text-inkCharcoal";
                      if (!mcqGraded && chosen === oIdx) cls = "bg-sky-600 text-white border-sky-700 shadow-xs";
                      if (mcqGraded) {
                        if (oIdx === it.ans) cls = "bg-emerald-600 text-white border-emerald-700 font-black";
                        else if (chosen === oIdx) cls = "bg-rose-500 text-white border-rose-600";
                      }
                      return `
                        <button type="button" data-ekey="${esc(mcqKey)}" data-idx="${idx}" data-val="${oIdx}"
                          onclick="CapstoneTextbook.setExerciseAnswer(this.dataset.ekey, Number(this.dataset.idx), Number(this.dataset.val))"
                          class="px-3 py-2 rounded-xl border-2 text-left font-hanzi text-xs sm:text-sm font-bold cursor-pointer transition ${cls}">
                          ${letters[oIdx]}. ${esc(opt)}
                        </button>
                      `;
                    }).join("")}
                  </div>
                  ${mcqGraded ? `<div class="text-xs font-hanzi text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">💡 <b>解析：</b>${esc(it.explain)}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-ekey="${esc(mcqKey)}" onclick="CapstoneTextbook.gradeExercise(this.dataset.ekey, 'mcq')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
            <button type="button" data-ekey="${esc(mcqKey)}" onclick="CapstoneTextbook.resetExercise(this.dataset.ekey)" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
          </div>
        </div>

        <!-- 三、用所给的词语和句型回答问题 / 句子释义 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-amber-200 space-y-4">
          <div class="border-b border-bambooLine pb-2.5">
            <h4 class="font-extrabold text-sm sm:text-base text-amber-950">${esc(ex.qaTitle || "三、用所给的词语和句型回答问题")}</h4>
            <p class="text-[11px] text-stone-500">${zh ? "输入你的回答后可自动检测关键词，也可展开参考答案对照学习" : "Nhập câu trả lời — hệ thống tự lưu và hỗ trợ kiểm tra từ khóa cùng đáp án tham khảo"}</p>
          </div>
          <div class="space-y-3">
            ${(ex.qa || []).map((item, idx) => {
              const nKey = `${lesson.id}:qa:${idx}`;
              const val = progress.notes[nKey] || "";
              const hasReq = Boolean(item.required && Array.isArray(item.keywords) && item.keywords.length > 0);
              const hitAll = hasReq ? item.keywords.every(kw => val.includes(kw)) : Boolean(val.trim());
              return `
                <div class="p-3.5 rounded-2xl bg-white border border-bambooLine space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="font-hanzi text-sm font-bold text-inkCharcoal leading-relaxed">${idx + 1}. ${esc(item.q)}</div>
                    ${item.required ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-hanzi text-xs font-black">指定：${esc(item.required)}</span>` : ""}
                  </div>
                  <textarea rows="2" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value, true)"
                    placeholder="${item.required ? `请用“${esc(item.required)}”写出你的回答...` : "请写出你的理解或回答（自动保存）..."}"
                    class="w-full px-3 py-2 rounded-xl border border-bambooLine bg-paperWarm/50 text-xs sm:text-sm font-hanzi focus:outline-none focus:border-amber-500">${esc(val)}</textarea>
                  <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span class="font-bold ${val.trim() ? (hitAll ? "text-emerald-700" : "text-amber-700") : "text-stone-400"}">
                      ${!val.trim()
                        ? "自动保存中…"
                        : hasReq
                          ? (hitAll ? `✅ 已准确使用指定词语（${esc(item.keywords.join(" / "))}）` : `⚠️ 尚未检测到全部关键词：${esc(item.keywords.join("、"))}`)
                          : "✅ 已记录回答，可展开参考答案对照"}
                    </span>
                    <details class="inline">
                      <summary class="cursor-pointer font-extrabold text-sky-700 hover:underline select-none">💡 查看参考答案</summary>
                      <div class="mt-1.5 p-2.5 rounded-xl bg-sky-50 border border-sky-200 font-hanzi text-xs text-sky-950 leading-relaxed">${esc(item.sample)}</div>
                    </details>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <!-- 四、语篇选词填空（支持 0、1 或多篇） -->
        ${clozes.map((cl, cIdx) => {
          const ck = clozes.length === 1 ? `${lesson.id}:cloze` : `${lesson.id}:cloze:${cIdx}`;
          const title = cl.title || (clozes.length === 1 ? "四、语篇综合选词填空" : `四、语篇综合选词填空（${cIdx + 1}）`);
          return renderClozeBlockHtml(cl, ck, title, zh);
        }).join("")}
      </div>
    `;
  }

  // ==================== RENDER: 单元综合实践 · 学以致用 ====================
  function renderRecorderBox(recKey, label) {
    const rec = state.recorders[recKey];
    const isRec = Boolean(rec && rec.recording);
    const url = rec && rec.url ? rec.url : "";
    return `
      <div class="rounded-2xl bg-rose-50/80 border border-rose-200 p-3 flex flex-wrap items-center justify-between gap-2">
        <div class="text-xs font-extrabold text-rose-900">🎙️ ${esc(label)}</div>
        <div class="flex flex-wrap items-center gap-2">
          ${isRec
            ? `<button type="button" data-rkey="${esc(recKey)}" onclick="CapstoneTextbook.stopRecord(this.dataset.rkey)" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black animate-pulse cursor-pointer">⏹ 停止录音</button>`
            : `<button type="button" data-rkey="${esc(recKey)}" onclick="CapstoneTextbook.startRecord(this.dataset.rkey)" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer">● 开始录音演练</button>`}
          ${url ? `<audio controls src="${esc(url)}" class="h-8 max-w-[220px]"></audio>` : ""}
        </div>
      </div>
    `;
  }

  function renderRefLinksHtml(links) {
    if (!Array.isArray(links) || !links.length) return "";
    const valid = links.filter(lk => safeExternalUrl(lk.url));
    if (!valid.length) return "";
    return `
      <div class="flex flex-wrap gap-2 pt-1">
        ${valid.map(lk => `
          <a href="${esc(safeExternalUrl(lk.url))}" target="_blank" rel="noopener noreferrer"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-bold text-sky-800 transition">
            🔗 ${esc(lk.label || "参考资料")}
          </a>
        `).join("")}
      </div>
    `;
  }

  function renderUnitPracticeView(unit) {
    const up = unit.unitPractice;
    if (!up) return "";
    const zh = isZh();

    const subTabs = getUnitPracticeTabs(up);
    if (!subTabs.length) return "";
    const activeTab = subTabs.some(([k]) => k === state.practiceTab) ? state.practiceTab : subTabs[0][0];

    let panelHtml = "";
    if (activeTab === "newsReports") {
      panelHtml = `
        <div class="space-y-4">
          ${up.newsReports.map(nr => {
            const nKey = `${unit.id}:news:${nr.id}`;
            const val = progress.notes[nKey] || "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-cyan-200 space-y-3">
                <h4 class="font-hanzi text-lg font-black text-[#13315c]">${esc(nr.title)}</h4>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(nr.intro)}</p>
                ${renderRefLinksHtml(nr.links)}
                ${Array.isArray(nr.points) && nr.points.length ? `
                  <div class="rounded-2xl bg-cyan-50 border border-cyan-200 p-3.5 space-y-1.5">
                    <div class="text-xs font-black text-cyan-950">📋 报告要点参考：</div>
                    ${nr.points.map((pt, i) => `<div class="font-hanzi text-xs sm:text-[13px] text-cyan-950">（${i + 1}）${esc(pt)}</div>`).join("")}
                  </div>
                ` : ""}
                <textarea rows="4" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                  placeholder="✍️ 在此整理你的新闻播报提纲与核心词表（自动保存）..."
                  class="w-full px-3.5 py-2.5 rounded-2xl border border-bambooLine bg-white text-xs sm:text-sm font-hanzi focus:outline-none focus:border-cyan-500">${esc(val)}</textarea>
                ${renderRecorderBox(`cap_${unit.id}_${nr.id}`, "新闻报告口头播报录音")}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "investigations") {
      panelHtml = `
        <div class="space-y-4">
          ${up.investigations.map(rep => {
            const nKey = `${unit.id}:inv:${rep.id}`;
            const val = progress.notes[nKey] || "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-sky-200 space-y-3">
                <h4 class="font-hanzi text-lg font-black text-[#13315c]">${esc(rep.title)}</h4>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(rep.intro)}</p>
                ${renderRefLinksHtml(rep.links)}
                ${Array.isArray(rep.questions) && rep.questions.length ? `
                  <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1.5">
                    <div class="text-xs font-black text-sky-900">📋 调研/采访问题参考：</div>
                    ${rep.questions.map((q, i) => `<div class="font-hanzi text-xs sm:text-[13px] text-sky-950">（${i + 1}）${esc(q)}</div>`).join("")}
                  </div>
                ` : ""}
                ${Array.isArray(rep.checklist) && rep.checklist.length ? `
                  <div class="rounded-2xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2">
                    <div class="text-xs font-black text-amber-950">☑️ 互动问卷自测表（点击“是 / 否”记录结果）：</div>
                    <div class="space-y-1.5">
                      ${rep.checklist.map((item, cIdx) => {
                        const cKey = `${unit.id}:chk:${rep.id}:${cIdx}`;
                        const ans = progress.notes[cKey] || "";
                        return `
                          <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-amber-200/80">
                            <span class="font-hanzi text-xs text-stone-800 flex-1 min-w-[200px]">${cIdx + 1}. ${esc(item)}</span>
                            <div class="flex items-center gap-1.5 shrink-0">
                              <button type="button" data-nkey="${esc(cKey)}" onclick="CapstoneTextbook.saveNote(this.dataset.nkey, 'yes', true)"
                                class="px-2.5 py-0.5 rounded-lg text-[11px] font-black border cursor-pointer ${ans === 'yes' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-stone-50 text-stone-600 border-stone-200'}">是</button>
                              <button type="button" data-nkey="${esc(cKey)}" onclick="CapstoneTextbook.saveNote(this.dataset.nkey, 'no', true)"
                                class="px-2.5 py-0.5 rounded-lg text-[11px] font-black border cursor-pointer ${ans === 'no' ? 'bg-rose-600 text-white border-rose-700' : 'bg-stone-50 text-stone-600 border-stone-200'}">否</button>
                            </div>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  </div>
                ` : ""}
                <textarea rows="4" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                  placeholder="✍️ 在此整理你的调研记录与汇报提纲（自动保存）..."
                  class="w-full px-3.5 py-2.5 rounded-2xl border border-bambooLine bg-white text-xs sm:text-sm font-hanzi focus:outline-none focus:border-sky-500">${esc(val)}</textarea>
                ${renderRecorderBox(`cap_${unit.id}_${rep.id}`, "口头汇报演练录音")}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "discussions") {
      panelHtml = `
        <div class="space-y-4">
          ${up.discussions.map(d => {
            const nKey = `${unit.id}:disc:${d.id}`;
            const val = progress.notes[nKey] || "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-emerald-200 space-y-3">
                <h4 class="font-hanzi text-lg font-black text-emerald-950">${esc(d.title)}</h4>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(d.body)}</p>
                ${renderRefLinksHtml(d.links)}
                ${Array.isArray(d.numberedItems) && d.numberedItems.length ? `
                  <div class="rounded-2xl bg-sky-50/90 border border-sky-200 p-3.5 space-y-1.5">
                    ${d.numberedItems.map((it, i) => `<div class="font-hanzi text-xs sm:text-[13px] text-sky-950 leading-relaxed">（${i + 1}）${esc(it)}</div>`).join("")}
                  </div>
                ` : ""}
                ${Array.isArray(d.comments) && d.comments.length ? `
                  <div class="rounded-2xl bg-amber-50/90 border border-amber-200 p-3.5 space-y-2">
                    <div class="text-xs font-black text-amber-950">💬 网友跟帖 / 各方观点：</div>
                    ${d.comments.map(cm => `
                      <div class="bg-white rounded-xl p-2.5 border border-amber-200/80 text-xs font-hanzi text-stone-700 leading-relaxed">
                        <b class="text-amber-900">${esc(cm.user)}：</b>${esc(cm.text)}
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
                ${Array.isArray(d.prompts) && d.prompts.length ? `
                  <div class="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                    ${d.prompts.map(pr => `<div class="font-hanzi text-xs sm:text-sm font-bold text-emerald-950">• ${esc(pr)}</div>`).join("")}
                  </div>
                ` : ""}
                <textarea rows="3" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                  placeholder="✍️ 写下你的观点、排序理由或精彩留言（自动保存）..."
                  class="w-full px-3.5 py-2.5 rounded-2xl border border-bambooLine bg-white text-xs sm:text-sm font-hanzi focus:outline-none focus:border-emerald-500">${esc(val)}</textarea>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "suggestions") {
      panelHtml = `
        <div class="space-y-4">
          ${up.suggestions.map(sg => {
            const nKey = `${unit.id}:sug:${sg.id}`;
            const val = progress.notes[nKey] || "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-teal-200 space-y-3">
                <h4 class="font-hanzi text-lg font-black text-teal-950">${esc(sg.title)}</h4>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(sg.body)}</p>
                ${renderRefLinksHtml(sg.links)}
                ${Array.isArray(sg.prompts) && sg.prompts.length ? `
                  <div class="rounded-2xl bg-teal-50 border border-teal-200 p-3 space-y-1">
                    ${sg.prompts.map(pr => `<div class="font-hanzi text-xs sm:text-sm font-bold text-teal-950">• ${esc(pr)}</div>`).join("")}
                  </div>
                ` : ""}
                <textarea rows="4" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                  placeholder="✍️ 写下你的解决方案、活动策划或深度评论（自动保存）..."
                  class="w-full px-3.5 py-2.5 rounded-2xl border border-bambooLine bg-white text-xs sm:text-sm font-hanzi focus:outline-none focus:border-teal-500">${esc(val)}</textarea>
                ${renderRecorderBox(`cap_${unit.id}_${sg.id}`, "方案陈述录音演练")}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "debates") {
      const mm = String(Math.floor(state.debateTimerLeft / 60)).padStart(2, "0");
      const ss = String(state.debateTimerLeft % 60).padStart(2, "0");
      panelHtml = `
        <div class="space-y-4">
          <!-- 辩论计时器 -->
          <div class="rounded-2xl bg-gradient-to-r from-slate-900 to-[#13315c] text-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="text-2xl">⏱️</span>
              <div>
                <div class="text-xs font-bold text-sky-200">课堂辩论演练计时器</div>
                <div id="cap-debate-clock" class="font-mono text-2xl font-black text-amber-300">${mm}:${ss}</div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
              ${[60, 120, 180].map(sec => `
                <button type="button" onclick="CapstoneTextbook.setDebateTimer(${sec})"
                  class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${state.debateTimerSec === sec ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/10 text-white border-white/25 hover:bg-white/20"}">${sec / 60} 分钟</button>
              `).join("")}
              <button type="button" onclick="CapstoneTextbook.toggleDebateTimer()"
                class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer">${state.debateTimerId ? "⏸ 暂停" : "▶ 开始"}</button>
              <button type="button" onclick="CapstoneTextbook.resetDebateTimer()"
                class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer">↺ 重置</button>
            </div>
          </div>

          ${up.debates.map(deb => {
            const sideKey = `${unit.id}:debside:${deb.id}`;
            const argKey = `${unit.id}:debarg:${deb.id}`;
            const chosenSide = progress.notes[sideKey] || "pro";
            const argText = progress.notes[argKey] || "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-amber-300 space-y-3">
                <h4 class="font-hanzi text-lg font-black text-inkCharcoal">${esc(deb.title)}</h4>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(deb.context)}</p>
                ${renderRefLinksHtml(deb.links)}
                ${Array.isArray(deb.motions) && deb.motions.length ? `
                  <div class="rounded-2xl bg-amber-50 border border-amber-200 p-3 space-y-1">
                    <div class="text-xs font-black text-amber-950">🎯 可选辩题：</div>
                    ${deb.motions.map((m, i) => `<div class="font-hanzi text-xs sm:text-sm font-bold text-amber-950">${i + 1}. ${esc(m)}</div>`).join("")}
                  </div>
                ` : ""}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button type="button" data-nkey="${esc(sideKey)}" onclick="CapstoneTextbook.saveNote(this.dataset.nkey, 'pro', true)"
                    class="p-3 rounded-2xl border-2 text-left text-xs font-extrabold cursor-pointer transition ${chosenSide === "pro" ? "bg-emerald-600 text-white border-emerald-700 shadow" : "bg-emerald-50 text-emerald-900 border-emerald-200"}">
                    👍 ${esc(deb.pro)}
                  </button>
                  <button type="button" data-nkey="${esc(sideKey)}" onclick="CapstoneTextbook.saveNote(this.dataset.nkey, 'con', true)"
                    class="p-3 rounded-2xl border-2 text-left text-xs font-extrabold cursor-pointer transition ${chosenSide === "con" ? "bg-rose-600 text-white border-rose-700 shadow" : "bg-rose-50 text-rose-900 border-rose-200"}">
                    👎 ${esc(deb.con)}
                  </button>
                </div>
                <textarea rows="3" data-nkey="${esc(argKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                  placeholder="✍️ 请站在你选择的立场，列出 2–3 条核心论点与反驳预案..."
                  class="w-full px-3.5 py-2.5 rounded-2xl border border-bambooLine bg-white text-xs sm:text-sm font-hanzi focus:outline-none focus:border-amber-500">${esc(argText)}</textarea>
                ${renderRecorderBox(`cap_${unit.id}_${deb.id}`, "一辩立论 / 自由辩论录音")}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "writings") {
      panelHtml = `
        <div class="space-y-5">
          ${up.writings.map(w => {
            const nKey = `${unit.id}:writing:${w.id}`;
            const val = progress.notes[nKey] || "";
            const cnt = countChineseChars(val);
            const hasMin = Number(w.minChars) > 0;
            const targetOk = hasMin && cnt >= w.minChars && (!w.maxChars || cnt <= w.maxChars);
            const targetLbl = hasMin ? (w.maxChars ? `${w.minChars}–${w.maxChars} 字` : `不少于 ${w.minChars} 字`) : "自由篇幅";
            const modelClozeKey = w.modelCloze ? `${unit.id}:wcloze:${w.id}` : "";
            return `
              <div class="scroll-card rounded-3xl p-5 border-2 border-indigo-200 space-y-3.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h4 class="font-hanzi text-lg font-black text-indigo-950">${esc(w.title)}</h4>
                  <span class="px-3 py-0.5 rounded-full text-xs font-black ${targetOk ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-indigo-50 text-indigo-800 border border-indigo-200"}">
                    字数：<span id="cap-wcnt-${esc(w.id)}">${cnt}</span> / ${targetLbl}
                  </span>
                </div>
                <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">${esc(w.prompt)}</p>

                ${Array.isArray(w.guidingQuestions) && w.guidingQuestions.length ? `
                  <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1">
                    <div class="text-xs font-black text-sky-900">💡 动笔前思考问题：</div>
                    ${w.guidingQuestions.map((gq, i) => `<div class="font-hanzi text-xs text-sky-950">（${i + 1}）${esc(gq)}</div>`).join("")}
                  </div>
                ` : ""}

                ${Array.isArray(w.compareTemplates) && w.compareTemplates.length ? `
                  <div class="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-3">
                    <div class="text-xs font-black text-amber-950">🧰 ${esc(w.templateTitle || "常用写作结构与句型库（点击任一句型可一键插入下方作文框）")}：</div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      ${w.compareTemplates.map(sec => `
                        <div class="bg-white rounded-xl p-3 border border-amber-200 space-y-1.5">
                          <div class="text-[11px] font-black text-amber-900">${esc(sec.section)}</div>
                          <div class="flex flex-wrap gap-1.5">
                            ${sec.items.map(tpl => `
                              <button type="button" data-wid="${esc(w.id)}" data-nkey="${esc(nKey)}" data-tpl="${esc(tpl)}"
                                onclick="CapstoneTextbook.insertTemplate(this.dataset.wid, this.dataset.nkey, this.dataset.tpl)"
                                class="text-left px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-200 border border-amber-200 font-hanzi text-[11.5px] text-inkCharcoal cursor-pointer transition">
                                + ${esc(tpl)}
                              </button>
                            `).join("")}
                          </div>
                        </div>
                      `).join("")}
                    </div>
                  </div>
                ` : ""}

                ${w.modelCloze ? renderClozeBlockHtml(w.modelCloze, modelClozeKey, w.modelCloze.title || "📝 范文填空热身练习", zh) : ""}

                ${Array.isArray(w.modelEssayParagraphs) && w.modelEssayParagraphs.length ? `
                  <details class="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4" ${w.modelEssayOpen ? "open" : ""}>
                    <summary class="cursor-pointer font-extrabold text-xs sm:text-sm text-emerald-950 select-none flex items-center justify-between">
                      <span>📄 ${esc(w.modelEssaySummary || `展开阅读材料：${w.modelEssayTitle || "范文"}`)}</span>
                    </summary>
                    <div class="mt-3 space-y-2.5 font-hanzi text-xs sm:text-sm text-stone-800 leading-8 bg-white rounded-xl p-4 border border-emerald-200">
                      ${w.modelEssayParagraphs.map(mp => `<p class="indent-7 text-justify">${esc(mp)}</p>`).join("")}
                    </div>
                  </details>
                ` : ""}

                <textarea id="cap-wbox-${esc(w.id)}" rows="7" data-wid="${esc(w.id)}" data-nkey="${esc(nKey)}"
                  oninput="CapstoneTextbook.onWritingInput(this.dataset.wid, this.dataset.nkey, this.value)"
                  placeholder="✍️ 请在此撰写你的中文作文（自动实时统计字数并保存在本地）..."
                  class="w-full px-4 py-3 rounded-2xl border-2 border-bambooLine bg-white text-sm font-hanzi leading-8 focus:outline-none focus:border-indigo-500">${esc(val)}</textarea>
                <div class="flex flex-wrap justify-end gap-2">
                  <button type="button" data-wid="${esc(w.id)}" onclick="CapstoneTextbook.copyWriting(this.dataset.wid)"
                    class="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-extrabold cursor-pointer">📋 复制作文</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (activeTab === "presentation" && up.presentationTask) {
      const pt = up.presentationTask;
      panelHtml = `
        <div class="scroll-card rounded-3xl p-5 border-2 border-rose-200 space-y-4">
          <div>
            <h4 class="font-hanzi text-lg font-black text-rose-950">${esc(pt.title)}</h4>
            <p class="font-hanzi text-xs sm:text-sm text-stone-700 leading-relaxed mt-1 whitespace-pre-line">${esc(pt.desc)}</p>
          </div>
          <div class="space-y-2.5">
            ${(pt.outlinePrompts || []).map((op, i) => {
              const nKey = `${unit.id}:pres:${i}`;
              const val = progress.notes[nKey] || "";
              return `
                <div class="p-3 rounded-2xl bg-white border border-bambooLine space-y-1.5">
                  <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal">第 ${i + 1} 部分 · ${esc(op)}</div>
                  <textarea rows="2" data-nkey="${esc(nKey)}" oninput="CapstoneTextbook.saveNote(this.dataset.nkey, this.value)"
                    placeholder="✍️ 撰写本部分宣讲/脚本提纲（自动保存）..."
                    class="w-full px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm/50 text-xs font-hanzi focus:outline-none focus:border-rose-400">${esc(val)}</textarea>
                </div>
              `;
            }).join("")}
          </div>
          ${renderRecorderBox(`cap_${unit.id}_pres`, pt.recorderLabel || "口头宣讲/旁白录音演练")}
        </div>
      `;
    }

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap gap-1.5 text-xs font-extrabold">
          ${subTabs.map(([k, lb]) => `
            <button type="button" onclick="CapstoneTextbook.setPracticeTab('${k}')"
              class="px-3.5 py-2 rounded-2xl border-2 cursor-pointer transition ${activeTab === k ? "bg-[#1b4965] text-white border-[#1b4965] shadow" : "bg-white text-stone-700 border-bambooLine hover:bg-paperWarm"}">${lb}</button>
          `).join("")}
        </div>
        ${panelHtml}
      </div>
    `;
  }

  // ==================== RENDER: UNIT WORKSPACE ====================
  function renderUnitWorkspace() {
    const unit = getActiveUnit();
    if (!unit) return renderUnitsOverview();
    const zh = isZh();
    const st = computeUnitProgress(unit);
    const isUnitPractice = state.sectionKey === "unit_practice";
    const lesson = isUnitPractice ? null : getActiveLesson();

    return `
      <div class="space-y-4 font-sans" data-keep-vi="true">
        <!-- 单元顶部导航栏 -->
        <div class="rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-[#13315c] via-[#1b4965] to-[#0f3d3e] text-white p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="CapstoneTextbook.backToUnits()"
                class="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-amber-100 text-[11px] font-extrabold cursor-pointer">
                ← ${zh ? "返回单元目录" : "Về mục lục Đơn nguyên"}
              </button>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">顶石中文 · 第 ${unit.number} 单元</span>
            </div>
            <h2 class="font-hanzi text-xl sm:text-2xl font-black text-amber-100">${esc(unit.titleZh)}</h2>
            <div class="text-xs text-sky-100/90">${esc(unit.themeBadge)}</div>
          </div>
          <div class="flex flex-col items-end gap-1.5 min-w-[170px]">
            <div class="text-[11px] font-extrabold text-amber-200">
              ${zh ? `本单元进度：${st.pct}%` : `Tiến độ Đơn nguyên: ${st.pct}%`}
            </div>
            <div class="w-44 h-2 rounded-full bg-black/30 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full transition-all" style="width:${st.pct}%"></div>
            </div>
          </div>
        </div>

        <!-- 3 篇课文 + 1 单元综合实践 一级切换栏 -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2">
          ${(unit.lessons || []).map(l => {
            const on = state.sectionKey === l.id;
            return `
              <button type="button" onclick="CapstoneTextbook.selectSection('${esc(l.id)}')"
                class="p-3 rounded-2xl border-2 text-left cursor-pointer transition ${on ? "bg-[#1b4965] text-white border-amber-300 shadow-md" : "bg-white/95 hover:bg-paperWarm text-inkCharcoal border-bambooLine"}">
                <div class="text-[10.5px] font-black ${on ? "text-amber-200" : "text-sky-700"}">📖 ${esc(l.labelZh)}</div>
                <div class="font-hanzi text-xs sm:text-sm font-black leading-snug mt-0.5 line-clamp-2">${esc(l.titleZh)}</div>
              </button>
            `;
          }).join("")}
          <button type="button" onclick="CapstoneTextbook.selectSection('unit_practice')"
            class="p-3 rounded-2xl border-2 text-left cursor-pointer transition ${isUnitPractice ? "bg-lanternRed text-white border-amber-300 shadow-md" : "bg-white/95 hover:bg-amber-50 text-inkCharcoal border-amber-300/80"}">
            <div class="text-[10.5px] font-black ${isUnitPractice ? "text-amber-200" : "text-lanternRed"}">🎓 单元综合实践</div>
            <div class="font-hanzi text-xs sm:text-sm font-black leading-snug mt-0.5">学以致用 · 调研/辩论/写作</div>
          </button>
        </div>

        ${isUnitPractice ? renderUnitPracticeView(unit) : `
          <!-- 课文内 4 大立体学习标签 -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white/90 p-2 rounded-2xl border border-bambooLine shadow-2xs">
            ${[
              ["read", "📖 课文精读"],
              ["vocab", `📝 生词 & 闪卡 (${(lesson.vocab || []).length})`],
              ["grammar", "📐 句型 · 搭配 · 成语"],
              ["exercise", "✍️ 趁热打铁 · 练习"]
            ].map(([k, lb]) => `
              <button type="button" onclick="CapstoneTextbook.setLessonTab('${k}')"
                class="py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition ${state.lessonTab === k ? "bg-[#059669] text-white shadow" : "text-stone-700 hover:bg-paperWarm"}">${lb}</button>
            `).join("")}
          </div>

          ${state.lessonTab === "read" ? renderLessonReadingTab(lesson)
            : state.lessonTab === "vocab" ? renderLessonVocabTab(lesson)
            : state.lessonTab === "grammar" ? renderLessonGrammarTab(lesson)
            : renderLessonExerciseTab(lesson)}
        `}
      </div>
    `;
  }

  function render() {
    window.__activeCapstoneSubApp = "capstone";
    const root = document.getElementById("capstone-textbook-root");
    if (!root) return;
    if (state.viewMode === "unit") root.innerHTML = renderUnitWorkspace();
    else if (state.viewMode === "units") root.innerHTML = renderUnitsOverview();
    else root.innerHTML = renderBooksShelf();
  }

  // ==================== PUBLIC CONTROLLER ACTIONS ====================
  const api = {
    init() {
      render();
    },
    openShelf() {
      stopTts();
      state.viewMode = "books";
      state.activeGlossWord = null;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openBook() {
      stopTts();
      state.viewMode = "units";
      state.activeGlossWord = null;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openUnit(unitId) {
      stopTts();
      state.unitId = unitId || "unit1";
      state.viewMode = "unit";
      state.activeGlossWord = null;
      const u = getActiveUnit();
      if (u && Array.isArray(u.lessons) && u.lessons.length > 0 && !u.lessons.some(l => l.id === state.sectionKey) && state.sectionKey !== "unit_practice") {
        state.sectionKey = u.lessons[0].id;
      }
      if (u && u.unitPractice) {
        const tabs = getUnitPracticeTabs(u.unitPractice);
        if (tabs.length && !tabs.some(([k]) => k === state.practiceTab)) {
          state.practiceTab = tabs[0][0];
        }
      }
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    backToUnits() {
      stopTts();
      state.viewMode = "units";
      state.activeGlossWord = null;
      render();
    },
    selectSection(key) {
      stopTts();
      state.sectionKey = key;
      state.lessonTab = "read";
      state.activeGlossWord = null;
      state.flashIdx = 0;
      state.flashFlipped = false;
      state.vocabSearch = "";
      render();
    },
    setLessonTab(tab) {
      stopTts();
      state.lessonTab = tab;
      state.activeGlossWord = null;
      render();
    },
    setPracticeTab(tab) {
      state.practiceTab = tab;
      render();
    },
    setVocabView(v) {
      state.vocabView = v;
      state.flashFlipped = false;
      render();
    },
    setVocabFilter(f) {
      state.vocabFilter = f;
      state.flashIdx = 0;
      state.flashFlipped = false;
      render();
    },
    setVocabSearch(q) {
      state.vocabSearch = String(q || "");
      state.flashIdx = 0;
      render();
    },
    flipFlashcard() {
      state.flashFlipped = !state.flashFlipped;
      render();
    },
    stepFlash(delta) {
      state.flashIdx += delta;
      state.flashFlipped = false;
      render();
    },
    setGrammarFilter(f) {
      state.grammarFilter = f;
      render();
    },
    toggleHighlight() {
      state.highlightVocab = !state.highlightVocab;
      if (!state.highlightVocab) state.activeGlossWord = null;
      render();
    },
    setFontSize(sz) {
      state.fontSize = sz;
      render();
    },
    setSpeechRate(r) {
      state.speechRate = Number(r) || 0.92;
      const aud = document.getElementById("cap-lesson-audio");
      if (aud) aud.playbackRate = state.speechRate;
      render();
    },
    attachLocalAudio(lessonId, inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file || !lessonId) return;
      stopTts();
      if (state.localAudioOverrides[lessonId] && state.localAudioOverrides[lessonId].url) {
        try { URL.revokeObjectURL(state.localAudioOverrides[lessonId].url); } catch (e) {}
      }
      state.localAudioOverrides[lessonId] = {
        url: URL.createObjectURL(file),
        name: file.name
      };
      if (typeof window.showToast === "function") {
        window.showToast(`🎧 Đã gắn audio nghe thử: ${file.name}`, "lantern");
      }
      render();
    },
    speak(text) {
      speakText(text, state.speechRate);
    },
    readParagraph(idx) {
      const lesson = getActiveLesson();
      if (!lesson || !lesson.paragraphs[idx]) return;
      stopTts();
      state.readingParaIdx = idx;
      render();
      speakText(lesson.paragraphs[idx], state.speechRate, () => {
        if (state.readingParaIdx === idx && !state.readingFull) {
          state.readingParaIdx = -1;
          render();
        }
      });
    },
    readFullLesson() {
      const lesson = getActiveLesson();
      if (!lesson || !Array.isArray(lesson.paragraphs)) return;
      stopTts();
      state.readingFull = true;
      const playAt = (i) => {
        if (!state.readingFull || i >= lesson.paragraphs.length) {
          state.readingFull = false;
          state.readingParaIdx = -1;
          render();
          return;
        }
        state.readingParaIdx = i;
        render();
        speakText(lesson.paragraphs[i], state.speechRate, () => {
          if (state.readingFull) playAt(i + 1);
        });
      };
      playAt(0);
    },
    stopReading() {
      stopTts();
      render();
    },
    showWordGloss(word) {
      const lesson = getActiveLesson();
      if (!lesson) return;
      let found = (lesson.vocab || []).find(v => v.word === word);
      if (!found) {
        const idm = (lesson.idioms || []).find(i => i.word === word);
        if (idm) found = { word: idm.word, pinyin: idm.pinyin, pos: "成语", def: idm.explain, star: idm.star };
      }
      if (found) {
        state.activeGlossWord = found;
        render();
        speakText(found.word, state.speechRate);
      }
    },
    closeGloss() {
      state.activeGlossWord = null;
      render();
    },
    toggleMastered(mKey) {
      if (!mKey) return;
      if (progress.masteredWords[mKey]) delete progress.masteredWords[mKey];
      else progress.masteredWords[mKey] = true;
      saveProgressLocal();
      render();
    },
    saveNote(nKey, val, shouldRerender = false) {
      progress.notes[nKey] = String(val || "");
      saveProgressLocal();
      if (shouldRerender) render();
    },
    setExerciseAnswer(eKey, idx, val) {
      if (!progress.answers[eKey]) progress.answers[eKey] = {};
      progress.answers[eKey][idx] = val;
      if (progress.graded[eKey]) delete progress.graded[eKey];
      saveProgressLocal();
      render();
    },
    gradeExercise(eKey, type) {
      const unit = getActiveUnit();
      const lesson = getActiveLesson();
      const ans = progress.answers[eKey] || {};
      let ok = 0;
      let tot = 0;
      let xpLabel = `顶石中文 · ${lesson ? lesson.labelZh : (unit ? unit.titleZh : "")}`;

      if (type === "fill" && lesson && lesson.exercises && lesson.exercises.fillWords) {
        lesson.exercises.fillWords.items.forEach((it, i) => {
          const expected = getFillAnswers(it);
          expected.forEach((right, bIdx) => {
            tot++;
            const k = expected.length === 1 ? String(i) : `${i}_${bIdx}`;
            if (ans[k] === right) ok++;
          });
        });
      } else if (type === "mcq" && lesson && lesson.exercises && Array.isArray(lesson.exercises.mcq)) {
        tot = lesson.exercises.mcq.length;
        lesson.exercises.mcq.forEach((it, i) => { if (Number(ans[i]) === it.ans) ok++; });
      } else if (type === "cloze") {
        let targetCloze = null;
        if (String(eKey).includes(":wcloze:") && unit && unit.unitPractice && Array.isArray(unit.unitPractice.writings)) {
          const wid = String(eKey).split(":wcloze:")[1];
          const wObj = unit.unitPractice.writings.find(w => w.id === wid);
          targetCloze = wObj && wObj.modelCloze ? wObj.modelCloze : null;
          xpLabel = `顶石中文 · ${unit.titleZh}`;
        } else if (lesson) {
          const clozes = getLessonClozes(lesson);
          const m = String(eKey).match(/:cloze:(\d+)$/);
          const cIdx = m ? Number(m[1]) : 0;
          targetCloze = clozes[cIdx] || null;
        }
        if (targetCloze && Array.isArray(targetCloze.answers)) {
          tot = targetCloze.answers.length;
          targetCloze.answers.forEach((a, i) => { if (ans[i] === a) ok++; });
        }
      }
      if (tot === 0) return;
      progress.graded[eKey] = true;
      saveProgressLocal();
      if (ok / tot >= 0.7) {
        awardExerciseXpOnce(eKey, 20, xpLabel);
      }
      if (typeof window.showToast === "function") {
        window.showToast(`📝 批改完成：${ok} / ${tot} 正确！`, ok === tot ? "lantern" : "gold");
      }
      render();
    },
    revealExercise(eKey, type) {
      const unit = getActiveUnit();
      const lesson = getActiveLesson();
      const map = {};
      if (type === "fill" && lesson && lesson.exercises && lesson.exercises.fillWords) {
        lesson.exercises.fillWords.items.forEach((it, i) => {
          const expected = getFillAnswers(it);
          expected.forEach((right, bIdx) => {
            const k = expected.length === 1 ? String(i) : `${i}_${bIdx}`;
            map[k] = right;
          });
        });
      } else if (type === "cloze") {
        let targetCloze = null;
        if (String(eKey).includes(":wcloze:") && unit && unit.unitPractice && Array.isArray(unit.unitPractice.writings)) {
          const wid = String(eKey).split(":wcloze:")[1];
          const wObj = unit.unitPractice.writings.find(w => w.id === wid);
          targetCloze = wObj && wObj.modelCloze ? wObj.modelCloze : null;
        } else if (lesson) {
          const clozes = getLessonClozes(lesson);
          const m = String(eKey).match(/:cloze:(\d+)$/);
          const cIdx = m ? Number(m[1]) : 0;
          targetCloze = clozes[cIdx] || null;
        }
        if (targetCloze && Array.isArray(targetCloze.answers)) {
          targetCloze.answers.forEach((a, i) => { map[i] = a; });
        }
      }
      progress.answers[eKey] = map;
      progress.graded[eKey] = true;
      saveProgressLocal();
      render();
    },
    resetExercise(eKey) {
      delete progress.answers[eKey];
      delete progress.graded[eKey];
      saveProgressLocal();
      render();
    },
    onWritingInput(wId, nKey, val) {
      progress.notes[nKey] = String(val || "");
      saveProgressLocal();
      const cntEl = document.getElementById(`cap-wcnt-${wId}`);
      if (cntEl) cntEl.textContent = String(countChineseChars(val));
    },
    insertTemplate(wId, nKey, tpl) {
      const cur = progress.notes[nKey] || "";
      const next = cur ? (cur.endsWith("\n") ? cur + tpl : cur + "\n" + tpl) : tpl;
      progress.notes[nKey] = next;
      saveProgressLocal();
      const box = document.getElementById(`cap-wbox-${wId}`);
      if (box) {
        box.value = next;
        box.focus();
      }
      const cntEl = document.getElementById(`cap-wcnt-${wId}`);
      if (cntEl) cntEl.textContent = String(countChineseChars(next));
    },
    copyWriting(wId) {
      const box = document.getElementById(`cap-wbox-${wId}`);
      if (!box || !box.value.trim()) return;
      navigator.clipboard?.writeText(box.value);
      if (typeof window.showToast === "function") window.showToast("📋 已复制中文作文内容！", "lantern");
    },
    setDebateTimer(sec) {
      if (state.debateTimerId) { clearInterval(state.debateTimerId); state.debateTimerId = null; }
      state.debateTimerSec = sec;
      state.debateTimerLeft = sec;
      render();
    },
    toggleDebateTimer() {
      if (state.debateTimerId) {
        clearInterval(state.debateTimerId);
        state.debateTimerId = null;
        render();
        return;
      }
      if (state.debateTimerLeft <= 0) state.debateTimerLeft = state.debateTimerSec;
      state.debateTimerId = setInterval(() => {
        state.debateTimerLeft--;
        const el = document.getElementById("cap-debate-clock");
        if (el) {
          const mm = String(Math.floor(Math.max(0, state.debateTimerLeft) / 60)).padStart(2, "0");
          const ss = String(Math.max(0, state.debateTimerLeft) % 60).padStart(2, "0");
          el.textContent = `${mm}:${ss}`;
        }
        if (state.debateTimerLeft <= 0) {
          clearInterval(state.debateTimerId);
          state.debateTimerId = null;
          if (typeof window.showToast === "function") window.showToast("⏰ 辩论发言时间到！", "gold");
          render();
        }
      }, 1000);
      render();
    },
    resetDebateTimer() {
      if (state.debateTimerId) { clearInterval(state.debateTimerId); state.debateTimerId = null; }
      state.debateTimerLeft = state.debateTimerSec;
      render();
    },
    async startRecord(recKey) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (typeof window.showToast === "function") window.showToast("⚠️ 当前浏览器不支持麦克风录音。", "gold");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const mr = new MediaRecorder(stream);
        mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
          if (state.recorders[recKey] && state.recorders[recKey].url) {
            try { URL.revokeObjectURL(state.recorders[recKey].url); } catch (e) {}
          }
          state.recorders[recKey] = { recording: false, url: URL.createObjectURL(blob) };
          render();
        };
        mr.start();
        state.recorders[recKey] = { mr, recording: true, url: (state.recorders[recKey] && state.recorders[recKey].url) || "" };
        render();
      } catch (err) {
        if (typeof window.showToast === "function") window.showToast("⚠️ 无法访问麦克风，请检查浏览器权限。", "gold");
      }
    },
    openFourClassics() {
      if (window.FourClassicsApp && typeof window.FourClassicsApp.openShelf === "function") {
        window.FourClassicsApp.openShelf();
        return;
      }
      const s = document.createElement("script");
      s.src = "./four_classics_app.js?v=20261231";
      s.onload = () => {
        if (window.FourClassicsApp && typeof window.FourClassicsApp.openShelf === "function") {
          window.FourClassicsApp.openShelf();
        } else if (typeof window.showToast === "function") {
          window.showToast("⚠️ Không thể khởi tạo 四大名著 — hãy thử tải lại trang (Ctrl/Cmd + Shift + R).", "gold");
        }
      };
      s.onerror = () => {
        if (typeof window.showToast === "function") {
          window.showToast("⚠️ Thiếu tệp four_classics_app.js ở thư mục gốc trên GitHub.", "gold");
        }
      };
      document.head.appendChild(s);
    },
    rerender() {
      render();
    },
    stopRecord(recKey) {
      const rec = state.recorders[recKey];
      if (rec && rec.mr && rec.recording) {
        try { rec.mr.stop(); } catch (e) {}
      }
    }
  };

  window.CapstoneTextbook = api;
})();
