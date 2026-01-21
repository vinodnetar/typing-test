/**************** EXAM PRESETS ****************/
const EXAM_CONFIG = {
    CHSL: { speed: 29, error: 10 },
    CGL: { speed: 35, error: 5 },
    STENO: { speed: 30, error: 7 },
    CUSTOM: { speed: 32, error: 8 }
};

/**************** ELEMENTS ****************/
const examText = document.getElementById("examText");
const examScreen = document.getElementById("examScreen");
const resultScreen = document.getElementById("resultScreen");
const input = document.getElementById("examInput");
const submitBtn = document.getElementById("submitBtn");
const examType = document.getElementById("examType");

const toggleBtn = document.getElementById("toggleScreenBtn");
const fullBtn = document.getElementById("fullScreenBtn");
const themeBtn = document.getElementById("themeBtn");
const timerEl = document.getElementById("examTimer");

const grossEl = document.getElementById("gross");
const netEl = document.getElementById("net");
const errorPercentEl = document.getElementById("errorPercent");
const typedCharsEl = document.getElementById("typedChars");
const givenCharsEl = document.getElementById("givenChars");
const fullMistakesEl = document.getElementById("fullMistakes");
const halfMistakesEl = document.getElementById("halfMistakes");
const errorsEl = document.getElementById("errors");
const omissionsEl = document.getElementById("omissions");
const timeUsedEl = document.getElementById("timeUsed");
const finalStatus = document.getElementById("finalStatus");
const examLabel = document.getElementById("examLabel");
const resultRow = document.getElementById("resultRow").children;

const typedPara = document.getElementById("typedPara");
const originalPara = document.getElementById("originalPara");

/**************** DARK MODE ****************/
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeBtn.innerText = "☀ Light";
} else {
    themeBtn.innerText = "🌙 Dark";
}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const d = document.body.classList.contains("dark");
    themeBtn.innerText = d ? "☀ Light" : "🌙 Dark";
    localStorage.setItem("theme", d ? "dark" : "light");
});

/**************** PARAGRAPH SOURCE (ADMIN MULTI – SAFE) ****************/
const defaultParagraph =
`India has often been a victim of terrorism and understands the challenges that emerge in its wake.`;

// Admin controlled paragraph list
const adminParagraphs =
    JSON.parse(localStorage.getItem("typing_paragraphs")) || [];

let paragraph = defaultParagraph;

if (adminParagraphs.length > 0) {
    paragraph = adminParagraphs[
        Math.floor(Math.random() * adminParagraphs.length)
    ];
}

examText.innerText = paragraph;

/**************** TIMER ****************/
const TOTAL_TIME = 15 * 60;
let timeLeft = TOTAL_TIME;
let timerInterval = null;
let startTime = null;
let examStarted = false;

function updateTimerUI() {
    const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const s = String(timeLeft % 60).padStart(2, "0");
    timerEl.innerText = `${m}:${s}`;
}
updateTimerUI();

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerUI();
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitExam(true);
        }
    }, 1000);
}

input.addEventListener("input", () => {
    if (!examStarted) {
        examStarted = true;
        startTime = Date.now();
        startTimer();
    }
});

/**************** SUBMIT ****************/
submitBtn.addEventListener("click", () => submitExam(false));

function submitExam(auto) {
    if (!startTime) return;
    clearInterval(timerInterval);

    examScreen.style.display = "none";
    resultScreen.style.display = "block";

    const typedText = input.value.trim();
    const timeTakenMin = (Date.now() - startTime) / 60000;

    const grossStrokes = typedText.length;
    const givenStrokes = paragraph.length;

    const typedWords = typedText.split(/\s+/).filter(Boolean);
    const givenWords = paragraph.split(/\s+/).filter(Boolean);

    let fullMistakes = 0;
    let halfMistakes = 0;
    let omissions = 0;

    const maxWords = Math.max(typedWords.length, givenWords.length);

    for (let i = 0; i < maxWords; i++) {
        const t = typedWords[i];
        const g = givenWords[i];

        if (!t && g) {
            fullMistakes++;
            omissions++;
        } else if (t && !g) {
            fullMistakes++;
        } else if (t && g) {
            if (t === g) continue;
            if (t.toLowerCase() === g.toLowerCase()) halfMistakes++;
            else if (
                t.replace(/[.,!?]/g, "") ===
                g.replace(/[.,!?]/g, "")
            ) halfMistakes++;
            else fullMistakes++;
        }
    }

    const totalErrors = fullMistakes + halfMistakes * 0.5;
    const gwpm = (grossStrokes / 5) / timeTakenMin;
    const nwpm = gwpm - (totalErrors / 5);
    const errorPercent = (totalErrors * 100) / (grossStrokes / 5);

    const cfg = EXAM_CONFIG[examType.value];
    const qualified =
        nwpm >= cfg.speed && errorPercent <= cfg.error;

    examLabel.innerText =
        `${examType.value} Test (Speed ${cfg.speed} WPM, Max Error ${cfg.error}%)`;

    finalStatus.innerText = qualified
        ? "QUALIFIED ✅"
        : errorPercent > cfg.error
        ? "DISQUALIFIED ❌ (Error % exceeded)"
        : "PRACTICE MORE ❌ (Speed below cutoff)";
    finalStatus.className = "status " + (qualified ? "qualified" : "fail");

    grossEl.innerText = gwpm.toFixed(2);
    netEl.innerText = nwpm.toFixed(2);
    errorPercentEl.innerText = errorPercent.toFixed(2) + " %";
    typedCharsEl.innerText = grossStrokes;
    givenCharsEl.innerText = givenStrokes;
    omissionsEl.innerText = omissions;
    fullMistakesEl.innerText = fullMistakes;
    halfMistakesEl.innerText = halfMistakes;
    errorsEl.innerText = totalErrors.toFixed(1);
    timeUsedEl.innerText = timeTakenMin.toFixed(2);

    for (let i = 1; i <= 5; i++) {
        resultRow[i].innerText = qualified ? "Qualified" : "Practice More";
        resultRow[i].className = qualified ? "result-pass" : "result-fail";
    }

    renderParagraphVisualSmart(typedWords, givenWords);
}

/**************** VISUAL WORD ALIGNMENT ****************/
function renderParagraphVisualSmart(typedWords, givenWords) {
    let i = 0, j = 0;
    let typedHTML = "", originalHTML = "";

    while (i < typedWords.length || j < givenWords.length) {
        if (typedWords[i] === givenWords[j]) {
            typedHTML += `<span class="correct">${typedWords[i]}</span> `;
            originalHTML += `<span class="correct">${givenWords[j]}</span> `;
            i++; j++;
        }
        else if (typedWords[i] && typedWords[i] === givenWords[j + 1]) {
            typedHTML += `<span class="wrong">&nbsp;</span> `;
            originalHTML += `<span class="wrong">${givenWords[j]}</span> `;
            j++;
        }
        else if (typedWords[i + 1] && typedWords[i + 1] === givenWords[j]) {
            typedHTML += `<span class="wrong">${typedWords[i]}</span> `;
            i++;
        }
        else {
            if (typedWords[i]) {
                typedHTML += `<span class="wrong">${typedWords[i]}</span> `;
                i++;
            }
            if (givenWords[j]) {
                originalHTML += `<span class="wrong">${givenWords[j]}</span> `;
                j++;
            }
        }
    }

    typedPara.innerHTML = typedHTML;
    originalPara.innerHTML = originalHTML;
}

/**************** SCREEN TOGGLES ****************/
toggleBtn.addEventListener("click", () => {
    examScreen.classList.toggle("half");
    toggleBtn.innerText = examScreen.classList.contains("half")
        ? "Full Screen View"
        : "Half Screen";
});

fullBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

/**************** SECURITY ****************/
input.addEventListener("paste", e => e.preventDefault());
