export async function onRequestPost({ request, env }) {
  try {
    const { email, password } = await request.json();
    if (!email?.includes("@")) return Response.json({ error: "Please enter a valid email" }, { status: 400 });
    if (!password || password.length < 6) return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });

    const KV = env.KAKFA_KV;
    const em = email.trim().toLowerCase();

    const existing = KV ? await KV.get(`user:${em}`) : null;
    if (existing) return Response.json({ error: "Email already registered" }, { status: 400 });

    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipUsed = KV ? await KV.get(`ip:${ip}`) : null;

    const user = {
      id: crypto.randomUUID(),
      email: em,
      password,
      createdAt: Date.now(),
      isPaid: false,
      trialEligible: !ipUsed,
      firstName: "", lastName: "", phone: "", dob: "",
      niche: "", creator: "",
    };

    if (KV) {
      await KV.put(`user:${em}`, JSON.stringify(user));
      if (!ipUsed) await KV.put(`ip:${ip}`, em, { expirationTtl: 2592000 });
    }

    const { password: _, ...safe } = user;
    return Response.json(safe);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
