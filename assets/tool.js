(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <h2>${esc(L.t1||'')}</h2>
    <div class="field"><label>${esc(L.ssid||'')}</label>
      <input type="text" id="ssid" placeholder="${esc(L.phSsid||'')}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <div class="field"><label>${esc(L.pass||'')}</label>
      <input type="text" id="pass" placeholder="${esc(L.phPass||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr"></div>
    <div class="field"><label>${esc(L.sec||'')}</label>
      <div class="seg" id="sec">
        <button data-v="WPA" class="on">${esc(L.secWpa||'WPA/WPA2')}</button>
        <button data-v="WEP">${esc(L.secWep||'WEP')}</button>
        <button data-v="nopass">${esc(L.secNo||'')}</button>
      </div></div>
    <label class="switch"><span>${esc(L.hidden||'')}</span><input type="checkbox" id="hid"></label>
  </div>
  <div class="card">
    <h2>${esc(L.t2||'')}</h2>
    <div class="qrbox"><canvas id="qr" width="320" height="320"></canvas></div>
    <div class="note" id="payload" style="word-break:break-all"></div>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="cp">${esc(T('copy'))}</button>
      <button class="btn grad" id="dl">${esc(T('download'))}</button>
    </div>
    <div class="err" id="err"></div>
    <div class="note">${esc(L.hint||'')}</div>
  </div>`;
  let sec = 'WPA', value = '';
  function vEsc(s){ return String(s).replace(/([\\;,":])/g, '\\$1'); }
  function build(){
    const s = $('#ssid').value.trim(), p = $('#pass').value;
    if(!s) return '';
    let out = 'WIFI:T:' + sec + ';S:' + vEsc(s) + ';';
    if(sec !== 'nopass' && p) out += 'P:' + vEsc(p) + ';';
    if($('#hid').checked) out += 'H:true;';
    return out + ';';
  }
  function draw(payload){
    const cv = $('#qr'), ctx = cv.getContext('2d');
    if(!payload){ ctx.clearRect(0,0,cv.width,cv.height); return; }
    const qr = qrcode(0, 'M'); qr.addData(payload, 'Byte'); qr.make();
    const n = qr.getModuleCount(), quiet = 4, total = n + quiet*2;
    const cell = Math.max(2, Math.floor(320/total)), dim = cell*total;
    cv.width = dim; cv.height = dim;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,dim,dim);
    ctx.fillStyle = '#000000';
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect((c+quiet)*cell, (r+quiet)*cell, cell, cell);
  }
  function sync(){
    const err = $('#err'), s = $('#ssid').value.trim();
    err.style.display = 'none';
    $('#pass').disabled = (sec === 'nopass');
    if(!s){
      value = ''; $('#payload').textContent = ''; draw('');
      err.style.display = 'block'; err.textContent = L.empty || T('err');
      return;
    }
    try{
      const payload = build();
      value = payload;
      draw(payload);
      $('#payload').textContent = (L.payload||'') + ' ' + payload;
    }catch(e){
      value = ''; $('#payload').textContent = '';
      const cv = $('#qr'); cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
      err.style.display = 'block'; err.textContent = L.big || T('err');
    }
  }
  $$('#sec button').forEach(b => b.onclick = function(){
    $$('#sec button').forEach(x=>x.classList.remove('on')); b.classList.add('on');
    sec = b.dataset.v; sync();
  });
  $('#hid').onchange = sync;
  $('#ssid').addEventListener('input', sync);
  $('#pass').addEventListener('input', sync);
  $('#cp').onclick = function(){ if(value) copyText(value); else toast(T('err')); };
  $('#dl').onclick = function(){ if(!value){ toast(T('err')); return; } const cv = $('#qr'); cv.toBlob(function(b){ if(b) saveBlob(b, 'wifi-qr.png'); }, 'image/png'); };
  const D = CFG.demo || {};
  if(isDemo()){ $('#ssid').value = D.ssid || CFG.demoText || 'Wifi'; $('#pass').value = D.pass || ''; }
  sync();
})();
