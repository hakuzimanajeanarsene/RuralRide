/* ==========================================================
   RuralRide Rwanda - Accounts (Register, Login, Dashboard)
   Pure JavaScript. Data is stored in the browser (localStorage),
   so this is a learning/demo system - not real server security.

   Features:
   1. Register a new account
   2. Login / Logout (navigation changes automatically)
   3. Dashboard: edit your own profile
   4. Admin: add, edit, search and remove users
   ========================================================== */

const USERS_KEY = "rr_users";
const SESSION_KEY = "rr_session";
const DEMO_ADMIN = { name: "System Admin", email: "admin@ruralride.rw", phone: "0788000000", password: "Admin@123" };

/* ---------- Helpers ---------- */
const Auth = {
  users() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
  },
  save(list) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); },
  setSession(id) { localStorage.setItem(SESSION_KEY, id); },
  clearSession() { localStorage.removeItem(SESSION_KEY); },
  current() {
    let id = null;
    try { id = localStorage.getItem(SESSION_KEY); } catch (e) { /* storage blocked */ }
    return this.users().find(u => u.id === id) || null;
  },
  async hash(text) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381; // simple fallback when SubtleCrypto is unavailable
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return "f" + h;
  },
  newId() { return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  async seed() {
    if (this.users().length === 0) {
      this.save([{
        id: this.newId(), name: DEMO_ADMIN.name, email: DEMO_ADMIN.email, phone: DEMO_ADMIN.phone,
        role: "admin", passHash: await this.hash(DEMO_ADMIN.password), created: new Date().toISOString()
      }]);
    }
  },
  emailTaken(email, exceptId) {
    return this.users().some(u => u.email === email.trim().toLowerCase() && u.id !== exceptId);
  },
  adminCount() { return this.users().filter(u => u.role === "admin").length; }
};

const Check = {
  name: v => v.trim().length >= 3,
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: v => /^(\+?250|0)?7[2389]\d{7}$/.test(v.replace(/\s+/g, "")),
  password: v => v.length >= 6 && /[A-Za-z]/.test(v) && /\d/.test(v)
};

function flag(input, isBad, message) {
  const group = input.closest(".form-group");
  group.classList.toggle("invalid", isBad);
  const msg = group.querySelector(".error-msg");
  if (msg && message) msg.textContent = message;
  return !isBad;
}

function esc(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

function toast(message, type) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = message;
  t.className = "show " + (type || "ok");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.className = ""; }, 3200);
}

/* ---------- Navigation: show Register/Login or Dashboard/Logout ---------- */
function updateNav() {
  const user = Auth.current();
  document.querySelectorAll(".auth-guest").forEach(el => { el.hidden = !!user; });
  document.querySelectorAll(".auth-user").forEach(el => { el.hidden = !user; });
  const logout = document.getElementById("logoutLink");
  if (logout) {
    logout.addEventListener("click", e => {
      e.preventDefault();
      Auth.clearSession();
      window.location.href = "login.html";
    });
  }
}

/* ---------- Register page ---------- */
function initRegister() {
  const form = document.getElementById("registerForm");
  if (!form) return;
  if (Auth.current()) { window.location.replace("dashboard.html"); return; }

  const f = {
    name: document.getElementById("regName"), email: document.getElementById("regEmail"),
    phone: document.getElementById("regPhone"), pass: document.getElementById("regPassword"),
    confirm: document.getElementById("regConfirm")
  };

  const validate = () => [
    flag(f.name, !Check.name(f.name.value)),
    flag(f.email, !Check.email(f.email.value) || Auth.emailTaken(f.email.value),
      Auth.emailTaken(f.email.value) && Check.email(f.email.value) ? "This email is already registered." : "Enter a valid email address."),
    flag(f.phone, !Check.phone(f.phone.value)),
    flag(f.pass, !Check.password(f.pass.value)),
    flag(f.confirm, f.confirm.value !== f.pass.value || f.confirm.value === "")
  ].every(Boolean);

  Object.values(f).forEach(input => input.addEventListener("blur", validate));

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validate()) return;
    const users = Auth.users();
    const user = {
      id: Auth.newId(), name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(),
      phone: f.phone.value.replace(/\s+/g, ""), role: "member",
      passHash: await Auth.hash(f.pass.value), created: new Date().toISOString()
    };
    users.push(user);
    Auth.save(users);
    Auth.setSession(user.id);
    const box = document.getElementById("regSuccess");
    box.textContent = "✅ Account created! Redirecting to your dashboard...";
    box.classList.add("show");
    setTimeout(() => { window.location.href = "dashboard.html"; }, 1000);
  });
}

/* ---------- Login page ---------- */
function initLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;
  if (Auth.current()) { window.location.replace("dashboard.html"); return; }

  const pw = document.getElementById("loginPassword");
  document.getElementById("showPw").addEventListener("change", e => { pw.type = e.target.checked ? "text" : "password"; });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const email = document.getElementById("loginEmail");
    const err = document.getElementById("loginError");
    const user = Auth.users().find(u => u.email === email.value.trim().toLowerCase());
    const ok = user && user.passHash === await Auth.hash(pw.value);
    if (!ok) {
      err.textContent = "Incorrect email or password. Please try again.";
      err.classList.add("show");
      return;
    }
    Auth.setSession(user.id);
    window.location.href = "dashboard.html";
  });
}

/* ---------- Dashboard page ---------- */
function initDashboard() {
  const page = document.getElementById("dashboardPage");
  if (!page) return;
  const me = Auth.current();
  if (!me) { window.location.replace("login.html"); return; }

  document.getElementById("welcomeName").textContent = me.name.split(" ")[0];
  document.getElementById("roleLabel").textContent = me.role === "admin" ? "Administrator" : "Member";

  /* --- Own profile --- */
  const pf = {
    name: document.getElementById("pfName"), email: document.getElementById("pfEmail"),
    phone: document.getElementById("pfPhone"), pass: document.getElementById("pfPassword")
  };
  const fillProfile = () => {
    const u = Auth.current();
    pf.name.value = u.name; pf.email.value = u.email; pf.phone.value = u.phone; pf.pass.value = "";
    document.getElementById("memberSince").textContent = new Date(u.created).toLocaleDateString();
  };
  fillProfile();

  document.getElementById("profileForm").addEventListener("submit", async e => {
    e.preventDefault();
    const ok = [
      flag(pf.name, !Check.name(pf.name.value)),
      flag(pf.email, !Check.email(pf.email.value) || Auth.emailTaken(pf.email.value, me.id),
        Auth.emailTaken(pf.email.value, me.id) ? "This email is used by another account." : "Enter a valid email address."),
      flag(pf.phone, !Check.phone(pf.phone.value)),
      flag(pf.pass, pf.pass.value !== "" && !Check.password(pf.pass.value))
    ].every(Boolean);
    if (!ok) return;
    const users = Auth.users();
    const u = users.find(x => x.id === me.id);
    u.name = pf.name.value.trim();
    u.email = pf.email.value.trim().toLowerCase();
    u.phone = pf.phone.value.replace(/\s+/g, "");
    if (pf.pass.value) u.passHash = await Auth.hash(pf.pass.value);
    Auth.save(users);
    document.getElementById("welcomeName").textContent = u.name.split(" ")[0];
    pf.pass.value = "";
    toast("Profile updated successfully.");
  });

  /* --- Admin section --- */
  if (me.role !== "admin") return;
  document.getElementById("adminSection").hidden = false;

  const tbody = document.getElementById("userBody");
  const search = document.getElementById("userSearch");
  const dialog = document.getElementById("userDialog");
  const uf = {
    id: document.getElementById("ufId"), name: document.getElementById("ufName"),
    email: document.getElementById("ufEmail"), phone: document.getElementById("ufPhone"),
    role: document.getElementById("ufRole"), pass: document.getElementById("ufPassword")
  };

  function renderUsers() {
    const q = search.value.trim().toLowerCase();
    const all = Auth.users();
    const list = all.filter(u => `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q));
    document.getElementById("statTotal").textContent = all.length;
    document.getElementById("statAdmins").textContent = Auth.adminCount();
    document.getElementById("statMembers").textContent = all.length - Auth.adminCount();

    tbody.innerHTML = list.length ? list.map(u => `
      <tr>
        <td><strong>${esc(u.name)}</strong>${u.id === me.id ? ' <small>(you)</small>' : ""}</td>
        <td>${esc(u.email)}</td>
        <td>${esc(u.phone)}</td>
        <td><span class="badge role-${u.role}">${u.role}</span></td>
        <td>${new Date(u.created).toLocaleDateString()}</td>
        <td class="actions">
          <button class="mini edit" data-edit="${u.id}">Edit</button>
          <button class="mini del" data-del="${u.id}" ${u.id === me.id ? "disabled title='You cannot delete your own account'" : ""}>Delete</button>
        </td>
      </tr>`).join("")
      : `<tr><td colspan="6" class="empty">No users found.</td></tr>`;
  }

  function openDialog(user) {
    document.getElementById("dialogTitle").textContent = user ? "Edit user" : "Add new user";
    document.getElementById("pwHint").textContent = user ? "Leave empty to keep the current password." : "Minimum 6 characters, with letters and numbers.";
    uf.id.value = user ? user.id : "";
    uf.name.value = user ? user.name : "";
    uf.email.value = user ? user.email : "";
    uf.phone.value = user ? user.phone : "";
    uf.role.value = user ? user.role : "member";
    uf.pass.value = "";
    dialog.querySelectorAll(".form-group").forEach(g => g.classList.remove("invalid"));
    dialog.showModal();
  }

  document.getElementById("addUserBtn").addEventListener("click", () => openDialog(null));
  document.getElementById("cancelDialog").addEventListener("click", () => dialog.close());
  search.addEventListener("input", renderUsers);

  tbody.addEventListener("click", e => {
    const editId = e.target.dataset.edit;
    const delId = e.target.dataset.del;
    if (editId) openDialog(Auth.users().find(u => u.id === editId));
    if (delId) {
      const target = Auth.users().find(u => u.id === delId);
      if (!target) return;
      if (target.id === me.id) { toast("You cannot delete your own account.", "bad"); return; }
      if (target.role === "admin" && Auth.adminCount() <= 1) { toast("You cannot delete the last administrator.", "bad"); return; }
      if (confirm(`Remove ${target.name}? This cannot be undone.`)) {
        Auth.save(Auth.users().filter(u => u.id !== delId));
        renderUsers();
        toast("User removed.");
      }
    }
  });

  document.getElementById("userForm").addEventListener("submit", async e => {
    e.preventDefault();
    const editing = uf.id.value !== "";
    const taken = Auth.emailTaken(uf.email.value, uf.id.value);
    const ok = [
      flag(uf.name, !Check.name(uf.name.value)),
      flag(uf.email, !Check.email(uf.email.value) || taken, taken ? "This email already exists." : "Enter a valid email address."),
      flag(uf.phone, !Check.phone(uf.phone.value)),
      flag(uf.pass, editing ? (uf.pass.value !== "" && !Check.password(uf.pass.value)) : !Check.password(uf.pass.value))
    ].every(Boolean);
    if (!ok) return;

    const users = Auth.users();
    if (editing) {
      const u = users.find(x => x.id === uf.id.value);
      if (u.role === "admin" && uf.role.value !== "admin" && Auth.adminCount() <= 1) {
        toast("There must be at least one administrator.", "bad");
        return;
      }
      u.name = uf.name.value.trim();
      u.email = uf.email.value.trim().toLowerCase();
      u.phone = uf.phone.value.replace(/\s+/g, "");
      u.role = uf.role.value;
      if (uf.pass.value) u.passHash = await Auth.hash(uf.pass.value);
      toast("User updated.");
    } else {
      users.push({
        id: Auth.newId(), name: uf.name.value.trim(), email: uf.email.value.trim().toLowerCase(),
        phone: uf.phone.value.replace(/\s+/g, ""), role: uf.role.value,
        passHash: await Auth.hash(uf.pass.value), created: new Date().toISOString()
      });
      toast("User added.");
    }
    Auth.save(users);
    dialog.close();
    renderUsers();
    fillProfile();
    document.getElementById("roleLabel").textContent = Auth.current().role === "admin" ? "Administrator" : "Member";
  });

  renderUsers();
}

/* ---------- Start ---------- */
Auth.ready = Auth.seed();
Auth.ready.then(() => {
  updateNav();
  initRegister();
  initLogin();
  initDashboard();
});
