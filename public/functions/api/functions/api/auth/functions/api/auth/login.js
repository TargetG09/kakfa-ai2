export async function onRequestPost({ request, env }) {
  try {
    const { email, password } = await request.json();
    const KV = env.KAKFA_KV;
    const em = email.trim().toLowerCase();

    const raw = KV ? await KV.get(`user:${em}`) : null;
    if (!raw) return Response.json({ error: "Email not found — please sign up first" }, { status: 400 });

    const user = JSON.parse(raw);
    if (user.password !== password) return Response.json({ error: "Incorrect password" }, { status: 400 });

    const { password: _, ...safe } = user;
    return Response.json(safe);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
