from flask import Flask, request, jsonify

app = Flask(__name__)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/parse-resume", methods=["POST"])
def parse_resume():
    data = request.get_json() or {}
    return jsonify({"parsed": data, "message": "placeholder"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
