"""Interfaz de línea de comandos (CLI) para Atlas Machinarum.
Command-line interface (CLI) for Atlas Machinarum.
"""

import typer
from rich.console import Console
from rich.table import Table
from ..library import SliderCrank, FourBar, ScotchYoke, GenevaDrive, GearPair
import uvicorn

app = typer.Typer(
    help="CLI de Atlas Machinarum: listado de mecanismos planos y servidor web local / Atlas Machinarum CLI: list planar mechanisms and launch local web server."
)
console = Console()

MECHANISMS = {
    "slider-crank": SliderCrank,
    "four-bar": FourBar,
    "scotch-yoke": ScotchYoke,
    "geneva": GenevaDrive,
    "gears": GearPair,
}


def _extract_doc_summary(doc: str, lang: str) -> str:
    if not doc:
        return ""
    lines = [line.strip() for line in doc.strip().splitlines() if line.strip()]
    if not lines:
        return ""
    first = lines[0]
    if " / " in first:
        es_part, en_part = first.split(" / ", 1)
        return en_part.strip() if lang == "en" else es_part.strip()
    return first


@app.command()
def list(
    lang: str = typer.Option(
        "es",
        "--lang",
        help="Idioma de salida (es|en) / Output language (es|en).",
    )
):
    """Lista los mecanismos disponibles / List available mechanisms."""
    norm_lang = "en" if lang.lower() == "en" else "es"
    headers = ("Mechanism", "Description") if norm_lang == "en" else ("Mecanismo", "Descripción")
    table = Table(*headers)
    for name, cls in MECHANISMS.items():
        table.add_row(name, _extract_doc_summary(cls.__doc__ or "", norm_lang))
    console.print(table)


@app.command()
def serve(
    port: int = typer.Option(
        8000,
        "--port",
        help="Puerto TCP del servidor local / Local server TCP port.",
    ),
    lang: str = typer.Option(
        "es",
        "--lang",
        help="Idioma de salida (es|en) / Output language (es|en).",
    ),
):
    """Inicia la interfaz web interactiva local / Start the local interactive web interface."""
    norm_lang = "en" if lang.lower() == "en" else "es"
    if norm_lang == "en":
        console.print(f"Starting server on http://localhost:{port}")
    else:
        console.print(f"Iniciando servidor en http://localhost:{port}")
    uvicorn.run("atlas_machinarum.web.app:app", host="127.0.0.1", port=port, reload=False)


if __name__ == "__main__":
    app()
