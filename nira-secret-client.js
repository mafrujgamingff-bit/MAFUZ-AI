(function () {

    let token = sessionStorage.getItem(
        "nira_secret_token"
    );

    const style = document.createElement("style");

    style.textContent = `
    body.nira-secret {
        background:
          radial-gradient(
            circle at 50% 20%,
            #650000 0%,
            #230018 35%,
            #080009 75%
          ) !important;
        color: white !important;
        transition: background 1.2s ease;
    }

    #nira-dark-aura {
        display: none;
        position: fixed;
        top: 12px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9999;
        text-align: center;
        pointer-events: none;
    }

    body.nira-secret #nira-dark-aura {
        display: block;
    }

    .nira-face {
        width: 110px;
        height: 110px;
        margin: auto;
        border-radius: 50%;
        background:
          radial-gradient(circle,
            #410000,
            #100014,
            #000);
        border: 2px solid #ff173f;
        box-shadow:
          0 0 20px #ff002b,
          0 0 45px #8d00ff,
          0 0 75px #6b001e;
        position: relative;
        animation: niraPulse 2s infinite;
    }

    .nira-eye {
        position: absolute;
        top: 40px;
        width: 27px;
        height: 11px;
        background: #ff0022;
        box-shadow:
          0 0 12px red,
          0 0 24px #ff0044;
    }

    .nira-eye.left {
        left: 17px;
        transform: rotate(15deg);
        border-radius: 90% 15%;
    }

    .nira-eye.right {
        right: 17px;
        transform: rotate(-15deg);
        border-radius: 15% 90%;
    }

    .nira-mouth {
        position: absolute;
        top: 72px;
        left: 35px;
        width: 40px;
        height: 13px;
        border-bottom: 3px solid #ff1744;
        border-radius: 0 0 50% 50%;
    }

    .nira-secret-title {
        color: #ff244d;
        font-weight: bold;
        font-size: 13px;
        letter-spacing: 3px;
        text-shadow: 0 0 12px red;
        margin-top: 8px;
    }

    body.nira-secret input {
        border-color: #ff1744 !important;
        box-shadow: 0 0 12px #ff003355;
    }

    body.nira-secret button {
        background: #9d002c !important;
        color: white !important;
    }

    @keyframes niraPulse {
        0%,100% {
            box-shadow:
              0 0 20px red,
              0 0 40px purple;
        }
        50% {
            box-shadow:
              0 0 35px red,
              0 0 75px #a000ff,
              0 0 100px #720018;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .nira-face {
            animation: none;
        }
    }
    `;

    document.head.appendChild(style);

    const aura = document.createElement("div");

    aura.id = "nira-dark-aura";

    aura.innerHTML = `
      <div class="nira-face">
        <div class="nira-eye left"></div>
        <div class="nira-eye right"></div>
        <div class="nira-mouth"></div>
      </div>
      <div class="nira-secret-title">
        NIRA DARK MODE
      </div>
    `;

    document.body.appendChild(aura);

    function darkMode() {
        document.body.classList.add("nira-secret");
    }

    function normalMode() {
        document.body.classList.remove("nira-secret");
    }

    function speak(text) {
        if (!("speechSynthesis" in window)) return;

        window.speechSynthesis.cancel();

        const voice = new SpeechSynthesisUtterance(text);

        voice.lang = "en-US";
        voice.rate = 0.72;
        voice.pitch = 0.45;
        voice.volume = 1;

        window.speechSynthesis.speak(voice);
    }

    function addMessage(text, mine) {

        const input = getInput();

        if (!input) {
            alert(text);
            return;
        }

        let container =
            document.querySelector("#chat") ||
            document.querySelector("#messages") ||
            document.querySelector(".chat") ||
            document.querySelector(".messages") ||
            input.parentElement.parentElement;

        const msg = document.createElement("div");

        msg.textContent =
            (mine ? "তুমি: " : "NIRA: ") + text;

        msg.style.cssText = `
            white-space: pre-wrap;
            padding: 14px;
            margin: 10px;
            border-radius: 15px;
            color: white;
            background: ${
                mine ? "#760025" : "#25002f"
            };
            border: 1px solid #a00055;
            overflow-wrap: anywhere;
        `;

        container.appendChild(msg);
        container.scrollTop = container.scrollHeight;
    }

    function getInput() {
        return document.querySelector(
            'input:not([type]),' +
            'input[type="text"],textarea'
        );
    }

    async function request(url, data) {

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        return {ok: response.ok, result};
    }

    async function processMessage() {

        const input = getInput();

        if (!input) return false;

        const text = input.value.trim();

        if (!text) return false;

        if (text.toLowerCase() === "/lock") {

            if (!token) return false;

            await request("/nira-secret/lock", {
                token
            }).catch(() => {});

            token = null;

            sessionStorage.removeItem(
                "nira_secret_token"
            );

            normalMode();

            input.value = "";

            addMessage("NIRA Secret Mode locked.", false);

            return true;
        }

        if (text.startsWith("/") && text.length > 1) {

            const password = text.slice(1);

            input.value = "";

            addMessage("🔒 ********", true);

            try {
                const {ok, result} = await request(
                    "/nira-secret/unlock",
                    {password}
                );

                if (ok && result.success) {

                    token = result.token;

                    sessionStorage.setItem(
                        "nira_secret_token",
                        token
                    );

                    darkMode();

                    addMessage(
                        "🔥 WELCOME TO FREE FIRE CHAT!\n\n" +
                        "I AM DARK NIRA.\n" +
                        "CREATED BY MAFUZ.\n\n" +
                        "SECRET MODE ACTIVATED.",
                        false
                    );

                    speak("Welcome to Free Fire Chat");

                } else {

                    addMessage(
                        "🔒 ভুল পাসওয়ার্ড!",
                        false
                    );
                }

            } catch {
                addMessage(
                    "Server connection failed.",
                    false
                );
            }

            return true;
        }

        if (token) {

            input.value = "";

            addMessage(text, true);

            try {

                const {ok, result} = await request(
                    "/nira-secret/chat",
                    {token, message: text}
                );

                if (!ok) {

                    token = null;

                    sessionStorage.removeItem(
                        "nira_secret_token"
                    );

                    normalMode();

                    addMessage(
                        "Secret mode expired. আবার আনলক করো।",
                        false
                    );

                } else {

                    addMessage(result.message, false);
                }

            } catch {

                addMessage(
                    "Server connection failed.",
                    false
                );
            }

            return true;
        }

        return false;
    }

    if (token) {
        darkMode();
    }

    document.addEventListener("keydown", function (e) {

        if (e.key !== "Enter" || e.shiftKey) return;

        const input = getInput();

        if (e.target !== input) return;

        const text = input.value.trim();

        if (
            text.startsWith("/") ||
            token
        ) {
            e.preventDefault();
            e.stopImmediatePropagation();

            processMessage();
        }

    }, true);

    document.addEventListener("click", function (e) {

        const button = e.target.closest("button");

        if (!button) return;

        const input = getInput();

        if (!input) return;

        const text = input.value.trim();

        if (text.startsWith("/") || token) {

            e.preventDefault();
            e.stopImmediatePropagation();

            processMessage();
        }

    }, true);

})();
