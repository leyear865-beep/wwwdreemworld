// DreemWorld - standalone JS app (localStorage-based)
// Features: 17 sections, 120 codes each, login (admin + staff), payments with months, arrears, records stored
const SIDES = ["bbnet","bbdis","bxnet","bxdis","brnet","brdis","bvnet","bvdis","mnet","mdis","knet","anet","adis","dsnet","dsdis","vbnet","free.free"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const STORAGE_KEY = "dreemworld_v1";

const defaultStaff = ["tomal","hridoy","ronjon","nitay","sipon","nasir"];
const initialUsers = ()=>{
  const users = { "nipudutt": {password: "nipudutt1980", role:"admin", name:"nipudutt"} };
  defaultStaff.forEach(s=> users[s] = { password: "123456", role:"staff", name:s });
  return users;
};

function generateCodes(){
  const obj = {};
  SIDES.forEach(side=>{
    obj[side] = [];
    for(let i=1;i<=120;i++){ obj[side].push(side + String(i).padStart(3,'0')); }
  });
  return obj;
}

function initialState(){
  return { users: initialUsers(), codes: generateCodes(), records: {} };
}

let state = (()=>{
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){}
  const s = initialState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  return s;
})();

function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

// --- UI helpers ---
const app = document.getElementById('app');
let auth = { user: null };
let selectedSide = SIDES[0];
let selectedCode = null;
let filterMonth = null;

function fmtDate(d){ const dt = new Date(d); return dt.toLocaleString(); }
function getRecord(code){ return state.records[code] || { payments:[], meta:{} }; }

function render(){
  app.innerHTML = `
    <div class="container">
      <div class="header">
        <div class="brand"><div class="logo">DW</div><div>
          <div class="title">DreemWorld Billing App</div>
          <div class="small">Mobile + Desktop responsive</div>
        </div></div>
        <div class="header-right">
          ${ auth.user ? `<div class="small">Signed in: <b>${auth.user}</b></div><button id="logoutBtn" class="btn">Logout</button>` : '' }
        </div>
      </div>

      <div class="layout">
        <div class="sidebar panel">
          ${ auth.user ? '' : `<div style="display:flex;justify-content:center;padding:10px;"><div class="login-card">
            <div class="login-title">DreemWorld Login</div>
            <input id="loginUser" class="login-input" placeholder="username" />
            <input id="loginPass" type="password" class="login-input" placeholder="password" />
            <button id="loginBtn" class="login-btn">Login</button>
            <div style="margin-top:8px;text-align:center" class="small">Admin: nipudutt / nipudutt1980<br/>Staff initial: 123456</div>
          </div></div>` }

          <div style="margin-top:10px;">
            ${ SIDES.map(s=>`<button data-side="${s}" class="section-btn ${selectedSide===s?'active':''}">${s}</button>`).join('') }
          </div>

          <div style="margin-top:10px;">
            <div class="small">Filter by month:</div>
            <select id="filterMonth" class="select input" style="width:100%;margin-top:6px;">
              <option value="">-- All --</option>
              ${ MONTHS.map((m,i)=>`<option value="${i}">${m}</option>`).join('') }
            </select>
          </div>

          ${ auth.user && state.users[auth.user] && state.users[auth.user].role === 'admin' ? `
            <div style="margin-top:12px;">
              <div class="small">Admin: Reset staff password</div>
              ${ defaultStaff.map(s=>`<div style="display:flex;gap:6px;margin-top:6px;"><div style="flex:1">${s}</div><input placeholder="new pass" data-reset="${s}" class="pwd-input" /><button data-set="${s}" class="btn">Set</button></div>`).join('') }
            </div>
          ` : '' }

        </div>

        <div class="main">
          <div class="codes panel">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <div><b>${selectedSide}</b></div>
              <div class="small">Click a code to open</div>
            </div>
            <div class="codes-grid">${ state.codes[selectedSide].map(code=>{
              const rec = getRecord(code);
              // apply filterMonth
              let show = true;
              if(filterMonth!==null && filterMonth!==''){
                show = rec.payments.some(p => p.monthsPaid && p.monthsPaid.includes(Number(filterMonth)));
              }
              return show ? `<div class="code-item ${selectedCode===code?'selected':''}" data-code="${code}">${code}<div style="font-size:11px;margin-top:6px;color:var(--muted)">${rec.payments.length} payments</div></div>` : '';
            }).join('') }</div>
          </div>

          <div style="margin-top:10px;" class="panel" id="detailPanel">
            ${ selectedCode ? renderDetail(selectedCode) : `<div class="small">Select a code to view or record payments.</div>` }
          </div>
        </div>
      </div>
    </div>
  `;

  // attach events
  if(!auth.user){
    document.getElementById('loginBtn').addEventListener('click', ()=>{
      const u = document.getElementById('loginUser').value.trim();
      const p = document.getElementById('loginPass').value;
      if(login(u,p)) { render(); } else alert('Invalid credentials');
    });
  } else {
    document.getElementById('logoutBtn').addEventListener('click', ()=>{ auth={user:null}; render(); });
  }

  document.querySelectorAll('.section-btn').forEach(btn=> btn.addEventListener('click', ()=>{
    selectedSide = btn.dataset.side; selectedCode = null; render();
  }));

  document.getElementById('filterMonth').addEventListener('change', (e)=>{ filterMonth = e.target.value; render(); });

  document.querySelectorAll('.code-item').forEach(el=> el.addEventListener('click', ()=>{
    selectedCode = el.dataset.code; render();
  }));

  document.querySelectorAll('[data-set]').forEach(b=> b.addEventListener('click', (e)=>{
    const name = e.target.dataset.set;
    const input = document.querySelector(`[data-reset="${name}"]`);
    const val = input.value.trim();
    if(!val){ alert('Enter new password'); return; }
    state.users[name].password = val; saveState(); alert('Password set for '+name);
  }));

}

function renderDetail(code){
  const rec = getRecord(code);
  const meta = rec.meta || {};
  const hist = rec.payments || [];
  return `
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <div style="flex:1;min-width:280px;">
        <div style="margin-bottom:8px;"><b>Selected: ${code}</b></div>
        <div class="form-row"><input id="custName" class="input" placeholder="Customer name" value="${meta.name||''}" /></div>
        <div class="form-row"><input id="custPhone" class="input" placeholder="Phone" value="${meta.phone||''}" /></div>
        <div class="form-row"><input id="amount" class="input" placeholder="Amount" /></div>
        <div class="form-row"><input id="arrears" class="input" placeholder="Arrears (last year)" /></div>
        <div style="margin-top:8px;font-weight:600">Months covered:</div>
        <div class="months">
          ${ MONTHS.map((m,i)=>`<label><input type="checkbox" data-month="${i}" /> ${m}</label>`).join('') }
        </div>
        <div style="margin-top:10px;"><button id="savePayment" class="btn">Save Payment</button></div>
      </div>

      <div style="width:320px;">
        <div style="font-weight:700;margin-bottom:6px;">Payment history</div>
        <div class="history">
          ${ hist.length===0 ? '<div class="small">No payments yet</div>' : hist.slice().reverse().map(p=>`
            <div class="history-item">
              <div><b>Amount:</b> ${p.amount}</div>
              <div class="small"><b>By:</b> ${p.staff} <span style="margin-left:8px">${fmtDate(p.date)}</span></div>
              <div class="small"><b>Months:</b> ${ (p.monthsPaid||[]).map(i=>MONTHS[i]).join(', ') }</div>
              <div class="small"><b>Arrears:</b> ${p.arrears}</div>
            </div>
          `).join('') }
        </div>
      </div>
    </div>
  `;
}

// --- auth ---
function login(username, password){
  const u = state.users[username];
  if(u && u.password === password){ auth.user = username; return true; }
  return false;
}

// save payment
function savePayment(code, data){
  const rec = state.records[code] || { payments:[], meta:{} };
  const entry = { amount: Number(data.amount)||0, staff: auth.user, date: new Date().toISOString(), monthsPaid: data.monthsPaid || [], arrears: Number(data.arrears)||0 };
  rec.payments.push(entry);
  rec.meta = { name: data.name || rec.meta.name || '', phone: data.phone || rec.meta.phone || '' };
  state.records[code] = rec;
  saveState();
}

// listen for detail panel actions via event delegation
document.addEventListener('click', (e)=>{
  if(e.target && e.target.id === 'savePayment'){
    if(!auth.user){ alert('Please login first'); return; }
    const code = selectedCode;
    if(!code) return;
    const amt = document.getElementById('amount').value.trim();
    if(!amt){ alert('Enter amount'); return; }
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const arrears = document.getElementById('arrears').value.trim();
    const months = [];
    document.querySelectorAll('[data-month]').forEach(cb=>{ if(cb.checked) months.push(Number(cb.dataset.month)); });
    savePayment(code, { amount: amt, monthsPaid: months, arrears: arrears, name: name, phone: phone });
    render();
    alert('Saved');
  }
});

// initial render
render();
