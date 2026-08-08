// ============================================================
// auth.js
// Handles admin login, logout, and keeping track of whether
// someone is currently signed in as admin.
// ============================================================

/**
 * Converts the friendly "admin" username into the real email
 * address Firebase Authentication expects, then signs in.
 * Any other typed username is rejected before even calling Firebase.
 */
async function loginAdmin(username, password) {
  const cleanUsername = username.trim().toLowerCase();

  if (cleanUsername !== ADMIN_USERNAME) {
    throw new Error("Incorrect username or password.");
  }

  try {
    await auth.signInWithEmailAndPassword(ADMIN_EMAIL, password);
    return true;
  } catch (error) {
    // Translate Firebase's error codes into cashier-friendly text.
    switch (error.code) {
      case "auth/wrong-password":
      case "auth/user-not-found":
      case "auth/invalid-credential":
        throw new Error("Incorrect username or password.");
      case "auth/too-many-requests":
        throw new Error("Too many attempts. Please wait a moment and try again.");
      case "auth/network-request-failed":
        throw new Error("No internet connection. Please check your connection and try again.");
      default:
        throw new Error("Something went wrong while logging in. Please try again.");
    }
  }
}

async function logoutAdmin() {
  await auth.signOut();
}

/**
 * Runs `callback(isAdmin)` immediately and every time login state
 * changes, so any page can react (show/hide admin controls, etc).
 */
function watchAdminState(callback) {
  auth.onAuthStateChanged((user) => {
    callback(!!user);
  });
}

/**
 * Guards a page that should only be reachable while logged in.
 * If nobody is signed in, sends the visitor back to login.html.
 */
function requireAdmin(redirectTo = "login.html") {
  auth.onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = redirectTo;
    }
  });
}
