def productivity_score(text):

    sentences = text.split(".")

    productive = len(sentences)*0.6
    off_topic = len(sentences)*0.2
    silent = len(sentences)*0.2

    score = int(productive*100/(productive+off_topic+silent))

    return score