# Atlas Machinarum

[Español](#español) · [English](#english)

---

## Español

Biblioteca Python, CLI e interfaz web local para el modelado paramétrico y análisis cinemático de mecanismos planos en unidades SI.

### Mecanismos incluidos

- `SliderCrank`: biela-manivela (con descentrado y velocidad de corredera).
- `FourBar`: cuadrilátero articulado 4R (clasificación de Grashof, ángulo de transmisión y punto de acoplador).
- `ScotchYoke`: yugo escocés.
- `GenevaDrive`: cruz de Malta (indexación y reposo).
- `GearPair`: par de engranajes rectos (externos e internos).
- `PlanetaryGear`: tren planetario (ecuaciones de Willis).
- `PeaucellierLipkin`: inversor de línea recta exacta.
- `Chebyshev`: eslabonamiento de línea recta aproximada.
- `Pantograph`: pantógrafo articulado.
- `CamFollower`: leva radial con seguidor armónico.
- `Ratchet`: trinquete y uñeta.

### Instalación

```bash
git clone https://github.com/lorenhey/atlas-machinarum.git
cd atlas-machinarum
pip install -e .
```

Requiere Python 3.9 o superior.

### Uso

#### Python

```python
import numpy as np
from atlas_machinarum.library import FourBar

fb = FourBar(ground=0.20, crank=0.05, coupler=0.15, rocker=0.15, cp_length=0.10, cp_angle=0.5)
print(fb.grashof_condition())

state = fb.solve(theta2=np.pi / 4)
print(state.points["P"])
print(state.metrics["transmission_angle"])
```

#### CLI y servidor local

```bash
atlas-machinarum list
atlas-machinarum serve --port 8000
```

#### Pruebas

```bash
pytest
```

### Estructura

- `atlas_machinarum/core/`: primitivas geométricas y clases base (`Mechanism`, `State`, esquemas Pydantic).
- `atlas_machinarum/library/`: implementación de los mecanismos.
- `atlas_machinarum/cli/`: interfaz de línea de comandos.
- `atlas_machinarum/web/`: API FastAPI e interfaz local en HTML/Canvas (bilingüe ES / EN).
- `schemas/`: esquema JSON generado a partir de los modelos Pydantic.
- `experiments/`: cuaderno de pruebas con Matplotlib.
- `tests/`: pruebas unitarias con `pytest`.

### Licencia

El código y la documentación originales de este repositorio están dedicados al dominio público bajo [CC0 1.0 Universal](LICENSE). Las dependencias externas instaladas por `pip` conservan sus licencias originales.

---

## English

Python library, CLI, and local web interface for parametric modeling and kinematic analysis of planar mechanisms in SI units.

### Included Mechanisms

- `SliderCrank`: slider-crank linkage (with offset and slider velocity).
- `FourBar`: 4R four-bar linkage (Grashof classification, transmission angle, and coupler point).
- `ScotchYoke`: Scotch yoke.
- `GenevaDrive`: Geneva drive / Maltese cross (indexing and dwell).
- `GearPair`: spur gear pair (external and internal).
- `PlanetaryGear`: planetary / epicyclic gear train (Willis equations).
- `PeaucellierLipkin`: exact straight-line inversor linkage.
- `Chebyshev`: approximate straight-line linkage.
- `Pantograph`: articulated pantograph.
- `CamFollower`: radial cam with harmonic roller follower.
- `Ratchet`: ratchet and pawl.

### Installation

```bash
git clone https://github.com/lorenhey/atlas-machinarum.git
cd atlas-machinarum
pip install -e .
```

Requires Python 3.9 or higher.

### Usage

#### Python

```python
import numpy as np
from atlas_machinarum.library import FourBar

fb = FourBar(ground=0.20, crank=0.05, coupler=0.15, rocker=0.15, cp_length=0.10, cp_angle=0.5)
print(fb.grashof_condition())

state = fb.solve(theta2=np.pi / 4)
print(state.points["P"])
print(state.metrics["transmission_angle"])
```

#### CLI and Local Server

```bash
atlas-machinarum list
atlas-machinarum serve --port 8000
```

#### Tests

```bash
pytest
```

### Repository Structure

- `atlas_machinarum/core/`: geometric primitives and base classes (`Mechanism`, `State`, Pydantic schemas).
- `atlas_machinarum/library/`: mechanism implementations.
- `atlas_machinarum/cli/`: command-line interface.
- `atlas_machinarum/web/`: FastAPI API and local HTML/Canvas interface (bilingual ES / EN).
- `schemas/`: JSON schema generated from the Pydantic models.
- `experiments/`: exploratory notebook using Matplotlib.
- `tests/`: unit tests with `pytest`.

### License

Original code and documentation in this repository are dedicated to the public domain under [CC0 1.0 Universal](LICENSE). External dependencies installed via `pip` retain their original licenses.
