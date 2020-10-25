# Contributing to Atlas Machinarum

Thank you for your interest in Atlas Machinarum.
This project aims to be a mathematically rigorous, declarative, and computationally sound library of mechanisms.

## Adding a new Mechanism

1. **Define the Topology**: Understand the base links, joints, and constraints.
2. **Implement the Solver**:
   - Create a new file in `atlas_machinarum/library/` (e.g. `my_mechanism.py`).
   - Inherit from `Mechanism` in `atlas_machinarum.core.mechanism`.
   - Implement `__init__` declaring parameters.
   - Implement `solve(self, input_val) -> State`.
   - Prefer exact analytical solutions. If not possible, document numerical limitations.
3. **Tests**: Add tests in `tests/test_kinematics.py` validating the geometry against known positions or invariants (e.g., rigid link lengths).
4. **Web UI**:
   - Add the mechanism to `MECHANISMS` in `atlas_machinarum/web/app.py`.
   - Add the analytical solver in `js/kinematics.js`, catalog entry and MathML equations in `js/theory.js`, and drawing logic in `js/app.js`.
   - Mirror `index.html`, `css/style.css`, and `js/*.js` into `atlas_machinarum/web/static/`.
5. **Documentation**: Ensure docstrings cover parameters and SI units.

## Code Style

- Use standard Python type hints.
- Prioritize correct math over premature optimization.
- Avoid hidden magic. If a mechanism has multiple assembly branches, make `assembly_mode` explicit.

## Public Domain Dedication (CC0 1.0)

Original work in this repository is dedicated to the public domain under [CC0 1.0 Universal](LICENSE). By submitting contributions, you agree that your original contributions are also dedicated under CC0 1.0 Universal.
