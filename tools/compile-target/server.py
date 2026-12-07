"""Lokales Werkzeug: Bild → MindAR-Marker (.mind).

Start:  uv run --no-project --python 3.14 tools/compile-target/server.py
Dann:   http://127.0.0.1:8766/tools/compile-target/?img=spike/targets/gloves.png&name=gloves

Läuft NUR auf 127.0.0.1 (nicht im WLAN). Speichert ausschliesslich nach spike/targets/<name>.mind.
"""
import http.server, os, re, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "spike", "targets")
os.chdir(ROOT)


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        name = urllib.parse.parse_qs(u.query).get("name", [""])[0]
        if u.path != "/save" or not re.fullmatch(r"[a-z0-9-]{1,40}", name):
            return self.send_error(400)
        n = int(self.headers.get("Content-Length", 0))
        if not 0 < n < 20_000_000:
            return self.send_error(413)
        data = self.rfile.read(n)
        os.makedirs(OUT, exist_ok=True)
        path = os.path.join(OUT, name + ".mind")
        with open(path, "wb") as f:
            f.write(data)
        print(f"gespeichert: {os.path.relpath(path, ROOT)} ({len(data)} Bytes)", flush=True)
        self.send_response(204)
        self.end_headers()


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8766), Handler)
print("Compiler: http://127.0.0.1:8766/tools/compile-target/?img=spike/targets/gloves.png&name=gloves", flush=True)
srv.serve_forever()
