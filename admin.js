/*************** LOGIN & SESSION ***************/
const DEFAULT_PASSWORD = "admin123";

if (!localStorage.getItem("admin_password")) {
    localStorage.setItem("admin_password", DEFAULT_PASSWORD);
}

const loginBox = document.getElementById("loginBox");
const adminPanel = document.getElementById("adminPanel");
const loginMsg = document.getElementById("loginMsg");

if (localStorage.getItem("admin_logged_in") === "true") {
    loginBox.classList.add("hidden");
    adminPanel.classList.remove("hidden");
    initAdmin();
}

function login() {
    const entered = document.getElementById("password").value;
    const saved = localStorage.getItem("admin_password");

    if (entered === saved) {
        localStorage.setItem("admin_logged_in", "true");
        loginBox.classList.add("hidden");
        adminPanel.classList.remove("hidden");
        initAdmin();
    } else {
        loginMsg.innerText = "Incorrect password";
    }
}

function logout() {
    if (!confirm("Logout from admin panel?")) return;

    localStorage.removeItem("admin_logged_in");
    adminPanel.classList.add("hidden");
    loginBox.classList.remove("hidden");
}

/*************** ADMIN DATA ***************/
const input = document.getElementById("paraInput");
const list = document.getElementById("paraList");
const msg = document.getElementById("msg");
const categorySelect = document.getElementById("category");

let data;

function initAdmin() {
    data = JSON.parse(localStorage.getItem("typing_paragraphs")) || {
        CHSL: [],
        CGL: [],
        STENO: [],
        CUSTOM: []
    };
    renderList();
}

/*************** PARAGRAPH CONTROLS ***************/
function addParagraph() {
    const text = input.value.trim();
    const cat = categorySelect.value;

    if (!text) {
        alert("Paragraph cannot be empty");
        return;
    }

    data[cat].push(text);
    localStorage.setItem("typing_paragraphs", JSON.stringify(data));

    input.value = "";
    msg.innerText = `Paragraph added to ${cat} ✔`;
    renderList();
}

function deleteParagraph(cat, index) {
    if (!confirm("Delete this paragraph?")) return;

    data[cat].splice(index, 1);
    localStorage.setItem("typing_paragraphs", JSON.stringify(data));
    renderList();
}

/*************** RESET CONTROLS ***************/
function clearCategory() {
    const cat = categorySelect.value;
    if (!confirm(`Clear ALL paragraphs from ${cat}?`)) return;

    data[cat] = [];
    localStorage.setItem("typing_paragraphs", JSON.stringify(data));
    msg.innerText = `${cat} paragraphs cleared ✔`;
    renderList();
}

function clearAll() {
    if (!confirm("This will delete ALL paragraphs. Continue?")) return;

    data = { CHSL: [], CGL: [], STENO: [], CUSTOM: [] };
    localStorage.setItem("typing_paragraphs", JSON.stringify(data));
    msg.innerText = "All paragraphs cleared ✔";
    renderList();
}

/*************** PASSWORD CHANGE ***************/
function changePassword() {
    const oldP = document.getElementById("oldPass").value;
    const newP = document.getElementById("newPass").value;
    const confirmP = document.getElementById("confirmPass").value;
    const saved = localStorage.getItem("admin_password");
    const msgBox = document.getElementById("passMsg");

    msgBox.className = "";
    msgBox.innerText = "";

    if (oldP !== saved) {
        msgBox.className = "error";
        msgBox.innerText = "Old password is incorrect";
        return;
    }

    if (newP.length < 4) {
        msgBox.className = "error";
        msgBox.innerText = "New password must be at least 4 characters";
        return;
    }

    if (newP !== confirmP) {
        msgBox.className = "error";
        msgBox.innerText = "Passwords do not match";
        return;
    }

    localStorage.setItem("admin_password", newP);
    msgBox.className = "success";
    msgBox.innerText = "Password changed successfully ✔";

    document.getElementById("oldPass").value = "";
    document.getElementById("newPass").value = "";
    document.getElementById("confirmPass").value = "";
}

/*************** RENDER ***************/
function renderList() {
    list.innerHTML = "";

    for (const cat in data) {
        if (data[cat].length === 0) continue;

        const title = document.createElement("h4");
        title.className = "category";
        title.innerText = cat + " Paragraphs";
        list.appendChild(title);

        data[cat].forEach((p, i) => {
            const div = document.createElement("div");
            div.className = "item";
            div.innerHTML = `
                <div>${p}</div>
                <button onclick="deleteParagraph('${cat}', ${i})">Delete</button>
            `;
            list.appendChild(div);
        });
    }
}
