module.exports = function (app) {

    const nira = {
        name: "NIRA",
        project: "MAFUZ AI",
        creator: "MAFUZ",
        version: "1.0",
        platform: "Android Termux",
        status: "active"
    };

    // NIRA health API
    app.get("/nira/health", (req, res) => {
        res.json({
            success: true,
            status: "online",
            ai: nira.name,
            project: nira.project,
            creator: nira.creator,
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        });
    });

    // NIRA information API
    app.get("/nira/info", (req, res) => {
        res.json({
            success: true,
            ...nira,
            message: "NIRA is created by MAFUZ."
        });
    });

    // নতুন পরিচয় ব্যবস্থা।
    // অন্য প্রশ্ন পুরোনো getAnswer() সামলাবে।
    app.post("/chat", (req, res, next) => {

        const message = req.body?.message;

        if (typeof message !== "string") {
            return next();
        }

        const text = message
            .trim()
            .toLowerCase()
            .replace(/[?!.,।]+$/g, "")
            .trim();

        const answers = {
            "তুমি কে":
                "আমি NIRA, MAFUZ AI-এর কৃত্রিম বুদ্ধিমত্তা সহকারী। আমাকে তৈরি করেছেন MAFUZ।",

            "তোমার নাম কি":
                "আমার নাম NIRA। আমি MAFUZ AI প্রজেক্টের AI সহকারী।",

            "তোমার নাম কী":
                "আমার নাম NIRA। আমাকে তৈরি করেছেন MAFUZ।",

            "তোমাকে কে তৈরি করেছে":
                "আমাকে তৈরি করেছেন MAFUZ। তিনিই MAFUZ AI প্রজেক্টের নির্মাতা।",

            "তোমার নির্মাতা কে":
                "আমার নির্মাতা MAFUZ।",

            "mafuz কে":
                "MAFUZ হলেন MAFUZ AI প্রজেক্টের নির্মাতা এবং আমার স্রষ্টা।",

            "what is your name":
                "My name is NIRA. I am the AI assistant of MAFUZ AI, created by MAFUZ.",

            "who are you":
                "I am NIRA, the AI assistant of MAFUZ AI. My creator is MAFUZ.",

            "who created you":
                "I was created by MAFUZ.",

            "who is your creator":
                "My creator is MAFUZ.",

            "who is mafuz":
                "MAFUZ is the creator of MAFUZ AI and NIRA.",

            "nira":
                "আমি NIRA। আমি MAFUZ AI-এর AI সহকারী। আমার নির্মাতা MAFUZ।"
        };

        if (Object.prototype.hasOwnProperty.call(answers, text)) {
            return res.json({
                answer: answers[text]
            });
        }

        // পুরোনো চ্যাট ও ফিচার চালু থাকবে।
        return next();
    });
};
