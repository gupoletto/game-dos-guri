"""Chatterbox do Brasil (gratis, licenca MIT) falando varias frases ao mesmo tempo no processador.

Precisa do codigo do espaco oficial: git clone https://huggingface.co/spaces/ResembleAI/Chatterbox-Multilingual-TTS-pt-br
e da variavel CHATTERBOX apontando para ele. Os modelos (3,2 GB) baixam sozinhos, ou ficam na pasta de MODELOS.
A conta e a mesma da biblioteca; so muda que as falas andam em lote e em meia precisao.
"""
import logging, os, sys, warnings
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

warnings.filterwarnings("ignore"); logging.getLogger().setLevel(logging.ERROR)
sys.path.insert(0, str(Path(os.environ.get("CHATTERBOX", "Chatterbox-Multilingual-TTS-pt-br")) / "chatterbox" / "src"))
from chatterbox.models.s3tokenizer import drop_invalid_tokens
from chatterbox.models.t3.modules.cond_enc import T3Cond
from chatterbox.tts import MTLTokenizer, S3Gen, T3, T3_TEXT_VOCAB_SIZE, ChatterboxTTS, T3ConfigMultilingual, VoiceEncoder, punc_norm
from safetensors.torch import load_file

BR, BASE = "ResembleAI/Chatterbox-Multilingual-pt-br", "ResembleAI/chatterbox"


def _arq(repo, nome):
    if (p := Path(os.environ.get("MODELOS", "modelos")) / nome).exists(): return str(p)
    from huggingface_hub import hf_hub_download
    return hf_hub_download(repo, nome)


class Motor:
    def __init__(self, nucleos=4, ref_som=8, ref_fala=6):
        torch.set_num_threads(nucleos)
        ve = VoiceEncoder(); ve.load_state_dict(load_file(_arq(BASE, "ve.safetensors")))
        c = T3ConfigMultilingual(); c.text_tokens_dict_size = T3_TEXT_VOCAB_SIZE; t3 = T3(c); t3.load_state_dict(load_file(_arq(BR, "t3_pt_br.safetensors")))
        som = S3Gen(); som.load_state_dict(load_file(_arq(BR, "s3gen_v3.safetensors")), strict=False)
        self.m = m = ChatterboxTTS(t3.eval(), som.eval(), ve.eval(), MTLTokenizer(_arq(BR, "grapheme_mtl_merged_expanded_v1.json")), "cpu")
        m.DEC_COND_LEN, m.ENC_COND_LEN = int(ref_som * m.sr), int(ref_fala * 16000); self.sr, self.t3, self.vozes = m.sr, t3, {}
        t3.tfmr.to(torch.bfloat16); est = som.flow.decoder.estimator; inteiro = est.forward
        def meio(*a, **k):
            with torch.autocast("cpu", dtype=torch.bfloat16): return inteiro(*a, **k).float()
        est.forward = meio

    def voz(self, arq):
        if arq not in self.vozes: self.m.prepare_conditionals(arq); self.vozes[arq] = self.m.conds
        return self.vozes[arq]

    @torch.inference_mode()
    def codigos(self, itens):
        """itens: (texto, arquivo da voz, exagero, guia, temperatura). Devolve os codigos de som de cada fala e se ela terminou sozinha."""
        t3, hp, B, es = self.t3, self.t3.hp, len(itens), []
        for texto, v, exagero, *_ in itens:
            c = self.voz(v).t3; tk = self.m.tokenizer.text_to_tokens(punc_norm(texto), language_id="pt")
            tk = F.pad(F.pad(torch.cat([tk, tk]), (1, 0), value=hp.start_text_token), (0, 1), value=hp.stop_text_token).long(); bos = hp.start_speech_token * torch.ones_like(tk[:, :1])
            cond = T3Cond(speaker_emb=c.speaker_emb, cond_prompt_speech_tokens=c.cond_prompt_speech_tokens, emotion_adv=exagero * torch.ones(1, 1, 1))
            e, _ = t3.prepare_input_embeds(t3_cond=cond, text_tokens=tk, speech_tokens=bos); es.append(torch.cat([e, t3.speech_emb(bos) + t3.speech_pos_emb.get_fixed_embedding(0)], 1))
        L = max(e.shape[1] for e in es); junta = lambda e: (L - e.shape[1], 0)  # enche a esquerda, para todas terminarem juntas
        x = torch.cat([F.pad(e, (0, 0, *junta(e))) for e in es]).to(torch.bfloat16); att = torch.cat([F.pad(torch.ones(2, e.shape[1], dtype=torch.long), junta(e)) for e in es]); pos = (att.cumsum(-1) - 1).clamp(min=0)
        guia, temp, teto = (torch.tensor(q)[:, None] for q in ([i[3] for i in itens], [i[4] for i in itens], [int(40 + len(i[0]) * 3) for i in itens])); teto = teto[:, 0]
        o = t3.tfmr(inputs_embeds=x, attention_mask=att, position_ids=pos, use_cache=True); ids = torch.full((B, 1), hp.start_speech_token); vivo = torch.ones(B, dtype=torch.bool); fim = torch.zeros(B, dtype=torch.long); inteira = torch.zeros(B, dtype=torch.bool)
        for k in range(int(teto.max())):
            l = t3.speech_head(o.last_hidden_state[:, -1].float()); l = l[0::2] + guia * (l[0::2] - l[1::2])
            s = l.gather(1, ids); l = l.scatter(1, ids, torch.where(s < 0, s * 1.2, s / 1.2)) / temp  # segura a repeticao
            p = l.softmax(-1); l = l.masked_fill(p < 0.05 * p.amax(-1, keepdim=True), -torch.inf); v, i = l.softmax(-1).sort(-1, descending=True); v = v.masked_fill(v.cumsum(-1) - v > 0.95, 0)
            n = i.gather(1, torch.multinomial(v / v.sum(-1, keepdim=True), 1)); n = torch.where(vivo[:, None], n, torch.full_like(n, hp.stop_speech_token))
            parou = n[:, 0] == hp.stop_speech_token; acabou = vivo & (parou | (k + 1 >= teto)); inteira |= vivo & parou; fim[acabou] = k + 1; vivo &= ~acabou; ids = torch.cat([ids, n], 1)
            if not vivo.any(): break
            e = (t3.speech_emb(n) + t3.speech_pos_emb.get_fixed_embedding(k + 1)).repeat_interleave(2, 0).to(torch.bfloat16); att = F.pad(att, (0, 1), value=1); pos = pos[:, -1:] + 1
            o = t3.tfmr(inputs_embeds=e, attention_mask=att, position_ids=pos, past_key_values=o.past_key_values, use_cache=True)
        return [(ids[b, 1:fim[b] + 1], bool(inteira[b])) for b in range(B)]

    @torch.inference_mode()
    def sons(self, itens, juntas=5):
        """itens: (codigos, arquivo da voz). Codigos -> ondas, com a marca d'agua inaudivel que o Chatterbox poe em tudo que gera."""
        itens = [(drop_invalid_tokens(c), a) for c, a in itens]; g, saida = self.m.s3gen, [np.zeros(self.sr // 10, np.float32)] * len(itens); dec, est, pede = g.flow.decoder, g.flow.decoder.estimator, []
        def guarda(mu, mask, spks, cond, **_): pede.append((mu, spks, cond)); return torch.zeros_like(mu), None
        inteiro, dec.forward = dec.forward, guarda
        try:
            for c, a in itens: g.flow_inference(speech_tokens=c, ref_dict=self.voz(a).gen, finalize=True) if len(c) > 3 else pede.append(None)
        finally: dec.forward = inteiro
        fila = sorted((k for k, x in enumerate(pede) if x), key=lambda k: pede[k][0].shape[2])
        t = 1 - torch.cos(torch.linspace(0, 1, 11) * 0.5 * torch.pi); f = dec.inference_cfg_rate
        for q in (fila[i:i + juntas] for i in range(0, len(fila), juntas)):  # de tamanho parecido, para sobrar pouco vazio
            n = [pede[k][0].shape[2] for k in q]; T, B = max(n), len(q); enche = lambda j: torch.cat([F.pad(pede[k][j], (0, T - pede[k][j].shape[2])) for k in q]); mu, cond, spks = enche(0), enche(2), torch.cat([pede[k][1] for k in q])
            mask = (torch.arange(T)[None] < torch.tensor(n)[:, None])[:, None].float(); dois = lambda y: torch.cat([y, torch.zeros_like(y)]); mu2, cond2, spks2, mask2 = dois(mu), dois(cond), dois(spks), torch.cat([mask, mask]); x = dec.rand_noise[:, :, :T].expand(B, -1, -1).to(mu) * mask
            for a, b in zip(t[:-1], t[1:]): com, sem = est.forward(torch.cat([x, x]), mask2, mu2, a.expand(2 * B), spks2, cond2).chunk(2); x = x + (b - a) * ((1 + f) * com - f * sem)
            for j, k in enumerate(q):
                c, a = itens[k]; ref = self.voz(a).gen["prompt_feat"].shape[1]; w, _ = g.hift_inference(x[j:j + 1, :, ref:n[j]].float()); w[:, : len(g.trim_fade)] *= g.trim_fade
                saida[k] = self.m.watermarker.apply_watermark(w.squeeze(0).numpy()[: (len(c) - 1) * (self.sr // 25)], sample_rate=self.sr)
        return saida

    def som(self, cod, arq): return self.sons([(cod, arq)])[0]
