import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { db } from "../lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function Profile() {
  const { user, profile, loading, loadingProfile, updateDisplayName } =
    useAuth();
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    bio: "",
    avatarDataUrl: "",
    theme: "system",
    newsletters: true,
    showWatchlistPublic: false,
  });
  const [editing, setEditing] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const initial = {
      displayName: profile?.displayName ?? user.displayName ?? "",
      email: (profile?.email ?? user.email ?? "").toLowerCase(),
      bio: profile?.bio ?? "",
      avatarDataUrl: profile?.avatarDataUrl ?? "",
      theme: profile?.theme ?? "system",
      newsletters: profile?.newsletters ?? true,
      showWatchlistPublic: profile?.showWatchlistPublic ?? false,
    };
    setForm(initial);
    setEditing(true);
  }, [user, profile]);

  const pickAvatar = () => fileRef.current?.click();

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () =>
      setForm((p) => ({ ...p, avatarDataUrl: reader.result }));
    reader.readAsDataURL(f);
  };

  const onChange = (key) => (e) =>
    setForm((p) => ({ ...p, [key]: e.target.value }));

  const onToggle = (key) => (e) =>
    setForm((p) => ({ ...p, [key]: e.target.checked }));

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (form.displayName?.trim()) {
        await updateDisplayName(form.displayName.trim());
      }

      const ref = doc(db, "users", user.uid);
      const payload = {
        displayName: form.displayName?.trim() || null,
        email: (form.email || user.email || "").toLowerCase() || null,
        bio: form.bio || "",
        avatarDataUrl: form.avatarDataUrl || "", // For production, prefer Firebase Storage
        theme: form.theme || "system",
        newsletters: !!form.newsletters,
        showWatchlistPublic: !!form.showWatchlistPublic,
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload, { merge: true });

      setEditing(false);
    } catch (e) {
      console.error("Profile save failed:", e);
      alert("Couldn't save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    const reset = {
      displayName: profile?.displayName ?? user?.displayName ?? "",
      email: (profile?.email ?? user?.email ?? "").toLowerCase(),
      bio: profile?.bio ?? "",
      avatarDataUrl: profile?.avatarDataUrl ?? "",
      theme: profile?.theme ?? "system",
      newsletters: profile?.newsletters ?? true,
      showWatchlistPublic: profile?.showWatchlistPublic ?? false,
    };
    setForm(reset);
    setEditing(false);
  };

  if (loading || loadingProfile) {
    return <div className="container">Loading…</div>;
  }
  if (!user) {
    return <div className="container">You are not signed in.</div>;
  }

  return (
    <div className="container">
      <Link
        to="/home"
        className="back-btn"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 12px",
          borderRadius: 8,
          color: "black",
          textDecoration: "none",
          fontSize: 14,
          background: "white",
          border: "1px  #2a2d33",
        }}
      ></Link>

      {/* Header card */}
      <div className="card" style={{ marginTop: 12 }}>
        <div
          style={{
            display: "flex",
            gap: 16,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {/* Avatar */}
            <button
              type="button"
              onClick={editing ? pickAvatar : undefined}
              className="avatar-btn"
              title={editing ? "Change avatar" : undefined}
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                border: "1px solid #e6e8eb",
                background: "#f7f9fb",
                overflow: "hidden",
                cursor: editing ? "pointer" : "default",
              }}
            >
              {form.avatarDataUrl ? (
                <img
                  src={form.avatarDataUrl}
                  alt="avatar"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span className="muted">Add photo</span>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={onFile}
              style={{ display: "none" }}
            />

            <div>
              <h1 style={{ margin: 0 }}>{form.displayName || "Your Name"}</h1>
              <div className="muted" style={{ marginTop: 4 }}>
                {form.email || "you@example.com"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {!editing ? (
              <button className="btn" onClick={() => setEditing(true)}>
                Edit
              </button>
            ) : (
              <>
                <button
                  className="btn primary"
                  onClick={save}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save"}
                </button>
                <button className="btn" onClick={cancel} disabled={saving}>
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile details */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Profile</div>

        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Display Name">
            <input
              className="input"
              placeholder="Enter your name"
              value={form.displayName}
              onChange={onChange("displayName")}
              disabled={!editing}
            />
          </Field>

          <Field label="Email">
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange("email")}
              disabled
            />
          </Field>

          <Field label="Bio">
            <textarea
              className="input"
              rows={4}
              placeholder="A short intro about you"
              value={form.bio}
              onChange={onChange("bio")}
              disabled={!editing}
            />
          </Field>

          <Field label="Theme">
            <select
              className="input"
              value={form.theme}
              onChange={onChange("theme")}
              disabled={!editing}
            >
              <option value="system">System</option>
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Preferences */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Preferences</div>

        <div style={{ display: "grid", gap: 10 }}>
          <Toggle
            label="Email me newsletters & market summaries"
            checked={form.newsletters}
            onChange={onToggle("newsletters")}
            disabled={!editing}
          />
          <Toggle
            label="Make my watchlist public"
            checked={form.showWatchlistPublic}
            onChange={onToggle("showWatchlistPublic")}
            disabled={!editing}
          />
        </div>
      </div>

      {/* Quick actions */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Quick Actions</div>
        <div
          className="stats-row"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
          }}
        >
          <Action onClick={() => (window.location.href = "/home#watchlist")}>
            Manage Watchlist
          </Action>
          <Action onClick={() => (window.location.href = "/home#alerts")}>
            Alerts
          </Action>
          <Action onClick={() => (window.location.href = "/home#overview")}>
            Market Overview
          </Action>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span className="muted">{label}</span>
      {children}
    </label>
  );
}

function Toggle({ label, checked, onChange, disabled }) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 12px",
        border: "1px solid #e6e8eb",
        borderRadius: 10,
        background: "#fff",
        opacity: disabled ? 0.7 : 1,
      }}
    >
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-label={label}
      />
    </label>
  );
}

function Action({ children, onClick }) {
  return (
    <button
      className="chip"
      onClick={onClick}
      style={{ width: "100%", textAlign: "center" }}
    >
      {children}
    </button>
  );
}
