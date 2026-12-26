"""Puts the whole game into one HTML file that needs no network: python3 pack.py [out.html]
The same file runs in a browser, from a disk, and inside the iPhone app."""
import base64, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent
page = (root / 'index.html').read_text()
kinds = {'.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2'}
code = lambda name: base64.b64encode((root / name).read_bytes()).decode()
inline = lambda name: 'data:' + kinds[pathlib.Path(name).suffix] + ';base64,' + code(name)
css = re.sub(r'url\(([\w./-]+\.(?:ttf|woff2|png|jpg))\)', lambda m: 'url(' + inline(m[1]) + ')', (root / 'style.css').read_text())
page = page.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
page = re.sub(r'src="([\w./-]+\.(?:png|jpg))"', lambda m: 'src="' + inline(m[1]) + '"', page)
# Sounds travel as text, because a page opened from a file may not fetch anything.
page = re.sub(r' data-src="([\w./-]+)"></script>', lambda m: '>' + code(m[1]) + '</script>', page)
page = re.sub(r'<script src="([\w./-]+)"></script>', lambda m: '<script>\n' + (root / m[1]).read_text() + '\n</script>', page)
left = re.findall(r'(?:src|href)="(?!data:)[^"]+"', page)
if left: raise SystemExit('still outside the page: ' + ', '.join(left))
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'game.html')
out.write_text(page)
print('%s, %.1f MB' % (out, out.stat().st_size / 1e6))
