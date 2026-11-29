#!/usr/bin/env python3
"""License-gated companion launcher. Does not modify or unlock the Alight Motion app."""
import json, os, sys, urllib.request, urllib.error, getpass

API_BASE = os.environ.get('AM_PREMIUM_API', 'https://YOUR-EDGEONE-DOMAIN/api').rstrip('/')
APP = 'ALIGHT MOTION PREMIUM'
OWNER = 'yánnyz'

def clear():
    os.system('clear' if os.name == 'posix' else 'cls')

def request_json(path, payload):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(API_BASE + path, data=data, headers={'Content-Type':'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            return json.loads(response.read().decode())
    except urllib.error.HTTPError as exc:
        try: return json.loads(exc.read().decode())
        except Exception: return {'ok': False, 'error': f'HTTP {exc.code}'}
    except Exception as exc:
        return {'ok': False, 'error': str(exc)}

def banner():
    print('\033[96m╔══════════════════════════════════════╗')
    print('║       ALIGHT MOTION PREMIUM          ║')
    print('║          PREMIUM SCRIPT              ║')
    print('╚══════════════════════════════════════╝\033[0m')
    print(f'  OWNER : {OWNER}\n  MODE  : LICENSED COMPANION\n')

def main():
    clear(); banner()
    if 'YOUR-EDGEONE-DOMAIN' in API_BASE:
        print('[!] Set AM_PREMIUM_API to your deployed EdgeOne API URL first.')
        print('    Example: export AM_PREMIUM_API=https://your-project.example/api')
        return
    token = getpass.getpass('Masukkan access token: ').strip()
    if not token:
        print('\n[!] Token kosong.'); return
    result = request_json('/license/validate', {'token': token})
    if not result.get('ok'):
        print('\n[✗] ACCESS DENIED:', result.get('error', 'Unknown error')); return
    clear(); banner()
    print('\033[92m[✓] ACCESS ACCEPTED\033[0m')
    print('Expired :', result.get('expiresAt', '-'))
    print('\n[1] License information\n[2] Re-check access\n[0] Exit\n')
    while True:
        choice = input('premium@termux > ').strip()
        if choice == '1':
            print(f'\nProduct : {APP}\nOwner   : {OWNER}\nStatus  : ACTIVE\n')
        elif choice == '2':
            check = request_json('/license/validate', {'token': token})
            print('[✓] Access valid.' if check.get('ok') else '[✗] ' + check.get('error', 'Denied'))
        elif choice == '0':
            clear(); print('Session closed. Temporary installer files are not retained.'); break
        else: print('Pilihan tidak dikenal.')

if __name__ == '__main__':
    try: main()
    except KeyboardInterrupt: print('\nSession stopped.')
