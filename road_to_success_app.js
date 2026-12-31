// ==================== 《成功之路》高阶系列教材交互引擎 ====================
(function () {
  const STORAGE_KEY = "yaoguang_rts_state_v1";

  const state = {
    viewMode: "series", // "series" (8 篇总览) | "volume" (单册学习工作台)
    volumeId: "rts_chenggong1",
    lessonId: "cg1_l1",
    lessonTab: "read", // "background" | "read" | "vocab" | "words" | "grammar" | "writing"
    vocabView: "list", // "list" | "flashcard"
    vocabFilter: "all", // "all" | "star" | "unmastered" | "mastered"
    vocabSearch: "",
    flashIdx: 0,
    flashFlipped: false,
    highlightVocab: true,
    fontSize: "md",
    speechRate: 0.92,
    readingFull: false,
    readingParaIdx: -1,
    activeGlossWord: null,
    localAudioOverrides: {},
    bgTimerSec: 480,
    bgTimerLeft: 480,
    bgTimerId: null,
    recorders: {}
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

  function getSeries() {
    return window.ROAD_TO_SUCCESS_BOOK || { stages: [] };
  }

  function getVolumeData(volId) {
    const map = window.RTS_VOLUMES || {};
    return map[volId] || null;
  }

  function getActiveVolume() {
    return getVolumeData(state.volumeId);
  }

  function getActiveLesson() {
    const vol = getActiveVolume();
    if (!vol || !Array.isArray(vol.lessons)) return null;
    return vol.lessons.find(l => l.id === state.lessonId) || vol.lessons[0] || null;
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

  function countChineseChars(str) {
    const matches = String(str || "").match(/[\u4e00-\u9fff0-9A-Za-z]/g);
    return matches ? matches.length : 0;
  }

  function awardXpOnce(key, pts, label) {
    if (progress.xpAwarded[key]) return;
    progress.xpAwarded[key] = true;
    saveProgressLocal();
    if (typeof window.addXP === "function") {
      window.addXP(pts, label);
    } else if (typeof window.showToast === "function") {
      window.showToast(`🎉 +${pts} XP · ${label}`, "lantern");
    }
  }

  function computeVolumeProgress(volId) {
    const vol = getVolumeData(volId);
    if (!vol || !Array.isArray(vol.lessons) || !vol.lessons.length) return { pct: 0 };
    let totalVocab = 0;
    let mastered = 0;
    let exTotal = 0;
    let exDone = 0;
    vol.lessons.forEach(l => {
      (l.vocab || []).forEach(v => {
        totalVocab++;
        if (progress.masteredWords[`${l.id}:${v.word}`]) mastered++;
      });
      if (l.background && Array.isArray(l.background.tfQuestions) && l.background.tfQuestions.length) {
        exTotal++;
        if (progress.graded[`${l.id}:bgtf`]) exDone++;
      }
      if (l.background && Array.isArray(l.background.mcq) && l.background.mcq.length) {
        exTotal++;
        if (progress.graded[`${l.id}:bgmcq`]) exDone++;
      }
      if (l.wordPractice && Array.isArray(l.wordPractice.synonymQuiz) && l.wordPractice.synonymQuiz.length) {
        exTotal++;
        if (progress.graded[`${l.id}:syn`]) exDone++;
      }
      if (l.grammarSection && Array.isArray(l.grammarSection.quiz) && l.grammarSection.quiz.length) {
        exTotal++;
        if (progress.graded[`${l.id}:gram`]) exDone++;
      }
    });
    const vw = totalVocab ? (mastered / totalVocab) * 50 : 0;
    const ew = exTotal ? (exDone / exTotal) * 50 : 0;
    return { pct: Math.min(100, Math.round(vw + ew)) };
  }

  function computeSeriesProgress() {
    const vols = window.RTS_VOLUMES || {};
    const ids = Object.keys(vols);
    if (!ids.length) return { pct: 0 };
    const sum = ids.reduce((acc, id) => acc + computeVolumeProgress(id).pct, 0);
    return { pct: Math.round(sum / ids.length) };
  }

  function highlightParagraphHtml(paraText, lesson) {
    if (!state.highlightVocab) return esc(paraText);
    const terms = [];
    const lookup = {};
    (lesson.vocab || []).forEach(v => {
      if (v.word && v.word.length >= 2 && !lookup[v.word]) {
        lookup[v.word] = v;
        terms.push(v.word);
      }
    });
    terms.sort((a, b) => b.length - a.length);
    if (!terms.length) return esc(paraText);
    const escapedRe = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const re = new RegExp(`(${escapedRe})`, "g");
    return String(paraText || "").split(re).map(seg => {
      if (lookup[seg]) {
        const isMast = Boolean(progress.masteredWords[`${lesson.id}:${seg}`]);
        const isActive = state.activeGlossWord && state.activeGlossWord.word === seg;
        const cls = isActive
          ? "bg-amber-300 text-slate-950 border-b-2 border-lanternRed"
          : isMast
            ? "bg-emerald-100/80 text-emerald-950 border-b border-dashed border-emerald-500 hover:bg-emerald-200"
            : "bg-sky-100/85 text-sky-950 border-b-2 border-sky-400/80 hover:bg-amber-200";
        return `<button type="button" data-rts-gloss="${esc(seg)}" onclick="RoadToSuccessApp.showWordGloss(this.dataset.rtsGloss)" class="inline px-0.5 rounded cursor-pointer transition font-semibold ${cls}" title="点击查看词义与读音">${esc(seg)}</button>`;
      }
      return esc(seg);
    }).join("");
  }

  function renderRecorderBox(recKey, label) {
    const rec = state.recorders[recKey];
    const isRec = Boolean(rec && rec.recording);
    const url = rec && rec.url ? rec.url : "";
    return `
      <div class="rounded-2xl bg-rose-50/80 border border-rose-200 p-3 flex flex-wrap items-center justify-between gap-2">
        <div class="text-xs font-extrabold text-rose-900">🎙️ ${esc(label)}</div>
        <div class="flex flex-wrap items-center gap-2">
          ${isRec
            ? `<button type="button" data-rkey="${esc(recKey)}" onclick="RoadToSuccessApp.stopRecord(this.dataset.rkey)" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black animate-pulse cursor-pointer">⏹ 停止录音</button>`
            : `<button type="button" data-rkey="${esc(recKey)}" onclick="RoadToSuccessApp.startRecord(this.dataset.rkey)" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer">● 开始录音演练</button>`}
          ${url ? `<audio controls src="${esc(url)}" class="h-8 max-w-[220px]"></audio>` : ""}
        </div>
      </div>
    `;
  }

  // ==================== RENDER: SERIES OVERVIEW (8 篇阶梯架构) ====================
  function renderSeriesOverview() {
    const series = getSeries();
    const zh = isZh();
    const tiers = [
      { key: "elementary", titleZh: "初级汉语", titleVi: "Sơ cấp", badgeCls: "bg-emerald-700 text-white" },
      { key: "intermediate", titleZh: "中级汉语", titleVi: "Trung cấp", badgeCls: "bg-sky-700 text-white" },
      { key: "advanced", titleZh: "高级汉语", titleVi: "Cao cấp", badgeCls: "bg-amber-700 text-white" }
    ];

    return `
      <div class="space-y-5 font-sans" data-keep-vi="true">
        <div class="relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#2d1b4e] via-[#1b4965] to-[#0f3d3e] text-white p-5 sm:p-7 shadow-xl">
          <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">HSK 7–9</span>
                <span class="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-sky-100 text-[11px] font-bold">${esc(series.publisher || "北京语言大学出版社")}</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight flex flex-wrap items-baseline gap-2.5">
                <span class="font-hanzi text-amber-200">${esc(series.titleZh || "成功之路")}</span>
                <span class="text-base sm:text-lg font-bold text-sky-100">${esc(series.subtitleZh || "进阶式对外汉语系列教材")}</span>
              </h2>
              <p class="text-xs sm:text-[13px] text-sky-50/90 leading-relaxed pt-1">
                ${zh
                  ? "按由浅入深的阶梯式水平序列分篇编排，涵盖背景阅读、课文精读、生词记忆、词语辨析、语法修辞与表达写作。"
                  : "Hệ thống giáo trình biên soạn theo lộ trình tăng tiến nhiều bậc, gồm đọc hiểu nền, bài khóa tinh đọc, từ mới, biện biệt từ đồng nghĩa, ngữ pháp – tu từ và luyện viết."}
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

        <!-- 8 篇按初级 / 中级 / 高级分层展示 -->
        <div class="space-y-6">
          ${tiers.map(tier => {
            const tierStages = (series.stages || []).filter(s => s.tier === tier.key);
            if (!tierStages.length) return "";
            return `
              <div class="space-y-3">
                <div class="flex items-center gap-2.5 px-1">
                  <span class="px-3 py-1 rounded-xl text-xs font-black ${tier.badgeCls}">${esc(tier.titleZh)}</span>
                  <span class="text-xs font-extrabold text-stone-600">${esc(tier.titleVi)}</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  ${tierStages.map(st => `
                    <div class="scroll-card rounded-3xl p-4 sm:p-5 border-2 ${st.volumes.some(v => v.unlocked) ? "border-amber-400 shadow-md" : "border-stone-300/90 bg-stone-50/90"} space-y-3">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-hanzi text-lg font-black ${st.volumes.some(v => v.unlocked) ? "text-inkCharcoal" : "text-stone-500"}">${esc(st.nameZh)}</span>
                            <span class="text-xs font-bold text-stone-500">${esc(st.nameVi)}</span>
                          </div>
                          <div class="text-[11px] text-stone-500 mt-0.5">${esc(zh ? st.descZh : st.descVi)}</div>
                        </div>
                        <span class="px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${st.volumes.some(v => v.unlocked) ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-stone-200 text-stone-600"}">
                          ${st.volumes.some(v => v.unlocked) ? (zh ? "已开放" : "Đã mở") : (zh ? "待补充" : "Chưa có")}
                        </span>
                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        ${st.volumes.map(vol => {
                          if (vol.unlocked && getVolumeData(vol.id)) {
                            const vp = computeVolumeProgress(vol.id);
                            return `
                              <button type="button" onclick="RoadToSuccessApp.openVolume('${esc(vol.id)}')"
                                class="rounded-2xl p-3 text-left border-2 border-sky-400 bg-white hover:border-lanternRed hover:bg-sky-50/40 transition cursor-pointer flex flex-col justify-between gap-2 shadow-xs group">
                                <div class="flex items-center justify-between gap-1.5">
                                  <span class="font-hanzi text-sm font-black text-inkCharcoal group-hover:text-lanternRed">${esc(vol.labelZh)}</span>
                                  <span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black">🔓</span>
                                </div>
                                <div class="space-y-1">
                                  <div class="flex items-center justify-between text-[10px] font-extrabold text-stone-500">
                                    <span>${zh ? "进度" : "Tiến độ"}</span>
                                    <span class="text-emerald-700">${vp.pct}%</span>
                                  </div>
                                  <div class="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                                    <div class="h-full bg-gradient-to-r from-sky-600 to-emerald-500 rounded-full" style="width:${vp.pct}%"></div>
                                  </div>
                                </div>
                              </button>
                            `;
                          }
                          const isPending = vol.status === "pending";
                          return `
                            <div aria-disabled="true"
                              class="rounded-2xl p-3 text-left border border-dashed border-stone-300 bg-stone-100/90 opacity-70 grayscale select-none flex items-center justify-between gap-2">
                              <span class="font-hanzi text-xs sm:text-sm font-bold text-stone-500">${esc(vol.labelZh)}</span>
                              <span class="px-2 py-0.5 rounded-md bg-stone-200 text-stone-600 text-[10px] font-black shrink-0">
                                ${isPending ? (zh ? "整理中" : "Đang cập nhật") : (zh ? "暂缺" : "Chưa có")}
                              </span>
                            </div>
                          `;
                        }).join("")}
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ==================== TAB 1: 背景阅读与练习 ====================
  function renderBackgroundTab(lesson) {
    const zh = isZh();
    const bg = lesson.background;
    if (!bg) return `<div class="p-6 text-center text-stone-500 text-sm">本课暂无背景阅读内容。</div>`;

    const mm = String(Math.floor(state.bgTimerLeft / 60)).padStart(2, "0");
    const ss = String(state.bgTimerLeft % 60).padStart(2, "0");

    // True/False block
    const tfKey = `${lesson.id}:bgtf`;
    const tfAns = progress.answers[tfKey] || {};
    const tfGraded = Boolean(progress.graded[tfKey]);
    let tfOk = 0;
    if (tfGraded && Array.isArray(bg.tfQuestions)) {
      bg.tfQuestions.forEach((q, i) => { if (tfAns[i] === q.ans) tfOk++; });
    }

    // MCQ block
    const mcqKey = `${lesson.id}:bgmcq`;
    const mcqAns = progress.answers[mcqKey] || {};
    const mcqGraded = Boolean(progress.graded[mcqKey]);
    let mcqOk = 0;
    if (mcqGraded && Array.isArray(bg.mcq)) {
      bg.mcq.forEach((q, i) => { if (Number(mcqAns[i]) === q.ans) mcqOk++; });
    }

    return `
      <div class="space-y-5">
        <!-- 限时阅读计时栏 -->
        <div class="rounded-2xl bg-gradient-to-r from-[#13315c] to-[#1b4965] text-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3">
            <span class="text-2xl">⏱️</span>
            <div>
              <div class="text-xs font-bold text-sky-200">${zh ? "背景阅读限时训练" : "Đồng hồ luyện đọc hiểu nền"}</div>
              <div id="rts-bg-clock" class="font-mono text-2xl font-black text-amber-300">${mm}:${ss}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            ${[300, 480, 600].map(sec => `
              <button type="button" onclick="RoadToSuccessApp.setBgTimer(${sec})"
                class="px-2.5 py-1.5 rounded-xl border cursor-pointer ${state.bgTimerSec === sec ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/10 text-white border-white/25 hover:bg-white/20"}">${sec / 60} 分钟</button>
            `).join("")}
            <button type="button" onclick="RoadToSuccessApp.toggleBgTimer()"
              class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer">${state.bgTimerId ? "⏸ 暂停" : "▶ 开始"}</button>
            <button type="button" onclick="RoadToSuccessApp.resetBgTimer()"
              class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer">↺ 重置</button>
          </div>
        </div>

        <!-- 背景短文列表（每篇均预留独立音频位 audioUrl） -->
        ${(bg.passages || []).map((p, idx) => {
          const pKey = `${lesson.id}:bg:${idx}`;
          const ov = state.localAudioOverrides[pKey];
          const pAudioSrc = String((ov && ov.url) || p.audioUrl || "").trim();
          const isAdmin = typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin();
          const fullText = (p.paragraphs || []).join(" ");
          return `
            <div class="scroll-card rounded-3xl p-5 sm:p-6 border-2 border-sky-200 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
                <div>
                  <span class="text-[11px] font-black text-sky-700">${esc(p.tag || `背景阅读（${idx + 1}）`)}</span>
                  <h4 class="font-hanzi text-lg font-black text-inkCharcoal">${esc(p.title)}</h4>
                  ${p.meta ? `<div class="text-xs text-stone-500">${esc(p.meta)}</div>` : ""}
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <button type="button" data-speak="${esc(fullText)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                    class="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-600 text-sky-900 hover:text-white text-xs font-extrabold cursor-pointer transition">🔊 ${zh ? "机器朗读" : "Nghe giọng máy"}</button>
                  ${isAdmin ? `
                    <label class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold cursor-pointer transition inline-flex items-center gap-1">
                      <span>📎 ${zh ? "试听音频" : "Gắn thử Audio"}</span>
                      <input type="file" accept="audio/*" class="hidden" data-lid="${esc(pKey)}" onchange="RoadToSuccessApp.attachLocalAudio(this.dataset.lid, this)" />
                    </label>
                  ` : ""}
                </div>
              </div>
              ${pAudioSrc ? `
                <div class="rounded-2xl bg-sky-50 border border-sky-200 p-2.5 flex flex-wrap items-center gap-2">
                  <span class="text-[11px] font-black text-sky-900">🎧 ${zh ? "原声录音" : "Bản thu âm"}</span>
                  <audio controls preload="metadata" src="${esc(pAudioSrc)}" onloadedmetadata="this.playbackRate=${state.speechRate}" class="flex-1 min-w-[200px] h-8"></audio>
                </div>
              ` : ""}
              <div class="space-y-2.5 font-hanzi text-sm sm:text-[15.5px] leading-8 text-stone-800 text-justify">
                ${(p.paragraphs || []).map(para => `<p class="indent-8">${esc(para)}</p>`).join("")}
              </div>
              ${Array.isArray(p.questions) && p.questions.length ? `
                <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2 mt-2">
                  <div class="text-xs font-black text-sky-950">💬 简答思考：</div>
                  ${p.questions.map((q, qIdx) => {
                    const nKey = `${lesson.id}:bgq:${idx}:${qIdx}`;
                    const val = progress.notes[nKey] || "";
                    return `
                      <div class="space-y-1">
                        <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal">${qIdx + 1}. ${esc(q)}</div>
                        <input type="text" value="${esc(val)}" data-nkey="${esc(nKey)}" oninput="RoadToSuccessApp.saveNote(this.dataset.nkey, this.value)"
                          placeholder="✍️ 写下你的理解（自动保存）..."
                          class="w-full px-3 py-1.5 rounded-xl border border-sky-200 bg-white text-xs font-hanzi focus:outline-none focus:border-sky-500" />
                      </div>
                    `;
                  }).join("")}
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}

        <!-- 判断正误 -->
        ${Array.isArray(bg.tfQuestions) && bg.tfQuestions.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-emerald-200 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
              <h4 class="font-extrabold text-sm sm:text-base text-emerald-950">一、判断正误（✓ / ✕）</h4>
              ${tfGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${tfOk === bg.tfQuestions.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${tfOk} / ${bg.tfQuestions.length}</span>` : ""}
            </div>
            <div class="space-y-2">
              ${bg.tfQuestions.map((q, idx) => {
                const chosen = tfAns[idx];
                return `
                  <div class="p-3 rounded-2xl bg-white border border-bambooLine flex flex-wrap items-center justify-between gap-2">
                    <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal flex-1 min-w-[200px]">${idx + 1}. ${esc(q.q)}</div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${[[true, "✓ 正确"], [false, "✕ 错误"]].map(([val, lb]) => {
                        let cls = "bg-paperWarm text-stone-700 border-bambooLine hover:bg-sky-50";
                        if (!tfGraded && chosen === val) cls = "bg-sky-600 text-white border-sky-700";
                        if (tfGraded) {
                          if (val === q.ans) cls = "bg-emerald-600 text-white border-emerald-700 font-black";
                          else if (chosen === val) cls = "bg-rose-500 text-white border-rose-600";
                        }
                        return `<button type="button" data-ekey="${esc(tfKey)}" data-idx="${idx}" data-val="${val}"
                          onclick="RoadToSuccessApp.setAnswer(this.dataset.ekey, Number(this.dataset.idx), this.dataset.val === 'true')"
                          class="px-3 py-1 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition ${cls}">${lb}</button>`;
                      }).join("")}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="RoadToSuccessApp.gradeQuiz('${esc(tfKey)}', 'bgtf')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
              <button type="button" onclick="RoadToSuccessApp.resetQuiz('${esc(tfKey)}')" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
            </div>
          </div>
        ` : ""}

        <!-- 阅读理解单选 -->
        ${Array.isArray(bg.mcq) && bg.mcq.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-indigo-200 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
              <h4 class="font-extrabold text-sm sm:text-base text-indigo-950">二、选择正确答案</h4>
              ${mcqGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${mcqOk === bg.mcq.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${mcqOk} / ${bg.mcq.length}</span>` : ""}
            </div>
            <div class="space-y-3">
              ${bg.mcq.map((it, idx) => {
                const chosen = mcqAns[idx] !== undefined ? Number(mcqAns[idx]) : -1;
                const letters = ["A", "B", "C", "D"];
                return `
                  <div class="p-3.5 rounded-2xl bg-white border border-bambooLine space-y-2">
                    <div class="font-hanzi text-sm font-bold text-inkCharcoal">${idx + 1}. ${esc(it.q)}</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      ${it.options.map((opt, oIdx) => {
                        let cls = "bg-paperWarm/60 hover:bg-sky-50 border-bambooLine text-inkCharcoal";
                        if (!mcqGraded && chosen === oIdx) cls = "bg-sky-600 text-white border-sky-700";
                        if (mcqGraded) {
                          if (oIdx === it.ans) cls = "bg-emerald-600 text-white border-emerald-700 font-black";
                          else if (chosen === oIdx) cls = "bg-rose-500 text-white border-rose-600";
                        }
                        return `<button type="button" data-ekey="${esc(mcqKey)}" data-idx="${idx}" data-val="${oIdx}"
                          onclick="RoadToSuccessApp.setAnswer(this.dataset.ekey, Number(this.dataset.idx), Number(this.dataset.val))"
                          class="px-3 py-2 rounded-xl border-2 text-left font-hanzi text-xs sm:text-sm font-bold cursor-pointer transition ${cls}">${letters[oIdx]}. ${esc(opt)}</button>`;
                      }).join("")}
                    </div>
                    ${mcqGraded && it.explain ? `<div class="text-xs font-hanzi text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">💡 ${esc(it.explain)}</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="RoadToSuccessApp.gradeQuiz('${esc(mcqKey)}', 'bgmcq')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
              <button type="button" onclick="RoadToSuccessApp.resetQuiz('${esc(mcqKey)}')" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== TAB 2: 课文精读 ====================
  function renderReadingTab(lesson) {
    const zh = isZh();
    const fontCls = state.fontSize === "sm"
      ? "text-sm sm:text-base leading-8"
      : state.fontSize === "lg"
        ? "text-lg sm:text-xl leading-10"
        : "text-[15.5px] sm:text-[17px] leading-9";

    const gloss = state.activeGlossWord;
    const glossHtml = gloss ? (() => {
      const mKey = `${lesson.id}:${gloss.word}`;
      const isMast = Boolean(progress.masteredWords[mKey]);
      return `
        <div class="sticky top-2 z-20 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 to-sky-50 p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-0.5 min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-hanzi text-xl font-black text-inkCharcoal">${esc(gloss.word)}</span>
              <span class="text-xs sm:text-sm font-extrabold text-sky-800">${esc(gloss.pinyin || "")}</span>
              ${gloss.pos ? `<span class="px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-900 text-[10px] font-black">${esc(gloss.pos)}</span>` : ""}
              ${gloss.star ? `<span class="px-2 py-0.5 rounded-md bg-amber-200 text-amber-950 text-[10px] font-black">★ 高等词</span>` : ""}
            </div>
            <div class="text-xs sm:text-sm text-stone-700 leading-relaxed font-hanzi">${esc(gloss.def || "")}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-speak="${esc(gloss.word)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
              class="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer">🔊 ${zh ? "发音" : "Đọc"}</button>
            <button type="button" data-mkey="${esc(mKey)}" onclick="RoadToSuccessApp.toggleMastered(this.dataset.mkey)"
              class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300"}">
              ${isMast ? "✓ 已掌握" : "+ 标记掌握"}
            </button>
            <button type="button" onclick="RoadToSuccessApp.closeGloss()"
              class="w-7 h-7 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-black cursor-pointer">✕</button>
          </div>
        </div>
      `;
    })() : "";

    const override = state.localAudioOverrides[lesson.id];
    const audioSrc = String((override && override.url) || lesson.audioUrl || "").trim();
    const isAdmin = typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin();

    return `
      <div class="space-y-4">
        <!-- 课文导读 -->
        ${Array.isArray(lesson.guideQuestions) && lesson.guideQuestions.length ? `
          <details class="rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4">
            <summary class="cursor-pointer font-extrabold text-sm text-sky-950 flex items-center justify-between select-none">
              <span>💭 课文导读 · ${zh ? "课前引导（点击展开记录）" : "Dẫn nhập bài khóa (bấm mở ghi chú)"}</span>
              <span class="text-[11px] font-bold text-sky-700">${lesson.guideQuestions.length} 题</span>
            </summary>
            <div class="mt-3 space-y-2.5">
              ${lesson.guideQuestions.map((q, idx) => {
                const nKey = `${lesson.id}:guide:${idx}`;
                const val = progress.notes[nKey] || "";
                return `
                  <div class="bg-white/90 rounded-xl p-3 border border-sky-200/80 space-y-1.5">
                    <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal">${idx + 1}. ${esc(q)}</div>
                    <textarea rows="2" data-nkey="${esc(nKey)}" oninput="RoadToSuccessApp.saveNote(this.dataset.nkey, this.value)"
                      placeholder="${zh ? "写下你的思考（自动保存）..." : "Ghi nhanh suy nghĩ của bạn (tự động lưu)..."}"
                      class="w-full px-3 py-1.5 rounded-lg border border-bambooLine bg-paperWarm/50 text-xs font-hanzi focus:outline-none focus:border-sky-500">${esc(val)}</textarea>
                  </div>
                `;
              }).join("")}
            </div>
          </details>
        ` : ""}

        <!-- Khung phát âm thanh thống nhất -->
        <div class="rounded-2xl border-2 ${audioSrc ? "border-sky-300 bg-sky-50/75" : "border-bambooLine bg-white/95"} p-3.5 space-y-2.5 shadow-2xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-black text-[#13315c]">
                ${audioSrc
                  ? `🎧 ${zh ? "课文音频（原声录音）" : "Âm thanh bài khóa (Bản thu riêng)"}`
                  : (isAdmin
                    ? `🔊 ${zh ? "课文朗读（语音合成 · 已预留原声音频位）" : "Nghe bài khóa (Giọng máy • Đã chừa sẵn vị trí gắn bản thu riêng)"}`
                    : `🔊 ${zh ? "课文朗读" : "Nghe đọc bài khóa"}`)}
              </span>
              ${override && override.name ? `<span class="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-[10px] font-bold text-sky-900">${esc(override.name)}</span>` : ""}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                ${[0.75, 0.92, 1.05, 1.2].map(r => `
                  <button type="button" onclick="RoadToSuccessApp.setSpeechRate(${r})"
                    class="px-2 py-1 rounded-lg cursor-pointer transition ${state.speechRate === r ? "bg-sky-600 text-white" : "text-stone-600 hover:bg-white"}">${r}x</button>
                `).join("")}
              </div>
              <button type="button" onclick="RoadToSuccessApp.toggleHighlight()"
                class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${state.highlightVocab ? "bg-amber-100 text-amber-950 border-amber-400" : "bg-stone-100 text-stone-600 border-stone-300"}">
                ✨ ${zh ? (state.highlightVocab ? "生词高亮：开" : "生词高亮：关") : (state.highlightVocab ? "Tô từ mới: Bật" : "Tô từ mới: Tắt")}
              </button>
              <div class="flex items-center gap-0.5 bg-stone-100 rounded-xl p-0.5 border border-stone-200 text-[11px] font-extrabold">
                ${[["sm", "A-"], ["md", "A"], ["lg", "A+"]].map(([sz, lb]) => `
                  <button type="button" onclick="RoadToSuccessApp.setFontSize('${sz}')"
                    class="px-2 py-1 rounded-lg cursor-pointer ${state.fontSize === sz ? "bg-[#059669] text-white" : "text-stone-600 hover:bg-white"}">${lb}</button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            ${audioSrc ? `
              <audio id="rts-lesson-audio" controls preload="metadata" src="${esc(audioSrc)}"
                onloadedmetadata="this.playbackRate=${state.speechRate}"
                class="flex-1 min-w-[220px] h-9"></audio>
              ${state.readingFull
                ? `<button type="button" onclick="RoadToSuccessApp.stopReading()" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer">⏹ ${zh ? "停止机读" : "Dừng đọc máy"}</button>`
                : `<button type="button" onclick="RoadToSuccessApp.readFullLesson()" class="px-3 py-1.5 rounded-xl bg-white hover:bg-paperWarm text-stone-700 border border-bambooLine text-xs font-extrabold cursor-pointer">🤖 ${zh ? "机器朗读" : "Giọng máy"}</button>`}
            ` : `
              ${state.readingFull
                ? `<button type="button" onclick="RoadToSuccessApp.stopReading()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer">⏹ ${zh ? "停止朗读" : "Dừng đọc bài khóa"}</button>`
                : `<button type="button" onclick="RoadToSuccessApp.readFullLesson()" class="px-4 py-2 rounded-xl bg-[#1b4965] hover:bg-[#13315c] text-white text-xs font-black cursor-pointer shadow-xs">▶ ${zh ? "播放课文朗读" : "Nghe đọc toàn bài khóa"}</button>`}
            `}
            ${isAdmin ? `
              <label class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold cursor-pointer transition inline-flex items-center gap-1">
                <span>📎 ${zh ? "试听本地音频" : "Gắn thử file Audio"}</span>
                <input type="file" accept="audio/*" class="hidden" data-lid="${esc(lesson.id)}" onchange="RoadToSuccessApp.attachLocalAudio(this.dataset.lid, this)" />
              </label>
            ` : ""}
          </div>
        </div>

        ${glossHtml}

        <!-- 课文正文 -->
        <div class="scroll-card rounded-3xl p-5 sm:p-7 border-2 border-bambooLine space-y-5">
          <div class="border-b border-bambooLine pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-xs font-black text-sky-700">${esc(lesson.labelZh)} · ${esc(lesson.topicZh)}</span>
              <h3 class="font-hanzi text-xl sm:text-2xl font-black text-inkCharcoal">${esc(lesson.titleZh)}</h3>
              <div class="text-xs font-bold text-stone-500 mt-0.5">${esc(lesson.titleVi)}${lesson.author ? ` · ${esc(lesson.author)}` : ""}</div>
            </div>
            <div class="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full font-bold">
              💡 ${zh ? "点击蓝色高亮生词可立即查义并听发音" : "Bấm vào từ tô xanh để tra nghĩa & nghe phát âm"}
            </div>
          </div>

          <div class="space-y-4 font-hanzi text-inkCharcoal ${fontCls}">
            ${(lesson.paragraphs || []).map((p, idx) => {
              const isPlaying = state.readingFull && state.readingParaIdx === idx;
              return `<p class="indent-8 text-justify rounded-xl px-2.5 py-1 transition ${isPlaying ? "bg-amber-50 ring-1 ring-amber-300" : ""}">${highlightParagraphHtml(p, lesson)}</p>`;
            }).join("")}
          </div>
        </div>

        <!-- 文化与背景注释 -->
        ${Array.isArray(lesson.notes) && lesson.notes.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-sky-200 bg-sky-50/50 space-y-3">
            <h4 class="font-extrabold text-sm sm:text-base text-sky-950">📌 注释 · ${zh ? "文化背景与专有名词" : "Chú thích văn hóa & thuật ngữ"}</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${lesson.notes.map((n, idx) => `
                <div class="bg-white rounded-2xl p-3.5 border border-sky-200/80 space-y-1.5">
                  <div class="font-hanzi font-black text-sm text-[#1b4965]">${idx + 1}. ${esc(n.title)}</div>
                  <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed whitespace-pre-line">${esc(n.body)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <!-- 思考与回答 -->
        ${Array.isArray(lesson.comprehensionQuestions) && lesson.comprehensionQuestions.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-amber-200 bg-amber-50/40 space-y-3">
            <h4 class="font-extrabold text-sm sm:text-base text-amber-950">💬 思考与回答</h4>
            <div class="space-y-2.5">
              ${lesson.comprehensionQuestions.map((q, idx) => {
                const nKey = `${lesson.id}:comp:${idx}`;
                const val = progress.notes[nKey] || "";
                return `
                  <div class="bg-white rounded-2xl p-3.5 border border-amber-200/80 space-y-1.5">
                    <div class="font-hanzi text-xs sm:text-sm font-bold text-inkCharcoal">${idx + 1}. ${esc(q)}</div>
                    <textarea rows="2" data-nkey="${esc(nKey)}" oninput="RoadToSuccessApp.saveNote(this.dataset.nkey, this.value)"
                      placeholder="✍️ 结合课文内容写下你的回答（自动保存）..."
                      class="w-full px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm/50 text-xs font-hanzi focus:outline-none focus:border-amber-500">${esc(val)}</textarea>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== TAB 3: 生词 & 3D 闪卡 ====================
  function getFilteredVocab(lesson) {
    const q = state.vocabSearch.trim().toLowerCase();
    return (lesson.vocab || []).filter(v => {
      const mKey = `${lesson.id}:${v.word}`;
      const isMast = Boolean(progress.masteredWords[mKey]);
      if (state.vocabFilter === "star" && !v.star) return false;
      if (state.vocabFilter === "mastered" && !isMast) return false;
      if (state.vocabFilter === "unmastered" && isMast) return false;
      if (q && !v.word.includes(q) && !(v.pinyin || "").toLowerCase().includes(q) && !(v.def || "").toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function renderVocabTab(lesson) {
    const zh = isZh();
    const allVocab = lesson.vocab || [];
    const mastCnt = allVocab.filter(v => progress.masteredWords[`${lesson.id}:${v.word}`]).length;
    const filtered = getFilteredVocab(lesson);

    let bodyHtml = "";
    if (state.vocabView === "flashcard") {
      if (!filtered.length) {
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
            <div onclick="RoadToSuccessApp.flipFlashcard()"
              class="min-h-[240px] rounded-3xl border-2 ${state.flashFlipped ? "border-emerald-400 bg-gradient-to-br from-emerald-50 to-amber-50" : "border-sky-400 bg-gradient-to-br from-[#2d1b4e] to-[#1b4965] text-white"} p-6 shadow-xl cursor-pointer flex flex-col items-center justify-center text-center gap-3 transition select-none">
              ${!state.flashFlipped ? `
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-xs font-bold">#${cur.no}</span>
                  ${cur.star ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">★ 高等大纲词</span>` : ""}
                </div>
                <div class="font-hanzi text-4xl sm:text-5xl font-black tracking-wider">${esc(cur.word)}</div>
                <div class="text-xs text-sky-200 mt-2">👆 ${zh ? "点击翻转查看拼音与释义" : "Bấm vào thẻ để lật xem Pinyin & giải thích"}</div>
              ` : `
                <div class="font-hanzi text-3xl font-black text-inkCharcoal">${esc(cur.word)}</div>
                <div class="flex items-center gap-2">
                  <span class="text-base font-extrabold text-sky-800">${esc(cur.pinyin || "")}</span>
                  ${cur.pos ? `<span class="px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black">${esc(cur.pos)}</span>` : ""}
                </div>
                <div class="font-hanzi text-sm sm:text-base text-stone-800 leading-relaxed max-w-md">${esc(cur.def || "")}</div>
                <div class="text-[11px] text-stone-500 mt-1">👆 ${zh ? "再次点击翻回正面" : "Bấm lại để về mặt trước"}</div>
              `}
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onclick="RoadToSuccessApp.stepFlash(-1)" class="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-extrabold cursor-pointer">← ${zh ? "上一个" : "Trước"}</button>
              <button type="button" data-speak="${esc(cur.word)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer">🔊 ${zh ? "听发音" : "Nghe"}</button>
              <button type="button" data-mkey="${esc(mKey)}" onclick="RoadToSuccessApp.toggleMastered(this.dataset.mkey)"
                class="px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300"}">
                ${isMast ? "✓ 已掌握" : "✅ 标记已掌握"}
              </button>
              <button type="button" onclick="RoadToSuccessApp.stepFlash(1)" class="px-4 py-2 rounded-xl bg-[#1b4965] hover:bg-[#13315c] text-white text-xs font-extrabold cursor-pointer">${zh ? "下一个" : "Tiếp"} →</button>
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
                    <span class="text-xs font-bold text-sky-800">${esc(v.pinyin || "")}</span>
                    ${v.pos ? `<span class="px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200 text-[10px] font-extrabold text-stone-700">${esc(v.pos)}</span>` : ""}
                  </div>
                  <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed">${esc(v.def || "")}</div>
                </div>
                <div class="flex flex-col gap-1.5 shrink-0">
                  <button type="button" data-speak="${esc(v.word)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                    class="w-8 h-8 rounded-xl bg-sky-100 hover:bg-sky-600 text-sky-800 hover:text-white text-xs cursor-pointer transition" title="发音">🔊</button>
                  <button type="button" data-mkey="${esc(mKey)}" onclick="RoadToSuccessApp.toggleMastered(this.dataset.mkey)"
                    class="w-8 h-8 rounded-xl text-xs font-black cursor-pointer transition border ${isMast ? "bg-emerald-600 text-white border-emerald-700" : "bg-white hover:bg-emerald-50 text-stone-400 border-stone-200"}">✓</button>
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
            <p class="text-[11px] text-stone-500">${zh ? "标 * 号为大纲高等级重点词汇，支持列表与 3D 闪卡切换" : "Từ đánh dấu * là từ trọng điểm bậc cao • Hỗ trợ tra cứu và lật thẻ 3D"}</p>
          </div>
          <div class="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-extrabold">
            <button type="button" onclick="RoadToSuccessApp.setVocabView('list')" class="px-3 py-1 rounded-lg cursor-pointer ${state.vocabView === "list" ? "bg-[#1b4965] text-white" : "text-stone-600"}">📋 ${zh ? "词汇表" : "Danh sách"}</button>
            <button type="button" onclick="RoadToSuccessApp.setVocabView('flashcard')" class="px-3 py-1 rounded-lg cursor-pointer ${state.vocabView === "flashcard" ? "bg-lanternRed text-white" : "text-stone-600"}">🃏 ${zh ? "3D 闪卡" : "Thẻ 3D"}</button>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input type="text" value="${esc(state.vocabSearch)}" oninput="RoadToSuccessApp.setVocabSearch(this.value)"
            placeholder="${zh ? "搜索生词、拼音或释义..." : "Tìm từ mới, Pinyin hoặc nghĩa..."}"
            class="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl border border-bambooLine bg-white text-xs focus:outline-none focus:border-sky-500" />
          <div class="flex flex-wrap gap-1 text-[11px] font-extrabold">
            ${[["all", zh ? "全部" : "Tất cả"], ["star", "★ 高等词"], ["unmastered", zh ? "未掌握" : "Chưa thuộc"], ["mastered", zh ? "已掌握" : "Đã thuộc"]].map(([k, lb]) => `
              <button type="button" onclick="RoadToSuccessApp.setVocabFilter('${k}')"
                class="px-2.5 py-1 rounded-xl border cursor-pointer ${state.vocabFilter === k ? "bg-sky-600 text-white border-sky-600" : "bg-white text-stone-600 border-bambooLine hover:bg-paperWarm"}">${lb}</button>
            `).join("")}
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  // ==================== TAB 4: 词语例释 & 近义词辨析（异同归纳） ====================
  function renderWordsTab(lesson) {
    const zh = isZh();
    const wp = lesson.wordPractice || {};
    const synKey = `${lesson.id}:syn`;
    const synAns = progress.answers[synKey] || {};
    const synGraded = Boolean(progress.graded[synKey]);
    let synOk = 0;
    if (synGraded && Array.isArray(wp.synonymQuiz)) {
      wp.synonymQuiz.forEach((q, i) => { if (synAns[i] === q.ans) synOk++; });
    }

    return `
      <div class="space-y-5">
        <!-- 一、词语例释 -->
        ${Array.isArray(wp.keyWords) && wp.keyWords.length ? `
          <div class="space-y-3">
            <h3 class="font-extrabold text-base text-[#1b4965] px-1">📌 一、词语例释</h3>
            ${wp.keyWords.map((kw, idx) => {
              const nKey = `${lesson.id}:kw:${idx}`;
              const userSent = progress.notes[nKey] || "";
              return `
                <div class="scroll-card rounded-2xl p-4 border-2 border-sky-200 space-y-2.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-baseline gap-2">
                      <span class="font-hanzi text-lg font-black text-[#13315c]">${idx + 1}. ${esc(kw.word)}</span>
                      ${kw.pinyin ? `<span class="text-xs font-extrabold text-sky-700">${esc(kw.pinyin)}</span>` : ""}
                      ${kw.pos ? `<span class="px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-black">${esc(kw.pos)}</span>` : ""}
                    </div>
                    <button type="button" data-speak="${esc(kw.word)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                      class="px-2.5 py-1 rounded-xl bg-sky-100 hover:bg-sky-600 text-sky-800 hover:text-white text-xs font-extrabold cursor-pointer">🔊 发音</button>
                  </div>
                  <div class="text-xs sm:text-sm font-bold text-sky-950 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2 font-hanzi whitespace-pre-line">${esc(kw.explain)}</div>
                  <div class="space-y-1.5">
                    ${(kw.examples || []).map((ex, eIdx) => `
                      <div class="flex items-start gap-2 text-xs sm:text-[13.5px] font-hanzi text-stone-800 leading-relaxed">
                        <button type="button" data-speak="${esc(ex)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                          class="mt-0.5 px-1.5 py-0.5 rounded bg-sky-100 hover:bg-sky-600 text-sky-800 hover:text-white text-[10px] cursor-pointer shrink-0">🔊</button>
                        <span>（${eIdx + 1}）${esc(ex)}</span>
                      </div>
                    `).join("")}
                  </div>
                  <input type="text" value="${esc(userSent)}" data-nkey="${esc(nKey)}" oninput="RoadToSuccessApp.saveNote(this.dataset.nkey, this.value)"
                    placeholder="✍️ 用“${esc(kw.word)}”造一个句子（自动保存）..."
                    class="w-full px-3 py-1.5 rounded-xl border border-bambooLine bg-paperWarm/60 text-xs font-hanzi focus:outline-none focus:border-emerald-500" />
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}

        <!-- 二、词语辨析（异同归纳） -->
        ${Array.isArray(wp.synonyms) && wp.synonyms.length ? `
          <div class="space-y-3">
            <h3 class="font-extrabold text-base text-emerald-950 px-1">⚖️ 二、词语辨析 · 异同归纳</h3>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              ${wp.synonyms.map((sy, idx) => `
                <div class="scroll-card rounded-3xl p-4 border-2 border-emerald-200 space-y-2.5">
                  <div class="flex items-center justify-between gap-2 border-b border-bambooLine pb-2">
                    <span class="font-hanzi text-base sm:text-lg font-black text-emerald-900">${idx + 1}. ${esc(sy.pair)}</span>
                    <button type="button" data-speak="${esc(sy.pair)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                      class="px-2 py-0.5 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-900 hover:text-white text-xs cursor-pointer">🔊</button>
                  </div>
                  <div class="text-xs font-hanzi bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-950 leading-relaxed">
                    <b>相同点：</b>${esc(sy.same)}
                  </div>
                  <div class="text-xs font-hanzi bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-amber-950 leading-relaxed whitespace-pre-line">
                    <b>不同点：</b>${esc(sy.diff)}
                  </div>
                  ${Array.isArray(sy.examples) && sy.examples.length ? `
                    <div class="space-y-1 text-xs font-hanzi text-stone-700 leading-relaxed">
                      ${sy.examples.map(e => `<div>• ${esc(e)}</div>`).join("")}
                    </div>
                  ` : ""}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <!-- 三、选词辨析实战自测 -->
        ${Array.isArray(wp.synonymQuiz) && wp.synonymQuiz.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-indigo-200 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
              <h4 class="font-extrabold text-sm sm:text-base text-indigo-950">✍️ 三、词语与辨析实战练习</h4>
              ${synGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${synOk === wp.synonymQuiz.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${synOk} / ${wp.synonymQuiz.length}</span>` : ""}
            </div>
            <div class="space-y-2.5">
              ${wp.synonymQuiz.map((it, idx) => {
                const val = synAns[idx] || "";
                const isRight = synGraded && val === it.ans;
                const isWrong = synGraded && val !== it.ans;
                const selCls = isRight ? "border-emerald-500 bg-emerald-100 text-emerald-950" : isWrong ? "border-rose-500 bg-rose-100 text-rose-900" : "border-indigo-400 bg-white text-indigo-950";
                const parts = it.q.split("___");
                return `
                  <div class="p-3 rounded-2xl bg-paperWarm/60 border border-bambooLine/80 space-y-1.5">
                    <div class="font-hanzi text-sm leading-relaxed">
                      <span class="font-bold text-stone-500 mr-1">${idx + 1}.</span>
                      ${esc(parts[0])}<select data-ekey="${esc(synKey)}" data-idx="${idx}" onchange="RoadToSuccessApp.setAnswer(this.dataset.ekey, Number(this.dataset.idx), this.value)"
                        class="inline-block mx-1 px-2 py-0.5 rounded-lg border-2 font-hanzi text-xs sm:text-sm font-bold cursor-pointer focus:outline-none ${selCls}">
                        <option value="">请选择...</option>
                        ${it.options.map(w => `<option value="${esc(w)}" ${val === w ? "selected" : ""}>${esc(w)}</option>`).join("")}
                      </select>${esc(parts[1] || "")}
                      ${isWrong ? `<span class="ml-1.5 text-xs font-black text-emerald-700">[✓ ${esc(it.ans)}]</span>` : ""}
                    </div>
                    ${synGraded && it.explain ? `<div class="text-xs font-hanzi text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1">💡 ${esc(it.explain)}</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="RoadToSuccessApp.gradeQuiz('${esc(synKey)}', 'syn')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
              <button type="button" onclick="RoadToSuccessApp.revealQuiz('${esc(synKey)}', 'syn')" class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold border border-amber-300 cursor-pointer">👀 ${zh ? "填入答案" : "Xem đáp án"}</button>
              <button type="button" onclick="RoadToSuccessApp.resetQuiz('${esc(synKey)}')" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== TAB 5: 语法与修辞 ====================
  function renderGrammarRhetoricTab(lesson) {
    const zh = isZh();
    const gs = lesson.grammarSection || {};
    const rh = lesson.rhetoricSection || {};

    const gKey = `${lesson.id}:gram`;
    const gAns = progress.answers[gKey] || {};
    const gGraded = Boolean(progress.graded[gKey]);
    let gOk = 0;
    if (gGraded && Array.isArray(gs.quiz)) {
      gs.quiz.forEach((q, i) => { if (Number(gAns[i]) === q.ans) gOk++; });
    }

    return `
      <div class="space-y-5">
        ${gs.title ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-sky-200 space-y-3">
            <h3 class="font-hanzi text-lg font-black text-[#13315c]">📐 语法讲解：${esc(gs.title)}</h3>
            <div class="text-xs sm:text-sm font-hanzi text-stone-700 leading-relaxed whitespace-pre-line bg-sky-50 border border-sky-200 rounded-2xl p-3.5">${esc(gs.summary)}</div>
            ${Array.isArray(gs.points) && gs.points.length ? `
              <div class="space-y-2">
                ${gs.points.map((pt, i) => `
                  <div class="bg-white rounded-2xl p-3.5 border border-bambooLine space-y-1">
                    <div class="font-hanzi text-sm font-black text-sky-900">${i + 1}. ${esc(pt.head)}</div>
                    <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed whitespace-pre-line">${esc(pt.detail)}</div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        ` : ""}

        ${rh.title ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-amber-200 space-y-3">
            <h3 class="font-hanzi text-lg font-black text-amber-950">🎨 修辞与篇章衔接：${esc(rh.title)}</h3>
            <div class="text-xs sm:text-sm font-hanzi text-stone-700 leading-relaxed whitespace-pre-line bg-amber-50 border border-amber-200 rounded-2xl p-3.5">${esc(rh.summary)}</div>
            ${Array.isArray(rh.points) && rh.points.length ? `
              <div class="space-y-2">
                ${rh.points.map((pt, i) => `
                  <div class="bg-white rounded-2xl p-3.5 border border-bambooLine space-y-1">
                    <div class="font-hanzi text-sm font-black text-amber-900">${i + 1}. ${esc(pt.head)}</div>
                    <div class="font-hanzi text-xs sm:text-[13px] text-stone-700 leading-relaxed whitespace-pre-line">${esc(pt.detail)}</div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </div>
        ` : ""}

        ${Array.isArray(gs.quiz) && gs.quiz.length ? `
          <div class="scroll-card rounded-3xl p-5 border-2 border-emerald-200 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2.5">
              <h4 class="font-extrabold text-sm sm:text-base text-emerald-950">✍️ 语法与篇章修辞综合测验</h4>
              ${gGraded ? `<span class="px-3 py-0.5 rounded-full text-xs font-black ${gOk === gs.quiz.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}">得分：${gOk} / ${gs.quiz.length}</span>` : ""}
            </div>
            <div class="space-y-3">
              ${gs.quiz.map((it, idx) => {
                const chosen = gAns[idx] !== undefined ? Number(gAns[idx]) : -1;
                const letters = ["A", "B", "C", "D"];
                return `
                  <div class="p-3.5 rounded-2xl bg-white border border-bambooLine space-y-2">
                    <div class="font-hanzi text-sm font-bold text-inkCharcoal leading-relaxed">${idx + 1}. ${esc(it.q)}</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      ${it.options.map((opt, oIdx) => {
                        let cls = "bg-paperWarm/60 hover:bg-sky-50 border-bambooLine text-inkCharcoal";
                        if (!gGraded && chosen === oIdx) cls = "bg-sky-600 text-white border-sky-700";
                        if (gGraded) {
                          if (oIdx === it.ans) cls = "bg-emerald-600 text-white border-emerald-700 font-black";
                          else if (chosen === oIdx) cls = "bg-rose-500 text-white border-rose-600";
                        }
                        return `<button type="button" data-ekey="${esc(gKey)}" data-idx="${idx}" data-val="${oIdx}"
                          onclick="RoadToSuccessApp.setAnswer(this.dataset.ekey, Number(this.dataset.idx), Number(this.dataset.val))"
                          class="px-3 py-2 rounded-xl border-2 text-left font-hanzi text-xs sm:text-sm font-bold cursor-pointer transition ${cls}">${letters[oIdx]}. ${esc(opt)}</button>`;
                      }).join("")}
                    </div>
                    ${gGraded && it.explain ? `<div class="text-xs font-hanzi text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">💡 ${esc(it.explain)}</div>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="RoadToSuccessApp.gradeQuiz('${esc(gKey)}', 'gram')" class="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer">✅ ${zh ? "立即批改" : "Chấm điểm ngay"}</button>
              <button type="button" onclick="RoadToSuccessApp.resetQuiz('${esc(gKey)}')" class="px-3.5 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold cursor-pointer">↺ ${zh ? "重做" : "Làm lại"}</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  // ==================== TAB 6: 表达写作 & 扩展空间 ====================
  function renderWritingExtensionTab(lesson) {
    const wr = lesson.writing || {};
    const ext = lesson.extension || {};
    const nKey = `${lesson.id}:essay`;
    const essayVal = progress.notes[nKey] || "";
    const cnt = countChineseChars(essayVal);
    const minC = Number(wr.minChars) || 600;

    return `
      <div class="space-y-5">
        <!-- 表达与写作 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-indigo-200 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-hanzi text-lg font-black text-indigo-950">🖋️ 表达与写作</h3>
            <span class="px-3 py-0.5 rounded-full text-xs font-black ${cnt >= minC ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-indigo-50 text-indigo-800 border border-indigo-200"}">
              字数：<span id="rts-wcnt-${esc(lesson.id)}">${cnt}</span> / 不少于 ${minC} 字
            </span>
          </div>
          ${Array.isArray(wr.oralTopics) && wr.oralTopics.length ? `
            <div class="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1.5">
              <div class="text-xs font-black text-sky-900">🗣️ 口头表达与课堂讨论：</div>
              ${wr.oralTopics.map((t, i) => `<div class="font-hanzi text-xs sm:text-sm text-sky-950">（${i + 1}）${esc(t)}</div>`).join("")}
            </div>
            ${renderRecorderBox(`rts_oral_${lesson.id}`, "口头表达模拟录音")}
          ` : ""}
          ${wr.prompt ? `
            <div class="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-3.5 font-hanzi text-xs sm:text-sm text-indigo-950 leading-relaxed whitespace-pre-line">
              <b>✍️ 书面写作要求：</b>${esc(wr.prompt)}
            </div>
          ` : ""}
          <textarea id="rts-wbox-${esc(lesson.id)}" rows="7" data-lid="${esc(lesson.id)}" data-nkey="${esc(nKey)}"
            oninput="RoadToSuccessApp.onWritingInput(this.dataset.lid, this.dataset.nkey, this.value)"
            placeholder="✍️ 请在此撰写你的中文文章（自动统计字数并保存在本地）..."
            class="w-full px-4 py-3 rounded-2xl border-2 border-bambooLine bg-white text-sm font-hanzi leading-8 focus:outline-none focus:border-indigo-500">${esc(essayVal)}</textarea>
          <div class="flex justify-end">
            <button type="button" data-lid="${esc(lesson.id)}" onclick="RoadToSuccessApp.copyWriting(this.dataset.lid)"
              class="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-extrabold cursor-pointer">📋 复制文章</button>
          </div>
        </div>

        <!-- 扩展空间：扩展阅读（预留独立音频位）· 名家典藏 · 媒体资源 · 词语追踪 -->
        <div class="scroll-card rounded-3xl p-5 border-2 border-amber-200 space-y-4">
          <h3 class="font-hanzi text-lg font-black text-amber-950">🌟 ${Array.isArray(ext.readings) && ext.readings.length ? "扩展阅读与空间" : "扩展空间"}</h3>
          ${Array.isArray(ext.readings) && ext.readings.length ? ext.readings.map((rd, rIdx) => {
            const rKey = `${lesson.id}:ext:${rIdx}`;
            const ov = state.localAudioOverrides[rKey];
            const rAudioSrc = String((ov && ov.url) || rd.audioUrl || "").trim();
            const isAdmin = typeof window.isCurrentUserAdmin === "function" && window.isCurrentUserAdmin();
            const fullTxt = (rd.paragraphs || []).join(" ");
            return `
              <div class="rounded-2xl bg-white border-2 border-amber-200 p-4 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-bambooLine pb-2">
                  <div>
                    <span class="text-[11px] font-black text-amber-700">${esc(rd.tag || `扩展阅读（${rIdx + 1}）`)}</span>
                    <div class="font-hanzi text-base font-black text-inkCharcoal">${esc(rd.title || "")}</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" data-speak="${esc(fullTxt)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                      class="px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-500 text-amber-950 hover:text-white text-xs font-extrabold cursor-pointer transition">🔊 机器朗读</button>
                    ${isAdmin ? `
                      <label class="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1">
                        <span>📎 试听音频</span>
                        <input type="file" accept="audio/*" class="hidden" data-lid="${esc(rKey)}" onchange="RoadToSuccessApp.attachLocalAudio(this.dataset.lid, this)" />
                      </label>
                    ` : ""}
                  </div>
                </div>
                ${rAudioSrc ? `
                  <div class="rounded-xl bg-amber-50 border border-amber-200 p-2 flex flex-wrap items-center gap-2">
                    <span class="text-[11px] font-black text-amber-900">🎧 原声录音</span>
                    <audio controls preload="metadata" src="${esc(rAudioSrc)}" onloadedmetadata="this.playbackRate=${state.speechRate}" class="flex-1 min-w-[200px] h-8"></audio>
                  </div>
                ` : ""}
                <div class="space-y-2 font-hanzi text-xs sm:text-sm text-stone-800 leading-8 text-justify">
                  ${(rd.paragraphs || []).map(para => `<p class="indent-7">${esc(para)}</p>`).join("")}
                </div>
                ${Array.isArray(rd.questions) && rd.questions.length ? `
                  <div class="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1.5">
                    <div class="text-xs font-black text-amber-950">💬 阅读思考：</div>
                    ${rd.questions.map((q, qi) => `<div class="font-hanzi text-xs text-stone-800">${qi + 1}. ${esc(q)}</div>`).join("")}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("") : ""}
          ${ext.classic ? `
            <div class="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
              <div class="text-xs font-black text-amber-900">📜 名家典藏 · ${esc(ext.classic.title || "")}</div>
              <div class="font-hanzi text-xs sm:text-sm text-stone-800 leading-8 whitespace-pre-line">${esc(ext.classic.body || "")}</div>
            </div>
          ` : ""}
          ${Array.isArray(ext.media) && ext.media.length ? `
            <div class="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 space-y-1.5">
              <div class="text-xs font-black text-sky-900">🎬 媒体资源推荐：</div>
              ${ext.media.map(m => `<div class="font-hanzi text-xs sm:text-sm text-sky-950">• ${esc(m)}</div>`).join("")}
            </div>
          ` : ""}
          ${Array.isArray(ext.wordTrack) && ext.wordTrack.length ? `
            <div class="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-2">
              <div class="text-xs font-black text-emerald-900">🔎 词语追踪（专题拓展词汇）：</div>
              <div class="flex flex-wrap gap-1.5">
                ${ext.wordTrack.map(w => `
                  <button type="button" data-speak="${esc(w)}" onclick="RoadToSuccessApp.speak(this.dataset.speak)"
                    class="px-2.5 py-1 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 font-hanzi text-xs font-bold text-emerald-950 cursor-pointer transition">🔊 ${esc(w)}</button>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  // ==================== VOLUME WORKSPACE ====================
  function renderVolumeWorkspace() {
    const vol = getActiveVolume();
    if (!vol) return renderSeriesOverview();
    const zh = isZh();
    const vp = computeVolumeProgress(vol.id);
    const lesson = getActiveLesson();
    if (!lesson) return renderSeriesOverview();

    return `
      <div class="space-y-4 font-sans" data-keep-vi="true">
        <div class="rounded-3xl border-2 border-amber-300/80 bg-gradient-to-r from-[#2d1b4e] via-[#1b4965] to-[#0f3d3e] text-white p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" onclick="RoadToSuccessApp.openBook()"
                class="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-amber-100 text-[11px] font-extrabold cursor-pointer">
                ← ${zh ? "返回《成功之路》总目录" : "Về mục lục 成功之路"}
              </button>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black">成功之路 · ${esc(vol.stageZh)}</span>
            </div>
            <h2 class="font-hanzi text-xl sm:text-2xl font-black text-amber-100">${esc(vol.titleZh)}</h2>
            <div class="text-xs text-sky-100/90">${esc(vol.titleVi)} · ${esc(vol.author || "")}</div>
          </div>
          <div class="flex flex-col items-end gap-1.5 min-w-[170px]">
            <div class="text-[11px] font-extrabold text-amber-200">${zh ? `本册学习进度：${vp.pct}%` : `Tiến độ tập này: ${vp.pct}%`}</div>
            <div class="w-44 h-2 rounded-full bg-black/30 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full transition-all" style="width:${vp.pct}%"></div>
            </div>
          </div>
        </div>

        <!-- 课次切换栏 -->
        <div class="grid grid-cols-2 md:grid-cols-4 ${vol.lessons.length >= 7 ? "lg:grid-cols-7" : "lg:grid-cols-6"} gap-2">
          ${vol.lessons.map(l => {
            const on = l.id === lesson.id;
            return `
              <button type="button" onclick="RoadToSuccessApp.selectLesson('${esc(l.id)}')"
                class="p-2.5 rounded-2xl border-2 text-left cursor-pointer transition ${on ? "bg-[#1b4965] text-white border-amber-300 shadow-md" : "bg-white/95 hover:bg-paperWarm text-inkCharcoal border-bambooLine"}">
                <div class="text-[10px] font-black ${on ? "text-amber-200" : "text-sky-700"}">${esc(l.labelZh)}</div>
                <div class="font-hanzi text-xs font-black leading-snug mt-0.5 line-clamp-2">${esc(l.topicZh)}</div>
              </button>
            `;
          }).join("")}
        </div>

        <!-- 6 大立体学习标签 -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 bg-white/90 p-2 rounded-2xl border border-bambooLine shadow-2xs">
          ${[
            ["background", vol.isIntermediate ? "🎧 课文导入" : "📰 背景阅读"],
            ["read", "📖 课文精读"],
            ["vocab", `📝 生词 (${(lesson.vocab || []).length})`],
            ["words", vol.isIntermediate ? "⚖️ 语素与辨析" : "⚖️ 词语辨析"],
            ["grammar", vol.isIntermediate ? "📐 语法与练习" : "📐 语法修辞"],
            ["writing", vol.isIntermediate ? "📚 扩展阅读" : "🖋️ 写作扩展"]
          ].map(([k, lb]) => `
            <button type="button" onclick="RoadToSuccessApp.setLessonTab('${k}')"
              class="py-2 px-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${state.lessonTab === k ? "bg-[#059669] text-white shadow" : "text-stone-700 hover:bg-paperWarm"}">${lb}</button>
          `).join("")}
        </div>

        ${state.lessonTab === "background" ? renderBackgroundTab(lesson)
          : state.lessonTab === "read" ? renderReadingTab(lesson)
          : state.lessonTab === "vocab" ? renderVocabTab(lesson)
          : state.lessonTab === "words" ? renderWordsTab(lesson)
          : state.lessonTab === "grammar" ? renderGrammarRhetoricTab(lesson)
          : renderWritingExtensionTab(lesson)}
      </div>
    `;
  }

  function render() {
    window.__activeCapstoneSubApp = "rts";
    const root = document.getElementById("capstone-textbook-root");
    if (!root) return;
    if (state.viewMode === "volume") root.innerHTML = renderVolumeWorkspace();
    else root.innerHTML = renderSeriesOverview();
  }

  const api = {
    getSeriesProgress() {
      return computeSeriesProgress();
    },
    openBook() {
      stopTts();
      state.viewMode = "series";
      state.activeGlossWord = null;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openVolume(volId) {
      const vol = getVolumeData(volId);
      if (!vol) return;
      stopTts();
      state.volumeId = volId;
      state.viewMode = "volume";
      state.activeGlossWord = null;
      if (!vol.lessons.some(l => l.id === state.lessonId)) {
        state.lessonId = vol.lessons[0].id;
      }
      state.lessonTab = "read";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    selectLesson(lessonId) {
      stopTts();
      state.lessonId = lessonId;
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
    stepFlash(d) {
      state.flashIdx += d;
      state.flashFlipped = false;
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
      const aud = document.getElementById("rts-lesson-audio");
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
      state.localAudioOverrides[lessonId] = { url: URL.createObjectURL(file), name: file.name };
      if (typeof window.showToast === "function") window.showToast(`🎧 Đã gắn audio nghe thử: ${file.name}`, "lantern");
      render();
    },
    speak(text) {
      speakText(text, state.speechRate);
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
      const found = (lesson.vocab || []).find(v => v.word === word);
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
    saveNote(nKey, val) {
      progress.notes[nKey] = String(val || "");
      saveProgressLocal();
    },
    setAnswer(eKey, idx, val) {
      if (!progress.answers[eKey]) progress.answers[eKey] = {};
      progress.answers[eKey][idx] = val;
      if (progress.graded[eKey]) delete progress.graded[eKey];
      saveProgressLocal();
      render();
    },
    gradeQuiz(eKey, type) {
      const lesson = getActiveLesson();
      if (!lesson) return;
      const ans = progress.answers[eKey] || {};
      let ok = 0;
      let tot = 0;
      if (type === "bgtf" && lesson.background && Array.isArray(lesson.background.tfQuestions)) {
        tot = lesson.background.tfQuestions.length;
        lesson.background.tfQuestions.forEach((q, i) => { if (ans[i] === q.ans) ok++; });
      } else if (type === "bgmcq" && lesson.background && Array.isArray(lesson.background.mcq)) {
        tot = lesson.background.mcq.length;
        lesson.background.mcq.forEach((q, i) => { if (Number(ans[i]) === q.ans) ok++; });
      } else if (type === "syn" && lesson.wordPractice && Array.isArray(lesson.wordPractice.synonymQuiz)) {
        tot = lesson.wordPractice.synonymQuiz.length;
        lesson.wordPractice.synonymQuiz.forEach((q, i) => { if (ans[i] === q.ans) ok++; });
      } else if (type === "gram" && lesson.grammarSection && Array.isArray(lesson.grammarSection.quiz)) {
        tot = lesson.grammarSection.quiz.length;
        lesson.grammarSection.quiz.forEach((q, i) => { if (Number(ans[i]) === q.ans) ok++; });
      }
      if (!tot) return;
      progress.graded[eKey] = true;
      saveProgressLocal();
      if (ok / tot >= 0.7) awardXpOnce(eKey, 20, `成功之路 · ${lesson.labelZh}`);
      if (typeof window.showToast === "function") window.showToast(`📝 批改完成：${ok} / ${tot} 正确！`, ok === tot ? "lantern" : "gold");
      render();
    },
    revealQuiz(eKey, type) {
      const lesson = getActiveLesson();
      if (!lesson) return;
      const map = {};
      if (type === "syn" && lesson.wordPractice && Array.isArray(lesson.wordPractice.synonymQuiz)) {
        lesson.wordPractice.synonymQuiz.forEach((q, i) => { map[i] = q.ans; });
      }
      progress.answers[eKey] = map;
      progress.graded[eKey] = true;
      saveProgressLocal();
      render();
    },
    resetQuiz(eKey) {
      delete progress.answers[eKey];
      delete progress.graded[eKey];
      saveProgressLocal();
      render();
    },
    onWritingInput(lid, nKey, val) {
      progress.notes[nKey] = String(val || "");
      saveProgressLocal();
      const el = document.getElementById(`rts-wcnt-${lid}`);
      if (el) el.textContent = String(countChineseChars(val));
    },
    copyWriting(lid) {
      const box = document.getElementById(`rts-wbox-${lid}`);
      if (!box || !box.value.trim()) return;
      navigator.clipboard?.writeText(box.value);
      if (typeof window.showToast === "function") window.showToast("📋 已复制文章内容！", "lantern");
    },
    setBgTimer(sec) {
      if (state.bgTimerId) { clearInterval(state.bgTimerId); state.bgTimerId = null; }
      state.bgTimerSec = sec;
      state.bgTimerLeft = sec;
      render();
    },
    toggleBgTimer() {
      if (state.bgTimerId) {
        clearInterval(state.bgTimerId);
        state.bgTimerId = null;
        render();
        return;
      }
      if (state.bgTimerLeft <= 0) state.bgTimerLeft = state.bgTimerSec;
      state.bgTimerId = setInterval(() => {
        state.bgTimerLeft--;
        const el = document.getElementById("rts-bg-clock");
        if (el) {
          const mm = String(Math.floor(Math.max(0, state.bgTimerLeft) / 60)).padStart(2, "0");
          const ss = String(Math.max(0, state.bgTimerLeft) % 60).padStart(2, "0");
          el.textContent = `${mm}:${ss}`;
        }
        if (state.bgTimerLeft <= 0) {
          clearInterval(state.bgTimerId);
          state.bgTimerId = null;
          if (typeof window.showToast === "function") window.showToast("⏰ 限时阅读时间到！", "gold");
          render();
        }
      }, 1000);
      render();
    },
    resetBgTimer() {
      if (state.bgTimerId) { clearInterval(state.bgTimerId); state.bgTimerId = null; }
      state.bgTimerLeft = state.bgTimerSec;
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
    stopRecord(recKey) {
      const rec = state.recorders[recKey];
      if (rec && rec.mr && rec.recording) {
        try { rec.mr.stop(); } catch (e) {}
      }
    },
    rerender() {
      render();
    }
  };

  window.RoadToSuccessApp = api;
})();
