const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const sessions = new Map();

function verifyPassword(password) {
    try {
        const file = path.join(
            process.env.HOME,
            ".nira-secret.json"
        );

        const data = JSON.parse(
            fs.readFileSync(file, "utf8")
        );

        const actual = crypto.scryptSync(
            password,
            data.salt,
            64
        );

        const expected = Buffer.from(
            data.hash,
            "hex"
        );

        return expected.length === actual.length &&
            crypto.timingSafeEqual(expected, actual);

    } catch {
        return false;
    }
}

function cleanSessions() {
    const now = Date.now();

    for (const [token, expiry] of sessions) {
        if (expiry < now) {
            sessions.delete(token);
        }
    }
}

function freeFireAnswer(message) {
    const q = message.toLowerCase();

    if (/sensi|sens|সেন্সি|সেনসিটিভিটি/.test(q)) {
        return `🔥 NIRA FREE FIRE SENSITIVITY

শুরুর পরীক্ষামূলক সেটিংস:

• General: 95–100
• Red Dot: 85–95
• 2X Scope: 75–90
• 4X Scope: 65–85
• Sniper Scope: 45–65
• Free Look: 70–90

তোমার ফোনের FPS, স্ক্রিন ও টাচ অনুযায়ী 5 করে পরিবর্তন করে Training Ground-এ পরীক্ষা করো। এগুলো নিশ্চিত সেরা সেটিংস নয়।`;
    }

    if (/dpi/.test(q)) {
        return `🔥 DPI GUIDE

• আগে ফোনের ডিফল্ট DPI পরীক্ষা করো।
• Sensitivity সামান্য করে পরিবর্তন করো।
• Developer Options-এর smallest width পরিবর্তন করলে পুরো ফোনের UI বদলে যেতে পারে।
• আসল DPI বা touch response ফোনভেদে আলাদা।
• Training Ground-এ পরীক্ষা না করে কোনো সেটিংসকে ম্যাজিক DPI মনে করবে না।`;
    }

    if (/hud|হাড/.test(q)) {
        return `🔥 CUSTOM HUD

• Fire button এমন জায়গায় রাখো যেখানে drag করা সহজ।
• Jump ও crouch কাছাকাছি রাখো।
• Gloo Wall দ্রুত চাপা যায় এমন জায়গায় রাখো।
• তিন বা চার আঙুলে খেললে আলাদা layout পরীক্ষা করো।
• নিজের হাত ও স্ক্রিনের আকার অনুযায়ী HUD বানাও।`;
    }

    if (/headshot|হেডশট/.test(q)) {
        return `🔥 HEADSHOT PRACTICE

1. Training Ground-এ যাও।
2. Crosshair মাথার উচ্চতায় রাখো।
3. ছোট drag practice করো।
4. একেকটি sensitivity আলাদাভাবে পরীক্ষা করো।
5. চলন্ত অবস্থায় aim practice করো।
6. প্রতিদিন 10–15 মিনিট অনুশীলন করো।

কোনো সেটিংস 100% headshot নিশ্চিত করে না।`;
    }

    if (/gloo|গ্লু/.test(q)) {
        return `🔥 GLOO WALL PRACTICE

• দ্রুত cover নেওয়ার অভ্যাস করো।
• Open area-তে অযথা দাঁড়িয়ে থেকো না।
• Custom HUD-এ Gloo Wall সহজে পাওয়া যায় এমন জায়গায় রাখো।
• Training Ground-এ movement ও wall placement অনুশীলন করো।`;
    }

    if (/rank|র‍্যাংক|রেংক/.test(q)) {
        return `🔥 RANK PUSH GUIDE

• নিরাপদ landing বেছে নাও।
• Squad-এর সঙ্গে যোগাযোগ রাখো।
• পর্যাপ্ত cover ও healing items রাখো।
• অপ্রয়োজনীয় fight এড়িয়ে চলো।
• শেষ zone-এর অবস্থান লক্ষ্য করো।
• নিজের দলের শক্তি অনুযায়ী push করো।`;
    }

    if (/hack|script|panel|injector|অটো হেড|অটো হেডশট/.test(q)) {
        return `⚠️ অননুমোদিত হ্যাক, ইনজেক্টর বা অটো-হেডশটের বদলে বৈধ sensitivity, HUD এবং aim practice ব্যবহার করো। এতে অ্যাকাউন্ট নিষিদ্ধ হওয়ার ঝুঁকি এড়ানো যায়।`;
    }

    return `🔥 NIRA — FREE FIRE SECRET MODE

আমি MAFUZ AI-এর বিশেষ Free Fire সহকারী NIRA।

আমি সাহায্য করতে পারি:

• Sensitivity
• DPI
• Custom HUD
• Headshot practice
• Weapon selection
• Character skills
• Pet skills
• Gloo Wall
• Rank push
• Free Fire MAX
• Gameplay strategy

তোমার প্রশ্নটি একটু নির্দিষ্ট করে লিখো। সর্বশেষ গেম আপডেটের তথ্য যাচাই ছাড়া নিশ্চিত বলে দাবি করব না।

Created by MAFUZ.`;
}

module.exports = function installNiraSecret(app) {

    app.post("/nira-secret/unlock", (req, res) => {

        cleanSessions();

        const password = req.body?.password;

        if (
            typeof password !== "string" ||
            !verifyPassword(password)
        ) {
            return res.status(401).json({
                success: false,
                message: "ভুল পাসওয়ার্ড!"
            });
        }

        const token = crypto.randomBytes(32)
            .toString("hex");

        sessions.set(
            token,
            Date.now() + 2 * 60 * 60 * 1000
        );

        res.json({
            success: true,
            token,
            message: "Welcome to Free Fire Chat!"
        });
    });

    app.post("/nira-secret/chat", (req, res) => {

        cleanSessions();

        const token = req.body?.token;
        const message = req.body?.message;

        if (!sessions.has(token)) {
            return res.status(401).json({
                success: false,
                message: "Secret mode locked."
            });
        }

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "কিছু লিখে পাঠাও।"
            });
        }

        res.json({
            success: true,
            message: freeFireAnswer(message)
        });
    });

    app.post("/nira-secret/lock", (req, res) => {
        sessions.delete(req.body?.token);
        res.json({success: true});
    });

    app.get("/nira-secret-client.js", (req, res) => {
        res.sendFile(
            path.join(__dirname, "nira-secret-client.js")
        );
    });
};
