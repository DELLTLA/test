// script.js — ตรรกะของแบบทดสอบวิชาสมุนไพร (Windows 95 theme)
(function () {
  "use strict";

  const THAI_LETTERS = ["ก", "ข", "ค", "ง"];

  /** state **/
  let currentIndex = 0;
  let score = 0;
  let answered = false;
  let userAnswers = []; // { chosenIndex, correct }

  /** DOM refs **/
  const startScreen = document.getElementById("startScreen");
  const quizScreen = document.getElementById("quizScreen");
  const resultScreen = document.getElementById("resultScreen");
  const reviewScreen = document.getElementById("reviewScreen");

  const startBtn = document.getElementById("startBtn");
  const nextBtn = document.getElementById("nextBtn");
  const restartBtn = document.getElementById("restartBtn");
  const reviewBtn = document.getElementById("reviewBtn");
  const backToResultBtn = document.getElementById("backToResultBtn");

  const questionCounter = document.getElementById("questionCounter");
  const scoreLabel = document.getElementById("scoreLabel");
  const progressFill = document.getElementById("progressFill");
  const questionText = document.getElementById("questionText");
  const choicesList = document.getElementById("choicesList");
  const feedbackArea = document.getElementById("feedbackArea");

  const finalScore = document.getElementById("finalScore");
  const finalPercent = document.getElementById("finalPercent");
  const resultComment = document.getElementById("resultComment");
  const resultIcon = document.getElementById("resultIcon");
  const reviewList = document.getElementById("reviewList");

  const statusLeft = document.getElementById("statusLeft");
  const statusRight = document.getElementById("statusRight");
  const clockEl = document.getElementById("clock");

  const minimizeBtn = document.getElementById("minimizeBtn");
  const maximizeBtn = document.getElementById("maximizeBtn");
  const closeBtn = document.getElementById("closeBtn");
  const mainWindow = document.getElementById("mainWindow");
  const deskIcon = document.getElementById("deskIcon");
  const taskbarApp = document.getElementById("taskbarApp");

  function showScreen(el) {
    [startScreen, quizScreen, resultScreen, reviewScreen].forEach((s) =>
      s.classList.add("hidden")
    );
    el.classList.remove("hidden");
  }

  /** ---------------- Clock (Win95 taskbar) ---------------- **/
  function updateClock() {
    const now = new Date();
    let h = now.getHours();
    const m = now.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    clockEl.textContent = `${h}:${m} ${ampm}`;
  }
  updateClock();
  setInterval(updateClock, 1000 * 15);

  /** ---------------- Start ---------------- **/
  startBtn.addEventListener("click", startQuiz);
  deskIcon.addEventListener("dblclick", () => {
    if (mainWindow.classList.contains("hidden")) {
      mainWindow.classList.remove("hidden");
    }
  });

  function startQuiz() {
    currentIndex = 0;
    score = 0;
    userAnswers = new Array(QUESTIONS.length).fill(null);
    showScreen(quizScreen);
    statusLeft.textContent = "กำลังทำแบบทดสอบ...";
    renderQuestion();
  }

  /** ---------------- Render a question ---------------- **/
  function renderQuestion() {
    answered = false;
    const q = QUESTIONS[currentIndex];

    questionCounter.textContent = `ข้อ ${currentIndex + 1} / ${QUESTIONS.length}`;
    scoreLabel.textContent = `คะแนน: ${score}`;
    progressFill.style.width = `${(currentIndex / QUESTIONS.length) * 100}%`;

    questionText.textContent = `${currentIndex + 1}. ${q.question}`;

    choicesList.innerHTML = "";
    q.choices.forEach((choiceText, i) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.setAttribute("data-index", i);
      btn.innerHTML = `<span class="choice-letter">${THAI_LETTERS[i]}</span><span class="choice-text"></span>`;
      btn.querySelector(".choice-text").textContent = choiceText;
      btn.addEventListener("click", () => selectAnswer(i));
      choicesList.appendChild(btn);
    });

    feedbackArea.innerHTML = "";
    nextBtn.disabled = true;
    nextBtn.textContent =
      currentIndex === QUESTIONS.length - 1 ? "ดูผลคะแนน ▶" : "ข้อถัดไป ▶";
  }

  /** ---------------- Handle answer selection ---------------- **/
  function selectAnswer(chosenIndex) {
    if (answered) return;
    answered = true;

    const q = QUESTIONS[currentIndex];
    const isCorrect = chosenIndex === q.answerIndex;
    if (isCorrect) score++;

    userAnswers[currentIndex] = { chosenIndex, correct: isCorrect };

    // disable all choice buttons & mark correct/wrong
    const buttons = choicesList.querySelectorAll(".choice-btn");
    buttons.forEach((btn) => {
      btn.disabled = true;
      const idx = parseInt(btn.getAttribute("data-index"), 10);
      if (idx === q.answerIndex) {
        btn.classList.add("correct-answer");
      } else if (idx === chosenIndex) {
        btn.classList.add("wrong-answer");
      }
    });

    // feedback box
    const box = document.createElement("div");
    box.className = "feedback-box " + (isCorrect ? "correct" : "wrong");
    box.innerHTML = `
      <div class="feedback-icon">${isCorrect ? "เย้้้้้้้" : "บ่ถูก"}</div>
      <div>
        <p class="feedback-title">${isCorrect ? "ถูกต้อง!" : "ไม่ถูกต้อง"}</p>
        <p class="feedback-text"></p>
      </div>
    `;
    box.querySelector(".feedback-text").textContent = q.explanation;
    feedbackArea.appendChild(box);

    scoreLabel.textContent = `คะแนน: ${score}`;
    statusLeft.textContent = isCorrect ? "ตอบถูก!" : "ตอบผิด";
    nextBtn.disabled = false;
    nextBtn.focus();
  }

  /** ---------------- Next question / finish ---------------- **/
  nextBtn.addEventListener("click", () => {
    if (currentIndex < QUESTIONS.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  });

  function finishQuiz() {
    progressFill.style.width = "100%";
    const percent = Math.round((score / QUESTIONS.length) * 100);
    finalScore.textContent = score;
    finalPercent.textContent = `${percent}%`;

    let comment, icon;
    if (percent >= 80) {
      comment = "ยอดเยี่ยมมาก! คุณมีความเข้าใจเรื่องสมุนไพรไทยเป็นอย่างดี";
      icon = "เก่งเกิน";
    } else if (percent >= 60) {
      comment = "ทำได้ดี! ลองทบทวนบางหัวข้อเพิ่มเติมเพื่อความแม่นยำยิ่งขึ้น";
      icon = "🙋‍♀️️";
    } else if (percent >= 40) {
      comment = "พอใช้ได้ ควรทบทวนเนื้อหาเรื่องสรรพคุณและข้อควรระวังเพิ่มเติม";
      icon = "🙋‍♀️️";
    } else {
      comment = "ควรกลับไปทบทวนเนื้อหาวิชาสมุนไพรอีกครั้งก่อนสอบจริง";
      icon = "🙋‍♀️️";
    }
    resultComment.textContent = comment;
    resultIcon.textContent = icon;

    statusLeft.textContent = "ทำแบบทดสอบเสร็จสิ้น";
    statusRight.textContent = `คะแนน ${score}/${QUESTIONS.length}`;
    showScreen(resultScreen);
  }

  /** ---------------- Restart ---------------- **/
  restartBtn.addEventListener("click", startQuiz);

  /** ---------------- Review ---------------- **/
  reviewBtn.addEventListener("click", () => {
    renderReview();
    showScreen(reviewScreen);
  });
  backToResultBtn.addEventListener("click", () => {
    showScreen(resultScreen);
  });

  function renderReview() {
    reviewList.innerHTML = "";
    QUESTIONS.forEach((q, i) => {
      const ua = userAnswers[i];
      const item = document.createElement("div");
      item.className = "review-item";

      const statusSpan = ua && ua.correct
        ? `<span class="review-status ok">ถูก</span>`
        : `<span class="review-status bad">ผิด</span>`;

      const chosenText = ua ? q.choices[ua.chosenIndex] : "(ไม่ได้ตอบ)";
      const correctText = q.choices[q.answerIndex];

      item.innerHTML = `
        <div class="review-q">${i + 1}. ${escapeHtml(q.question)} ${statusSpan}</div>
        ${
          ua && !ua.correct
            ? `<div class="review-answer">คำตอบของคุณ: ${THAI_LETTERS[ua.chosenIndex]}. ${escapeHtml(chosenText)}</div>`
            : ""
        }
        <div class="review-answer">คำตอบที่ถูกต้อง: ${THAI_LETTERS[q.answerIndex]}. ${escapeHtml(correctText)}</div>
        <div class="review-explain">${escapeHtml(q.explanation)}</div>
      `;
      reviewList.appendChild(item);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /** ---------------- Fake window controls (Win95 flavor) ---------------- **/
  minimizeBtn.addEventListener("click", () => {
    mainWindow.classList.add("hidden");
  });
  maximizeBtn.addEventListener("click", () => {
    mainWindow.classList.toggle("maximized");
  });
  closeBtn.addEventListener("click", () => {
    const ok = confirm("ต้องการปิดโปรแกรม สมุนไพร.exe ใช่หรือไม่?");
    if (ok) {
      mainWindow.classList.add("hidden");
    }
  });
  taskbarApp.addEventListener("click", () => {
    mainWindow.classList.remove("hidden");
  });

  /** ---------------- Init ---------------- **/
  showScreen(startScreen);
})();
