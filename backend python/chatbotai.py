@app.route("/chat", methods=["POST"])
def chat():

    question = request.json["question"]
    transcript = request.json["transcript"]

    answer = "Based on meeting: " + transcript[:200]

    return {"answer":answer}