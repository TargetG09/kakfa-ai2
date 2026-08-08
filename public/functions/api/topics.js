const CREATORS = {
  yp: {
    name: "Yash Pratap Sinh",
    style: `Tone: "Dekho", "Ab yahan pe". Hook: shocking fact. Hinglish. Structure: Hook→Numbers→Twist→Lesson.`,
    examples: `"Bilkul bhi halke mein mat lena is Rs10 ke cream roll ko. Iska business tumhe itne paise kama ke de sakta hai jitna tum saal bhar mein nahi kama paoge. Dekho India mein har age group ke logon ko cream roll bahut zyada pasand hai. Aur yahi sabse badi problem hai. Akele cream roll ki market India mein 1500 crore ki hai. Market mein gap hai aur mauka bahut achha hai."`,
  },
  ty: {
    name: "Think with Yash",
    style: `Tone: "Bhai", "Dhyan se sunna". Hook: controversial. Heavy Hinglish. Structure: Claim→Explain→Dark reality→Opinion.`,
    examples: `"Bhai Elon Musk ne jo announcement ki hai sunke tumhara dimaag fat jayega. Elon bhai ka plan Earth pe raaj karna nahi — poori galaxy pe raaj karna hai. Ab simply samjhata hoon. Dhyan se sunna. Elon ne Terafab launch ki — AI chip making company. Billions of robots aur space mein data centers chahiye. 80% AI chips space ke liye. Bhai ke paas paise ki kami nahi — solar energy ki hai."`,
  },
};

export async function onRequestPost({ request, env }) {
  try {
    const { niche, creatorId } = await request.json();
    const GEMINI_KEY = env.GEMINI_API_KEY;
    if (!GEMINI_KEY) return Response.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });

    const c = CREATORS[creatorId] || CREATORS.yp;
    const prompt = `Tu ek viral content strategist hai jo ${c.name} ke liye kaam karta hai.\nStyle: ${c.style}\nExample: ${c.examples}\n"${niche || "General"}" niche ke liye 6 viral topics.\nSIRF JSON return kar: [{"title":"...","hook":"...","why":"..."},...]`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) }
    );
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    const clean = raw.replace(/```json|```/g, "").trim();
    const topics = JSON.parse(clean.slice(clean.indexOf("[")));
    return Response.json({ topics });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
