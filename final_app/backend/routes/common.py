from flask import jsonify


def error(message, status=400):
    """JSON error in the same shape for every endpoint."""
    return jsonify({"status": "error", "error": message}), status
