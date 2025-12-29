#!/usr/bin/env python3
import http.server
import socketserver
import urllib.request
import urllib.parse
import sys
import json
import os

PORT = 8089
STATIC_DIR = os.path.dirname(os.path.abspath(__file__))

class ProxyHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path == '/daemon_rpc':
            target = 'http://127.0.0.1:48081/json_rpc'
            self.proxy_post(target)
        elif self.path == '/wallet_rpc':
            target = 'http://127.0.0.1:48082/json_rpc'
            self.proxy_post(target)
        elif self.path == '/start_mining':
            target = 'http://127.0.0.1:48081/start_mining'
            self.proxy_post(target)
        elif self.path == '/stop_mining':
            target = 'http://127.0.0.1:48081/stop_mining'
            self.proxy_post(target)
        else:
            self.send_response(404)
            self.end_headers()

    def proxy_post(self, target):
        length = int(self.headers.get('content-length', 0))
        body = self.rfile.read(length)
        req = urllib.request.Request(target, data=body, headers={'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                out = resp.read()
                self.send_response(resp.getcode())
                for k, v in resp.getheaders():
                    # Skip hop-by-hop headers
                    if k.lower() in ('transfer-encoding', 'connection', 'keep-alive'):
                        continue
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(out)
        except Exception as e:
            self.send_response(502)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'error': str(e)}).encode('utf-8'))

    def translate_path(self, path):
        # Serve files from STATIC_DIR
        if path == '/':
            path = '/index.html'
        return os.path.join(STATIC_DIR, path.lstrip('/'))

if __name__ == '__main__':
    os.chdir(STATIC_DIR)
    with socketserver.TCPServer(('', PORT), ProxyHandler) as httpd:
        print(f"Serving GUI on http://127.0.0.1:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('Shutting down')
            httpd.server_close()
