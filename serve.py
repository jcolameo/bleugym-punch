"""HTTPS-Server fürs Handy im selben WLAN (Kamera + Bewegungssensoren brauchen HTTPS).
Start: python3 serve.py  ->  https://<Mac-IP>:8443
"""
import http.server, ssl, os, subprocess, socket

HERE = os.path.dirname(os.path.abspath(__file__))
CERT, KEY = os.path.join(HERE, "cert.pem"), os.path.join(HERE, "key.pem")
os.chdir(HERE)

def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1)); return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"
    finally:
        s.close()

ip = lan_ip()
if not os.path.exists(CERT):
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "365",
                    "-keyout", KEY, "-out", CERT, "-subj", "/CN=bleugym.local",
                    "-addext", f"subjectAltName=IP:{ip},DNS:localhost"], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

import gzip, mimetypes

class Handler(http.server.SimpleHTTPRequestHandler):
    """Liefert Dateien gzip-komprimiert und cachebar aus (schneller über schwachen Hotspot)."""
    _cache = {}

    def do_GET(self):
        path = self.translate_path(self.path.split("?")[0])
        if os.path.isdir(path):
            path = os.path.join(path, "index.html")
        if not os.path.isfile(path) or "gzip" not in self.headers.get("Accept-Encoding", ""):
            return super().do_GET()
        mtime = os.path.getmtime(path)
        hit = self._cache.get(path)
        if not hit or hit[0] != mtime:
            with open(path, "rb") as f:
                hit = (mtime, gzip.compress(f.read(), 6))
            self._cache[path] = hit
        body = hit[1]
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype.endswith("javascript"):
            ctype += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        # Bibliothek lange cachen, eigene Seite immer frisch prüfen
        self.send_header("Cache-Control", "public, max-age=604800, immutable" if "/vendor/" in path else "no-cache")
        self.end_headers()
        self.wfile.write(body)

srv = http.server.ThreadingHTTPServer(("0.0.0.0", 8443), Handler)
ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(CERT, KEY)
srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
print(f"Läuft: https://{ip}:8443", flush=True)
srv.serve_forever()
