
// assets/js/common.js
(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // toast
  window.showToast = (msg) => {
    const el = $("#toast");
    if(!el) return;
    el.textContent = msg;
    el.classList.add("show");
    el.style.display = "block";
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      el.classList.remove("show");
      el.style.display = "none";
    }, 2400);
  };

  // set active nav based on body data-page
  const page = document.body.getAttribute("data-page");
  $$(".nav-item").forEach(a => {
    const p = a.getAttribute("data-nav");
    if(p && p === page) a.classList.add("active");
  });

  // logout
  const logoutBtn = $("#btnLogout");
  if(logoutBtn){
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("accidentdash_session_v1");
      location.href = "login.html";
    });
  }
})();
