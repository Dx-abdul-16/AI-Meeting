from flask import Flask, request, jsonify
from speech_to_text import transcribe_audio
from nlp_analysis import generate_summary, extract_action_items

app = Flask(__name__)

@app.route("/process_meeting", methods=["POST"])
def process_meeting():

    audio = request.files['audio']
    path = "temp_audio.wav"

    audio.save(path)

    transcript = transcribe_audio(path)

    summary = generate_summary(transcript)

    tasks = extract_action_items(transcript)

    return jsonify({
        "transcript": transcript,
        "summary": summary,
        "tasks": tasks
    })

if __name__ == "__main__":
    app.run(port=5000)