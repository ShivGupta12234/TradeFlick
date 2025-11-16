import { useEffect, useState } from "react";
import { useUI } from "../contexts/UIContext.jsx";
import { HiX, HiMail, HiLockClosed, HiUser } from "react-icons/hi";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth, db } from "../lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function AuthModal() {
  const { authOpen, authMode, closeAuth, openAuth } = useUI();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [warn, setWarn] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (authOpen) {
      setEmail("");
      setPass("");
      setName("");
      setError("");
      setWarn("");
      setBusy(false);
    }
  }, [authOpen, authMode]);

  if (!authOpen) return null;

  const withTimeout = (p, ms, label = "operation") =>
    new Promise((resolve, reject) => {
      const t = setTimeout(
        () => reject(new Error(`${label} timed out after ${ms}ms`)),
        ms
      );
      p.then((v) => {
        clearTimeout(t);
        resolve(v);
      }).catch((e) => {
        clearTimeout(t);
        reject(e);
      });
    });

  const createOrUpdateUserDoc = async (user, displayName, extra = {}) => {
    const ref = doc(db, "users", user.uid);
    return setDoc(
      ref,
      {
        uid: user.uid,
        displayName: displayName ?? user.displayName ?? null,
        email: (user.email ?? "").toLowerCase() || null,
        photoURL: user.photoURL ?? null,
        providerId: user.providerData?.[0]?.providerId ?? "password",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...extra,
      },
      { merge: true }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setWarn("");
    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), pass);
      } else {
        // derive a sane display name if the user didn't type one
        const derivedName =
          (name || "").trim() || (email.trim().split("@")[0] ?? "");
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          pass
        );

        try {
          await updateProfile(cred.user, { displayName: derivedName });
        } catch (e) {
          console.warn("updateProfile failed", e);
          setWarn("Account created, but couldn't set display name.");
        }

        try {
          // Save extra fields you might want later (e.g., role, onboarded)
          await withTimeout(
            createOrUpdateUserDoc(cred.user, derivedName, {
              role: "user",
              onboarded: false,
            }),
            8000,
            "profile write"
          );
        } catch (e) {
          console.warn("user doc write failed", e);
          setWarn(
            "Signed up, but saving your profile failed. You can continue."
          );
        }
      }

      closeAuth();
      navigate("/home", { replace: true });
    } catch (e) {
      setError(
        e?.message || "Something went wrong. Check your network and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const clickGoogle = async () => {
    setBusy(true);
    setError("");
    setWarn("");
    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(auth, provider);
      try {
        await withTimeout(
          createOrUpdateUserDoc(user, user.displayName || null, {
            role: "user",
            onboarded: true,
          }),
          8000,
          "profile write"
        );
      } catch (e) {
        console.warn("user doc write failed (Google)", e);
        setWarn(
          "Logged in with Google, but profile save failed. You can continue."
        );
      }
      closeAuth();
      navigate("/home", { replace: true });
    } catch (e) {
      setError(e?.message || "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const passwordAutocomplete =
    authMode === "login" ? "current-password" : "new-password";

  return (
    <div
      className="auth-overlay"
      onClick={(e) => e.target === e.currentTarget && !busy && closeAuth()}
    >
      <div className="auth-card">
        <button
          className="auth-close"
          onClick={() => !busy && closeAuth()}
          disabled={busy}
        >
          <HiX size={20} />
        </button>

        <h2 className="auth-title">
          {authMode === "login" ? "Welcome Back" : "Create Account"}
        </h2>
        <p className="auth-sub">
          {authMode === "login"
            ? "Sign in to access your dashboard"
            : "Join us and start your journey"}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {authMode === "signup" && (
            <div className="auth-input">
              <HiUser className="auth-icon" />
              <input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={busy}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-input">
            <HiMail className="auth-icon" />
            <input
              placeholder="you@example.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-input">
            <HiLockClosed className="auth-icon" />
            <input
              placeholder="Password"
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              disabled={busy}
              required
              autoComplete={passwordAutocomplete}
            />
          </div>

          {error && <p className="auth-error">{error}</p>}
          {warn && !error && <p className="auth-warning">{warn}</p>}

          <button className="auth-btn primary" type="submit" disabled={busy}>
            {busy
              ? authMode === "login"
                ? "Logging in…"
                : "Creating…"
              : authMode === "login"
              ? "Log In"
              : "Sign Up"}
          </button>
        </form>

        <div className="auth-separator">OR</div>

        <button
          className="auth-btn google"
          onClick={clickGoogle}
          disabled={busy}
        >
          <FcGoogle size={20} />
          Continue with Google
        </button>

        <p className="auth-footer">
          {authMode === "login" ? (
            <>
              Don't have an account?
              <span
                className="auth-link"
                onClick={() => !busy && openAuth("signup")}
              >
                &nbsp;Sign up
              </span>
            </>
          ) : (
            <>
              Already registered?
              <span
                className="auth-link"
                onClick={() => !busy && openAuth("login")}
              >
                &nbsp;Log in
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
