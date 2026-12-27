import { createAuthClient } from "https://esm.sh/@neon/auth";

const AUTH_URL = "https://ep-empty-tree-bggsvcig.neonauth.c-9.eu-central-1.aws.neon.tech/my_shawty_memories/auth";
const ALLOWED_EMAILS = new Set(["kibagendidustine@gmail.com", "wanguimuiruri.legal@gmail.com"]);
const authClient = createAuthClient(AUTH_URL);
const form = document.getElementById("auth-form");
const message = document.getElementById("auth-msg");
const emailInput = document.getElementById("auth-email");
const AUTH_FLAG = "hasini_studio_auth_v4";

function announce(text, isError = false) {
  if (!message) return;
  message.textContent = text;
  message.dataset.state = isError ? "error" : "success";
}

async function currentUser() {
  const result = await authClient.getSession();
  return result?.data?.user || null;
}

async function getToken() {
  const result = await authClient.getSession();
  if (result?.error) throw new Error(result.error.message || "Your session needs refreshing.");
  const session = result?.data?.session || null;
  const token = session?.access_token || session?.token || result?.data?.access_token || result?.data?.token || null;
  if (!token) throw new Error("Your private session has expired. Please sign in again.");
  return token;
}

async function syncSession() {
  try {
    const user = await currentUser();
    const email = String(user?.email || "").toLowerCase();
    if (user && ALLOWED_EMAILS.has(email)) {
      sessionStorage.setItem(AUTH_FLAG, "ok");
      window.dispatchEvent(new CustomEvent("my-shawty:session", { detail: { user: { email, name: user.name || "" } } }));
    } else {
      sessionStorage.removeItem(AUTH_FLAG);
    }
  } catch (error) {
    console.warn("Could not restore the private memories session:", error);
  }
}

if (form) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const email = String(emailInput?.value || "").trim().toLowerCase();
    if (!ALLOWED_EMAILS.has(email)) {
      announce("This email address is not on the private invitation list.", true);
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.dataset.originalText = button.textContent; button.textContent = "Sending your private link…"; }
    announce("Requesting a secure sign-in link…");
    try {
      const result = await authClient.signIn.magicLink({ email, callbackURL: window.location.href });
      if (result?.error) throw new Error(result.error.message || "The sign-in link could not be sent.");
      announce("Request accepted by the sign-in service for " + email + ". This confirms the request was received, not that the email was delivered. Check Inbox and Spam. The link expires after 15 minutes.");
    } catch (error) {
      console.error("Magic-link request failed:", error);
      announce("The sign-in service did not accept the request: " + (error?.message || "Please try again."), true);
    } finally {
      if (button) { button.disabled = false; button.textContent = button.dataset.originalText || "Send me a sign-in link"; }
    }
  }, true);
}

window.MyShawtyAuth = {
  getUser: currentUser,
  getToken,
  signOut: async () => {
    await authClient.signOut();
    sessionStorage.removeItem(AUTH_FLAG);
    window.dispatchEvent(new CustomEvent("my-shawty:signed-out"));
  }
};

syncSession();
window.addEventListener("pageshow", syncSession);
