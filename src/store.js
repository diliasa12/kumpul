import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Alert } from "react-native";
import { supabase } from "./supabase";

const toEvent = (r) => ({
  id: r.id,
  ownerId: r.owner_id,
  title: r.title,
  start: r.start_at,
  end: r.end_at,
  allDay: r.all_day,
  color: r.color,
  location: r.location || "",
  description: r.description || "",
});
const toRow = (d) => ({
  title: d.title,
  start_at: d.start,
  end_at: d.end,
  all_day: d.allDay,
  color: d.color,
  location: d.location,
  description: d.description,
});
const toProfile = (p) => ({
  id: p.id,
  username: p.username,
  avatar: p.avatar_url,
});

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = masih memuat
  const [profiles, setProfiles] = useState({});
  const [events, setEvents] = useState([]);
  const [groups, setGroups] = useState([]);
  const userId = session?.user?.id;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) return;
    const [ev, gr] = await Promise.all([
      supabase.from("events").select("*"),
      supabase
        .from("groups")
        .select("id,name,group_members(user_id,status,invited_by)"),
    ]);
    const evs = (ev.data || []).map(toEvent);
    const grs = (gr.data || []).map((g) => ({
      id: g.id,
      name: g.name,
      members: g.group_members.map((m) => ({
        userId: m.user_id,
        status: m.status,
        invitedBy: m.invited_by,
      })),
    }));
    const ids = new Set([userId]);
    evs.forEach((e) => ids.add(e.ownerId));
    grs.forEach((g) =>
      g.members.forEach((m) => {
        ids.add(m.userId);
        if (m.invitedBy) ids.add(m.invitedBy);
      }),
    );
    const { data: ps } = await supabase
      .from("profiles")
      .select("id,username,avatar_url")
      .in("id", [...ids]);
    setProfiles((old) => ({
      ...old,
      ...Object.fromEntries((ps || []).map((p) => [p.id, toProfile(p)])),
    }));
    setEvents(evs);
    setGroups(grs);
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setEvents([]);
      setGroups([]);
      return;
    }
    refresh();
    const ch = supabase
      .channel("kumpul")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "events" },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "group_members" },
        refresh,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [userId, refresh]);

  const value = useMemo(() => {
    const me = profiles[userId] || { id: userId, username: "…", avatar: null };
    const getUser = (id) => profiles[id] || { id, username: "?", avatar: null };
    const statusOf = (g, id) => g.members.find((m) => m.userId === id)?.status;
    const run = async (promise) => {
      const { error } = await promise;
      if (error) {
        Alert.alert("Gagal", error.message);
        return false;
      }
      await refresh();
      return true;
    };
    return {
      me,
      loading: session === undefined,
      loggedIn: !!session,
      getUser,
      events,
      groups,
      myGroups: groups.filter((g) => statusOf(g, userId) === "accepted"),
      invitations: groups
        .filter((g) => statusOf(g, userId) === "pending")
        .map((g) => ({
          group: g,
          from: g.members.find((m) => m.userId === userId).invitedBy,
        })),

      async signIn(username, password) {
        const { data: email } = await supabase.rpc("email_for_username", {
          u: username,
        });
        if (!email) return "Username tidak ditemukan";
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        return error ? "Password salah" : null;
      },
      async signUp(username, password) {
        const { data, error } = await supabase.auth.signUp({
          email: `${username}@kumpul.app`,
          password,
          options: { data: { username } },
        });
        if (error)
          return /already|database error/i.test(error.message)
            ? "Username sudah dipakai"
            : error.message;
        return data.session
          ? null
          : 'Matikan "Confirm email" di pengaturan Supabase Auth.';
      },
      signOut: () => supabase.auth.signOut(),

      async searchUsers(term) {
        const t = term.replace(/[%_]/g, "");
        if (!t) return [];
        const { data } = await supabase
          .from("profiles")
          .select("id,username,avatar_url")
          .ilike("username", `%${t}%`)
          .neq("id", userId)
          .limit(10);
        const list = (data || []).map(toProfile);
        setProfiles((old) => ({
          ...old,
          ...Object.fromEntries(list.map((p) => [p.id, p])),
        }));
        return list;
      },
      async updateUsername(u) {
        const { error } = await supabase
          .from("profiles")
          .update({ username: u })
          .eq("id", userId);
        if (error)
          return error.code === "23505"
            ? "Username sudah dipakai"
            : "Username harus 3–20 karakter: huruf kecil, angka, atau _";
        await refresh();
        return null;
      },
      async setAvatar(base64, mime) {
        try {
          if (!base64) throw new Error("Foto tidak terbaca");
          const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const path = `${userId}/avatar`;
          const up = await supabase.storage
            .from("avatars")
            .upload(path, bytes.buffer, {
              contentType: mime || "image/jpeg",
              upsert: true,
            });
          if (up.error) throw up.error;
          const url = `${supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
          await run(
            supabase
              .from("profiles")
              .update({ avatar_url: url })
              .eq("id", userId),
          );
        } catch (e) {
          Alert.alert("Gagal mengunggah foto", e.message);
        }
      },

      addEvent: (d) =>
        run(supabase.from("events").insert({ ...toRow(d), owner_id: userId })),
      updateEvent: (id, d) =>
        run(supabase.from("events").update(toRow(d)).eq("id", id)),
      deleteEvent: (id) => run(supabase.from("events").delete().eq("id", id)),

      createGroup: (name, invitedIds) =>
        run(
          supabase.rpc("create_group", {
            p_name: name,
            p_invitees: invitedIds,
          }),
        ),
      inviteToGroup: (gid, id) =>
        run(supabase.rpc("invite_member", { p_group: gid, p_user: id })),
      respondInvite: (gid, accept) =>
        run(supabase.rpc("respond_invite", { p_group: gid, p_accept: accept })),
    };
  }, [session, profiles, events, groups, userId, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
