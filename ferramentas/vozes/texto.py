"""Prepara o texto de uma fala para ser dito em voz alta.

A gravacao e uma so para todo mundo, entao ela nao diz o apelido que a pessoa escolheu: a frase sai sem ele.
"""
import re

# frases que ficariam estranhas so tirando o nome (a chave e a de src/falas.js); None = sem gravacao
TROCAS = {
    "pt": {
        "1esx7vk1f4f3ep": None, "1bf44fz130arwz": None,
        "0rmxyag0i49j17": "E... escuta. Não deixa doer mais do que precisa. Ele nunca bateu em ninguém da cozinha.",
        "0ib50nv03h7k61": "Ficou. A tinta ficou!",
        "0fawc170mgba35": "Olha, saiu letra na barra! Eu não fiz letra. Eu nunca faço letra. Ene, i, ene, ó.",
        "1n2oo3403n69om": "Não. Por que a per...",
        "0rkbeoz1smyadx": "Mas... não tem criança nesta vila. Nunca teve.",
        "0n5a0hh0sj685q": "Juca Fartura. Damião. Rosa do Mato. Nino. Brás. Aurora. Tuca. E você.",
        "1pp32f009lmywl": "Ei. Ei, não olha assim.",
        "056kcbv19x2vqj": "E aqui no cantinho é ela. Ela falou que quer aprender a ler.",
        "0gq238d1kv3fc7": "Vejo que você já matou muitas criaturas. Vejo que você já caiu algumas vezes. Vejo que hoje você entrou numa tenda.",
        "0ryq83j14yiu15": "Ei! O morcego se chama Paçoca. Ele mora no meu chapéu agora.",
        "07nykhr00a4pmz": "Ah. Justo. Eu também ia querer. Toma, pessoa. É pra você, viu? Não é pra esse aí.",
        "1khric90iv4pl4": "Um, dois, um, dois, testando. Você roubou meu coração! E a minha pedra de estimação!",
        "0e39cpo03o1yl4": "Hum... não estou dormindo... estou vigiando o teto... que teto?",
        "179ayad104dguz": "Muahahaha! Isso foi um galho?",
    },
    "en": {
        "1esx7vk1f4f3ep": None, "1bf44fz130arwz": None,
        "0ib50nv03h7k61": "It stayed. The ink stayed!",
        "0rmxyag0i49j17": "And... listen. Don't let it hurt more than it has to. He never hit anyone in the kitchen.",
        "0fawc170mgba35": "Look, there are letters on the hem! I didn't make letters. I never make letters. N, I, N, O.",
        "0rkbeoz1smyadx": "But... there are no children in this village. There never were.",
        "0n5a0hh0sj685q": "Juca Plenty. Damião. Rosa of the Woods. Nino. Brás. Aurora. Tuca. And you.",
        "1pp32f009lmywl": "Hey. Hey, don't look like that.",
        "056kcbv19x2vqj": "And here in the corner, that's her. She said she wants to learn to read.",
        "0gq238d1kv3fc7": "I see that you have slain many creatures. I see that you have fallen a few times. I see that today you walked into a tent.",
        "0ryq83j14yiu15": "Hey! The bat's name is Peanut. He lives in my hat now.",
        "07nykhr00a4pmz": "Ah. Fair enough. I would too. Here, person. It's for you, you hear? Not for this one here.",
        "1khric90iv4pl4": "One, two, one, two, testing. You stole my heart! And my little pet rock too!",
        "0e39cpo03o1yl4": "Hmm... I'm not sleeping... I'm watching the ceiling... what ceiling?",
        "179ayad104dguz": "Muahahaha! Was that a twig?",
        "1nv184j1879jfj": "I closed grave thirteen... And planted cabbage.",  # sem a pausa, a gravacao sai muda
        "1jrt9kx14sgehu": "Good evening, mortal. I am Count Valdomiro. Tremble.",
    },
}


def falavel(k, t, lang="pt"):
    """Texto que vai para a gravacao, ou None quando a fala nao pode ser gravada."""
    if k in TROCAS[lang]:
        return TROCAS[lang][k]
    t = re.sub(r"[♪*_]", "", t)
    if lang == "pt":
        t = t.replace("N, I, N, O", "Ene, i, ene, ó")
    t = re.sub(r",? \{nome\}(?=[.,!?…:;]|$)", "", t)          # "Obrigado, {nome}." -> "Obrigado."
    t = re.sub(r"(^|(?<=[.!?…] ))\{(?:nome|cobra)\}[.,!?…]+\s*", r"\1", t)  # "{nome}. Bonito." -> "Bonito."
    if "{" in t:
        return None
    t = re.sub(r"\b[A-ZÀ-Ý]{2,}(?:'[A-Z]+)?\b|\b[A-ZÀ-Ý]'[A-Z]{2,}\b", lambda m: m[0].lower(), t)  # em maiusculas o modelo soletra
    t = re.sub(r"^[\s.…]+", "", t).replace("…", "...").replace('"', "").strip()
    t = re.sub(r"(^|[.!?] )([a-zà-ý])", lambda m: m[1] + m[2].upper(), t)
    return t if re.search(r"\w", t) else None
