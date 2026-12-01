import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const password = process.env.TEST_USER_PASSWORD;

if (!url || !secretKey || !password) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY and TEST_USER_PASSWORD before seeding.");
}

const supabase = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
const fixtures = [
  { name: "Khanh", email: "khanh@locolup.test", phone: "+84901234567", status: "normal" },
  { name: "Sang", email: "sang@locolup.test", phone: "+84907654321", status: "premium" },
];

for (const fixture of fixtures) {
  const { data, error } = await supabase.auth.admin.createUser({ email: fixture.email, password, email_confirm: true, user_metadata: { display_name: fixture.name } });
  if (error && !error.message.toLowerCase().includes("already")) throw error;
  let userId = data.user?.id;
  if (!userId) {
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;
    userId = users.users.find((user) => user.email === fixture.email)?.id;
  }
  if (!userId) throw new Error(`Could not resolve ${fixture.email}`);
  const { error: profileError } = await supabase.from("profiles").upsert({ id: userId, display_name: fixture.name, phone: fixture.phone });
  if (profileError) throw profileError;
  const { error: membershipError } = await supabase.from("memberships").upsert({ user_id: userId, status: fixture.status, updated_at: new Date().toISOString() });
  if (membershipError) throw membershipError;
  const { error: crmError } = await supabase.from("crm_contacts").upsert({
    user_id: userId,
    email: fixture.email,
    display_name: fixture.name,
    phone: fixture.phone,
    auth_provider: "email",
    membership_status: fixture.status,
    lifecycle_stage: fixture.status === "premium" ? "premium" : "member",
    updated_at: new Date().toISOString(),
  });
  if (crmError) throw crmError;
}

console.log("Created test users: Khanh (normal), Sang (premium).");
