import os
import json
import uuid
import hmac
import hashlib
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import Flask, request, jsonify
import boto3
from botocore.exceptions import ClientError
from google import genai

app = Flask(__name__)

AWS_REGION = os.environ.get("AWS_REGION", "ap-south-1")
TABLE_PREFIX = os.environ.get("DYNAMODB_TABLE_PREFIX", "SriAnandha_")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
SESSION_SECRET = os.environ.get("SESSION_SECRET", os.urandom(32).hex())

# Uses EC2 IAM Role automatically via Boto3 credential provider chain
dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)
tables = {
    "users": dynamodb.Table(f"{TABLE_PREFIX}Users"),
    "products": dynamodb.Table(f"{TABLE_PREFIX}Products"),
    "wishlist": dynamodb.Table(f"{TABLE_PREFIX}Wishlist"),
    "cart": dynamodb.Table(f"{TABLE_PREFIX}Cart"),
    "orders": dynamodb.Table(f"{TABLE_PREFIX}Orders"),
    "coupons": dynamodb.Table(f"{TABLE_PREFIX}Coupons"),
}


def hash_password(password: str) -> str:
    salt = os.urandom(16).hex()
    dk = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1, dklen=64)
    return f"{salt}:{dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split(":")
    dk = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1, dklen=64)
    return hmac.compare_digest(dk.hex(), expected)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "backend": "python-flask-boto3",
        "aws_region": AWS_REGION,
        "gemini_configured": bool(GEMINI_API_KEY),
    })


@app.route("/api/products", methods=["GET"])
def list_products():
    try:
        resp = tables["products"].scan()
        return jsonify({"products": resp.get("Items", [])})
    except ClientError as exc:
        return jsonify({"error": exc.response["Error"]["Message"]}), 500


@app.route("/api/wishlist", methods=["GET", "POST"])
def wishlist():
    user_id = request.headers.get("X-User-Id")
    if not user_id:
        return jsonify({"error": "Authentication required"}), 401
    if request.method == "GET":
        resp = tables["wishlist"].query(
            KeyConditionExpression="userId = :u",
            ExpressionAttributeValues={":u": user_id},
        )
        return jsonify({"wishlistIds": [item["productId"] for item in resp.get("Items", [])]})
    data = request.get_json(force=True)
    tables["wishlist"].put_item(
        Item={
            "userId": user_id,
            "productId": data["productId"],
            "addedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    return jsonify({"status": "added"})


@app.route("/api/orders", methods=["POST"])
def create_order():
    data = request.get_json(force=True)
    order_id = f"SAJ-{datetime.now().year}-{str(uuid.uuid4())[:6].upper()}"
    item = {
        "userId": data.get("userId", "guest"),
        "orderId": order_id,
        "items": data["items"],
        "totalAmount": str(data["totalAmount"]),
        "shippingAddress": data["shippingAddress"],
        "status": "Confirmed",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    tables["orders"].put_item(Item=item)
    return jsonify({"order": item}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
