import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

// Create or update user
export const createOrUpdateUser = async (user: any) => {
  if (!user) return;

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      name: user.displayName || "",
      email: user.email,
      lastLogin: new Date()
    },
    { merge: true }
  );
};

// Get user data
export const getUserProfile = async (uid: string) => {
  const snap = await getDoc(doc(db, "users", uid));

  if (snap.exists()) {
    return snap.data();
  }

  return null;
};