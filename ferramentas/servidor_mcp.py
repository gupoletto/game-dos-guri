# /// script
# requires-python = ">=3.11"
# dependencies = ["mcp==2.4.1"]
# ///
"""Servidor MCP do projeto: Blender sem tela, imagem por IA e imagem para 3D.

Tudo roda nesta máquina, sem conta, sem créditos e sem telemetria. O Claude Code
inicia este arquivo sozinho por causa do .mcp.json na raiz.
"""
import asyncio
import os
import signal
import sys
import tempfile
from pathlib import Path

from mcp.server.mcpserver import Image, MCPServer
from mcp.server.mcpserver.exceptions import ToolError  # só ToolError chega ao Claude com a mensagem

RAIZ = Path(__file__).resolve().parent.parent
AQUI = Path(__file__).resolve().parent
BPY = "bpy==5.3.1"

servidor = MCPServer("estudio")
# As ferramentas de IA usam até 11 GB de memória: uma por vez.
vez = asyncio.Lock()


def no_projeto(caminho, existe=False):
    p = (RAIZ / caminho).resolve()
    if not p.is_relative_to(RAIZ):
        raise ToolError(f"Use um caminho dentro do projeto, não {caminho}")
    if existe and not p.is_file():
        raise ToolError(f"Arquivo não encontrado: {caminho}")
    return p


async def rodar(*args, limite):
    proc = await asyncio.create_subprocess_exec(
        "uv", "run", "-q", *map(str, args), cwd=RAIZ,
        stdin=asyncio.subprocess.DEVNULL,
        stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT,
        start_new_session=True,
    )
    try:
        saida, _ = await asyncio.wait_for(proc.communicate(), limite)
    except BaseException as e:
        if proc.returncode is None:  # encerra também o Blender ou o modelo filho
            if hasattr(os, "killpg"):
                os.killpg(proc.pid, signal.SIGKILL)
            else:
                proc.kill()
        if isinstance(e, TimeoutError):
            raise ToolError(f"Passou do limite de {limite}s e foi encerrado.") from None
        raise
    texto = saida.decode(errors="replace")[-8000:].strip()
    if proc.returncode:
        raise ToolError(f"Falhou (código {proc.returncode}):\n{texto}")
    return texto


@servidor.tool()
async def blender(codigo: str, limite_segundos: int = 300) -> str:
    """Executa Python com o Blender 5.3 (bpy), sem tela, na raiz do projeto.

    Cada chamada começa do zero: para continuar um trabalho, salve e reabra um .blend.
    Comece com bpy.ops.wm.read_factory_settings(use_empty=True). Exporte para o jogo com
    bpy.ops.export_scene.gltf(filepath="public/modelos/nome.glb", export_format="GLB").
    Para renderizar use o motor CYCLES (não há GPU). Use print() para devolver texto.
    """
    with tempfile.TemporaryDirectory() as tmp:
        script = Path(tmp) / "codigo.py"
        script.write_text(codigo, encoding="utf-8")
        return await rodar("--no-project", "--python", "3.13", "--with", BPY, "python", script,
                           limite=limite_segundos) or "ok"


@servidor.tool()
async def previa_3d(modelo: str) -> list:
    """Mostra um .glb ou .blend do projeto em 4 angulos (frente, 3/4, costas, lado). Confira sempre antes de usar."""
    with tempfile.TemporaryDirectory() as tmp:
        img = Path(tmp) / "previa.png"
        texto = await rodar("--script", AQUI / "previa.py", no_projeto(modelo, existe=True), img, limite=180)
        return [texto.splitlines()[-1], Image(data=img.read_bytes(), format="png")]


@servidor.tool()
async def gerar_imagem(descricao: str, saida: str, objeto: bool = False,
                       largura: int = 512, altura: int = 512, semente: int = 7) -> list:
    """Cria uma imagem por IA (FLUX.2 klein 4B, Apache 2.0), de graca e local. Leva 1 a 2 minutos.

    Descreva em inglês. objeto=True pede um objeto único em fundo liso, pronto para imagem_para_3d.
    saida: caminho .png no projeto, por exemplo arte/bau.png.
    """
    destino = no_projeto(saida)
    args = ["--script", AQUI / "gerar_imagem.py", "--largura", largura, "--altura", altura, "--semente", semente]
    async with vez:
        await rodar(*args, *(["--objeto"] if objeto else []), "--", descricao, destino, limite=900)
    return [f"salvo em {saida}", Image(data=destino.read_bytes(), format="png")]


@servidor.tool()
async def imagem_para_3d(imagem: str, saida: str, triangulos: int = 4000, altura_metros: float = 1.0,
                         inclinacao: float | None = None, giro: float = 0.0) -> str:
    """Transforma a imagem de um objeto em .glb com textura (TripoSR, MIT), de graca e local. Leva cerca de 1 minuto.

    saida: por exemplo public/modelos/bau.glb. inclinacao: vazio detecta sozinho pela base plana;
    informe os graus se o modelo sair tombado. giro: gira no eixo vertical. O modelo sai sem esqueleto.
    """
    args = ["--script", AQUI / "imagem_para_3d.py", no_projeto(imagem, existe=True), no_projeto(saida),
            "--triangulos", triangulos, "--altura", altura_metros, f"--giro={giro}"]
    if inclinacao is not None:
        args.append(f"--inclinacao={inclinacao}")
    async with vez:
        texto = await rodar(*args, limite=900)
    return "\n".join(l for l in texto.splitlines() if l.startswith("["))


if __name__ == "__main__":
    sys.stderr.write("servidor estudio pronto\n")
    servidor.run()
