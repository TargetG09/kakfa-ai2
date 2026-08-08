export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const { email, firstName, lastName, phone, dob, niche, creator } = body;
    const KV = env.KAKFA_KV;
    const em = email.trim().toLowerCase();

    const raw = KV ? await KV.get(`user:${em}`) : null;
    if (!raw) return Response.json({ error: "User not found" }, { status: 404 });

    const user = JSON.parse(raw);
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName  !== undefined) user.lastName  = lastName;
    if (phone     !== undefined) user.phone     = phone;
    if (dob       !== undefined) user.dob       = dob;
    if (niche     !== undefined) user.niche     = niche;
    if (creator   !== undefined) user.creator   = creator;

    if (KV) await KV.put(`user:${em}`, JSON.stringify(user));

    const { password: _, ...safe } = user;
    return Response.json(safe);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
