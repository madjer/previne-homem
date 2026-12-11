"""
Gera os áudios do "Papo de Homem" a partir de src/app/shared/data/papo.json
(a transcrição do JSON é a fonte da verdade: áudio e texto nunca divergem).

Usa edge-tts (vozes neurais gratuitas, sem chave).

  pip install edge-tts
  python scripts/gerar_audios.py              # gera os que faltam
  python scripts/gerar_audios.py --forcar     # regenera todos
  python scripts/gerar_audios.py --apenas 8   # só o episódio 8

Saída: public/audio/papo-01.mp3 ... (servido como /audio/papo-01.mp3).
Depois de gerar, rode com --atualizar-json para preencher audioUrl e duracao.
"""

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
JSON_PATH = RAIZ / "src" / "app" / "shared" / "data" / "papo.json"
SAIDA = RAIZ / "public" / "audio"


def preparar_para_fala(texto: str) -> str:
    """Ajusta o texto para a leitura em voz alta (não altera o JSON)."""
    texto = texto.replace("11.108", "onze ponto um zero oito")
    texto = texto.replace('"', "")
    return texto


async def gerar(ep: dict, destino: Path, voice: str, rate: str) -> None:
    import edge_tts

    await edge_tts.Communicate(
        text=preparar_para_fala(ep["transcricao"]), voice=voice, rate=rate
    ).save(str(destino))


def duracao_mp3(caminho: Path) -> str:
    from mutagen.mp3 import MP3

    s = round(MP3(str(caminho)).info.length)
    return f"{s // 60}:{s % 60:02d}"


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--voice", default="pt-BR-AntonioNeural")
    p.add_argument("--rate", default="-5%")
    p.add_argument("--apenas", type=int)
    p.add_argument("--forcar", action="store_true")
    p.add_argument("--atualizar-json", action="store_true")
    args = p.parse_args()

    dados = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    eps = dados["episodios"]
    SAIDA.mkdir(parents=True, exist_ok=True)

    if not args.atualizar_json:
        for ep in eps:
            if args.apenas and ep["id"] != args.apenas:
                continue
            destino = SAIDA / f"papo-{ep['id']:02d}.mp3"
            if destino.exists() and not args.forcar:
                print(f"[skip] {destino.name}")
                continue
            print(f"[{ep['id']}] {ep['titulo']}")
            asyncio.run(gerar(ep, destino, args.voice, args.rate))
        print("Pronto.")
        return

    # Atualiza audioUrl e duracao no JSON, editando só essas linhas (preserva a formatação).
    texto = JSON_PATH.read_text(encoding="utf-8")
    for ep in eps:
        arq = SAIDA / f"papo-{ep['id']:02d}.mp3"
        if not arq.exists():
            print(f"[aviso] sem áudio para o episódio {ep['id']}")
            continue
        dur = duracao_mp3(arq)
        bloco = re.compile(
            r'("id": %d,.*?"duracao": )"[^"]*"(,\s*"audioUrl": )[^,\n]*' % ep["id"], re.S
        )
        texto, n = bloco.subn(rf'\g<1>"{dur}"\g<2>"audio/{arq.name}"', texto, count=1)
        print(f"ep {ep['id']}: {dur} -> {'ok' if n else 'NÃO ENCONTRADO'}")
    JSON_PATH.write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
