from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

DATA_FOLDER = "data"

if not os.path.exists(DATA_FOLDER):
    os.makedirs(DATA_FOLDER)

FILE_PATH = os.path.join(DATA_FOLDER, "rfid_log.json")

@app.route('/')
def home():
    return "Server Running ✅"

@app.route('/rfid', methods=['POST'])
def receive_data():
    data = request.get_json()

    if not data:
        return jsonify({"error": "No data"}), 400

    user = data.get("user", "UNKNOWN")
    relay = int(data.get("relay", 0))   # FORCE BINARY

    record = {
        "user": user,
        "relay": relay,
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    # Load existing
    if os.path.exists(FILE_PATH):
        try:
            with open(FILE_PATH, "r") as f:
                existing = json.load(f)
        except:
            existing = []
    else:
        existing = []

    existing.append(record)

    # Save
    with open(FILE_PATH, "w") as f:
        json.dump(existing, f, indent=4)

    print("Saved:", record)

    return jsonify({"status": "ok"})

@app.route('/logs')
def logs():
    if os.path.exists(FILE_PATH):
        with open(FILE_PATH, "r") as f:
            return jsonify(json.load(f))
    return jsonify([])

@app.route('/api/latest-status')
def latest_status():
    if os.path.exists(FILE_PATH):
        try:
            with open(FILE_PATH, "r") as f:
                data = json.load(f)
                if data and len(data) > 0:
                    return jsonify(data[-1])
        except Exception as e:
            print("Error reading log:", e)
    return jsonify({})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3000, debug=True)