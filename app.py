from flask import Flask, jsonify, request, Response, render_template
import os
import requests
from urllib.parse import urlencode

# Configurar carpetas convencionales
app = Flask(
    __name__,
    static_folder='static',
    template_folder='templates'
)

REMOTE_BASE = os.getenv('REMOTE_BASE', 'https://pycsoftwaremx.com/david/rest_api_alu_materias_daw/api')

def json_response(data, status=200):
    return jsonify(data), status

def text_response(text, status=200, content_type='text/plain; charset=utf-8'):
    return Response(text, status=status, content_type=content_type)

@app.after_request
def add_headers(resp):
    # CORS (no será necesario si frontend y backend van en el mismo host/puerto)
    resp.headers['Access-Control-Allow-Origin'] = '*'
    resp.headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
    resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return resp

# Frontend
@app.route('/')
@app.route('/index.html')
def root():
    return render_template('index.html')

# API proxy
@app.route('/api/list', methods=['GET'])
def list_all():
    try:
        url = f"{REMOTE_BASE}/lista_planes_materias.php"
        r = requests.get(url, timeout=20)
        r.raise_for_status()
        return Response(r.content, status=r.status_code, content_type=r.headers.get('Content-Type', 'application/json'))
    except requests.RequestException as e:
        return text_response(f"Error al obtener lista: {e}", status=502)

@app.route('/api/search', methods=['GET'])
def search():
    try:
        cve_plan = request.args.get('cve_plan', '')
        clave = request.args.get('clave', '')
        url = f"{REMOTE_BASE}/busca_plan_materia.php?{urlencode({'cve_plan': cve_plan, 'clave': clave})}"
        r = requests.get(url, timeout=20)
        return text_response(r.text, status=r.status_code)
    except requests.RequestException as e:
        return text_response(f"Error en búsqueda: {e}", status=502)

@app.route('/api/create', methods=['POST'])
def create():
    try:
        payload = request.get_json(silent=True) or {}
        url = f"{REMOTE_BASE}/create_materia.php"
        r = requests.post(url, json=payload, timeout=20)
        return text_response(r.text, status=r.status_code)
    except requests.RequestException as e:
        return text_response(f"Error al crear: {e}", status=502)

@app.route('/api/update', methods=['POST'])
def update():
    try:
        payload = request.get_json(silent=True) or {}
        url = f"{REMOTE_BASE}/update_materia.php"
        r = requests.post(url, json=payload, timeout=20)
        return text_response(r.text, status=r.status_code)
    except requests.RequestException as e:
        return text_response(f"Error al actualizar: {e}", status=502)

@app.route('/api/delete', methods=['POST'])
def delete():
    try:
        payload = request.get_json(silent=True) or {}
        url = f"{REMOTE_BASE}/delete_materia.php"
        r = requests.post(url, json=payload, timeout=20)
        return text_response(r.text, status=r.status_code)
    except requests.RequestException as e:
        return text_response(f"Error al eliminar: {e}", status=502)

@app.route('/health', methods=['GET'])
def health():
    return json_response({'status': 'ok'})

if __name__ == '__main__':
    # En producción, use un servidor WSGI (gunicorn/uwsgi) y un proxy inverso.
    app.run(host='0.0.0.0', port=8000, debug=True)
