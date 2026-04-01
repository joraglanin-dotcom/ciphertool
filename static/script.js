const cipherMeta = {
    caesar: {
        title: "Caesar",
        subtitle: "Классический сдвиговый шифр",
        type: "Сдвиг",
        keyNeed: "Нет",
        langs: "EN / RU / UK / DE",
        level: "Низкая",
        icon: "fa-rotate",
        desc: "Шифр Цезаря сдвигает каждую букву на заданное число позиций. Подходит для демонстрации базовых принципов криптографии."
    },
    atbash: {
        title: "Atbash",
        subtitle: "Зеркальная замена символов",
        type: "Замена",
        keyNeed: "Нет",
        langs: "EN / RU / UK / DE",
        level: "Низкая",
        icon: "fa-arrows-left-right",
        desc: "Atbash заменяет буквы на симметричные с конца алфавита. Один и тот же алгоритм работает и для шифрования, и для расшифровки."
    },
    reverse: {
        title: "Reverse",
        subtitle: "Разворот строки",
        type: "Перестановка",
        keyNeed: "Нет",
        langs: "Любой текст",
        level: "Низкая",
        icon: "fa-right-left",
        desc: "Переворачивает текст задом наперёд. Это не криптография в строгом смысле, но полезный демонстрационный режим."
    },
    rot13: {
        title: "ROT13",
        subtitle: "Английский сдвиг на 13",
        type: "Сдвиг",
        keyNeed: "Нет",
        langs: "EN",
        level: "Низкая",
        icon: "fa-repeat",
        desc: "ROT13 — специальный случай шифра Цезаря для английского языка со сдвигом на 13. Один и тот же режим шифрует и расшифровывает."
    },
    base64: {
        title: "Base64",
        subtitle: "Кодирование байтов в текст",
        type: "Кодирование",
        keyNeed: "Нет",
        langs: "Любой UTF-8",
        level: "Низкая",
        icon: "fa-code",
        desc: "Base64 не является шифром. Это способ представить данные в текстовом виде для передачи и хранения."
    },
    vigenere: {
        title: "Vigenère",
        subtitle: "Шифр с буквенным ключом",
        type: "Полиалфавитный",
        keyNeed: "Да",
        langs: "EN / RU / UK",
        level: "Средняя",
        icon: "fa-key",
        desc: "Шифр Виженера использует ключевое слово. Каждая буква текста сдвигается на величину, зависящую от буквы ключа."
    },
    xor: {
        title: "XOR",
        subtitle: "Побитовое шифрование",
        type: "Побитовое",
        keyNeed: "Да",
        langs: "Любой UTF-8",
        level: "Средняя",
        icon: "fa-microchip",
        desc: "XOR работает по байтам и поддерживает Unicode. При шифровании выводится HEX, при расшифровке ожидается HEX-строка."
    },
    binary: {
        title: "Binary",
        subtitle: "Представление текста в битах",
        type: "Кодирование",
        keyNeed: "Нет",
        langs: "Любой UTF-8",
        level: "Низкая",
        icon: "fa-code-branch",
        desc: "Преобразует UTF-8 байты текста в двоичный вид. Обратный режим собирает байты обратно в текст."
    },
    morse: {
        title: "Morse",
        subtitle: "Азбука Морзе",
        type: "Кодирование",
        keyNeed: "Нет",
        langs: "EN / RU / UK + цифры",
        level: "Низкая",
        icon: "fa-wave-square",
        desc: "Преобразует символы в точки и тире. Для разделения слов используется символ '/'."
    }
};

function toggleFields() {
    const cipher = document.getElementById("cipherSelect").value;
    const shiftField = document.getElementById("shiftField");
    const keyField = document.getElementById("keyField");

    shiftField.classList.add("hidden");
    keyField.classList.add("hidden");

    if (cipher === "caesar") {
        shiftField.classList.remove("hidden");
    }

    if (cipher === "vigenere" || cipher === "xor") {
        keyField.classList.remove("hidden");
    }
}

function updateCipherCard() {
    const cipher = document.getElementById("cipherSelect").value;
    const meta = cipherMeta[cipher];
    if (!meta) return;

    document.getElementById("cipherTitle").innerText = meta.title;
    document.getElementById("cipherSubtitle").innerText = meta.subtitle;
    document.getElementById("cipherType").innerText = meta.type;
    document.getElementById("cipherKeyNeed").innerText = meta.keyNeed;
    document.getElementById("cipherLangs").innerText = meta.langs;
    document.getElementById("cipherLevel").innerText = meta.level;
    document.getElementById("cipherDescription").innerText = meta.desc;

    const icon = document.getElementById("cipherIcon");
    icon.className = "fas " + meta.icon;
}

function updateCharCount() {
    const text = document.getElementById("textInput").value || "";
    document.getElementById("charCount").innerText = `${text.length} символов`;
}

function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerText = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-6px)";
        setTimeout(() => toast.remove(), 250);
    }, 2600);
}

function copyResult() {
    const resultElement = document.getElementById("resultText");
    if (!resultElement || !resultElement.innerText.trim()) {
        showToast("Нет результата для копирования", "error");
        return;
    }

    navigator.clipboard.writeText(resultElement.innerText)
        .then(() => showToast("Результат скопирован"))
        .catch(() => showToast("Не удалось скопировать текст", "error"));
}

function clearForm() {
    document.getElementById("textInput").value = "";
    document.getElementById("keyInput").value = "";
    document.getElementById("shiftInput").value = 3;
    document.getElementById("resultText").innerText = "";
    document.getElementById("resultBlock").classList.add("hidden");
    updateCharCount();
    showToast("Форма очищена");
}

function generateRandomKey() {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZабвгдеёжзийклмнопрстуфхцчшщъыьэюя0123456789";
    let key = "";
    for (let i = 0; i < 10; i++) {
        key += chars[Math.floor(Math.random() * chars.length)];
    }
    document.getElementById("keyInput").value = key;
    showToast("Случайный ключ создан");
}

function toggleMenu(element) {
    const allMenus = document.querySelectorAll(".dropdown-content");
    const currentMenu = element.nextElementSibling;

    allMenus.forEach(menu => {
        if (menu !== currentMenu) {
            menu.classList.remove("show");
        }
    });

    currentMenu.classList.toggle("show");
}

document.addEventListener("click", function (e) {
    if (!e.target.closest(".dropdown")) {
        document.querySelectorAll(".dropdown-content").forEach(menu => {
            menu.classList.remove("show");
        });
    }
});

function setupModeTabs() {
    const modeInput = document.getElementById("modeInput");
    const tabs = document.querySelectorAll(".mode-tab");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            modeInput.value = tab.dataset.mode;
        });
    });
}

function setupThemes() {
    const themeButtons = document.querySelectorAll("[data-theme-btn]");
    const savedTheme = localStorage.getItem("cipher_theme") || "dark";

    document.documentElement.setAttribute("data-theme", savedTheme);

    themeButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.themeBtn === savedTheme);

        btn.addEventListener("click", () => {
            const theme = btn.dataset.themeBtn;
            document.documentElement.setAttribute("data-theme", theme);
            localStorage.setItem("cipher_theme", theme);

            themeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            showToast(`Тема переключена: ${theme}`);
        });
    });
}

function saveHistoryItem() {
    const result = window.SERVER_RESULT;
    const text = window.SERVER_TEXT;
    const cipher = window.SERVER_CIPHER;
    const mode = window.SERVER_MODE;

    if (!result || !text) return;

    const history = JSON.parse(localStorage.getItem("cipher_history") || "[]");
    const item = {
        text,
        result,
        cipher,
        mode,
        date: new Date().toLocaleString("ru-RU")
    };

    const alreadyExists = history.some(h =>
        h.text === item.text &&
        h.result === item.result &&
        h.cipher === item.cipher &&
        h.mode === item.mode
    );

    if (!alreadyExists) {
        history.unshift(item);
        localStorage.setItem("cipher_history", JSON.stringify(history.slice(0, 12)));
    }
}

function renderHistory() {
    const historyList = document.getElementById("historyList");
    const history = JSON.parse(localStorage.getItem("cipher_history") || "[]");

    if (!history.length) {
        historyList.innerHTML = `<div class="history-item"><div class="history-text">История пока пуста. Выполни первое шифрование или расшифровку.</div></div>`;
        return;
    }

    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item">
            <div class="history-top">
                <span class="history-badge">
                    <i class="fas fa-shield-alt"></i>
                    ${item.cipher} / ${item.mode === "encrypt" ? "encrypt" : "decrypt"}
                </span>
                <span class="history-date">${item.date}</span>
            </div>
            <div class="history-text">${escapeHtml(item.text).slice(0, 120)}</div>
            <div class="history-actions">
                <button class="history-btn" onclick="reuseHistory(${index})">Повторить</button>
                <button class="history-btn" onclick="copyHistoryResult(${index})">Копировать результат</button>
                <button class="history-btn delete" onclick="deleteHistoryItem(${index})">Удалить</button>
            </div>
        </div>
    `).join("");
}

function reuseHistory(index) {
    const history = JSON.parse(localStorage.getItem("cipher_history") || "[]");
    const item = history[index];
    if (!item) return;

    document.getElementById("textInput").value = item.text;
    document.getElementById("cipherSelect").value = item.cipher;
    document.getElementById("modeInput").value = item.mode;

    document.querySelectorAll(".mode-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.mode === item.mode);
    });

    toggleFields();
    updateCipherCard();
    updateCharCount();
    showToast("Данные подставлены из истории");
}

function copyHistoryResult(index) {
    const history = JSON.parse(localStorage.getItem("cipher_history") || "[]");
    const item = history[index];
    if (!item) return;

    navigator.clipboard.writeText(item.result)
        .then(() => showToast("Результат из истории скопирован"))
        .catch(() => showToast("Ошибка копирования", "error"));
}

function deleteHistoryItem(index) {
    const history = JSON.parse(localStorage.getItem("cipher_history") || "[]");

    if (index < 0 || index >= history.length) return;

    history.splice(index, 1);
    localStorage.setItem("cipher_history", JSON.stringify(history));
    renderHistory();
    showToast("Запись удалена");
}

function clearHistory() {
    localStorage.removeItem("cipher_history");
    renderHistory();
    showToast("История очищена");
}

function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function setupAjaxForm() {
    const form = document.getElementById("cipherForm");

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const payload = {
            text: document.getElementById("textInput").value,
            cipher: document.getElementById("cipherSelect").value,
            shift: document.getElementById("shiftInput").value || 3,
            key: document.getElementById("keyInput").value || "",
            mode: document.getElementById("modeInput").value
        };

        try {
            const response = await fetch("/process", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            const resultBlock = document.getElementById("resultBlock");
            const resultText = document.getElementById("resultText");

            resultText.innerText = data.result || "Нет результата";
            resultBlock.classList.remove("hidden");

            window.SERVER_RESULT = data.result || "";
            window.SERVER_TEXT = payload.text;
            window.SERVER_CIPHER = payload.cipher;
            window.SERVER_MODE = payload.mode;

            saveHistoryItem();
            renderHistory();
            showToast("Готово");
        } catch (error) {
            showToast("Ошибка при обработке", "error");
        }
    });
}

window.addEventListener("load", () => {
    setupThemes();
    setupModeTabs();
    toggleFields();
    updateCipherCard();
    updateCharCount();
    renderHistory();
    setupAjaxForm();

    const textInput = document.getElementById("textInput");
    textInput.addEventListener("input", updateCharCount);
});