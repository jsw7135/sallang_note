import {
  EMOTION_CATEGORIES,
  EMOTION_CARDS,
  OPEN_QUESTIONS,
  AI_FEEDBACK,
  RECOMMENDATIONS,
  WARM_EMOJIS,
  SAMPLE_COMMUNITY,
  pickRandom,
  getCard,
} from "./data.js";

const STORAGE_KEY = "sallang_note_entries";
const COMMUNITY_KEY = "sallang_note_community";

const state = {
  route: "home",
  writeStep: 0,
  selectedCategory: "basic",
  selectedEmotion: null,
  currentQuestion: "",
  draftText: "",
  lastEntry: null,
  viewingEntry: null,
};

const main = document.getElementById("app-main");
const bottomNav = document.getElementById("bottom-nav");
const backBtn = document.getElementById("back-btn");

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveEntry(entry) {
  const entries = loadEntries();
  entries.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadCommunity() {
  try {
    const saved = JSON.parse(localStorage.getItem(COMMUNITY_KEY) || "[]");
    return [...saved, ...SAMPLE_COMMUNITY.filter((s) => !saved.some((x) => x.id === s.id))];
  } catch {
    return [...SAMPLE_COMMUNITY];
  }
}

function saveCommunityPost(post) {
  const saved = JSON.parse(localStorage.getItem(COMMUNITY_KEY) || "[]");
  saved.unshift(post);
  localStorage.setItem(COMMUNITY_KEY, JSON.stringify(saved));
}

function updateCommunityReaction(id, emoji) {
  const all = loadCommunity();
  const post = all.find((p) => p.id === id);
  if (!post) return;
  post.reactions = post.reactions || {};
  post.reactions[emoji] = (post.reactions[emoji] || 0) + 1;
  const saved = JSON.parse(localStorage.getItem(COMMUNITY_KEY) || "[]");
  const idx = saved.findIndex((p) => p.id === id);
  if (idx >= 0) saved[idx] = post;
  else saved.unshift(post);
  localStorage.setItem(COMMUNITY_KEY, JSON.stringify(saved));
}

function navigate(route, options = {}) {
  state.route = route;
  if (options.resetWrite) {
    state.writeStep = 0;
    state.selectedEmotion = null;
    state.draftText = "";
    state.currentQuestion = "";
    state.lastEntry = null;
  }
  if (options.entry) state.viewingEntry = options.entry;
  render();
  updateNav();
}

function updateNav() {
  bottomNav.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.route === state.route);
  });
  const hideBack = state.route === "home" || (state.route === "write" && state.writeStep === 0);
  backBtn.classList.toggle("hidden", hideBack);
}

function renderFlowSteps(step) {
  const labels = ["감정 선택", "질문 & 글쓰기", "AI 피드백"];
  return `
    <div class="flow-steps">
      ${labels.map((_, i) => `<div class="flow-step ${i < step ? "done" : ""} ${i === step ? "current" : ""}"></div>`).join("")}
    </div>
    <p style="font-size:0.78rem;color:var(--text-soft);margin:-8px 0 14px;text-align:center;">
      ${labels[step]}
    </p>
  `;
}

function renderHome() {
  const entries = loadEntries();
  const today = new Date().toDateString();
  const todayCount = entries.filter((e) => new Date(e.createdAt).toDateString() === today).length;

  return `
    <section class="hero fade-in">
      <h1>마음을 살랑이는<br>기록, 살랑노트</h1>
      <p>감정은 기록될 때 의미가 되고,<br>공유될 때 위로가 됩니다.</p>
      <div class="tagline">
        살랑노트에서의 감정나눔은 당신의 하루를<br>
        <strong>글로, 선물로, 추억으로</strong> 남깁니다.
      </div>
    </section>

    <div class="stat-row fade-in">
      <div class="stat-box"><div class="num">${entries.length}</div><div class="lbl">총 기록</div></div>
      <div class="stat-box"><div class="num">${todayCount}</div><div class="lbl">오늘 기록</div></div>
      <div class="stat-box"><div class="num">${EMOTION_CARDS.length}</div><div class="lbl">감정 카드</div></div>
    </div>

    <div class="quick-actions fade-in">
      <button type="button" class="quick-action" data-action="start-write">
        <span class="qa-icon">🃏</span>
        <span class="qa-label">감정 카드 선택</span>
      </button>
      <button type="button" class="quick-action" data-action="go-calendar">
        <span class="qa-icon">📅</span>
        <span class="qa-label">감정 캘린더</span>
      </button>
      <button type="button" class="quick-action" data-action="go-community">
        <span class="qa-icon">💬</span>
        <span class="qa-label">감정 나눔</span>
      </button>
      <button type="button" class="quick-action" data-action="go-archive">
        <span class="qa-icon">🎁</span>
        <span class="qa-label">기록 보관함</span>
      </button>
    </div>

    <h3 class="section-title">서비스 흐름</h3>
    <div class="panel fade-in">
      <p style="line-height:1.8;font-size:0.88rem;">
        ① 감정 카드 선택 → ② 열린 질문으로 글쓰기 → ③ AI 피드백 & 추천<br>
        ④ 감정 캘린더 기록 → ⑤ 엽서·PDF 자산화 → ⑥ 익명 커뮤니티 나눔
      </p>
    </div>
  `;
}

function renderWrite() {
  if (state.writeStep === 0) return renderEmotionSelect();
  if (state.writeStep === 1) return renderWriting();
  if (state.writeStep === 2) return renderFeedback();
  return "";
}

function renderEmotionSelect() {
  const cards = EMOTION_CARDS.filter((c) => c.category === state.selectedCategory);

  return `
    ${renderFlowSteps(0)}
    <h3 class="section-title">오늘의 감정 카드를 골라주세요</h3>
    <div class="tab-row">
      ${EMOTION_CATEGORIES.map(
        (cat) => `
        <button type="button" class="tab-btn ${state.selectedCategory === cat.id ? "active" : ""}" data-category="${cat.id}">
          ${cat.label}
        </button>
      `
      ).join("")}
    </div>
  ${
    state.selectedCategory === "custom"
      ? `<div class="panel"><p>나만의 감정 카드는 정식 버전에서 추가할 수 있어요. 지금은 기본·테마 카드를 선택해 주세요.</p></div>`
      : `
    <div class="card-grid">
      ${cards
        .map(
          (card) => `
        <button type="button" class="emotion-card ${state.selectedEmotion === card.id ? "selected" : ""}"
          data-emotion="${card.id}" style="background:${card.color}">
          <span class="emoji">${card.emoji}</span>
          <span class="label">${card.label}</span>
          <span class="framework">${card.framework}</span>
        </button>
      `
        )
        .join("")}
    </div>
    <button type="button" class="btn-primary" id="next-to-write" ${state.selectedEmotion ? "" : "disabled"}>
      질문 받고 글쓰기 →
    </button>
  `
  }
  `;
}

function renderWriting() {
  const card = getCard(state.selectedEmotion);
  return `
    ${renderFlowSteps(1)}
    <div class="question-box">
      <div class="q-label">${card.emoji} ${card.label} · ${card.framework}</div>
      <div class="q-text">${state.currentQuestion}</div>
    </div>
    <textarea class="write-area" id="draft-text" placeholder="마음이 가는 대로 자유롭게 써보세요. 판단하지 않아도 괜찮아요.">${state.draftText}</textarea>
    <p style="font-size:0.78rem;color:var(--text-soft);margin-top:8px;">
      💡 CBT·ACT·DBT·긍정심리 기반의 열린 질문으로 감정을 탐색합니다.
    </p>
    <button type="button" class="btn-primary" id="submit-write" ${state.draftText.trim().length >= 5 ? "" : "disabled"}>
      기록하고 AI 피드백 받기
    </button>
    <button type="button" class="btn-secondary" id="reshuffle-question">다른 질문 보기</button>
  `;
}

function renderFeedback() {
  const card = getCard(state.selectedEmotion);
  const entry = state.lastEntry;
  const music = pickRandom(RECOMMENDATIONS.music);
  const quote = pickRandom(RECOMMENDATIONS.quote);
  const image = pickRandom(RECOMMENDATIONS.image);

  return `
    ${renderFlowSteps(2)}
    <div class="feedback-card">
      <div class="fb-title">살랑노트 AI 피드백</div>
      <div class="fb-text">${entry.feedback}</div>
    </div>

    <div class="panel">
      <h2>🎵 감정 회복 추천</h2>
      <div class="recommend-row">
        <span class="chip">🎵 ${music}</span>
        <span class="chip">${image} 이미지</span>
      </div>
      <p style="margin-top:12px;font-style:italic;color:var(--purple-deep);">"${quote}"</p>
    </div>

    <h3 class="section-title">엽서 미리보기</h3>
    <div class="postcard" id="postcard-preview">
      <span class="stamp">${card.emoji}</span>
      <div class="pc-emotion">${card.label}의 하루</div>
      <div class="pc-text">${entry.text.slice(0, 120)}${entry.text.length > 120 ? "…" : ""}</div>
      <div class="pc-footer">— 살랑노트 · ${formatDate(entry.createdAt)}</div>
    </div>

    <button type="button" class="btn-primary" id="save-finish">보관함에 저장</button>
    <button type="button" class="btn-secondary" id="share-community">익명으로 나눔에 공유</button>
    <button type="button" class="btn-secondary" id="export-pdf">PDF로 저장 (미리보기)</button>
  `;
}

function renderCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const entries = loadEntries();
  const entryDates = new Set(entries.map((e) => new Date(e.createdAt).toDateString()));

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = now.toDateString();

  let cells = "";
  for (let i = 0; i < firstDay; i++) cells += `<div class="cal-day empty"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const ds = date.toDateString();
    const hasEntry = entryDates.has(ds);
    const isToday = ds === todayStr;
    cells += `<div class="cal-day ${hasEntry ? "has-entry" : ""} ${isToday ? "today" : ""}" data-date="${ds}">${d}</div>`;
  }

  const monthEntries = entries.filter((e) => {
    const d = new Date(e.createdAt);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  const emotionCounts = {};
  monthEntries.forEach((e) => {
    emotionCounts[e.emotionLabel] = (emotionCounts[e.emotionLabel] || 0) + 1;
  });
  const topEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0];

  return `
    <h3 class="section-title">${year}년 ${month + 1}월 감정 캘린더</h3>
    <div class="panel">
      <div class="calendar-grid">
        ${["일", "월", "화", "수", "목", "금", "토"].map((d) => `<div class="cal-head">${d}</div>`).join("")}
        ${cells}
      </div>
    </div>
    ${
      topEmotion
        ? `<div class="panel"><p>이번 달 가장 많이 느낀 감정: <strong>${topEmotion[0]}</strong> (${topEmotion[1]}회)</p></div>`
        : `<div class="panel"><p>아직 이번 달 기록이 없어요. 오늘 첫 감정을 기록해 보세요.</p></div>`
    }
    <button type="button" class="btn-primary" data-action="start-write">오늘 감정 기록하기</button>
  `;
}

function renderCommunity() {
  const posts = loadCommunity();

  return `
    <h3 class="section-title">감정 나눔 커뮤니티</h3>
    <p style="font-size:0.85rem;color:var(--text-soft);margin:-8px 0 14px;">
      익명으로 마음을 나누고, 따뜻한 이모지로 공감해 보세요.
    </p>
    ${
      posts.length === 0
        ? `<div class="empty-state"><div class="big-emoji">💬</div><p>아직 나눔 글이 없어요.</p></div>`
        : posts
            .map(
              (post) => `
      <article class="community-card" data-post-id="${post.id}">
        <div class="meta">
          <span>${post.emoji} ${post.label}</span>
          <span>·</span>
          <span>${post.time || formatRelative(post.createdAt)}</span>
        </div>
        <div class="body">${escapeHtml(post.text)}</div>
        <div class="reactions">
          ${WARM_EMOJIS.map(
            (emoji) => `
            <button type="button" class="reaction-btn" data-react="${emoji}" data-post="${post.id}">
              ${emoji} ${post.reactions?.[emoji] || 0}
            </button>
          `
          ).join("")}
        </div>
      </article>
    `
            )
            .join("")
    }
  `;
}

function renderArchive() {
  if (state.viewingEntry) return renderEntryDetail(state.viewingEntry);

  const entries = loadEntries();

  return `
    <h3 class="section-title">비운 감정 보관함</h3>
    <p style="font-size:0.85rem;color:var(--text-soft);margin:-8px 0 14px;">
      글로 표현한 감정이 추억과 자산으로 남는 공간입니다.
    </p>
    ${
      entries.length === 0
        ? `
      <div class="empty-state">
        <div class="big-emoji">📖</div>
        <p>아직 저장된 기록이 없어요.<br>첫 감정을 기록해 보세요.</p>
        <button type="button" class="btn-primary" style="max-width:220px;margin:16px auto 0" data-action="start-write">기록 시작하기</button>
      </div>
    `
        : entries
            .map(
              (e) => `
      <div class="archive-item" data-entry-id="${e.id}">
        <span class="emoji">${e.emoji}</span>
        <div class="info">
          <div class="date">${e.emotionLabel} · ${formatDate(e.createdAt)}</div>
          <div class="preview">${escapeHtml(e.text)}</div>
        </div>
      </div>
    `
            )
            .join("")
    }
  `;
}

function renderEntryDetail(entry) {
  return `
    <div class="panel">
      <h2>${entry.emoji} ${entry.emotionLabel}</h2>
      <p style="font-size:0.8rem;color:var(--text-soft);">${formatDate(entry.createdAt)}</p>
    </div>
    <div class="question-box">
      <div class="q-label">열린 질문</div>
      <div class="q-text">${entry.question}</div>
    </div>
    <div class="panel"><p>${escapeHtml(entry.text)}</p></div>
    <div class="feedback-card">
      <div class="fb-title">AI 피드백</div>
      <div class="fb-text">${entry.feedback}</div>
    </div>
    <div class="postcard">
      <span class="stamp">${entry.emoji}</span>
      <div class="pc-emotion">${entry.emotionLabel}의 하루</div>
      <div class="pc-text">${escapeHtml(entry.text.slice(0, 200))}</div>
      <div class="pc-footer">— 살랑노트</div>
    </div>
    <button type="button" class="btn-secondary" id="back-to-archive">목록으로</button>
  `;
}

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

function formatRelative(iso) {
  if (!iso) return "방금";
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "방금";
  if (hours < 24) return `${hours}시간 전`;
  return formatDate(iso);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function render() {
  const renderers = {
    home: renderHome,
    write: renderWrite,
    calendar: renderCalendar,
    community: renderCommunity,
    archive: renderArchive,
  };

  main.innerHTML = renderers[state.route]?.() || "";
  main.classList.remove("fade-in");
  void main.offsetWidth;
  main.classList.add("fade-in");
  bindEvents();
  updateNav();
}

function bindEvents() {
  document.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", () => {
      const action = el.dataset.action;
      if (action === "start-write") navigate("write", { resetWrite: true });
      if (action === "go-calendar") navigate("calendar");
      if (action === "go-community") navigate("community");
      if (action === "go-archive") {
        state.viewingEntry = null;
        navigate("archive");
      }
    });
  });

  document.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.category;
      state.selectedEmotion = null;
      render();
    });
  });

  document.querySelectorAll("[data-emotion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedEmotion = btn.dataset.emotion;
      render();
    });
  });

  document.getElementById("next-to-write")?.addEventListener("click", () => {
    const questions = OPEN_QUESTIONS[state.selectedEmotion] || OPEN_QUESTIONS.calm;
    state.currentQuestion = pickRandom(questions);
    state.writeStep = 1;
    render();
  });

  const draftEl = document.getElementById("draft-text");
  draftEl?.addEventListener("input", (e) => {
    state.draftText = e.target.value;
    const submit = document.getElementById("submit-write");
    if (submit) submit.disabled = state.draftText.trim().length < 5;
  });

  document.getElementById("reshuffle-question")?.addEventListener("click", () => {
    const questions = OPEN_QUESTIONS[state.selectedEmotion] || OPEN_QUESTIONS.calm;
    state.currentQuestion = pickRandom(questions);
    render();
    const el = document.getElementById("draft-text");
    if (el) {
      el.value = state.draftText;
      el.focus();
    }
  });

  document.getElementById("submit-write")?.addEventListener("click", () => {
    const card = getCard(state.selectedEmotion);
    const feedbacks = AI_FEEDBACK[state.selectedEmotion] || AI_FEEDBACK.calm;
    const entry = {
      id: `entry-${Date.now()}`,
      emotionId: state.selectedEmotion,
      emotionLabel: card.label,
      emoji: card.emoji,
      framework: card.framework,
      question: state.currentQuestion,
      text: state.draftText.trim(),
      feedback: pickRandom(feedbacks),
      createdAt: new Date().toISOString(),
    };
    state.lastEntry = entry;
    state.writeStep = 2;
    render();
  });

  document.getElementById("save-finish")?.addEventListener("click", () => {
    if (state.lastEntry) saveEntry(state.lastEntry);
    alert("보관함에 저장되었습니다 🌿");
    navigate("archive", { resetWrite: true });
    state.viewingEntry = state.lastEntry;
    render();
  });

  document.getElementById("share-community")?.addEventListener("click", () => {
    if (!state.lastEntry) return;
    const post = {
      id: `post-${Date.now()}`,
      emotion: state.lastEntry.emotionId,
      emoji: state.lastEntry.emoji,
      label: state.lastEntry.emotionLabel,
      text: state.lastEntry.text,
      createdAt: new Date().toISOString(),
      time: "방금",
      reactions: {},
    };
    saveCommunityPost(post);
    saveEntry(state.lastEntry);
    alert("익명으로 감정 나눔에 공유되었습니다 💜");
    navigate("community", { resetWrite: true });
  });

  document.getElementById("export-pdf")?.addEventListener("click", () => {
    const card = document.getElementById("postcard-preview");
    if (!card) return;
    const w = window.open("", "_blank");
    w.document.write(`
      <!DOCTYPE html><html><head><meta charset="utf-8"><title>살랑노트 엽서</title>
      <style>
        body{font-family:serif;padding:40px;background:#faf8f3;}
        .postcard{background:linear-gradient(145deg,#faf8f3,#e8e0f4);padding:40px;border-radius:16px;max-width:400px;margin:auto;border:1px solid #ccc;}
        .stamp{font-size:2rem;float:right;} .footer{text-align:right;font-size:0.8rem;color:#666;margin-top:24px;}
      </style></head><body>
      <div class="postcard">${card.innerHTML}</div>
      <p style="text-align:center;margin-top:20px;color:#888;">브라우저 인쇄(Cmd+P)로 PDF 저장하세요</p>
      </body></html>
    `);
    w.document.close();
  });

  document.querySelectorAll("[data-entry-id]").forEach((el) => {
    el.addEventListener("click", () => {
      const entry = loadEntries().find((e) => e.id === el.dataset.entryId);
      if (entry) {
        state.viewingEntry = entry;
        render();
      }
    });
  });

  document.getElementById("back-to-archive")?.addEventListener("click", () => {
    state.viewingEntry = null;
    render();
  });

  document.querySelectorAll("[data-react]").forEach((btn) => {
    btn.addEventListener("click", () => {
      updateCommunityReaction(btn.dataset.post, btn.dataset.react);
      render();
    });
  });
}

bottomNav.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.route === "write") {
      navigate("write", { resetWrite: true });
    } else {
      state.viewingEntry = null;
      navigate(btn.dataset.route);
    }
  });
});

backBtn.addEventListener("click", () => {
  if (state.route === "write" && state.writeStep > 0) {
    state.writeStep -= 1;
    render();
    return;
  }
  if (state.viewingEntry) {
    state.viewingEntry = null;
    render();
    return;
  }
  navigate("home");
});

render();
