/* Centered popups that replace the browser's confirm() and alert(). */
let styled = false;

function addStyles() {
  if (styled) return;
  styled = true;
  const s = document.createElement("style");
  s.textContent = `
    .dlg-back { position:fixed; inset:0; background:rgba(5,8,15,.6); display:grid; place-items:center; z-index:100; padding:16px; }
    .dlg { background:#161d2e; border:1px solid #3a4660; border-radius:14px; padding:22px 24px; width:min(420px,100%); box-shadow:0 20px 60px rgba(0,0,0,.5); color:#eef2f9; }
    .dlg p { margin:0 0 20px; line-height:1.5; font-size:1.05rem; }
    .dlg .row { display:flex; gap:10px; justify-content:flex-end; }
    .dlg button { padding:9px 18px; border-radius:8px; font-weight:700; }
    .dlg .no { background:#243048; }
    .dlg .yes { background:#3d7eff; color:#fff; }
    .dlg .yes.danger { background:#e53935; }
  `;
  document.head.appendChild(s);
}

/* ask("Delete this?", { ok: "Delete", danger: true }) resolves true or false. */
export function ask(message, { ok = "OK", cancel = "Cancel", danger = false } = {}) {
  addStyles();
  return new Promise((done) => {
    const back = document.createElement("div");
    back.className = "dlg-back";
    back.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true"><p></p><div class="row">${cancel ? '<button class="no"></button>' : ""}<button class="yes"></button></div></div>`;
    back.querySelector("p").textContent = message;
    const yes = back.querySelector(".yes"), no = back.querySelector(".no");
    yes.textContent = ok;
    if (no) no.textContent = cancel;
    if (danger) yes.classList.add("danger");

    const key = (e) => {
      if (e.key === "Escape") close(false);
      else if (e.key === "Enter") close(!danger || document.activeElement === yes);
    };
    const close = (value) => {
      document.removeEventListener("keydown", key);
      back.remove();
      done(value);
    };
    document.addEventListener("keydown", key);
    yes.onclick = () => close(true);
    if (no) no.onclick = () => close(false);
    back.onclick = (e) => { if (e.target === back && cancel) close(false); };

    document.body.appendChild(back);
    (danger && no ? no : yes).focus();
  });
}

/* tell("Something went wrong") shows a message with one OK button. */
export const tell = (message) => ask(message, { cancel: "" });