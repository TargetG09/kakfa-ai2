export async function onRequestPost({ request, env }) {
  try {
    const { email } = await request.json();
    const KV = env.KAKFA_KV;
    const em = email.trim().toLowerCase();

    const raw = KV ? await KV.get(`user:${em}`) : null;
    if (!raw) return Response.json({ error: "User not found" }, { status: 404 });

    const user = JSON.parse(raw);
    user.isPaid = true;
    user.paidAt = Date.now();

    if (KV) await KV.put(`user:${em}`, JSON.stringify(user));

    const { password: _, ...safe } = user;
    return Response.json(safe);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
