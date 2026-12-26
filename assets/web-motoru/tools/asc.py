"""App Store Connect in a few lines: a signed token and one call. The token is never printed.

Nothing personal stands in this file. Before use, in the shell:
  export ASC_KEY_ID=…  ASC_ISSUER_ID=…          (App Store Connect, Users and Access, Integrations)
  the key itself:  ~/.private_keys/AuthKey_<ASC_KEY_ID>.p8, readable by you alone (chmod 600), or its path in ASC_KEY_PATH

  python3 tools/asc.py builds <bundle id>       the newest builds, whether Apple has processed them, and who tests them
  python3 tools/asc.py products <bundle id>     every product and what state it is in

Both only read. A script of yours that writes should look first and add only what is missing: then it can be run again
after it broke off half way.
"""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
HOST = 'https://api.appstoreconnect.apple.com'


def b64(data): return base64.urlsafe_b64encode(data).rstrip(b'=').decode()


def raw_signature(der):
    """openssl writes the two numbers of a signature as DER; the token wants them as 32 bytes each."""
    i, parts = (2 if der[1] < 128 else 3), []
    for _ in range(2):
        n = der[i + 1]; parts.append(der[i + 2:i + 2 + n].lstrip(b'\0').rjust(32, b'\0')); i += 2 + n
    return b''.join(parts)


def token():
    try: kid, issuer = os.environ['ASC_KEY_ID'], os.environ['ASC_ISSUER_ID']
    except KeyError as missing: raise SystemExit('%s is not set, see the top of tools/asc.py' % missing)
    key = os.path.expanduser(os.environ.get('ASC_KEY_PATH', '~/.private_keys/AuthKey_%s.p8' % kid))
    if not os.path.exists(key): raise SystemExit('no key at ' + key)
    if os.stat(key).st_mode & 0o077: raise SystemExit('others can read the key: chmod 600 ' + key)
    now = int(time.time())
    text = b64(json.dumps({'alg': 'ES256', 'kid': kid, 'typ': 'JWT'}).encode()) + '.' + b64(json.dumps({'iss': issuer, 'iat': now, 'exp': now + 900, 'aud': 'appstoreconnect-v1'}).encode())
    der = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', key], input=text.encode(), capture_output=True, check=True).stdout
    return text + '.' + b64(raw_signature(der))


def call(method, path, body=None):
    # The token goes to Apple only, whatever address an answer may name as the next page.
    if path.startswith('http') and not path.startswith(HOST + '/'): raise SystemExit('not an address of App Store Connect: ' + path)
    request = urllib.request.Request(path if path.startswith('http') else HOST + path, method=method, data=None if body is None else json.dumps(body).encode())
    request.add_header('Authorization', 'Bearer ' + token()); request.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(request, timeout=60) as answer:
            raw = answer.read(); return answer.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        raw = error.read()
        try: return error.code, json.loads(raw or b'{}')
        except ValueError: return error.code, {'errors': raw[:300].decode('utf8', 'replace')}


def every(path):
    found = []
    while path:
        status, data = call('GET', path)
        if status >= 300: raise SystemExit('%s: %s' % (path.split('?')[0], data))
        found += data.get('data', []); path = data.get('links', {}).get('next')
    return found


def app(bundle):
    found = [a for a in every('/v1/apps?filter[bundleId]=' + urllib.parse.quote(bundle)) if a['attributes']['bundleId'] == bundle]
    if not found: raise SystemExit('no app with the id ' + bundle)
    return found[0]['id']


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('builds', 'products'): raise SystemExit(__doc__)
    if sys.argv[1] == 'builds':
        status, data = call('GET', '/v1/builds?filter[app]=%s&sort=-uploadedDate&limit=5&include=preReleaseVersion,betaGroups' % app(sys.argv[2]))
        if status >= 300: raise SystemExit(data)
        extra = {(x['type'], x['id']): x['attributes'] for x in data.get('included', [])}
        for b in data['data']:
            a, links = b['attributes'], b['relationships']; version = (links['preReleaseVersion'].get('data') or {}).get('id')
            groups = [extra[('betaGroups', g['id'])]['name'] for g in links['betaGroups'].get('data', []) if ('betaGroups', g['id']) in extra]
            print(extra.get(('preReleaseVersions', version), {}).get('version', '?'), '(%s)' % a['version'], a['processingState'], 'encryption asked:', a['usesNonExemptEncryption'] is None, 'groups:', ', '.join(groups) or 'none')
    else:
        for p in sorted(every('/v1/apps/%s/inAppPurchasesV2?limit=200' % app(sys.argv[2])), key=lambda p: p['attributes']['productId']):
            a = p['attributes']; print(a['productId'], a['inAppPurchaseType'], a['state'])
