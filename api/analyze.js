const COMMON = new Set(['password','password1','123456','123456789','12345678','1234567','12345','1234567890','123123','111111','000000','qwerty','qwerty123','qwertyuiop','letmein','admin','welcome','monkey','dragon','iloveyou','princess','sunshine','football','baseball','abc123','passw0rd','trustno1','master','hello','whatever','login','starwars','solo','freedom','654321','121212','asdfgh','zxcvbnm','password123','changeme','secret','guest','test','root']);
function analyze(password) {
  const tests = { uppercase: /[A-Z]/.test(password), lowercase: /[a-z]/.test(password), number: /\d/.test(password), symbol: /[^A-Za-z0-9]/.test(password) };
  const common = COMMON.has(password.toLowerCase()) || COMMON.has(password.toLowerCase().replace(/[0-9!@#$%^&*._-]+$/, ''));
  const pool = (tests.uppercase ? 26 : 0) + (tests.lowercase ? 26 : 0) + (tests.number ? 10 : 0) + (tests.symbol ? 33 : 0);
  let entropy = password && pool ? Math.round(password.length * Math.log2(pool)) : 0;
  const repeated = /(.)\1{2,}/.test(password), sequence = /^(123|abc|qwe|asd|zxc)/i.test(password);
  if (common) entropy = Math.min(entropy, 8);
  if (repeated) entropy -= 8;
  if (sequence) entropy -= 10;
  entropy = Math.max(0, entropy);
  let score = entropy < 20 ? 0 : entropy < 35 ? 1 : entropy < 55 ? 2 : entropy < 75 ? 3 : 4;
  if (password.length < 8 || common) score = 0;
  const tips = [];
  if (!password) tips.push('Start with a password or passphrase to see how it holds up.');
  if (common) tips.push('This password is easy to guess. Start fresh with a unique passphrase.');
  if (password && password.length < 12) tips.push('Add length: aim for at least 12 characters, or use 4+ random words.');
  else if (password.length >= 12 && password.length < 16) tips.push('A few more characters make a big difference. Try 16 or more.');
  if (password && !tests.uppercase) tips.push('Mix in an uppercase letter for more variety.');
  if (password && !tests.lowercase) tips.push('Include a lowercase letter.');
  if (password && !tests.number) tips.push('Add a number somewhere unexpected.');
  if (password && !tests.symbol) tips.push('A symbol can add variety, but length matters more.');
  if (repeated) tips.push('Avoid repeating the same character several times.');
  if (sequence) tips.push('Skip predictable keyboard or number sequences.');
  if (!tips.length) tips.push('Use a different password for every account. A password manager makes that easy.');
  return { score, label: ['Very weak','Weak','Fair','Strong','Excellent'][score], entropy, length: password.length, variety: Object.values(tests).filter(Boolean).length, common, checks: { length: password.length >= 12, ...tests }, tips };
}
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Use POST with a JSON password field.' }); }
  const password = req.body?.password;
  if (typeof password !== 'string') return res.status(400).json({ error: 'Provide a password as a string.' });
  return res.status(200).json(analyze(password.slice(0, 1024)));
};
