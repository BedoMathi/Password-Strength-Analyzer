"""Password analysis endpoint. Passwords are processed in memory and never persisted."""
import json
import re
from http.server import BaseHTTPRequestHandler

COMMON = {
    'password', 'password1', '123456', '123456789', '12345678', '1234567', '12345',
    '1234567890', '123123', '111111', '000000', 'qwerty', 'qwerty123', 'qwertyuiop',
    'letmein', 'admin', 'welcome', 'monkey', 'dragon', 'iloveyou', 'princess', 'sunshine',
    'football', 'baseball', 'abc123', 'passw0rd', 'trustno1', 'master', 'hello',
    'whatever', 'login', 'starwars', 'solo', 'freedom', '654321', '121212', 'asdfgh',
    'zxcvbnm', 'password123', 'changeme', 'secret', 'guest', 'test', 'root'
}


def analyze(password):
    lower = password.lower()
    common = lower in COMMON or re.sub(r'[0-9!@#$%^&*._-]+$', '', lower) in COMMON
    classes = {
        'uppercase': bool(re.search(r'[A-Z]', password)),
        'lowercase': bool(re.search(r'[a-z]', password)),
        'number': bool(re.search(r'\d', password)),
        'symbol': bool(re.search(r'[^A-Za-z0-9]', password)),
    }
    pool = sum(size for present, size in zip(classes.values(), (26, 26, 10, 33)) if present)
    entropy = round(len(password) * __import__('math').log2(pool)) if password and pool else 0
    repeated = bool(re.search(r'(.)\1{2,}', password))
    sequence = bool(re.match(r'^(123|abc|qwe|asd|zxc)', password, re.I))
    if common:
        entropy = min(entropy, 8)
    if repeated:
        entropy -= 8
    if sequence:
        entropy -= 10
    entropy = max(0, entropy)
    score = 0 if entropy < 20 else 1 if entropy < 35 else 2 if entropy < 55 else 3 if entropy < 75 else 4
    if len(password) < 8 or common:
        score = 0
    tips = []
    if not password:
        tips.append('Start with a password or passphrase to see how it holds up.')
    if common:
        tips.append('This password is easy to guess. Start fresh with a unique passphrase.')
    if password and len(password) < 12:
        tips.append('Add length: aim for at least 12 characters, or use 4+ random words.')
    elif len(password) >= 12 and len(password) < 16:
        tips.append('A few more characters make a big difference. Try 16 or more.')
    if password and not classes['uppercase']:
        tips.append('Mix in an uppercase letter for more variety.')
    if password and not classes['lowercase']:
        tips.append('Include a lowercase letter.')
    if password and not classes['number']:
        tips.append('Add a number somewhere unexpected.')
    if password and not classes['symbol']:
        tips.append('A symbol can add variety, but length matters more.')
    if repeated and password:
        tips.append('Avoid repeating the same character several times.')
    if sequence and password:
        tips.append('Skip predictable keyboard or number sequences.')
    if password and not common and score >= 3:
        tips.append('Great foundation. Keep it unique to one account and save it in a password manager.')
    if not tips:
        tips.append('Use a different password for every account. A password manager makes that easy.')
    checks = {'length': len(password) >= 12, **classes}
    return {'score': score, 'label': ('Very weak', 'Weak', 'Fair', 'Strong', 'Excellent')[score],
            'entropy': entropy, 'length': len(password), 'variety': sum(classes.values()),
            'common': common, 'checks': checks, 'tips': tips}


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = min(int(self.headers.get('Content-Length', '0')), 4096)
            body = json.loads(self.rfile.read(length) or b'{}')
            password = body.get('password', '')
            if not isinstance(password, str):
                raise ValueError('password must be a string')
            result = analyze(password[:1024])
            payload = json.dumps(result).encode()
            self.send_response(200)
        except (ValueError, TypeError, json.JSONDecodeError):
            payload = b'{"error":"Please provide a valid password string."}'
            self.send_response(400)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        self.send_response(405)
        self.send_header('Allow', 'POST')
        self.end_headers()

    def log_message(self, format, *args):
        # Never log request bodies or password-derived values.
        return
