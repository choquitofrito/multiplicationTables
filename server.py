from http.server import HTTPServer, SimpleHTTPRequestHandler
import os
import shutil

def clear_cache():
    """Remove __pycache__ directories and temporary files."""
    for root, dirs, files in os.walk(os.getcwd()):
        for d in dirs:
            if d == "__pycache__":
                cache_path = os.path.join(root, d)
                print(f"Removing: {cache_path}")
                shutil.rmtree(cache_path, ignore_errors=True)

def run(server_class=HTTPServer, handler_class=SimpleHTTPRequestHandler):
    server_address = ('', 8000)
    httpd = server_class(server_address, handler_class)
    print("Server running ok at http://localhost:8000/")
    httpd.serve_forever()

if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    clear_cache()  # Clear cache before starting the server
    run()
