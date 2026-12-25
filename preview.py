import os
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

config = json.loads(Path('vercel.json').read_text())
os.chdir("dist")

class PreviewHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        request = urlsplit(self.path)
        for rule in config['redirects']:
            if request.path == rule['source']:
                self.send_response(308 if rule['permanent'] else 307)
                self.send_header('Location', urlunsplit(request._replace(path=rule['destination'])))
                self.end_headers()
                return None
        for rule in config['rewrites']:
            if request.path == rule['source']:
                self.path = urlunsplit(request._replace(path=rule['destination']))
                break
        return super().send_head()

ThreadingHTTPServer(('127.0.0.1', 4175), PreviewHandler).serve_forever()
