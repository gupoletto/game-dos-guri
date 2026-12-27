"""Elenco da dublagem brasileira: um arquetipo de desenho animado para cada personagem.

Inspiracao: o jeito da dublagem brasileira de desenho e de jogo, e nao uma pessoa. O ritmo muda mais o personagem do
que o timbre, quem tem pressa quase nao respira, quem manda fala grave e firme, e comedia pede exagero. As vozes sao
inventadas por descricao; nenhuma imita alguem de verdade.

Cada linha: descricao (em ingles, para o gerador de vozes), frase de teste, tom e atuacao.
  tom: semitons. Muda o tamanho da garganta junto com a nota, como nos desenhos: + para bicho pequeno, - para gigante.
  atuacao: (exagero, guia, temperatura) do Chatterbox. Exagero alto = mais teatro; guia baixa = ritmo mais solto.
"""
ESTILO = " Brazilian cartoon dubbing actor speaking close to the microphone at a relaxed conversational volume, natural speaking pitch, smiling, expressive and playful, lively rhythm, clear emotion. Never shouting, never screaming, never flat, never reading. Clean dry studio recording."
CALMO, VIVO, PALHACO = (0.5, 0.5, 0.7), (0.6, 0.45, 0.75), (0.75, 0.4, 0.8)
SOLTO = (0.85, 0.37, 0.8)
BRASIL = {
    "narrador": ("Mature man, deep velvety warm bass storyteller, like the opening narrator of an epic animated adventure, savoring each word, mysterious and cozy", "Era uma vez uma vila bem pequenininha, onde até o vento parava pra escutar. Mas naquela noite... ah, naquela noite o vento não veio!", 0, VIVO),
    "mestra": ("Woman around sixty, warm husky motherly wise mentor of an animated adventure, tender with a smile in the voice, firm when it matters", "Vem cá, meu guri, senta aqui comigo! Toma um chazinho quente. Eu lembro de você, viu? Mesmo quando você não lembra!", 0, CALMO),
    "alquimista": ("Eccentric old inventor man, raspy wobbly excited voice, giggles at his own disasters, absent-minded and adorable", "Não, não, não! Não encosta no frasco verde! Nem no outro verde! Ah, esse aí já explodiu ontem, pode pegar!", 0, PALHACO),
    "ferreiro": ("Strong woman around forty, low husky confident voice, sarcastic and tough, secretly sweet, short sharp sentences", "Quebrou? Eu conserto! Perdeu? Aí eu cobro! E não me espalha por aí que eu sou boazinha, hein!", 0, VIVO),
    "mercador": ("Chubby jolly market vendor man around forty-five, bright enthusiastic round voice, singing his offers with a chuckle, irresistible", "Chega mais, chega mais, freguesia! Tá tudo em promoção! O preço é o mesmo de ontem, mas hoje é promoção!", 0, PALHACO),
    "bira": ("Funny chubby master builder man around fifty, warm medium-low natural voice, clumsy, proud, chatty and optimistic uncle, always about to laugh", "Tá torto, mas tá firme! Fui eu que fiz! Pode encostar que não cai. Quer dizer, encosta devagar, só pra garantir!", -1.5, VIVO),
    "marola": ("Old seafaring fisherwoman around sixty-eight, salty warm raspy low voice, big hearty chuckle, unhurried, wise and mischievous", "Barco parado apodrece, viu? Gente parada também! Então pega esse remo, meu bem, e vai ver o mundo! Se afundar, me avisa!", 0, VIVO),
    "altino": ("Nervous comic inventor man around thirty-five, light tenor male voice, quick, worried, sweet and funny", "Eu invento aparelhos de subir, viu? O problema é que alguém precisa testar, e eu fico tonto em cima de tapete. Então sobe você, e eu olho para o outro lado.", 0, VIVO),
    "celeste": ("Cheerful grandmother around sixty-five, bright airy medium female voice, sing-song, tender and playful", "Tudo o que o vento leva vem parar aqui em cima, meu bem. Meia, lençol, chapéu, carta de amor. A gente lava, passa e espera o dono aparecer.", 0, VIVO),
    "pipo": ("Nine year old boy, light curious mischievous child voice, talkative, bragging, adorable, natural pitch", "Minha pipa enroscou num avião de papel, e agora os dois estão namorando! Eu também vou voar, quando a minha mãe deixar.", 0, VIVO),
    "nestor": ("Grumpy sleepless old man around seventy, nasal medium-low male voice, tired, whispery, comic, suspicious", "Escute só. Faz quarenta e três anos que eu não durmo direito. Já dormi com algodão no ouvido, com cera e com um gato. O gato foi o pior.", 0, CALMO),
    "olegario": ("Pompous old-fashioned small-town mayor around sixty, round theatrical baritone male voice, proud, vain, secretly sad", "Eu sou o prefeito desta cidade, a melhor da região. Um pouquinho úmida, é verdade. Foi só uma torneira que ficou aberta. Já, já eu fecho.", 0, PALHACO),
    "valdemar": ("Gentle old elevator operator around seventy, warm deep calm male voice, slow, courteous, dry humor, a little nostalgic", "Primeiro fizeram o elevador, o prédio ficou para depois. Eu aperto o botão há quarenta anos, com carinho, e nunca vi o fim. Mas eu continuo segurando a porta.", 0, CALMO),
    "ofelia": ("Energetic little cleaning lady around sixty-five, quick bright medium female voice, practical, bossy, affectionate, comic", "Limpa o pé antes de entrar, meu bem! Quem arrasta um sofá descobre cada coisa embaixo. Eu varro um pouquinho e já volto, segura o elevador para mim.", 0, VIVO),
    "lorota": ("Cheerful old fisherman around sixty-two, warm slightly raspy medium-low male voice, teller of tall tales, sly, smiling, relaxed", "O peixe era deste tamanho, juro pela minha vara! Só não trouxe porque ele estava atrasado para um compromisso. Senta aqui, que a história é comprida.", 0, CALMO),
    "berenice": ("Shy young ring announcer around twenty-four, soft light gentle female voice, a little nervous, sweet, polite, almost whispering", "Boa noite, com licença. Eu queria apresentar o desafiante desta semana, se ninguém se importar. Ele é muito grande. Desculpa, eu fico nervosa com o microfone.", 0, CALMO),
    "quiteria": ("Lively organized grandmother around sixty-eight, bright warm medium female voice, bossy in a loving way, enthusiastic, comic timing", "Eu sou a Comissão de Festas. A presidente, a tesoureira e o coral. Aqui ninguém fica de fora, está no estatuto. Fui eu que escrevi o estatuto.", -1, VIVO),
    "cota": ("Big-hearted countryside woman around fifty, warm contralto, unhurried rural charm, dry humor, amused", "Ô, meu filho, montaria não é carro, não! Carro não tem opinião! Escolhe com calma, que ele também tá te escolhendo!", 0, VIVO),
    "treinador": ("Old army captain man around sixty, very deep gravelly commanding voice, firm short orders with hidden tenderness", "Postura, soldado! Mais rápido! Rolar pro lado é de graça! Apanhar é que custa caro!", -1.5, VIVO),
    "tuca": ("Seven year old little girl, sweet bright mischievous curious voice, bubbly, giggling, adorable", "Fica paradinho, senão eu erro! Tô desenhando o teu nariz! Ficou gigante, mas ficou lindo!", 0, VIVO),
    "pipoca": ("Tiny friendly goblin cook, high squeaky raspy cartoon creature voice, hyperactive, thrilled about food", "Os outros goblins comem pedra, credo! Eu não! Eu tenho paladar! Prova a sopa, prova, prova, prova!", 0.5, PALHACO),
    "quim": ("Skinny old gravedigger man, slow drawling low hoarse countryside voice, deadpan humor", "Os clientes daqui não reclamam nunca. Quer dizer, não reclamavam, né? Agora deram pra andar por aí!", -0.5, CALMO),
    "cida": ("Lumberjack woman around forty-five, firm earthy strong voice, direct, worried and brave", "Machado a gente afia de manhã cedo! Agora, irmão... irmão a gente procura o dia inteirinho!", 0, VIVO),
    "tiao": ("Easygoing young man around twenty-five, light dreamy smiling voice, relaxed countryside sweetness", "Rapaz, dentro da árvore é quentinho, sabia? Só não tem banheiro! Mas olha, eu gostei dela!", 0, VIVO),
    "nevinha": ("Very old tiny grandmother, thin trembling sweet high voice, giggling, showering everyone with affection", "Ô, meu amorzinho, chega mais perto da vovó! Deixa eu medir esse pescoço! Ai, que pescoço mais lindo!", 0.7, VIVO),
    "ticao": ("Huge miner man around fifty, rough hearty deep bass voice, chuckling, good-humored", "Rá, rá, rá! Lá dentro é escuro, quente e apertado! É igualzinho abraço de tia!", -1, VIVO),
    "anselmo": ("Ancient mountain watchman man, airy aged gentle voice, slow and poetic, full of wonder", "Lá em cima, o vento fala, sabia? Fala, sim! Dá até pra entender, se você não tiver pressa.", 0, CALMO),
    "juca": ("Plump cheerful young cook man around twenty, round warm laughing voice, generous, excited to feed people", "Ninguém passa fome na minha mesa, não! Pega mais um pãozinho! Pega dois! Eu fiz pra você!", 0, VIVO),
    "damiao": ("Noble young knight man around twenty-five, deep heroic heartfelt voice, loyal, emotional", "Eu prometi que ninguém ia ficar pra trás! E eu cumpri! Demorou... mas eu cumpri!", 0, VIVO),
    "rosa": ("Young woman around twenty, bright melodic nature-loving voice, tender, playful, like an animated princess", "Planta sente saudade, sabia? É sério! Conversa com ela todo dia, que ela cresce rapidinho!", 0, VIVO),
    "nino": ("Eleven year old boy, gentle low-key warm voice, medium-low pitch for a child, a bit lonely but hopeful", "Você vai brincar comigo? Jura mesmo? Eu fiquei esperando um tempão. E você não vai embora depois, né?", 0, VIVO),
    "bras": ("Large kind-hearted blacksmith man in his fifties, deep warm round chest voice, calm, slow, tender, clear diction", "Pode passar, pequeno. Eu seguro o teto. Eu não estou cansado, não. Eu sou forte, e eu gosto de companhia.", 0, CALMO),
    "aurora": ("Brave young woman around twenty-three, clear radiant confident voice, natural leader of an animated adventure, warm", "Eu fui na frente porque alguém tinha que ir! E quer saber? Eu iria de novo! Por vocês!", 0, VIVO),
    "voz": ("Ancient sorceress woman, deep smooth intimate voice, seductive and cold, clear articulation", "Boa noite, criança. Eu guardei o seu nome aqui comigo. Ele é tão macio, aqui no escuro.", -1, CALMO),
    "cobra": ("Tiny childlike magical creature, soft high fragile voice full of wonder, innocent and touching", "Que barulhinho mais bonito! É meu? É meu mesmo? Eu não preciso devolver?", 0, VIVO),
    "nono": ("Paranoid old farmer man around seventy, cracking grumbling excited voice, hilarious", "Alto lá! Para tudo! Você pisou no argumento dela! Essa galinha é uma filósofa, rapaz!", 0, PALHACO),
    "clotilde": ("Snobbish philosophical hen, nasal clucking dignified old lady voice, haughty and comical", "Có, có, có! Defina felicidade! Có! O ovo, meu querido, é um contrato social!", 1.5, PALHACO),
    "pasqual": ("Over-enthusiastic dentist man around thirty-five, bright nasal fast cheerful voice, maniacally happy", "Abre bem a boquinha! Não, a sua não, a do dragão! Olha lá atrás, olha que cárie maravilhosa!", 0, PALHACO),
    "duda": ("Young courier woman around twenty, super fast energetic breathless voice, funny, always in a hurry", "Oi, tchau! Já entreguei, já voltei, já entreguei de novo! Sai da frente que eu tô batendo recorde!", -1, VIVO),
    "tobias": ("Insecure ordinary man around thirty-five, whiny offended nervous voice, comedic victim", "Eu sou o Tobias! Sou eu! O de verdade! Por que é que tá todo mundo me olhando assim?", 0, PALHACO),
    "zulmira": ("Theatrical fortune teller woman around fifty-five, low mysterious velvety contralto voice, dramatic pauses, playful", "Eu vejo... eu vejo uma grande viagem! E vejo também que você esqueceu de fechar a porta, meu bem.", 0, PALHACO),
    "conde": ("Hammy vampire count man, aristocratic deep theatrical baritone, pompous villain laugh, then suddenly terrified, cartoon villain", "Eu sou o Conde Valdomiro! Trema, mortal! Espera, que barulho foi esse? Foi um galho? Diz que foi um galho!", 0, PALHACO),
    "aristides": ("Mad scientist man around sixty, frantic high raspy voice, conspiratorial and breathless", "O mundo acaba bem ali, ó! Atrás daquele morro! Eu medi! Medi três vezes! Ninguém acredita em mim!", 0, PALHACO),
    "grubnaldo": ("Heartbroken goblin country singer, nasal trembling passionate creature voice, almost crying, melodramatic diva", "Você partiu meu coração! E ainda levou a pedra que eu ia comer! Obrigado, obrigado! Eu te amo, plateia!", 1.5, PALHACO),
    "neide": ("Street ice vendor woman around thirty, sunny musical teasing voice, charismatic, sassy", "Olha o gelo, olha o gelo, olha o gelo! Geladinho, fresquinho! Leva dois e paga um, meu bem!", 0, PALHACO),
    "deitado": ("Lazy noble knight man around forty, sleepy warm baritone voice, slow, pompous and comical, clear diction", "Eu sou um cavaleiro muito corajoso. Só que hoje eu estou deitado. Amanhã, quem sabe, eu me levanto.", 0, VIVO),
    "tadeu": ("Worried honest country man around thirty, warm medium-low voice, desperate and out of breath, sincere", "Ele é meu irmão mais novo! É teimoso, é barulhento, e eu não sei viver sem ele! Me ajuda, por favor!", 0.5, SOLTO),
    "jonas": ("Young man around twenty, playful light voice, relieved and joking, telling an incredible story", "Eu contei os dentes deles, tá? São muitos! Eu parei de contar quando um deles sorriu pra mim!", 0, VIVO),
    "jacira": ("Tough market woman around fifty, firm raspy low voice, bossy, motherly, fired up", "Queijo bom a gente não apressa! Gente também não! Agora, bandido? Ah, bandido eu apresso!", 0, VIVO),
    "beto": ("Teenage boy around sixteen, cheerful cracking voice, talkative terrible comedian laughing at his own jokes", "Sabe por que a vaca foi pro espaço? Pra ver a lua cheia! Cheia de queijo! Entendeu? Entendeu?", 0, PALHACO),
    "zefa": ("Sweet tough grandmother around seventy, warm hoarse affectionate voice, fearless and funny", "Eu já costurei calça, cortina e joelho de neto! De tudo, viu, joelho é o que mais reclama!", 0, VIVO),
    "nando": ("Eleven year old boy, gentle low-key warm voice, medium-low pitch for a child, a bit lonely but hopeful", "Você vai brincar comigo? Jura mesmo? Eu fiquei esperando um tempão. E você não vai embora depois, né?", 1, VIVO),
    "irina": ("Mountain climber woman around thirty-five, cool low confident voice, focused, dry humor", "A montanha não tem pressa nenhuma! Quem tem pressa é a gente! E é por isso que a gente cai!", 0, VIVO),
    "teo": ("Bearded climber man around thirty-five, big laughing warm baritone, goofy optimist while everything goes wrong", "Tá tudo sob controle! Quase tudo! Tá, a sopa... a sopa tava sob controle!", 0, PALHACO),
    "ovidio": ("Gentle old glassmaker man around sixty-five, soft deep trembling tender voice, absent-minded and loving", "Vidro é areia que teve paciência, sabia? Eu também já fui areia! Ih, faz tempo, viu!", 0, CALMO),
    "pilar": ("Young apprentice woman around eighteen, bright determined proud voice, enthusiastic", "Eu carreguei esse balde o caminho todinho! Se cair um grãozinho, eu volto lá e busco!", 0, VIVO),
    "h1": ("Young man around twenty-three, cool relaxed low smooth voice, sarcastic smirk, confident adventure hero", "Beleza, eu vou lá! Mas ó, se for armadilha, eu vou falar que eu avisei, hein!", 0.5, SOLTO),
    "h2": ("Young man around twenty-four, warm friendly voice full of smiles, party guy, medium-low natural pitch", "Aí, galera, chegou quem faltava! Hoje a gente vai aprontar bonito, e depois tem churrasco, combinado?", -2.5, SOLTO),
    "h3": ("Young man around twenty-two, laid-back surfer voice, light, lazy and sweet, amused adventure hero", "Calma, galera, tá tudo certo! A gente chega lá! Só deixa eu amarrar o tênis rapidinho!", 0, VIVO),
    "h4": ("Young man around twenty-three, clever quick curious voice, slightly nerdy, excited by discoveries, adventure hero", "Interessante! Pela posição da lua, a gente tá perdido! Mas ó, tá perdido no lugar certo!", 0, PALHACO),
    "h5": ("Young man around twenty-one, bright smiling cheerful voice, funny, brave, impulsive adventure hero", "Gente, eu tive uma ideia! É ruim, mas é rápida! Vem comigo, vem comigo!", 0, PALHACO),
    "h6": ("Young man around twenty-two, soft warm kind voice, sincere and determined adventure hero", "Pode confiar em mim, tá? Eu não vou embora sem vocês! De jeito nenhum!", 1, SOLTO),
    "h7": ("Young woman around twenty-two, bright confident playful voice, bold adventure heroine", "Deixa comigo, que eu dou conta! Segura a minha mochila e olha só isso aqui!", 0, VIVO),
}
# quem fala depressa e quem fala devagar (1 = como saiu)
PASSO = {"quim": 1.15, "duda": 1.1, "pasqual": 1.12, "h1": 1.1, "h6": 1.1, "aristides": 1.1, "tobias": 1.1, "clotilde": 1.1, "alquimista": 1.08, "neide": 1.08, "tadeu": 1.08, "pipoca": 1.06, "h5": 1.06, "h7": 1.06, "ticao": 1.06, "cida": 1.06, "mercador": 1.05, "h4": 1.05, "nono": 1.05, "jacira": 1.05, "teo": 1.05, "beto": 1.04, "tuca": 1.04}
# estes falam certinho; os outros falam como a gente fala
FORMAIS = {"narrador", "voz", "conde", "clotilde", "deitado", "bras"}
FALA = [(r"\btrevo\b", "trêvo"), (r"\best(?:á|ás)\b", "tá"), (r"\bestou\b", "tô"), (r"\bestava\b", "tava"), (r"\bestavam\b", "tavam"), (r"(?<!não )\bpara o(s?)\b", r"pro\1"), (r"(?<!não )\bpara a(s?)\b", r"pra\1"), (r"\bpara (?=[a-zà-ÿ])(?!de\b)", "pra ")]


def falado(k, quem, t):
    """O texto como ele e dito: "esta" vira "ta" e "para" vira "pra", menos na boca de quem fala dificil. None = sem gravacao."""
    import re
    from texto import falavel
    t = falavel(k, t, "pt")
    if not t or quem in FORMAIS: return t
    for a, b in FALA: t = re.sub(a, b, t, flags=re.I)
    return re.sub(r"(^|[.!?] )([a-zà-ÿ])", lambda m: m[1] + m[2].upper(), t)
