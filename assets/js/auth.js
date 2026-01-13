
// assets/js/auth.js
(() => {
  const USERS_KEY = "accidentdash_users_v1";
  const SESSION_KEY = "accidentdash_session_v1";

  function getUsers(){
    try{ return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }catch{ return []; }
  }
  function setUsers(users){ localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

  function ensureSeedUsers(){
    const users = getUsers();
    if(users.length) return;
    setUsers([
      {username:"admin", password:"1234", role:"admin"},
      {username:"user", password:"1234", role:"viewer"},
    ]);
  }

  function setSession(user){
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      username:user.username,
      role:user.role,
      ts: Date.now()
    }));
  }
  function getSession(){
    try{ return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }catch{ return null; }
  }

  // Public API
  window.Auth = {
    ensureSeedUsers,
    login(username, password){
      ensureSeedUsers();
      const users = getUsers();
      const u = users.find(x => x.username === username && x.password === password);
      if(!u) return {ok:false, message:"ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"};
      setSession(u);
      return {ok:true, message:"เข้าสู่ระบบสำเร็จ"};
    },
    register(username, password){
      ensureSeedUsers();
      const users = getUsers();
      if(!username || username.length < 3) return {ok:false, message:"ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร"};
      if(!password || password.length < 4) return {ok:false, message:"รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร"};
      if(users.some(x => x.username === username)) return {ok:false, message:"ชื่อผู้ใช้นี้ถูกใช้แล้ว"};
      users.push({username, password, role:"viewer"});
      setUsers(users);
      return {ok:true, message:"สมัครสมาชิกสำเร็จ (ใช้ชื่อผู้ใช้/รหัสผ่านนี้ล็อกอินได้เลย)"};
    },
    requireAuth(){
      const s = getSession();
      if(!s){
        location.href = "login.html";
        return null;
      }
      return s;
    },
    session: getSession
  };
})();
