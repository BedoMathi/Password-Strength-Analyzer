const commonPasswords = new Set([
  'password','password1','123456','123456789','12345678','1234567','12345','1234567890','123123','111111','000000','qwerty','qwerty123','qwertyuiop','letmein','admin','welcome','monkey','dragon','iloveyou','princess','sunshine','football','baseball','abc123','passw0rd','trustno1','master','hello','whatever','login','starwars','solo','freedom','654321','121212','asdfgh','zxcvbnm','password123','changeme','secret','guest','test','root'
]);
const lower = (s) => s.toLowerCase();
function analyzeLocal(password) {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  let entropy = password.length && pool ? password.length * Math.log2(pool) : 0;
  const normalized = lower(password);
  const common = commonPasswords.has(normalized) || commonPasswords.has(normalized.replace(/[0-9!@#$%^&*._-]+$/,''));
  if (common) entropy = Math.min(entropy, 8);
  if (/(.)\1{2,}/.test(password)) entropy -= 8;
  if (/^(123|abc|qwe|asd|zxc)/i.test(password)) entropy -= 10;
  entropy = Math.max(0, Math.round(entropy));
  const variety = [/[a-z]/.test(password),/[A-Z]/.test(password),/\d/.test(password),/[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  let score = entropy < 20 ? 0 : entropy < 35 ? 1 : entropy < 55 ? 2 : entropy < 75 ? 3 : 4;
  if (password.length < 8) score = Math.min(score, 0);
  if (common) score = 0;
  const levels = ['Very weak','Weak','Fair','Strong','Excellent'];
  const tips = [];
  if (!password) tips.push('Start with a password or passphrase to see how it holds up.');
  if (common) tips.push('This password is easy to guess. Start fresh with a unique passphrase.');
  if (password.length > 0 && password.length < 12) tips.push('Add length: aim for at least 12 characters, or use 4+ random words.');
  if (password.length >= 12 && password.length < 16) tips.push('A few more characters make a big difference. Try 16 or more.');
  if (!/[A-Z]/.test(password) && password) tips.push('Mix in an uppercase letter for more variety.');
  if (!/[a-z]/.test(password) && password) tips.push('Include a lowercase letter.');
  if (!/\d/.test(password) && password) tips.push('Add a number somewhere unexpected.');
  if (!/[^A-Za-z0-9]/.test(password) && password) tips.push('A symbol can add variety, but length matters more.');
  if (/(.)\1{2,}/.test(password) && password) tips.push('Avoid repeating the same character several times.');
  if (/^(123|abc|qwe|asd|zxc)/i.test(password) && password) tips.push('Skip predictable keyboard or number sequences.');
  if (password && !common && score >= 3) tips.push('Great foundation. Keep it unique to one account and save it in a password manager.');
  if (!tips.length) tips.push('Use a different password for every account. A password manager makes that easy.');
  return { score, label: levels[score], entropy, length: password.length, variety, common, checks: { length: password.length >= 12, uppercase: /[A-Z]/.test(password), lowercase: /[a-z]/.test(password), number: /\d/.test(password), symbol: /[^A-Za-z0-9]/.test(password) }, tips };
}

const icon = (name, size=18) => {
  const paths = { lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a15.5 15.5 0 0 1-3 3.8M6.2 6.2C3.6 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4-.8"/>',spark:'<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z"/>',arrow:'<path d="M7 17 17 7M7 7h10v10"/>',copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',check:'<path d="m5 12 4 4L19 6"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 17 6l3 6M4 12l3 6a7 7 0 0 0 11.4-3"/>',chevron:'<path d="m6 9 6 6 6-6"/>' };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
};

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="topbar"><a class="brand" href="#" aria-label="Keywise home"><span class="brand-mark">${icon('lock',19)}</span><span>keywise<span class="brand-dot">.</span></span></a><div class="header-right"><span class="privacy-pill"><span class="privacy-dot"></span> Private by design</span><a class="github-link" href="https://github.com" target="_blank" rel="noreferrer">Made for learning ${icon('arrow',14)}</a></div></header>
  <main>
    <section class="hero"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR PASSWORD, UNDER THE MICROSCOPE</div><h1>A little stronger.<br/><span>A lot more secure.</span></h1><p class="hero-copy">A friendly checkup for your password. See what makes it secure, what could be better, and why it matters.</p></section>
    <section class="analyzer" aria-label="Password analyzer"><div class="analyzer-top"><div><div class="section-kicker">01 <span>THE CHECKUP</span></div><h2>Check your password</h2></div><span class="local-badge">${icon('shield',14)} Runs on your device</span></div>
      <label class="input-label" for="password">YOUR PASSWORD</label><div class="password-field"><input id="password" type="password" placeholder="Type something to check…" autocomplete="new-password" spellcheck="false"/><button class="icon-button" id="toggle" aria-label="Show password">${icon('eye')}</button><span class="input-divider"></span><button class="clear-button" id="clear" aria-label="Clear password">${icon('refresh',17)}</button></div>
      <div class="privacy-note">${icon('lock',14)} Your password stays right here. It is never saved or sent anywhere.</div>
      <div class="result" id="result" aria-live="polite"></div>
    </section>
    <section class="learn"><div class="learn-heading"><div><div class="section-kicker">02 <span>THE QUICK GUIDE</span></div><h2>What makes a password strong?</h2></div><span class="learn-spark">${icon('spark',22)}</span></div><div class="guide-grid">
      <article class="guide-card"><div class="guide-icon mint">${icon('arrow',18)}</div><h3>Length wins</h3><p>Every extra character makes guessing much harder. A long passphrase beats a short, complicated password.</p><span class="guide-foot">AIM FOR 12–16+ CHARACTERS</span></article>
      <article class="guide-card"><div class="guide-icon lavender">${icon('spark',18)}</div><h3>Mix it up</h3><p>Uppercase, lowercase, numbers, and symbols add variety. But don't rely on substitutions like “p@ssw0rd.”</p><span class="guide-foot">VARIETY HELPS, LENGTH HELPS MORE</span></article>
      <article class="guide-card"><div class="guide-icon peach">${icon('shield',18)}</div><h3>Keep it unique</h3><p>Reusing passwords means one breach can unlock many accounts. Give every account its own.</p><span class="guide-foot">A PASSWORD MANAGER CAN HELP</span></article>
    </div></section>
    <section class="entropy-note"><div class="entropy-symbol">2<sup>n</sup></div><div><h3>A tiny bit about entropy</h3><p>Entropy is an estimate of how many guesses it could take to crack your password. More bits = more possibilities. Our estimate is a learning tool, not a guarantee—real attackers use clever shortcuts.</p></div><span class="entropy-info">${icon('info',18)}</span></section>
    <footer><span class="footer-brand">keywise<span class="brand-dot">.</span> <span class="footer-caption">A little security know-how goes a long way.</span></span><span class="footer-right">Built for curious minds <span>✳</span></span></footer>
  </main>`;

const input = document.querySelector('#password');
const result = document.querySelector('#result');
const toggle = document.querySelector('#toggle');
const labels = ['Very weak','Weak','Fair','Strong','Excellent'];
const safe = (s) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(data) {
  const active = data.length > 0;
  result.innerHTML = `<div class="result-rule"></div><div class="result-head"><div class="section-kicker">02 <span>YOUR RESULTS</span></div><button class="copy-button" id="copy">${icon('copy',14)} Copy password</button></div>
    <div class="score-layout"><div class="score-left"><div class="score-ring s${data.score}"><div class="ring-inner"><span class="score-number">${active ? data.score + 1 : '—'}</span><span class="score-outof">${active ? 'OUT OF 5' : 'READY'}</span></div></div><div class="score-caption"><span class="strength-name ${active ? 'tone'+data.score : ''}">${active ? data.label : 'Waiting for input'}</span><span class="strength-sub">${active ? (data.score >= 3 ? 'Nice work, keep it unique.' : 'A few tweaks will help.') : 'Type above to begin your checkup.'}</span></div></div>
      <div class="score-details"><div class="meter-head"><span>STRENGTH METER</span><span>${active ? data.score + 1 : 0}<i> / 5</i></span></div><div class="meter-bars">${[0,1,2,3,4].map(i=>`<span class="meter-bar ${active&&i<=data.score?'filled f'+data.score:''}"></span>`).join('')}</div><div class="stats-row"><div class="stat"><span class="stat-value">${active?data.length:0}<small> chars</small></span><span class="stat-label">LENGTH</span></div><div class="stat"><span class="stat-value">${active?data.variety:0}<small> / 4</small></span><span class="stat-label">CHARACTER TYPES</span></div><div class="stat"><span class="stat-value">${active?data.entropy:0}<small> bits</small></span><span class="stat-label">EST. ENTROPY</span></div></div></div></div>
    <div class="checklist"><div class="check-title">THE BUILDING BLOCKS</div><div class="check-items">${[['length','12+ characters'],['uppercase','Uppercase'],['lowercase','Lowercase'],['number','Numbers'],['symbol','Symbols']].map(([k,n])=>`<span class="check-item ${data.checks[k]?'passed':''}">${icon(data.checks[k]?'check':'info',13)} ${n}</span>`).join('')}</div></div>
    <div class="tips-box"><div class="tips-icon">${icon('spark',17)}</div><div class="tips-content"><strong>${active ? (data.score>=3?'Looking good':'A few ideas to level up') : 'Your friendly tip'}</strong><ul>${data.tips.slice(0,3).map(t=>`<li>${safe(t)}</li>`).join('')}</ul></div></div>`;
  document.querySelector('#copy').addEventListener('click', async e => { try { await navigator.clipboard.writeText(input.value); e.currentTarget.innerHTML = `${icon('check',14)} Copied`; setTimeout(()=>{ e.currentTarget.innerHTML = `${icon('copy',14)} Copy password`; },1400); } catch {} });
}
function update() { render(analyzeLocal(input.value)); }
input.addEventListener('input', update);
toggle.addEventListener('click',()=>{ const show=input.type==='password'; input.type=show?'text':'password'; toggle.innerHTML=icon(show?'eyeoff':'eye'); toggle.setAttribute('aria-label',show?'Hide password':'Show password'); input.focus(); });
document.querySelector('#clear').addEventListener('click',()=>{ input.value=''; input.focus(); update(); });
update();
