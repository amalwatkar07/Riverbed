import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only create client if we have valid-looking credentials
const isValidUrl = supabaseUrl && supabaseUrl.startsWith("http");
const isConfigured = isValidUrl && supabaseAnonKey && !supabaseAnonKey.includes("your_");

// Create a single supabase client for interacting with the database
export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ─── Auth helpers ────────────────────────────────────────────

export async function registerUser(email, password, displayName) {
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) throw error;

  // Create user profile in profiles table
  if (data.user) {
    await supabase.from("profiles").upsert({
      id: data.user.id,
      email,
      display_name: displayName,
      bio: "",
      avatar_url: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
  return data.user;
}

export async function loginUser(email, password) {
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function logoutUser() {
  if (!supabase) throw new Error("Supabase not configured");
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email) {
  if (!supabase) throw new Error("Supabase not configured");
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export function onAuthChange(callback) {
  if (!supabase) return () => {};
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user
      ? {
          uid: session.user.id,
          email: session.user.email,
          displayName: session.user.user_metadata?.display_name || session.user.email,
        }
      : null;
    callback(user);
  });
  return () => subscription.unsubscribe();
}

export async function getUserProfile(uid) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", uid)
    .single();
  if (error) return null;
  return data;
}

// ─── Project (draft) helpers ────────────────────────────────

export async function saveProject(project) {
  // Helper to save to localStorage
  const saveLocal = (proj) => {
    try {
      const clean = {
        ...proj,
        gallery: (proj.gallery || []).filter((g) => g.url && !g.url.startsWith("blob:")),
        images: (proj.images || []).map((img) => ({
          ...img, url: img.url?.startsWith("blob:") ? "" : img.url,
        })).filter((img) => img.url),
      };
      localStorage.setItem(`riverbed_project_${proj.id}`, JSON.stringify(clean));
    } catch {
      const minimal = { ...proj, gallery: [], images: [] };
      localStorage.setItem(`riverbed_project_${proj.id}`, JSON.stringify(minimal));
    }
    return proj;
  };

  if (!supabase) return saveLocal(project);

  try {
    const { data, error } = await supabase
      .from("projects")
      .upsert(project, { onConflict: "id" })
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch {
    // Supabase failed (table missing, network, etc.) — fall back to localStorage
    return saveLocal(project);
  }
}

export async function loadProject(projectId) {
  const loadLocal = () => {
    const saved = localStorage.getItem(`riverbed_project_${projectId}`);
    return saved ? JSON.parse(saved) : null;
  };
  if (!supabase) return loadLocal();
  try {
    const { data, error } = await supabase
      .from("projects").select("*").eq("id", projectId).single();
    if (error) throw error;
    return data;
  } catch { return loadLocal(); }
}

export async function listProjects(userId) {
  const listLocal = () => {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("riverbed_project_"));
    return keys.map((k) => JSON.parse(localStorage.getItem(k)));
  };
  if (!supabase) return listLocal();
  try {
    const { data, error } = await supabase
      .from("projects").select("*").eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch { return listLocal(); }
}

export async function deleteProject(projectId) {
  localStorage.removeItem(`riverbed_project_${projectId}`);
  if (!supabase) return;
  try {
    await supabase.from("projects").delete().eq("id", projectId);
  } catch { /* ignore */ }
}

// ─── Media upload helpers ────────────────────────────────

export async function uploadMedia(file, userId) {
  // Local fallback: resize + compress to small base64
  const uploadLocal = () => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const MAX = 400;
      let w = img.width, h = img.height;
      if (w > MAX || h > MAX) {
        const ratio = Math.min(MAX / w, MAX / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/png");
      URL.revokeObjectURL(img.src);
      resolve({ url: dataUrl, name: file.name, id: `local-${Date.now()}` });
    };
    img.onerror = () => reject(new Error("Failed to read image"));
    img.src = URL.createObjectURL(file);
  });

  if (!supabase) return uploadLocal();

  try {
    const ext = file.name.split(".").pop();
    const filePath = `${userId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("media")
      .upload(filePath, file, { cacheControl: "3600", upsert: false });
    if (error) throw error;
    const { data: urlData } = supabase.storage.from("media").getPublicUrl(filePath);
    return { url: urlData.publicUrl, name: file.name, path: filePath, id: `media-${Date.now()}` };
  } catch {
    return uploadLocal();
  }
}

export async function deleteMedia(filePath) {
  if (!supabase) return;
  await supabase.storage.from("media").remove([filePath]);
}

export async function listMedia(userId) {
  if (!supabase) return [];
  const { data, error } = await supabase.storage.from("media").list(userId, {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" },
  });
  if (error) return [];
  return (data || []).map((f) => {
    const { data: urlData } = supabase.storage.from("media").getPublicUrl(`${userId}/${f.name}`);
    return { ...f, url: urlData.publicUrl, path: `${userId}/${f.name}` };
  });
}
