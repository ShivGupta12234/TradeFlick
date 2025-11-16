import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import {
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";

const AuthCtx = createContext({
  user: null,
  loading: true,
  profile: null,
  loadingProfile: true,
  logout: async () => {},
  updateDisplayName: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase Auth user
  const [profile, setProfile] = useState(null); // Firestore user document
  const [loading, setLoading] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u || null);
      setLoading(false);

      // If logged out → clear profile
      if (!u) {
        setProfile(null);
        setLoadingProfile(false);
        return;
      }

      const ref = doc(db, "users", u.uid);

      // Ensure user doc exists (first login)
      try {
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(
            ref,
            {
              uid: u.uid,
              displayName: u.displayName ?? null,
              email: u.email ?? null,
              photoURL: u.photoURL ?? null,
              providerId: u.providerData?.[0]?.providerId ?? "password",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } catch (err) {
        console.warn("Failed to ensure user doc exists:", err);
      }

      // Subscribe to Firestore profile live
      setLoadingProfile(true);
      const off = onSnapshot(
        ref,
        (docSnap) => {
          setProfile(docSnap.exists() ? docSnap.data() : null);
          setLoadingProfile(false);
        },
        () => setLoadingProfile(false)
      );

      return () => off();
    });

    return () => unsub();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const updateDisplayName = async (newName) => {
    if (!auth.currentUser) throw new Error("Not signed in.");
    const trimmedName = newName.trim();

    // Update Firebase Auth user
    await updateProfile(auth.currentUser, { displayName: trimmedName });

    // Update Firestore profile doc
    await updateDoc(doc(db, "users", auth.currentUser.uid), {
      displayName: trimmedName,
      updatedAt: serverTimestamp(),
    });
  };

  return (
    <AuthCtx.Provider
      value={{
        user,
        loading,
        profile,
        loadingProfile,
        logout,
        updateDisplayName,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
