(() => {
const STORE_KEY = 'mam-nho-v1';
const nowLocal = () => { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
const todayISO = () => nowLocal().slice(0,10);
const initialState = { profile:{name:'Coca', birthDate:'2026-03-06', sex:''}, entries:[], growth:[], reminders:[] };
let state = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || initialState;
state.profile = {...initialState.profile, ...state.profile};
if (localStorage.getItem('mam-nho-profile-coca-20260306') !== 'done') {
  state.profile.name = 'Coca';
  state.profile.birthDate = '2026-03-06';
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  localStorage.setItem('mam-nho-profile-coca-20260306', 'done');
}
let currentFilter = 'all';
let currentChart = 'weight';
const $ = s => document.querySelector(s); const $$ = s => [...document.querySelectorAll(s)];
const save = () => { localStorage.setItem(STORE_KEY,JSON.stringify(state)); render(); };
const formatDate = d => new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(d));
const formatTime = d => new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit'}).format(new Date(d));
const escapeHTML = s => String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const typeMeta = {feed:['◉','Bú sữa'],sleep:['☾','Giấc ngủ'],diaper:['♢','Thay tã'],note:['✎','Ghi chú']};
const WHO_WEIGHT = {
  boy:[[2.5,3.3,4.4],[3.4,4.5,5.8],[4.3,5.6,7.1],[5.0,6.4,8.0],[5.6,7.0,8.7],[6.0,7.5,9.3],[6.4,7.9,9.8],[6.7,8.3,10.3],[6.9,8.6,10.7],[7.1,8.9,11.0],[7.4,9.2,11.4],[7.6,9.4,11.7],[7.7,9.6,12.0]],
  girl:[[2.4,3.2,4.2],[3.2,4.2,5.5],[3.9,5.1,6.6],[4.5,5.8,7.5],[5.0,6.4,8.2],[5.4,6.9,8.8],[5.7,7.3,9.3],[6.0,7.6,9.8],[6.3,7.9,10.2],[6.5,8.2,10.5],[6.7,8.5,10.9],[6.9,8.7,11.2],[7.0,8.9,11.5]]
};

function ageText(){
  if(!state.profile.birthDate) return 'Chưa thêm ngày sinh';
  const birth=new Date(state.profile.birthDate), now=new Date(); let months=(now.getFullYear()-birth.getFullYear())*12+now.getMonth()-birth.getMonth();
  if(now.getDate()<birth.getDate()) months--; if(months<1){const days=Math.max(0,Math.floor((now-birth)/86400000));return `${days} ngày tuổi`;}
  return `${months} tháng tuổi`;
}
function entryDescription(e){
  if(e.type==='feed') return `${e.method==='breast'?'Bú mẹ':e.method==='formula'?'Sữa công thức':'Sữa mẹ bình'}${e.amount?` · ${e.amount} ml`:''}`;
  if(e.type==='sleep') return e.duration?`${e.duration} phút`:'Bắt đầu đi ngủ';
  if(e.type==='diaper') return e.kind==='wet'?'Tã ướt':e.kind==='dirty'?'Tã bẩn':'Ướt và bẩn';
  return e.note||'Một ghi chú mới';
}
function monthsAt(date){
  if(!state.profile.birthDate) return null;
  const birth=new Date(`${state.profile.birthDate}T00:00:00`), at=new Date(`${date.slice(0,10)}T00:00:00`);
  return Math.max(0,(at.getFullYear()-birth.getFullYear())*12+at.getMonth()-birth.getMonth()-(at.getDate()<birth.getDate()?1:0));
}
function dailyAlerts(){
  const now=new Date(), hour=now.getHours(), today=state.entries.filter(e=>e.time.slice(0,10)===todayISO());
  const wet=today.filter(e=>e.type==='diaper'&&e.kind!=='dirty'), feeds=today.filter(e=>e.type==='feed'), alerts=[];
  if(hour>=20&&wet.length<6) alerts.push({level:'urgent',icon:'!',title:`Mới ghi ${wet.length} tã ướt hôm nay`,text:'Sau những ngày đầu đời, dưới 6 tã ướt/ngày có thể là dấu hiệu bé chưa nhận đủ sữa. Hãy kiểm tra lại nhật ký và theo dõi bé.'});
  const lastWet=[...state.entries].filter(e=>e.type==='diaper'&&e.kind!=='dirty').sort((a,b)=>new Date(b.time)-new Date(a.time))[0];
  if(lastWet&&(Date.now()-new Date(lastWet.time).getTime())/3600000>=8) alerts.push({level:'urgent',icon:'!',title:'Đã hơn 8 giờ chưa ghi nhận tã ướt',text:'Không tiểu trên 8 giờ có thể cần được đánh giá, nhất là khi kèm khô miệng, ít nước mắt hoặc bé lừ đừ.'});
  const cutoff=hour*60+now.getMinutes(), past={};
  state.entries.filter(e=>e.type==='feed'&&e.time.slice(0,10)<todayISO()).forEach(e=>{const d=e.time.slice(0,10),dt=new Date(e.time);if(dt.getHours()*60+dt.getMinutes()<=cutoff)(past[d]??=[]).push(e);});
  const baseline=Object.keys(past).sort().slice(-7).map(d=>past[d].length);
  if(baseline.length>=3){const avg=baseline.reduce((a,b)=>a+b,0)/baseline.length;if(avg>=2&&feeds.length<avg*.6)alerts.push({level:'watch',icon:'↘',title:'Số cữ bú thấp hơn nhịp thường ngày',text:`Đến thời điểm này, bé thường bú khoảng ${avg.toFixed(1)} cữ; hôm nay mới ghi ${feeds.length} cữ. Kiểm tra xem có cữ nào chưa ghi và quan sát dấu hiệu đói của bé.`});}
  const lastFeed=[...state.entries].filter(e=>e.type==='feed').sort((a,b)=>new Date(b.time)-new Date(a.time))[0], babyMonths=monthsAt(todayISO());
  if(lastFeed&&babyMonths!==null&&babyMonths<6&&hour>=7&&hour<=22&&(Date.now()-new Date(lastFeed.time).getTime())/3600000>=5) alerts.push({level:'watch',icon:'◉',title:'Khoảng cách giữa các cữ bú đang dài',text:'Trong những tháng đầu, đa số trẻ dùng sữa công thức bú khoảng mỗi 3–4 giờ. Nhu cầu từng bé khác nhau; hãy kiểm tra dấu hiệu đói và hướng dẫn riêng của bác sĩ.'});
  const latest=[...state.growth].filter(g=>g.weight&&monthsAt(g.date)!==null).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
  if(latest&&state.profile.sex&&monthsAt(latest.date)<=12){const ref=WHO_WEIGHT[state.profile.sex][monthsAt(latest.date)],w=Number(latest.weight);if(w<ref[0]||w>ref[2])alerts.push({level:'watch',icon:'⌁',title:'Số đo cân nặng nằm ngoài vùng WHO -2 đến +2 SD',text:'Một số đo không đủ để kết luận. Hãy kiểm tra cách cân, theo dõi xu hướng và trao đổi với bác sĩ của bé.'});}
  return alerts;
}
function renderAlerts(){
  const alerts=dailyAlerts(); $('#watchCount').textContent=alerts.length; $('#watchCount').style.background=alerts.length?'#fff0dc':'#edf2e9';
  $('#alertList').innerHTML=alerts.length?alerts.map(a=>`<div class="alert-item ${a.level==='urgent'?'urgent':''}"><span class="alert-symbol">${a.icon}</span><div class="alert-copy"><strong>${a.title}</strong><p>${a.text}</p></div></div>`).join(''):'<div class="alert-item ok"><span class="alert-symbol">✓</span><div class="alert-copy"><strong>Chưa thấy tín hiệu bất thường</strong><p>Đánh giá dựa trên dữ liệu đã ghi. App không thể biết các hoạt động chưa được nhập.</p></div></div>';
}
function chartSVG(){
  const data=[...state.growth].filter(g=>g[currentChart]&&monthsAt(g.date)!==null).sort((a,b)=>new Date(a.date)-new Date(b.date));
  if(!data.length)return '<div class="chart-empty">Thêm ít nhất một số đo và ngày sinh để bắt đầu biểu đồ.</div>';
  const values=data.map(g=>Number(g[currentChart])),ages=data.map(g=>monthsAt(g.date)),sex=state.profile.sex;
  let minAge=Math.min(...ages),maxAge=Math.max(...ages);if(minAge===maxAge){minAge=Math.max(0,minAge-1);maxAge=Math.min(12,maxAge+1);}
  const showWHO=currentChart==='weight'&&WHO_WEIGHT[sex]&&maxAge<=12, refs=showWHO?WHO_WEIGHT[sex].slice(minAge,maxAge+1):[];
  const all=[...values,...refs.flat()];let min=Math.min(...all),max=Math.max(...all),pad=Math.max((max-min)*.18,currentChart==='weight'?.6:2);min=Math.max(0,min-pad);max+=pad;
  const W=360,H=210,L=35,R=12,T=12,B=28;
  const x=m=>L+(m-minAge)/(maxAge-minAge)*(W-L-R),y=v=>T+(max-v)/(max-min)*(H-T-B);let svg=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
  for(let i=0;i<4;i++){const v=min+(max-min)*i/3,yy=y(v);svg+=`<line class="chart-grid" x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}"/><text class="chart-label" x="${L-5}" y="${yy+3}" text-anchor="end">${v.toFixed(1)}</text>`;}
  if(showWHO){const months=Array.from({length:maxAge-minAge+1},(_,i)=>minAge+i),upper=months.map(m=>`${x(m)},${y(WHO_WEIGHT[sex][m][2])}`).join(' '),lower=[...months].reverse().map(m=>`${x(m)},${y(WHO_WEIGHT[sex][m][0])}`).join(' '),median=months.map(m=>`${x(m)},${y(WHO_WEIGHT[sex][m][1])}`).join(' ');svg+=`<polygon class="chart-band" points="${upper} ${lower}"/><polyline class="chart-median" points="${median}"/>`;}
  svg+=`<polyline class="chart-line" points="${data.map(g=>`${x(monthsAt(g.date))},${y(Number(g[currentChart]))}`).join(' ')}"/>`;
  data.forEach(g=>svg+=`<circle class="chart-dot" cx="${x(monthsAt(g.date))}" cy="${y(Number(g[currentChart]))}" r="4"/>`);[minAge,maxAge].forEach(m=>svg+=`<text class="chart-label" x="${x(m)}" y="${H-7}" text-anchor="middle">${m} tháng</text>`);return svg+'</svg>';
}
function renderChart(){
  $('#growthChart').innerHTML=chartSVG();$('#whoLegend').style.display=currentChart==='weight'?'flex':'none';
  const latest=[...state.growth].filter(g=>g.weight&&monthsAt(g.date)!==null).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];let assessment='Theo dõi xu hướng qua nhiều lần đo sẽ có ý nghĩa hơn.';
  if(latest&&state.profile.sex&&monthsAt(latest.date)<=12){const ref=WHO_WEIGHT[state.profile.sex][monthsAt(latest.date)],w=Number(latest.weight);assessment=w<ref[0]?'Cân nặng dưới vùng -2 SD WHO — nên trao đổi bác sĩ.':w>ref[2]?'Cân nặng trên vùng +2 SD WHO — nên trao đổi bác sĩ.':'Số đo gần nhất nằm trong vùng -2 đến +2 SD của WHO.';}
  $('#growthAssessment').textContent=assessment;
}
function timelineHTML(items,empty='Chưa có hoạt động nào. Hãy ghi lại khoảnh khắc đầu tiên nhé!'){
  if(!items.length) return `<div class="timeline-empty">${empty}</div>`;
  return items.map(e=>`<div class="timeline-item"><span class="timeline-icon ${e.type}">${typeMeta[e.type][0]}</span><div class="timeline-copy"><strong>${typeMeta[e.type][1]}</strong><small>${escapeHTML(entryDescription(e))}</small></div><span class="timeline-time">${formatTime(e.time)}</span></div>`).join('');
}
function render(){
  $('#babyName').innerHTML=`${escapeHTML(state.profile.name||'Bé yêu')} <span>✦</span>`; $('#babyAge').textContent=ageText();
  $('#todayLabel').textContent=new Intl.DateTimeFormat('vi-VN',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  const todayEntries=state.entries.filter(e=>e.time.slice(0,10)===todayISO());
  const sleeps=todayEntries.filter(e=>e.type==='sleep').reduce((a,e)=>a+(Number(e.duration)||0),0);
  $('#sleepTotal').textContent=sleeps>=60?`${Math.floor(sleeps/60)}g ${sleeps%60}p`:`${sleeps} phút`;
  $('#feedTotal').textContent=`${todayEntries.filter(e=>e.type==='feed').length} lần`; $('#diaperTotal').textContent=`${todayEntries.filter(e=>e.type==='diaper').length} lần`;
  $('#heroMessage').textContent=todayEntries.length?`Gia đình đã ghi lại ${todayEntries.length} hoạt động của con hôm nay.`:'Một ngày mới của con bắt đầu thật dịu dàng.';
  const sorted=[...state.entries].sort((a,b)=>new Date(b.time)-new Date(a.time));
  $('#recentTimeline').innerHTML=timelineHTML(sorted.slice(0,4));
  const filtered=currentFilter==='all'?sorted:sorted.filter(e=>e.type===currentFilter); $('#historyTimeline').innerHTML=timelineHTML(filtered,'Chưa có dữ liệu phù hợp.');
  const growth=[...state.growth].sort((a,b)=>new Date(b.date)-new Date(a.date));
  $('#latestWeight').textContent=growth[0]?.weight?`${growth[0].weight} kg`:'— kg'; $('#latestHeight').textContent=growth[0]?.height?`${growth[0].height} cm`:'— cm';
  $('#growthList').innerHTML=growth.length?growth.map(g=>`<div class="growth-entry"><div class="entry-date"><strong>${new Date(g.date).getDate()}</strong>thg ${new Date(g.date).getMonth()+1}</div><div class="entry-data"><strong>${g.weight||'—'} kg · ${g.height||'—'} cm</strong><small>${g.head?`Vòng đầu ${g.head} cm`:formatDate(g.date)}</small></div><button class="delete-entry" data-delete-growth="${g.id}" aria-label="Xóa">×</button></div>`).join(''):'<div class="empty-state">Chưa có số đo nào.</div>';
  const reminders=[...state.reminders].sort((a,b)=>new Date(a.date)-new Date(b.date));
  $('#reminderList').innerHTML=reminders.length?reminders.map(r=>`<div class="reminder-entry ${r.date<todayISO()?'overdue':''}"><span class="reminder-icon">♧</span><div class="entry-data"><strong>${escapeHTML(r.title)}</strong><small>${formatDate(r.date)}${r.note?` · ${escapeHTML(r.note)}`:''}</small></div><button class="delete-entry" data-delete-reminder="${r.id}" aria-label="Xóa">×</button></div>`).join(''):'<div class="empty-state">Lịch đang trống. Thêm lịch tiêm hoặc tái khám tiếp theo nhé.</div>';
  $('#reminderDot').style.display=reminders.some(r=>r.date<=todayISO())?'block':'none';
  renderAlerts(); renderChart();
}
function navigate(page){ $$('.page').forEach(p=>p.classList.toggle('active',p.id===`${page}Page`)); $$('.bottom-nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page)); scrollTo({top:0,behavior:'smooth'}); }
function openModal(kind){
  const form=$('#entryForm'); $('#modalEyebrow').textContent='THÊM HOẠT ĐỘNG'; $('#modalTitle').textContent='Con vừa làm gì?';
  if(kind==='picker'){form.innerHTML=`<div class="choice-grid">${Object.entries(typeMeta).map(([k,v])=>`<button type="button" data-pick="${k}">${v[0]} ${v[1]}</button>`).join('')}</div>`;}
  else if(kind==='growth'){ $('#modalEyebrow').textContent='TĂNG TRƯỞNG';$('#modalTitle').textContent='Số đo mới';form.innerHTML=`<input type="hidden" name="formType" value="growth"><div class="field"><label>NGÀY ĐO</label><input name="date" type="date" value="${todayISO()}" required></div><div class="form-grid"><div class="field half"><label>CÂN NẶNG (KG)</label><input name="weight" type="number" step="0.01" min="0" placeholder="6.2"></div><div class="field half"><label>CHIỀU CAO (CM)</label><input name="height" type="number" step="0.1" min="0" placeholder="61"></div></div><div class="field"><label>VÒNG ĐẦU (CM) — KHÔNG BẮT BUỘC</label><input name="head" type="number" step="0.1" min="0"></div><button class="primary full-width form-submit">Lưu số đo</button>`;}
  else if(kind==='reminder'){ $('#modalEyebrow').textContent='LỊCH CỦA BÉ';$('#modalTitle').textContent='Thêm lịch nhắc';form.innerHTML=`<input type="hidden" name="formType" value="reminder"><div class="field"><label>TÊN LỊCH NHẮC</label><input name="title" required placeholder="Ví dụ: Tiêm chủng tháng 4"></div><div class="field"><label>NGÀY</label><input name="date" type="date" value="${todayISO()}" required></div><div class="field"><label>GHI CHÚ</label><textarea name="note" placeholder="Địa điểm, điều cần chuẩn bị..."></textarea></div><button class="primary full-width form-submit">Lưu lịch nhắc</button>`;}
  else if(kind==='profile'){ $('#modalEyebrow').textContent='HỒ SƠ BÉ';$('#modalTitle').textContent='Thông tin của con';form.innerHTML=`<input type="hidden" name="formType" value="profile"><div class="field"><label>TÊN GỌI CỦA BÉ</label><input name="name" value="${escapeHTML(state.profile.name)}" required></div><div class="field"><label>NGÀY SINH</label><input name="birthDate" type="date" value="${state.profile.birthDate||''}"></div><div class="field"><label>GIỚI TÍNH (DÙNG CHO BIỂU ĐỒ WHO)</label><select name="sex"><option value="">Chưa chọn</option><option value="boy" ${state.profile.sex==='boy'?'selected':''}>Bé trai</option><option value="girl" ${state.profile.sex==='girl'?'selected':''}>Bé gái</option></select></div><button class="primary full-width form-submit">Lưu hồ sơ</button>`;}
  else { const fields={feed:`<div class="field"><label>HÌNH THỨC</label><select name="method"><option value="breast">Bú mẹ</option><option value="bottle">Sữa mẹ bình</option><option value="formula">Sữa công thức</option></select></div><div class="field"><label>LƯỢNG SỮA (ML) — KHÔNG BẮT BUỘC</label><input name="amount" type="number" min="0" placeholder="90"></div>`,sleep:`<div class="field"><label>THỜI LƯỢNG (PHÚT)</label><input name="duration" type="number" min="0" placeholder="Ví dụ: 45"></div>`,diaper:`<div class="field"><label>LOẠI TÃ</label><select name="kind"><option value="wet">Tã ướt</option><option value="dirty">Tã bẩn</option><option value="both">Ướt và bẩn</option></select></div>`,note:`<div class="field"><label>GHI CHÚ</label><textarea name="note" required placeholder="Con vui vẻ, nhiệt độ 36.8°C..."></textarea></div>`}; $('#modalTitle').textContent=typeMeta[kind][1]; form.innerHTML=`<input type="hidden" name="formType" value="entry"><input type="hidden" name="type" value="${kind}">${fields[kind]}<div class="field"><label>THỜI GIAN</label><input name="time" type="datetime-local" value="${nowLocal()}" required></div><button class="primary full-width form-submit">Lưu hoạt động</button>`; }
  $('#modalBackdrop').hidden=false; document.body.style.overflow='hidden';
}
function closeModal(){ $('#modalBackdrop').hidden=true;document.body.style.overflow=''; }
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200);}

$$('[data-add]').forEach(b=>b.onclick=()=>openModal(b.dataset.add)); $('#centralAdd').onclick=()=>openModal('picker');
$$('.bottom-nav [data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page)); $$('[data-nav]').forEach(b=>b.onclick=()=>navigate(b.dataset.nav));
$('#openReminder').onclick=()=>navigate('reminder'); $('#addGrowth').onclick=()=>openModal('growth'); $('#addReminder').onclick=()=>openModal('reminder'); $('#editProfile').onclick=()=>openModal('profile');
$('.close-modal').onclick=closeModal; $('#modalBackdrop').onclick=e=>{if(e.target.id==='modalBackdrop')closeModal();};
$('#entryForm').onclick=e=>{const pick=e.target.closest('[data-pick]');if(pick)openModal(pick.dataset.pick);};
$('#entryForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const id=Date.now().toString();if(data.formType==='entry'){delete data.formType;state.entries.push({...data,id});}if(data.formType==='growth')state.growth.push({id,date:data.date,weight:data.weight,height:data.height,head:data.head});if(data.formType==='reminder')state.reminders.push({id,title:data.title,date:data.date,note:data.note});if(data.formType==='profile')state.profile={name:data.name,birthDate:data.birthDate,sex:data.sex};save();closeModal();toast('Đã lưu thành công ♡');};
$('#historyFilters').onclick=e=>{const btn=e.target.closest('[data-filter]');if(!btn)return;currentFilter=btn.dataset.filter;$$('#historyFilters button').forEach(b=>b.classList.toggle('active',b===btn));render();};
document.addEventListener('click',e=>{const g=e.target.closest('[data-delete-growth]'),r=e.target.closest('[data-delete-reminder]');if(g){state.growth=state.growth.filter(x=>x.id!==g.dataset.deleteGrowth);save();}if(r){state.reminders=state.reminders.filter(x=>x.id!==r.dataset.deleteReminder);save();}});
$$('[data-chart]').forEach(b=>b.onclick=()=>{currentChart=b.dataset.chart;$$('[data-chart]').forEach(x=>x.classList.toggle('active',x===b));renderChart();});
render();

// PWA: lưu ứng dụng để dùng ngoại tuyến và hướng dẫn cài trên iPhone.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
}
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installDismissed = sessionStorage.getItem('install-tip-dismissed') === '1';
if (isIOS && !isStandalone && !installDismissed) {
  setTimeout(() => { $('#installCard').hidden = false; }, 1200);
}
$('#dismissInstall').onclick = () => {
  $('#installCard').hidden = true;
  sessionStorage.setItem('install-tip-dismissed', '1');
};
})();
