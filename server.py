
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
import base64
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Allow requests from your deployed Netlify website
CORS(app, resources={
    r"/predict": {
        "origins": [
            "https://jolly-medovik-55e6ad.netlify.app",
            "http://127.0.0.1:5500"
        ]
    }
})

API_KEY = os.getenv("ROBOFLOW_API_KEY")

@app.route("/")
def home():
    return "EcoSort AI Backend is running!"

@app.route("/predict", methods=["POST"])
def predict():

    if not API_KEY:
        return jsonify({"error": "Roboflow API key not found"}), 500

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = request.files["image"]
    image_data = base64.b64encode(image.read()).decode("utf-8")

    url = "https://classify.roboflow.com/trash-talkers-waste-classificati/1"

    try:
        response = requests.post(
            url,
            data=image_data,
            headers={
                "Authorization": f"Bearer {API_KEY}",
                "Content-Type": "application/x-www-form-urlencoded"
            },
            timeout=60
        )

        try:
            result = response.json()
        except ValueError:
            return jsonify({"error": "Invalid response from Roboflow"}), 502

        if not response.ok:
            return jsonify({"error": result}), response.status_code

        return jsonify(result)

    except requests.RequestException as e:
        return jsonify({"error": str(e)}), 502


if __name__ == "__main__":
    app.run(debug=True, port=5000)
