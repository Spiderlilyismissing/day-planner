// Sync between your devices through Firebase (sign-in + Firestore).
// Loaded only when sync is used, after the app is already on screen, so it never slows opening.
// Your days live at sunrise/{your account id}/k/{day}. The rules only let your own account read them.
const V = "10.14.1";
const CDN = `https://www.gstatic.com/firebasejs/${V}`;

export async function init(cfg) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-auth.js`),
    import(`${CDN}/firebase-firestore.js`),
  ]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  try { await A.setPersistence(auth, A.browserLocalPersistence); } catch {}
  // The app keeps its own copy on the device, so Firestore only needs a memory cache (faster to start).
  const fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true });

  const code = e => (e && e.code) || "";
  const friendly = e => {
    const c = code(e);
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "That email and password don't match.";
    if (c.includes("invalid-email")) return "That email doesn't look right.";
    if (c.includes("too-many-requests")) return "Too many tries. Wait a minute and try again.";
    if (c.includes("network")) return "No connection. Check your internet and try again.";
    if (c.includes("weak-password")) return "Use a password with at least 6 characters.";
    if (c.includes("email-already-in-use")) return "That email already has an account. Sign in instead.";
    return "Something went wrong. Try again.";
  };

  return {
    onUser: cb => A.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email, verified: u.emailVerified } : null)),
    async signIn(email, pass) { try { await A.signInWithEmailAndPassword(auth, email, pass); return ""; } catch (e) { return friendly(e); } },
    async signUp(email, pass) {
      try { const c = await A.createUserWithEmailAndPassword(auth, email, pass); await A.sendEmailVerification(c.user); return ""; }
      catch (e) { return friendly(e); }
    },
    async reset(email) { try { await A.sendPasswordResetEmail(auth, email); return ""; } catch (e) { return friendly(e); } },
    async resend() { try { await A.sendEmailVerification(auth.currentUser); return ""; } catch (e) { return friendly(e); } },
    async refresh() {
      try { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); } catch {}
      return !!auth.currentUser?.emailVerified;
    },
    async signOut() { try { await A.signOut(auth); } catch {} },
    // 'ok', 'denied' (not on the rules' list) or 'offline'
    async check(uid) {
      try { await F.getDocFromServer(F.doc(fs, "sunrise", uid, "k", "settings")); return "ok"; }
      catch (e) { return code(e) === "permission-denied" ? "denied" : "offline"; }
    },
    remote(uid) {
      const col = F.collection(fs, "sunrise", uid, "k");
      return {
        set: (id, v) => F.setDoc(F.doc(col, id), { ...v, su: F.serverTimestamp() }),
        del: id => F.deleteDoc(F.doc(col, id)),
        // Only documents changed since `since` (server time) are downloaded.
        listen(since, cb, err) {
          const q = F.query(col, F.where("su", ">", F.Timestamp.fromMillis(since || 0)));
          return F.onSnapshot(q, { includeMetadataChanges: true }, s => {
            const docs = [];
            s.docs.forEach(d => {
              if (d.metadata.hasPendingWrites) return;
              const v = d.data(), su = v.su && v.su.toMillis ? v.su.toMillis() : 0;
              delete v.su;
              docs.push({ id: d.id, data: v, su });
            });
            cb(docs, s.metadata.fromCache);
          }, e => err && err(code(e)));
        },
      };
    },
  };
}
