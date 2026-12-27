const express = require("express");
const app = express();

app.use(express.json());

function getAnswer(message) {
  const q = message.toLowerCase();

  if (q.includes("সালাম") || q.includes("আসসালামু")) {
    return "ওয়ালাইকুম আসসালাম! ❤️ আমি MAFUZ AI। কীভাবে সাহায্য করতে পারি?";
  }

  if (q.includes("তোমার নাম")) {
    return "আমার নাম MAFUZ AI। আমি তোমার বাংলা AI Assistant!";
  }

  if (q.includes("কেমন আছ")) {
    return "আমি ভালো আছি! তুমি কেমন আছো?";
  }

  if (q.includes("তোমাকে কে বানিয়েছে") || q.includes("তোমার নির্মাতা")) {
    return "আমাকে MAFUZ AI প্রজেক্ট হিসেবে তৈরি করা হচ্ছে!";
  }

  if (q.includes("সময়") || q.includes("কয়টা বাজে")) {
    return "এখন সময়: " + new Date().toLocaleTimeString("bn-BD");
  }

  if (q.includes("তারিখ")) {
    return "আজকের তারিখ: " + new Date().toLocaleDateString("bn-BD");
  }

  if (q.includes("ধন্যবাদ")) {
    return "তোমাকে স্বাগতম! 😊";
  }

  if (q.includes("বিদায়")) {
    return "আবার কথা হবে! MAFUZ AI ব্যবহার করার জন্য ধন্যবাদ।";
  }

  return "তোমার প্রশ্নটি বুঝেছি। আমি MAFUZ AI-এর প্রাথমিক সংস্করণ। এই প্রশ্নের উত্তর আমার নিয়মভিত্তিক জ্ঞানে এখনো নেই।";
}


/* MAFUZ_NIRA_SECRET_V1 */
require("./nira-secret-mode")(app);

app.use((req, res, next) => {

    if (req.path !== "/" || req.method !== "GET") {
        return next();
    }

    const originalSend = res.send;

    res.send = function (body) {

        if (
            typeof body === "string" &&
            /<\/body>/i.test(body)
        ) {
            body = body.replace(
                /<\/body>/i,
                '<script src="/nira-secret-client.js"></script></body>'
            );
        }

        return originalSend.call(this, body);
    };

    next();
});

app.get("/", (req, res) => {
res.send(`
<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAFUZ AI</title>

<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  padding: 20px;
  background: #10172a;
  color: white;
  font-family: Arial, sans-serif;
}

h1 {
  color: #00eaff;
  text-align: center;
  margin-top: 25px;
}

.sub {
  text-align: center;
  color: #ccc;
}

#chat {
  height: 60vh;
  min-height: 300px;
  overflow-y: auto;
  border: 2px solid #00dfff;
  border-radius: 15px;
  padding: 15px;
  margin-top: 25px;
  background: #151d32;
}

.msg {
  padding: 12px;
  margin: 10px 0;
  border-radius: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.user {
  background: #075985;
  text-align: right;
}

.bot {
  background: #26334d;
}

.controls {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}

input {
  flex: 1;
  min-width: 0;
  padding: 14px;
  border-radius: 10px;
  border: none;
  font-size: 16px;
}

button {
  padding: 14px 18px;
  border: none;
  border-radius: 10px;
  background: #00c8ff;
  font-size: 16px;
  font-weight: bold;
}

button:disabled {
  opacity: .5;
}

</style>
</head>

<body>

<h1>🤖 MAFUZ AI</h1>
<p class="sub">Your Personal Assistant</p>

<div id="chat">
  <div class="msg bot">
    MAFUZ AI: আসসালামু আলাইকুম! ❤️
    আমাকে কিছু জিজ্ঞেস করো।
  </div>
</div>

<div class="controls">
  <input id="msg" placeholder="কিছু লিখুন...">
  <button id="send" onclick="sendMsg()">Send</button>
</div>

<script>
async function sendMsg() {
  const input = document.getElementById("msg");
  const chat = document.getElementById("chat");
  const btn = document.getElementById("send");
  const text = input.value.trim();

  if (!text || btn.disabled) return;

  const user = document.createElement("div");
  user.className = "msg user";
  user.textContent = "তুমি: " + text;
  chat.appendChild(user);

  input.value = "";
  btn.disabled = true;

  const answer = document.createElement("div");
  answer.className = "msg bot";
  answer.textContent = "MAFUZ AI: উত্তর তৈরি হচ্ছে...";
  chat.appendChild(answer);

  chat.scrollTop = chat.scrollHeight;

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message: text})
    });

    const data = await response.json();
    answer.textContent = "MAFUZ AI: " + data.answer;

  } catch (error) {
    answer.textContent = "MAFUZ AI: সংযোগে সমস্যা হয়েছে।";
  }

  btn.disabled = false;
  input.focus();
  chat.scrollTop = chat.scrollHeight;
}

document.getElementById("msg").addEventListener("keydown", e => {
  if (e.key === "Enter") sendMsg();
});
</script>

</body>
</html>
`);
});

/* MAFUZ_NIRA_EXTENSION_V1 */
require("./nira-extension")(app);

app.post("/chat", (req, res) => {
  const message = req.body.message;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({answer: "কিছু লিখে পাঠাও।"});
  }

  res.json({answer: getAnswer(message)});
});

app.listen(3000, () => {
  console.log("MAFUZ AI Started!");
  console.log("Open http://localhost:3000");
});
