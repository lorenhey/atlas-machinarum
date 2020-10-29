# Contribución / Contributing — Atlas Machinarum

[Español](#español) · [English](#english)

---

## Español

Gracias por el interés en contribuir a Atlas Machinarum.
Este proyecto busca ser una biblioteca matemáticamente rigurosa, declarativa y computacionalmente sólida de mecanismos planos.

### Agregar un nuevo mecanismo

1. **Definir la topología**: identificar los eslabones base, pares cinemáticos y restricciones geométricas.
2. **Implementar el solver**:
   - Crear un archivo nuevo en `atlas_machinarum/library/` (por ejemplo, `my_mechanism.py`).
   - Heredar de `Mechanism` en `atlas_machinarum.core.mechanism`.
   - Implementar `__init__` declarando los parámetros geométricos.
   - Implementar `solve(self, input_val) -> State`.
   - Priorizar soluciones analíticas exactas. Si no resultara posible, documentar las limitaciones numéricas.
3. **Pruebas**: agregar pruebas en `tests/test_kinematics.py` validando la geometría frente a posiciones conocidas o invariantes (por ejemplo, longitudes de eslabones rígidos).
4. **Interfaz web**:
   - Registrar el mecanismo en `MECHANISMS` dentro de `atlas_machinarum/web/app.py`.
   - Agregar el solver analítico en `js/kinematics.js`, la ficha bilingüe (`es`/`en`) y las ecuaciones MathML en `js/theory.js`, y la lógica de dibujo en `js/app.js`.
   - Replicar `index.html`, `css/style.css` y `js/*.js` de forma idéntica en `atlas_machinarum/web/static/`.
5. **Documentación**: asegurar que los docstrings cubran los parámetros y sus unidades SI (en español e inglés).

### Estilo de código

- Utilizar anotaciones de tipo estándar de Python.
- Priorizar la corrección matemática por sobre la optimización prematura.
- Evitar comportamientos implícitos. Si un mecanismo posee múltiples ramas de ensamblaje, exponer `assembly_mode` explícitamente.

### Dedicación al dominio público (CC0 1.0)

La obra original de este repositorio está dedicada al dominio público bajo [CC0 1.0 Universal](LICENSE). Al enviar contribuciones, aceptás que tus aportes originales también queden dedicados bajo CC0 1.0 Universal.

---

## English

Thank you for your interest in Atlas Machinarum.
This project aims to be a mathematically rigorous, declarative, and computationally sound library of mechanisms.

### Adding a New Mechanism

1. **Define the Topology**: Understand the base links, joints, and geometric constraints.
2. **Implement the Solver**:
   - Create a new file in `atlas_machinarum/library/` (e.g. `my_mechanism.py`).
   - Inherit from `Mechanism` in `atlas_machinarum.core.mechanism`.
   - Implement `__init__` declaring the geometric parameters.
   - Implement `solve(self, input_val) -> State`.
   - Prefer exact analytical solutions. If not possible, document numerical limitations.
3. **Tests**: Add tests in `tests/test_kinematics.py` validating the geometry against known positions or invariants (e.g., rigid link lengths).
4. **Web UI**:
   - Add the mechanism to `MECHANISMS` in `atlas_machinarum/web/app.py`.
   - Add the analytical solver in `js/kinematics.js`, the bilingual (`es`/`en`) catalog entry and MathML equations in `js/theory.js`, and drawing logic in `js/app.js`.
   - Mirror `index.html`, `css/style.css`, and `js/*.js` identically into `atlas_machinarum/web/static/`.
5. **Documentation**: Ensure docstrings cover parameters and SI units (in Spanish and English).

### Code Style

- Use standard Python type hints.
- Prioritize correct math over premature optimization.
- Avoid hidden magic. If a mechanism has multiple assembly branches, make `assembly_mode` explicit.

### Public Domain Dedication (CC0 1.0)

Original work in this repository is dedicated to the public domain under [CC0 1.0 Universal](LICENSE). By submitting contributions, you agree that your original contributions are also dedicated under CC0 1.0 Universal.
