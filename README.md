# ATLAS MACHINARUM

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live-000000?style=flat-square)](https://lorenhey.github.io/atlas-machinarum/)
[![Python](https://img.shields.io/badge/Python-3.9%2B-003d7a?style=flat-square)](https://www.python.org/)
[![License: CC0-1.0](https://img.shields.io/badge/License-CC0_1.0-454545?style=flat-square)](LICENSE)

> *"Un mecanismo es una forma bastante elaborada de persuadir a un movimiento para que se convierta en otro."*

**Atlas Machinarum** es un atlas computacional de mecanismos planos, eslabonamientos cinemáticos, levas y transmisiones dentadas. No es una galería de animaciones pre-renderizadas: es una biblioteca analítica, paramétrica y matemáticamente rigurosa para definir, simular, diagnosticar y comparar cadenas cinemáticas en tiempo real.

Aplicación web en vivo: **[lorenhey.github.io/atlas-machinarum](https://lorenhey.github.io/atlas-machinarum/)**

---

## 1. Filosofía y enfoque

El proyecto aborda dos interrogantes de la ingeniería mecánica:

1. **Problema directo**: dado un mecanismo con una geometría y restricciones determinadas, ¿cuál es exactamente el movimiento, trayectoria y velocidad que produce?
2. **Problema inverso (síntesis)**: dado un requerimiento cinemático deseado (por ejemplo, transformar rotación continua en indexado intermitente o traslación rectilínea), ¿qué familias de mecanismos pueden generarlo y cuáles son sus márgenes de transmisión?

Atlas Machinarum separa el **solucionador matemático analítico** de la **definición del mecanismo**, implementando soluciones vectoriales cerradas (ecuaciones de lazo en el plano complejo, criterio de Grashof, inversión geométrica de Peaucellier y relaciones de Willis para trenes epicicloidales).

---

## 2. Catálogo de mecanismos implementados

| Mecanismo | Familia cinemática | GDL | Entrada | Salida | Ecuación / principio fundamental |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Biela-manivela** | Eslabonamientos planos | 1 | Rotación continua | Traslación alternativa | $x_B = R\cos\theta + \sqrt{L^2 - (E - R\sin\theta)^2}$ |
| **Cuatro barras (4R)** | Eslabonamientos planos | 1 | Rotación continua | Rotación oscilante | Ley de Grashof ($s+l \le p+q$), lazo vectorial |
| **Yugo escocés** | Corredera y ranura | 1 | Rotación continua | Traslación alternativa | Movimiento armónico simple puro (THD 0 %) |
| **Cruz de Malta (Geneva)** | Mecanismos intermitentes | 1 | Rotación continua | Rotación intermitente | Entrada tangencial ($\alpha = \frac{\pi}{2} - \frac{\pi}{N}$) y reposo bloqueado |
| **Par de engranajes** | Transmisiones dentadas | 1 | Rotación continua | Rotación continua | Ley fundamental del engrane, relación $i = -n_2/n_1$ |
| **Tren epicicloidal** | Transmisiones dentadas | 1 | Rotación continua | Rotación continua | Ecuación de Willis: $\frac{\omega_s - \omega_c}{\omega_r - \omega_c} = -\frac{Z_r}{Z_s}$ |
| **Inversor Peaucellier** | Línea recta exacta | 1 | Rotación oscilante | Traslación rectilínea | Inversión circular: $OA \cdot OP = b^2 - c^2 = \text{cte}$ |
| **Chebyshev** | Línea recta aproximada | 1 | Rotación continua | Traslación continua | Proporción $2a : a : 2.5a : 2.5a$, error minimax |
| **Pantógrafo** | Copia y escalado | 2 | Trayectoria 2D | Trayectoria escalada | Homotecia geométrica: $k = (L_1 + L_2) / L_1$ |
| **Leva con seguidor** | Contacto superior | 1 | Rotación continua | Traslación alternativa | Perfil armónico simple, control de ángulo de presión $\phi$ |
| **Trinquete y uñeta** | Mecanismos intermitentes | 1 | Rotación oscilante | Rotación intermitente | Avance angular discretizado $\Delta\theta = 2\pi / Z$ con antirretorno |

---

## 3. Interfaz web (GitHub Pages y servidor local)

La interfaz está escrita en HTML, CSS y JavaScript ES6 puros, **sin frameworks ni recursos externos por CDN**:

- **Motor cinemático en cliente**: evaluación analítica en tiempo real sobre HTML5 Canvas sin depender de un backend remoto.
- **Plano técnico interactivo**: cuadrícula ortogonal de 50 mm, ejes coordenados, barra de escala física dinámica en milímetros, paneo con arrastre, zoom con rueda, pausa con barra espaciadora y capas activables (traza, vectores de velocidad, cotas y cuadrícula).
- **Tema Sistema / Oscuro / Claro**: selector integrado en cabecera con **Sistema** como opción por defecto (`prefers-color-scheme`) y paletas clásicas en blanco y negro adaptadas tanto al documento como al lienzo 2D y a la exportación SVG.
- **Filtro por transformación cinemática y parámetros SI**: filtrado directo por tipo de movimiento en el panel lateral, controles numéricos y deslizadores sincronizados con restablecimiento de valores base, y tabla de lecturas cinemáticas en vivo con detección de singularidades.
- **Curva testigo y exportación**: superposición de una trayectoria de referencia en trazo discontinuo para comparar variaciones geométricas, exportación de puntos a CSV y exportación vectorial en SVG.
- **Tratado analítico en MathML nativo**: ecuaciones renderizadas directamente por el navegador sin bibliotecas externas, matriz interactiva de síntesis, notas historiográficas y referencia de la API en Python.

---

## 4. Uso de la biblioteca en Python

### Instalación local

```bash
git clone https://github.com/lorenhey/atlas-machinarum.git
cd atlas-machinarum
pip install -e .
```

### Ejemplo de uso en scripts

```python
import numpy as np
from atlas_machinarum.library import FourBar

# Longitudes en metros (SI)
fb = FourBar(ground=0.20, crank=0.05, coupler=0.15, rocker=0.15, cp_length=0.10, cp_angle=0.5)

# Clasificación según la ley de Grashof
print("Tipo cinemático:", fb.grashof_condition())
# Salida: CRANK_ROCKER

# Resolver estado cinemático para theta2 = pi/4 (45°)
state = fb.solve(theta2=np.pi / 4)

print("Coordenadas articulación A:", state.points["A"])
print("Coordenadas articulación B:", state.points["B"])
print("Coordenadas punto acoplador P:", state.points["P"])
print("Ángulo de transmisión (rad):", state.metrics["transmission_angle"])
```

### Interfaz por línea de comandos (CLI)

```bash
# Listar los mecanismos disponibles
atlas-machinarum list

# Iniciar el servidor web local interactivo
atlas-machinarum serve --port 8000
```

### Ejecución de pruebas

```bash
pytest
```

---

## 5. Licencia y dominio público

Todo el contenido original de este repositorio —código fuente Python, interfaz web estática (HTML, CSS, JavaScript), pruebas, esquemas, cuadernos y documentación— está dedicado al **dominio público** bajo **[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)**. Consultá el texto legal completo en [LICENSE](LICENSE).

- **Obra original**: dedicada íntegramente a CC0 1.0 Universal (`CC0-1.0`), sin restricciones de copyright ni activos de terceros embebidos o cargados desde CDN en la aplicación web.
- **Dependencias externas**: las bibliotecas de terceros instaladas por separado mediante `pip` (`numpy`, `scipy`, `pydantic`, `fastapi`, `uvicorn`, `typer`, `rich`, `pyyaml`, `pytest`) y las acciones de GitHub Actions en `.github/workflows/` conservan sus respectivas licencias originales.
