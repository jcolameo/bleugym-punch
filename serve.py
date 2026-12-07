"""HTTPS-Server fürs Handy im selben WLAN (Kamera braucht HTTPS).
Start (empfohlen, modernes TLS):  uv run --no-project --python 3.14 serve.py
Alternativ:                        python3 serve.py
-> https://<Mac-IP>:8443/marker.html am Mac öffnen, QR mit dem Handy scannen.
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

def cert_ips():
    """IP-Adressen im vorhandenen Zertifikat (leer, wenn keins da oder unlesbar)."""
    try:
        info = ssl._ssl._test_decode_cert(CERT)
        return {v for k, v in info.get("subjectAltName", ()) if k == "IP Address"}
    except Exception:
        return set()

ip = lan_ip()
# Zertifikat neu erstellen, wenn keins da ist oder die IP gewechselt hat (WLAN ↔ Hotspot)
if not os.path.exists(CERT) or ip not in cert_ips():
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "365",
                    "-keyout", KEY, "-out", CERT, "-subj", "/CN=bleugym.local",
                    "-addext", f"subjectAltName=IP:{ip},IP:127.0.0.1,DNS:localhost"], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Neues Dev-Zertifikat für {ip} erstellt (Warnung am Handy einmal neu bestätigen).", flush=True)

import gzip, mimetypes, posixpath, urllib.parse

# Nur diese Dateien/Ordner sind im WLAN erreichbar. Alles andere (key.pem, docs/, .git/, specs/ …) → 404.
PUBLIC_FILES = {"index.html", "marker.html", "qr.html"}
PUBLIC_DIRS = ("src/", "styles/", "vendor/", "spike/")  # spike/: nur auf Branch spike/image-tracking

def is_public(url_path):
    p = posixpath.normpath(urllib.parse.unquote(url_path.split("?", 1)[0].split("#", 1)[0])).lstrip("/")
    if p in ("", "."):
        return True  # → index.html
    if ".." in p.split("/") or any(part.startswith(".") for part in p.split("/")):
        return False
    return p in PUBLIC_FILES or (p.startswith(PUBLIC_DIRS) and os.path.isfile(os.path.join(HERE, p)))

class Handler(http.server.SimpleHTTPRequestHandler):
    """Liefert nur öffentliche Dateien aus, gzip-komprimiert und cachebar (schneller über schwachen Hotspot)."""
    _cache = {}

    def do_HEAD(self):
        if not is_public(self.path):
            return self.send_error(404)
        return super().do_HEAD()

    def do_GET(self):
        if not is_public(self.path):
            return self.send_error(404)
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

ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
ctx.load_cert_chain(CERT, KEY)

class TLSServer(http.server.ThreadingHTTPServer):
    """TLS-Handshake pro Verbindung im eigenen Thread (nicht im accept() des Hauptthreads),
    mit Zeitlimit und sichtbaren Fehlern. Sonst blockiert eine hängende Verbindung alle anderen."""
    daemon_threads = True

    def finish_request(self, request, client_address):
        request.settimeout(15)
        # Kein TLS-Handshake (erstes Byte != 0x16)? Dann kam http:// – auf https:// umleiten statt aufzulegen.
        try:
            first = request.recv(1, socket.MSG_PEEK)
        except OSError:
            return
        if first and first[0] != 0x16:
            try:
                req = request.recv(4096).decode("latin-1", "replace")
                path = req.split(" ", 2)[1] if req.count(" ") >= 2 else "/"
                loc = f"https://{ip}:8443{path if path.startswith('/') else '/'}"
                request.sendall((f"HTTP/1.1 301 Moved Permanently\r\nLocation: {loc}\r\n"
                                 "Content-Length: 0\r\nConnection: close\r\n\r\n").encode())
                print(f"{client_address[0]} http → {loc}", flush=True)
            except OSError:
                pass
            return
        try:
            tls = ctx.wrap_socket(request, server_side=True)
        except (ssl.SSLError, OSError) as e:
            # Abbruch nach der Zertifikatswarnung ist normal; alles andere zeigt das Problem
            print(f"{client_address[0]} TLS: {getattr(e, 'reason', None) or e}", flush=True)
            return
        try:
            self.RequestHandlerClass(tls, client_address, self)
        finally:
            try:
                tls.close()
            except OSError:
                pass

srv = TLSServer(("0.0.0.0", 8443), Handler)
print(f"Python {'.'.join(map(str, __import__('sys').version_info[:3]))}, {ssl.OPENSSL_VERSION}", flush=True)
print(f"Läuft: https://{ip}:8443   →  am Mac https://{ip}:8443/marker.html öffnen", flush=True)
srv.serve_forever()
