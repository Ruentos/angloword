# Pose la nature « formule » sur les phrases toutes faites de conversation. Usage : python outils/formules.py 23 24 …
import json, re, sys
EXACT = set("""no big deal|up to you|never mind|what's up|that's it|my bad|good for you|would you mind|do you mind if|bless you|you're welcome|have a good weekend|excuse me|
thanks for having me|I'm sorry|no problem|don't bother|I think so|have a nice day|I don't think so|I don't know|same here|let's see|just a moment|me neither|so do I|neither do I|it depends|
sleep tight|shall we|get well soon|can I help you|how are you doing|break a leg|suit yourself|count me in|count me out|take care|long time no see|same to you|like it or not|here you go|there you go|
no worries|no way|fat chance|good luck|good job|well done|so what|who cares|what a relief|screw you|screw that|fuck you|fuck off|go figure|hang in there|bear with me|absolutely not|my condolences""".replace("\n", "").split("|"))
DEBUT = re.compile(r"^(I|I'm|I'll|I'd|I've|it's|that's|that|what's|how's|how|let's|you're|you'd|we'll|don't|thanks|thank|can|could|may|good|nice|see you|here|there|is|are|who|why|where|does|gotta|sorry|please|happy) ", re.I)
for n in sys.argv[1:]:
    p = f"contenu/lot-{int(n):03}.json"
    d = json.load(open(p, encoding="utf-8")); faits = []
    for f in d:
        if f["nature"] == "formule" or " " not in f["mot"]: continue
        phrase = DEBUT.match(f["mot"]) and f["nature"] not in ("nom", "nom pluriel", "adjectif", "conjonction", "verbe à particule")
        if f["mot"] in EXACT or phrase: f["nature"] = "formule"; faits.append(f["mot"])
    if faits: open(p, "w", encoding="utf-8", newline="\n").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n"); print(n, faits)
