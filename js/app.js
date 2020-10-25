/**
 * ATLAS MACHINARUM — Aplicación interactiva y plano cinemático 2D
 * HTML5 Canvas puro, sin dependencias externas.
 * Dedicado al dominio público (CC0 1.0 Universal).
 */

import { KinematicsEngine } from './kinematics.js';
import { MECHANISM_CATALOG, MOTION_FILTERS, MOTION_TRANSFORM_MATRIX } from './theory.js';

const THEME_STORAGE_KEY = 'atlas-theme-pref';

const METRIC_SPEC = {
    stroke_pos: { label: 'Posición corredera (x_B)', unit: 'm', digits: 4 },
    rod_angle_deg: { label: 'Ángulo de biela (φ)', unit: '°', digits: 2 },
    slider_velocity: { label: 'Velocidad corredera (v_B)', unit: 'm/s', digits: 4 },
    grashof: { label: 'Condición geométrica', type: 'text' },
    transmission_angle_deg: { label: 'Ángulo de transmisión (μ)', unit: '°', digits: 2 },
    transmission_quality: { label: 'Calidad de transmisión', type: 'status', flagKey: 'transmission_ok' },
    grashof_type: { label: 'Clasificación Grashof', type: 'text' },
    coupler_angle_deg: { label: 'Ángulo del acoplador (θ₃)', unit: '°', digits: 2 },
    displacement: { label: 'Desplazamiento (x)', unit: 'm', digits: 4 },
    velocity: { label: 'Velocidad (v)', unit: 'm/s', digits: 4 },
    acceleration: { label: 'Aceleración (a)', unit: 'm/s²', digits: 4 },
    harmonic_purity: { label: 'Perfil armónico', type: 'text' },
    engaged: { label: 'Estado del ciclo', type: 'text' },
    driven_angle_deg: { label: 'Ángulo conducido', unit: '°', digits: 2 },
    crank_radius: { label: 'Radio manivela (R₂)', unit: 'm', digits: 4 },
    wheel_radius: { label: 'Radio cruz (R₃)', unit: 'm', digits: 4 },
    dwell_ratio: { label: 'Fracción de reposo', type: 'text' },
    gear_ratio: { label: 'Relación de transmisión', type: 'text' },
    center_distance: { label: 'Distancia entre centros', unit: 'm', digits: 4 },
    pitch_r1: { label: 'Radio primitivo r₁', unit: 'm', digits: 4 },
    pitch_r2: { label: 'Radio primitivo r₂', unit: 'm', digits: 4 },
    type: { label: 'Configuración', type: 'text' },
    ratio_carrier: { label: 'Relación ω_c / ω_s', unit: '', digits: 4 },
    carrier_angle_deg: { label: 'Ángulo portasatélites', unit: '°', digits: 2 },
    planet_spin_deg: { label: 'Giro del satélite', unit: '°', digits: 2 },
    reduction: { label: 'Reducción (sol : brazo)', type: 'text' },
    mesh_closure: { label: 'Cierre de malla', type: 'status', flagKey: 'mesh_ok' },
    line_x: { label: 'Abscisa trazador (x_P)', unit: 'm', digits: 5 },
    theoretical_x: { label: 'Recta teórica k²/(2a)', unit: 'm', digits: 5 },
    error_straightness: { label: 'Desviación de rectitud', unit: 'm', digits: 6 },
    potency: { label: 'Potencia de inversión (k²)', unit: 'm²', digits: 4 },
    vertical_pos: { label: 'Ordenada trazador (y_P)', unit: 'm', digits: 4 },
    straightness_plane_height: { label: 'Plano teórico (1.5 a)', unit: 'm', digits: 4 },
    deviation: { label: 'Desviación vertical', unit: 'm', digits: 5 },
    scale_ratio: { label: 'Factor de escala (k)', type: 'text' },
    input_pos: { label: 'Entrada D_in (x, y)', type: 'point', unit: 'm' },
    output_pos: { label: 'Salida C_out (x, y)', type: 'point', unit: 'm' },
    lift_mm: { label: 'Alzada instantánea (s)', unit: 'mm', digits: 2 },
    pressure_angle_deg: { label: 'Ángulo de presión (φ)', unit: '°', digits: 2 },
    roller_height: { label: 'Altura centro rodillo', unit: 'm', digits: 4 },
    teeth_count: { label: 'Número de dientes (Z)', unit: '', digits: 0 },
    pitch_angle_deg: { label: 'Paso angular (Δθ)', unit: '°', digits: 2 },
    phase: { label: 'Fase del trinquete', type: 'text' },
    direction: { label: 'Sentido', type: 'text' }
};

const HIDDEN_METRIC_KEYS = new Set([
    'transmission_ok',
    'mesh_ok',
    'sun_radius',
    'planet_radius',
    'ring_radius',
    'wheel_angle_rad'
]);

class AtlasApp {
    constructor() {
        this.currentMechId = 'four_bar';
        this.currentMotionFilter = 'all';
        this.params = {};
        this.angle = 0;
        this.oscPhase = 0;
        this.playing = true;
        this.speed = 1.0;

        this.canvas = document.getElementById('cadCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scale = 1300;
        this.panX = 0;
        this.panY = 0;
        this.displayWidth = 800;
        this.displayHeight = 600;
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;

        this.showTrajectory = true;
        this.showVelocities = true;
        this.showLabels = true;
        this.showGrid = true;

        this.trajectory = [];
        this.overlayTrajectory = null;
        this.overlayMechName = null;
        this.lastState = null;

        this.themePref = this.readSavedThemePref();
        this.systemMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

        this.initTheme();
        this.initDOM();
        this.initEvents();
        this.loadMechanism(this.currentMechId);
        this.renderTheoryTab();
        this.renderMatrixTab();
        this.resizeCanvas();

        this.lastTime = performance.now();
        requestAnimationFrame(this.animate.bind(this));
    }

    /* ==================== TEMA: SISTEMA / OSCURO / CLARO ==================== */

    readSavedThemePref() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            if (saved === 'system' || saved === 'dark' || saved === 'light') {
                return saved;
            }
        } catch (e) {}
        return 'system';
    }

    initTheme() {
        this.applyTheme(this.themePref, false);

        if (this.systemMedia) {
            const onSystemChange = () => {
                if (this.themePref === 'system') {
                    this.applyTheme('system', false);
                }
            };
            if (typeof this.systemMedia.addEventListener === 'function') {
                this.systemMedia.addEventListener('change', onSystemChange);
            } else if (typeof this.systemMedia.addListener === 'function') {
                this.systemMedia.addListener(onSystemChange);
            }
        }
    }

    applyTheme(pref, persist = true) {
        this.themePref = pref;
        if (persist) {
            try {
                localStorage.setItem(THEME_STORAGE_KEY, pref);
            } catch (e) {}
        }

        const isDark = pref === 'dark' || (pref === 'system' && this.systemMedia && this.systemMedia.matches);
        const resolved = isDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme-pref', pref);
        document.documentElement.setAttribute('data-theme', resolved);

        document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
            const active = btn.getAttribute('data-theme-choice') === pref;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    isDarkTheme() {
        return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    getCanvasPalette() {
        if (this.isDarkTheme()) {
            return {
                bg: '#000000',
                gridMinor: '#1b1b1b',
                gridAxis: '#595959',
                linkPrimary: '#7cb3e8',
                linkSecondary: '#ffffff',
                linkTertiary: '#a8a8a8',
                ground: '#e56b6b',
                pinFill: '#000000',
                pinStroke: '#ffffff',
                tracerFill: '#e56b6b',
                tracerStroke: '#ffffff',
                trajectory: '#7cb3e8',
                overlay: '#e56b6b',
                velocity: '#66b87a',
                construction: '#707070',
                couplerFill: 'rgba(124, 179, 232, 0.10)',
                couplerStroke: '#7cb3e8',
                sliderFill: '#1b1b1b',
                sliderStroke: '#ffffff',
                wheelFill: 'rgba(255, 255, 255, 0.05)',
                label: '#ffffff',
                labelDim: '#b0b0b0',
                scaleBar: '#ffffff'
            };
        }

        return {
            bg: '#ffffff',
            gridMinor: '#e6e6e6',
            gridAxis: '#8a8a8a',
            linkPrimary: '#003d7a',
            linkSecondary: '#111111',
            linkTertiary: '#525252',
            ground: '#991b1b',
            pinFill: '#ffffff',
            pinStroke: '#000000',
            tracerFill: '#991b1b',
            tracerStroke: '#000000',
            trajectory: '#003d7a',
            overlay: '#991b1b',
            velocity: '#145a32',
            construction: '#767676',
            couplerFill: 'rgba(0, 61, 122, 0.07)',
            couplerStroke: '#003d7a',
            sliderFill: '#efefef',
            sliderStroke: '#000000',
            wheelFill: 'rgba(0, 0, 0, 0.04)',
            label: '#000000',
            labelDim: '#454545',
            scaleBar: '#000000'
        };
    }

    /* ==================== INICIALIZACIÓN DOM Y EVENTOS ==================== */

    initDOM() {
        const filterSelect = document.getElementById('motionFilter');
        filterSelect.innerHTML = '';
        MOTION_FILTERS.forEach((f) => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.label;
            filterSelect.appendChild(opt);
        });
        filterSelect.value = this.currentMotionFilter;

        this.populateMechanismSelector();
    }

    populateMechanismSelector() {
        const select = document.getElementById('mechSelector');
        select.innerHTML = '';

        const filteredEntries = Object.values(MECHANISM_CATALOG).filter((m) => (
            this.currentMotionFilter === 'all' || m.motion_category === this.currentMotionFilter
        ));

        const countEl = document.getElementById('motionFilterCount');
        countEl.textContent = filteredEntries.length === 1
            ? '1 mecanismo'
            : `${filteredEntries.length} mecanismos`;

        const families = {};
        filteredEntries.forEach((m) => {
            if (!families[m.family]) families[m.family] = [];
            families[m.family].push(m);
        });

        for (const [famName, mechs] of Object.entries(families)) {
            const optgroup = document.createElement('optgroup');
            optgroup.label = famName;
            mechs.forEach((m) => {
                const opt = document.createElement('option');
                opt.value = m.id;
                opt.textContent = m.name;
                optgroup.appendChild(opt);
            });
            select.appendChild(optgroup);
        }

        const stillPresent = filteredEntries.some((m) => m.id === this.currentMechId);
        if (!stillPresent && filteredEntries.length > 0) {
            this.currentMechId = filteredEntries[0].id;
            this.loadMechanism(this.currentMechId);
        }
        select.value = this.currentMechId;
    }

    initEvents() {
        window.addEventListener('resize', () => this.resizeCanvas());

        // Selector de tema Sistema / Oscuro / Claro
        document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.applyTheme(btn.getAttribute('data-theme-choice'), true);
            });
        });

        // Filtro por transformación cinemática
        document.getElementById('motionFilter').addEventListener('change', (e) => {
            this.currentMotionFilter = e.target.value;
            this.populateMechanismSelector();
        });

        // Selector de mecanismo
        document.getElementById('mechSelector').addEventListener('change', (e) => {
            this.loadMechanism(e.target.value);
        });

        // Restablecer parámetros base
        document.getElementById('btnResetParams').addEventListener('click', () => {
            this.loadMechanism(this.currentMechId);
        });

        // Reproducción y control de ángulo
        const btnPlay = document.getElementById('btnPlay');
        const togglePlay = () => {
            this.playing = !this.playing;
            btnPlay.textContent = this.playing ? 'Pausar' : 'Reanudar';
        };
        btnPlay.addEventListener('click', togglePlay);

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                const tag = document.activeElement ? document.activeElement.tagName : '';
                if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
                    const workbenchActive = document.getElementById('tab-workbench').classList.contains('active');
                    if (workbenchActive) {
                        e.preventDefault();
                        togglePlay();
                    }
                }
            }
        });

        document.getElementById('angleScrubber').addEventListener('input', (e) => {
            this.angle = (parseFloat(e.target.value) * Math.PI) / 180;
            this.updateAngleDisplay();
        });

        document.getElementById('speedSelector').addEventListener('change', (e) => {
            this.speed = parseFloat(e.target.value);
        });

        document.getElementById('btnResetAngle').addEventListener('click', () => {
            this.angle = 0;
            this.updateAngleDisplay();
        });

        // Opciones del plano CAD
        document.getElementById('chkTrajectory').addEventListener('change', (e) => {
            this.showTrajectory = e.target.checked;
        });

        document.getElementById('chkVelocities').addEventListener('change', (e) => {
            this.showVelocities = e.target.checked;
        });

        document.getElementById('chkLabels').addEventListener('change', (e) => {
            this.showLabels = e.target.checked;
        });

        document.getElementById('chkGrid').addEventListener('change', (e) => {
            this.showGrid = e.target.checked;
        });

        document.getElementById('btnResetView').addEventListener('click', () => {
            this.panX = 0;
            this.panY = 0;
            this.autoScale();
        });

        // Curva testigo (overlay)
        document.getElementById('btnSnapshotOverlay').addEventListener('click', () => {
            const btn = document.getElementById('btnSnapshotOverlay');
            const status = document.getElementById('overlayStatus');
            if (this.overlayTrajectory) {
                this.overlayTrajectory = null;
                this.overlayMechName = null;
                btn.classList.remove('is-active');
                btn.textContent = 'Fijar curva testigo';
                status.textContent = '';
            } else {
                this.overlayTrajectory = [...this.trajectory];
                this.overlayMechName = MECHANISM_CATALOG[this.currentMechId].name;
                btn.classList.add('is-active');
                btn.textContent = 'Quitar curva testigo';
                status.textContent = `Testigo activo: ${this.overlayMechName}`;
            }
        });

        // Exportación
        document.getElementById('btnExportCSV').addEventListener('click', () => this.exportCSV());
        document.getElementById('btnExportSVG').addEventListener('click', () => this.exportSVG());

        // Navegación por pestañas
        document.querySelectorAll('.nav-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach((tc) => tc.classList.remove('active'));

                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                document.getElementById(tabId).classList.add('active');

                if (tabId === 'tab-workbench') {
                    this.resizeCanvas();
                }
            });
        });

        // Pan y Zoom en Canvas
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            this.panX += e.clientX - this.lastMouseX;
            this.panY += e.clientY - this.lastMouseY;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
            this.scale = Math.max(200, Math.min(10000, this.scale * zoomFactor));
        }, { passive: false });
    }

    resizeCanvas() {
        const parent = this.canvas.parentElement;
        if (!parent || parent.clientWidth === 0 || parent.clientHeight === 0) return;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = Math.floor(parent.clientWidth * dpr);
        this.canvas.height = Math.floor(parent.clientHeight * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.displayWidth = parent.clientWidth;
        this.displayHeight = parent.clientHeight;
        if (this.panX === 0 && this.panY === 0) {
            this.autoScale();
        }
    }

    autoScale() {
        this.panX = 0;
        this.panY = 0;
        const baseScale = {
            slider_crank: 1150,
            four_bar: 1250,
            scotch_yoke: 2100,
            geneva: 1750,
            gears: 1900,
            planetary: 2300,
            peaucellier: 860,
            chebyshev: 1300,
            pantograph: 520,
            cam_follower: 1350,
            ratchet: 1450
        }[this.currentMechId] || 1200;

        const minDim = Math.min(this.displayWidth || 800, this.displayHeight || 600);
        const factor = Math.max(0.55, Math.min(1.15, minDim / 640));
        this.scale = baseScale * factor;
    }

    loadMechanism(mechId) {
        if (!MECHANISM_CATALOG[mechId]) return;
        this.currentMechId = mechId;
        const data = MECHANISM_CATALOG[mechId];

        this.params = {};
        for (const [key, p] of Object.entries(data.params)) {
            this.params[key] = p.val;
        }

        const select = document.getElementById('mechSelector');
        if (select && select.value !== mechId) {
            if (!Array.from(select.options).some((o) => o.value === mechId)) {
                this.currentMotionFilter = 'all';
                document.getElementById('motionFilter').value = 'all';
                this.populateMechanismSelector();
            }
            select.value = mechId;
        }

        document.getElementById('mechMetaFamily').textContent = data.family;
        document.getElementById('mechMetaDof').textContent = `${data.dof} GDL`;
        document.getElementById('mechMetaMotion').textContent = `${data.input_label} → ${data.output_label}`;

        this.renderParamsUI();
        this.recomputeTrajectory();
        this.autoScale();
        this.angle = 0;
        this.oscPhase = 0;
        this.updateAngleDisplay();
    }

    renderParamsUI() {
        const container = document.getElementById('paramsContainer');
        container.innerHTML = '';
        const data = MECHANISM_CATALOG[this.currentMechId];

        for (const [key, p] of Object.entries(data.params)) {
            const group = document.createElement('div');
            group.className = 'param-group';

            const header = document.createElement('div');
            header.className = 'param-header';

            const nameSpan = document.createElement('label');
            nameSpan.className = 'param-name';
            nameSpan.setAttribute('for', `num_${key}`);
            nameSpan.textContent = p.label;

            const valSpan = document.createElement('span');
            valSpan.className = 'param-val';
            valSpan.id = `val_${key}`;
            valSpan.textContent = `${this.params[key]} ${p.unit}`;

            header.appendChild(nameSpan);
            header.appendChild(valSpan);

            const inputs = document.createElement('div');
            inputs.className = 'param-inputs';

            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'param-slider';
            slider.min = p.min;
            slider.max = p.max;
            slider.step = p.step;
            slider.value = this.params[key];
            slider.setAttribute('aria-label', p.label);

            const num = document.createElement('input');
            num.type = 'number';
            num.id = `num_${key}`;
            num.className = 'param-number';
            num.min = p.min;
            num.max = p.max;
            num.step = p.step;
            num.value = this.params[key];

            const updateVal = (newVal) => {
                const parsed = parseFloat(newVal);
                if (!Number.isNaN(parsed)) {
                    this.params[key] = parsed;
                    slider.value = parsed;
                    num.value = parsed;
                    valSpan.textContent = `${parsed} ${p.unit}`;
                    this.recomputeTrajectory();
                }
            };

            slider.addEventListener('input', (e) => updateVal(e.target.value));
            num.addEventListener('change', (e) => updateVal(e.target.value));

            inputs.appendChild(slider);
            inputs.appendChild(num);
            group.appendChild(header);
            group.appendChild(inputs);
            container.appendChild(group);
        }
    }

    recomputeTrajectory() {
        try {
            this.trajectory = KinematicsEngine.generateTrajectory(this.currentMechId, this.params, 180);
        } catch (e) {
            this.trajectory = [];
        }
    }

    updateAngleDisplay() {
        const deg = Math.round(((this.angle * 180 / Math.PI) % 360 + 360) % 360);
        const radNorm = ((this.angle % KinematicsEngine.TWO_PI) + KinematicsEngine.TWO_PI) % KinematicsEngine.TWO_PI;
        document.getElementById('angleReadout').textContent = `${deg}° (${radNorm.toFixed(2)} rad)`;
        document.getElementById('angleScrubber').value = deg;
    }

    animate(timestamp) {
        const dt = Math.min(0.1, (timestamp - this.lastTime) / 1000);
        this.lastTime = timestamp;

        if (this.playing) {
            const angularVel = (Math.PI / 2) * this.speed;
            if (this.currentMechId === 'peaucellier') {
                // Oscilación dentro de la carrera válida del inversor
                this.oscPhase = (this.oscPhase + angularVel * dt) % KinematicsEngine.TWO_PI;
                this.angle = 1.25 * Math.sin(this.oscPhase);
            } else {
                this.angle = (this.angle + angularVel * dt) % KinematicsEngine.TWO_PI;
            }
            this.updateAngleDisplay();
        }

        if (document.getElementById('tab-workbench').classList.contains('active')) {
            this.renderCanvas();
        }

        requestAnimationFrame(this.animate.bind(this));
    }

    /* ==================== RENDERIZADOR DE LÁMINA 2D ==================== */

    renderCanvas() {
        const ctx = this.ctx;
        const w = this.displayWidth;
        const h = this.displayHeight;
        if (!w || !h) return;

        const pal = this.getCanvasPalette();

        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, w, h);

        const cx = w / 2 + this.panX;
        const cy = h / 2 + this.panY;

        if (this.showGrid) {
            this.drawGrid(cx, cy, w, h, pal);
        }

        if (this.overlayTrajectory && this.overlayTrajectory.length > 0) {
            this.drawTrajectoryCurve(this.overlayTrajectory, cx, cy, pal, true);
        }

        if (this.showTrajectory && this.trajectory.length > 0) {
            this.drawTrajectoryCurve(this.trajectory, cx, cy, pal, false);
        }

        let currentState = null;
        try {
            currentState = KinematicsEngine.solve(this.currentMechId, this.params, this.angle);
            this.lastState = currentState;
            this.renderMetrics(currentState.metrics);
        } catch (err) {
            this.lastState = null;
            this.renderErrorState(err.message);
            this.drawScaleBar(w, h, pal);
            return;
        }

        this.drawMechanism(currentState, cx, cy, pal);
        this.drawScaleBar(w, h, pal);
        this.drawCanvasLegend(pal);
    }

    drawGrid(cx, cy, w, h, pal) {
        const ctx = this.ctx;
        ctx.save();

        const gridStepMeters = 0.05; // 50 mm
        const gridSize = gridStepMeters * this.scale;
        if (gridSize >= 14) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = pal.gridMinor;

            const startX = ((cx % gridSize) + gridSize) % gridSize;
            for (let x = startX; x < w; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(Math.round(x) + 0.5, 0);
                ctx.lineTo(Math.round(x) + 0.5, h);
                ctx.stroke();
            }

            const startY = ((cy % gridSize) + gridSize) % gridSize;
            for (let y = startY; y < h; y += gridSize) {
                ctx.beginPath();
                ctx.moveTo(0, Math.round(y) + 0.5);
                ctx.lineTo(w, Math.round(y) + 0.5);
                ctx.stroke();
            }
        }

        // Ejes principales X e Y
        ctx.strokeStyle = pal.gridAxis;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Math.round(cy) + 0.5);
        ctx.lineTo(w, Math.round(cy) + 0.5);
        ctx.moveTo(Math.round(cx) + 0.5, 0);
        ctx.lineTo(Math.round(cx) + 0.5, h);
        ctx.stroke();

        ctx.fillStyle = pal.labelDim;
        ctx.font = '12px "Courier New", monospace';
        ctx.fillText('+X', w - 24, Math.max(16, Math.min(h - 10, cy - 6)));
        ctx.fillText('+Y', Math.max(8, Math.min(w - 28, cx + 6)), 16);

        ctx.restore();
    }

    drawScaleBar(w, h, pal) {
        const ctx = this.ctx;
        const candidatesMm = [10, 20, 50, 100, 200, 500];
        let chosenMm = 50;
        for (const mm of candidatesMm) {
            const px = (mm / 1000) * this.scale;
            if (px >= 55 && px <= 160) {
                chosenMm = mm;
                break;
            }
        }
        const barPx = (chosenMm / 1000) * this.scale;
        const x0 = 18;
        const y0 = h - 18;

        ctx.save();
        ctx.strokeStyle = pal.scaleBar;
        ctx.fillStyle = pal.scaleBar;
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(x0, y0 - 5);
        ctx.lineTo(x0, y0);
        ctx.lineTo(x0 + barPx, y0);
        ctx.lineTo(x0 + barPx, y0 - 5);
        ctx.stroke();

        ctx.font = '12px "Courier New", monospace';
        ctx.fillText(`${chosenMm} mm`, x0, y0 - 9);
        ctx.restore();
    }

    drawCanvasLegend(pal) {
        if (!this.overlayTrajectory || !this.overlayMechName) return;
        const ctx = this.ctx;
        ctx.save();
        ctx.font = '12px Helvetica, Arial, sans-serif';
        const x = 16;
        const y = 22;

        ctx.strokeStyle = pal.trajectory;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 22, y);
        ctx.stroke();
        ctx.fillStyle = pal.label;
        ctx.fillText(`Activa: ${MECHANISM_CATALOG[this.currentMechId].name}`, x + 28, y + 4);

        ctx.strokeStyle = pal.overlay;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x, y + 18);
        ctx.lineTo(x + 22, y + 18);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = pal.overlay;
        ctx.fillText(`Testigo: ${this.overlayMechName}`, x + 28, y + 22);
        ctx.restore();
    }

    drawTrajectoryCurve(pathData, cx, cy, pal, isOverlay = false) {
        const ctx = this.ctx;
        if (!pathData || pathData.length < 2) return;

        ctx.save();
        ctx.beginPath();
        let started = false;

        for (let i = 0; i < pathData.length; i++) {
            const st = pathData[i];
            const pt = st.points.P || st.points.B || st.points.Cout || st.points.ContactPoint || st.points.YokeCenter;
            if (!pt) continue;

            const px = cx + pt[0] * this.scale;
            const py = cy - pt[1] * this.scale;

            if (!started) {
                ctx.moveTo(px, py);
                started = true;
            } else {
                ctx.lineTo(px, py);
            }
        }

        if (isOverlay) {
            ctx.strokeStyle = pal.overlay;
            ctx.lineWidth = 1.75;
            ctx.setLineDash([6, 5]);
        } else {
            ctx.strokeStyle = pal.trajectory;
            ctx.lineWidth = 1.75;
        }
        ctx.stroke();
        ctx.restore();
    }

    drawMechanism(state, cx, cy, pal) {
        const pts = state.points;
        const toScreen = (p) => [cx + p[0] * this.scale, cy - p[1] * this.scale];

        switch (this.currentMechId) {
            case 'slider_crank': {
                const sO = toScreen(pts.O);
                const sA = toScreen(pts.A);
                const sB = toScreen(pts.B);

                this.drawGroundPivot(sO[0], sO[1], 'O', pal);
                this.drawSliderGuide(sB[0], sB[1], pal);
                this.drawLink(sO, sA, pal.linkPrimary, 4.5);
                this.drawLink(sA, sB, pal.linkSecondary, 3.5);
                this.drawSliderBlock(sB[0], sB[1], pal);
                this.drawJoint(sA[0], sA[1], 'A', pal);
                this.drawJoint(sB[0], sB[1], 'B', pal);

                if (this.showVelocities && state.vectors && state.vectors.vB) {
                    const vx = state.vectors.vB[0] * this.scale * 0.4;
                    this.drawVelocityVector(sB[0], sB[1], sB[0] + vx, sB[1], 'v_B', pal);
                }
                break;
            }

            case 'four_bar': {
                const sO2 = toScreen(pts.O2);
                const sA = toScreen(pts.A);
                const sB = toScreen(pts.B);
                const sO4 = toScreen(pts.O4);
                const sP = toScreen(pts.P);

                this.drawConstructionLine(sO2, sO4, pal);
                if (this.params.cp_length > 0) {
                    this.drawCouplerTriangle(sA, sB, sP, pal);
                }

                this.drawLink(sO2, sA, pal.linkPrimary, 4.5);
                this.drawLink(sA, sB, pal.linkSecondary, 3.5);
                this.drawLink(sO4, sB, pal.linkTertiary, 4.0);

                this.drawGroundPivot(sO2[0], sO2[1], 'O2', pal);
                this.drawGroundPivot(sO4[0], sO4[1], 'O4', pal);
                this.drawJoint(sA[0], sA[1], 'A', pal);
                this.drawJoint(sB[0], sB[1], 'B', pal);

                if (this.params.cp_length > 0) {
                    this.drawTracerPoint(sP[0], sP[1], 'P', pal);
                }

                if (this.showVelocities && state.vectors && state.vectors.vA) {
                    const vx = state.vectors.vA[0] * this.scale * 0.4;
                    const vy = -state.vectors.vA[1] * this.scale * 0.4;
                    this.drawVelocityVector(sA[0], sA[1], sA[0] + vx, sA[1] + vy, 'v_A', pal);
                }
                break;
            }

            case 'scotch_yoke': {
                const sO = toScreen(pts.O);
                const sA = toScreen(pts.A);
                const sTop = toScreen(pts.YokeTop);
                const sBottom = toScreen(pts.YokeBottom);
                const sCenter = toScreen(pts.YokeCenter);

                this.drawYokeFrame(sTop, sBottom, sCenter, pal);
                this.drawLink(sO, sA, pal.linkPrimary, 4);
                this.drawGroundPivot(sO[0], sO[1], 'O', pal);
                this.drawJoint(sA[0], sA[1], 'Perno', pal);

                if (this.showVelocities && state.vectors && state.vectors.vYoke) {
                    const vx = state.vectors.vYoke[0] * this.scale * 0.4;
                    this.drawVelocityVector(sCenter[0], sCenter[1], sCenter[0] + vx, sCenter[1], 'v', pal);
                }
                break;
            }

            case 'geneva': {
                const sO2 = toScreen(pts.O2);
                const sO3 = toScreen(pts.O3);
                const sPin = toScreen(pts.Pin);

                this.drawGenevaWheel(
                    sO3[0], sO3[1],
                    state.metrics.wheel_radius * this.scale,
                    this.params.n_slots,
                    state.metrics.driven_angle_deg * Math.PI / 180,
                    pal
                );
                this.drawGenevaDriver(sO2[0], sO2[1], sPin, state.metrics.crank_radius * this.scale, pal);
                this.drawGroundPivot(sO2[0], sO2[1], 'Conductor', pal);
                this.drawGroundPivot(sO3[0], sO3[1], 'Cruz', pal);
                break;
            }

            case 'gears': {
                const sO1 = toScreen(pts.O1);
                const sO2 = toScreen(pts.O2);
                const r1 = state.metrics.pitch_r1 * this.scale;
                const r2 = state.metrics.pitch_r2 * this.scale;

                this.drawGear(sO1[0], sO1[1], r1, this.params.n1, this.angle, pal.linkPrimary, pal);
                this.drawGear(sO2[0], sO2[1], r2, this.params.n2, state.metrics.driven_angle_deg * Math.PI / 180, pal.linkSecondary, pal);
                this.drawGroundPivot(sO1[0], sO1[1], 'O1', pal);
                this.drawGroundPivot(sO2[0], sO2[1], 'O2', pal);
                break;
            }

            case 'planetary': {
                const sCenter = toScreen(pts.Center);
                const sCarrier = toScreen(pts.CarrierPin);
                const rSun = state.metrics.sun_radius * this.scale;
                const rPlanet = state.metrics.planet_radius * this.scale;
                const rRing = state.metrics.ring_radius * this.scale;

                this.drawRingGear(sCenter[0], sCenter[1], rRing, pal);
                this.drawLink(sCenter, sCarrier, pal.linkTertiary, 5);
                this.drawGear(sCenter[0], sCenter[1], rSun, this.params.n_sun, this.angle, pal.linkPrimary, pal);
                this.drawGear(sCarrier[0], sCarrier[1], rPlanet, this.params.n_planet, state.metrics.planet_spin_deg * Math.PI / 180, pal.linkSecondary, pal);
                this.drawGroundPivot(sCenter[0], sCenter[1], 'Eje central', pal);
                this.drawJoint(sCarrier[0], sCarrier[1], 'Satélite', pal);
                break;
            }

            case 'peaucellier': {
                const sO = toScreen(pts.O);
                const sOprime = toScreen(pts.Oprime);
                const sA = toScreen(pts.A);
                const sB = toScreen(pts.B);
                const sC = toScreen(pts.C);
                const sP = toScreen(pts.P);

                this.drawConstructionLine(sO, sOprime, pal);
                this.drawLink(sOprime, sA, pal.linkTertiary, 3.5);
                this.drawLink(sO, sB, pal.linkPrimary, 3.5);
                this.drawLink(sO, sC, pal.linkPrimary, 3.5);
                this.drawLink(sA, sB, pal.linkSecondary, 3.5);
                this.drawLink(sB, sP, pal.linkSecondary, 3.5);
                this.drawLink(sP, sC, pal.linkSecondary, 3.5);
                this.drawLink(sC, sA, pal.linkSecondary, 3.5);

                this.drawGroundPivot(sO[0], sO[1], 'O', pal);
                this.drawGroundPivot(sOprime[0], sOprime[1], "O'", pal);
                this.drawJoint(sA[0], sA[1], 'A', pal);
                this.drawJoint(sB[0], sB[1], 'B', pal);
                this.drawJoint(sC[0], sC[1], 'C', pal);
                this.drawTracerPoint(sP[0], sP[1], 'P', pal);
                break;
            }

            case 'chebyshev': {
                const sO2 = toScreen(pts.O2);
                const sO4 = toScreen(pts.O4);
                const sA = toScreen(pts.A);
                const sB = toScreen(pts.B);
                const sP = toScreen(pts.P);

                this.drawConstructionLine(sO2, sO4, pal);
                this.drawLink(sO2, sA, pal.linkPrimary, 4);
                this.drawLink(sA, sB, pal.linkSecondary, 4);
                this.drawLink(sO4, sB, pal.linkTertiary, 4);

                this.drawGroundPivot(sO2[0], sO2[1], 'O2', pal);
                this.drawGroundPivot(sO4[0], sO4[1], 'O4', pal);
                this.drawJoint(sA[0], sA[1], 'A', pal);
                this.drawJoint(sB[0], sB[1], 'B', pal);
                this.drawTracerPoint(sP[0], sP[1], 'P', pal);
                break;
            }

            case 'pantograph': {
                const sO = toScreen(pts.O);
                const sDin = toScreen(pts.Din);
                const sCout = toScreen(pts.Cout);
                const sA = toScreen(pts.A);
                const sB = toScreen(pts.B);
                const sC = toScreen(pts.C);

                this.drawLink(sO, sCout, pal.linkPrimary, 3.5);
                this.drawLink(sO, sDin, pal.linkSecondary, 3.5);
                this.drawLink(sB, sC, pal.linkTertiary, 3.5);
                this.drawLink(sA, sC, pal.linkTertiary, 3.5);

                this.drawGroundPivot(sO[0], sO[1], 'O', pal);
                this.drawJoint(sDin[0], sDin[1], 'Entrada', pal);
                this.drawTracerPoint(sCout[0], sCout[1], 'Salida', pal);
                break;
            }

            case 'cam_follower': {
                const sCam = toScreen(pts.CamCenter);
                const sRoller = toScreen(pts.RollerCenter);

                this.drawCamProfile(sCam[0], sCam[1], this.params.base_radius * this.scale, this.params.lift * this.scale, this.angle, pal);
                this.drawRollerFollower(sRoller[0], sRoller[1], this.params.roller_radius * this.scale, pal);
                this.drawGroundPivot(sCam[0], sCam[1], 'Árbol', pal);
                break;
            }

            case 'ratchet': {
                const sCenter = toScreen(pts.WheelCenter);
                const sLeverEnd = toScreen(pts.LeverEnd);
                const sPawl = toScreen(pts.PawlPin);
                const wheelAngle = state.metrics.wheel_angle_rad || 0;

                this.drawRatchetWheel(sCenter[0], sCenter[1], this.params.radius * this.scale, this.params.teeth, wheelAngle, pal);
                this.drawLink(sCenter, sLeverEnd, pal.linkPrimary, 4);
                this.drawLink(sLeverEnd, sPawl, pal.linkSecondary, 3.5);
                this.drawGroundPivot(sCenter[0], sCenter[1], 'Eje', pal);
                this.drawJoint(sLeverEnd[0], sLeverEnd[1], 'Palanca', pal);
                break;
            }
        }
    }

    drawLink(p1, p2, color, width = 4) {
        const ctx = this.ctx;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();
    }

    drawJoint(x, y, label, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.fillStyle = pal.pinFill;
        ctx.strokeStyle = pal.pinStroke;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();

        if (this.showLabels && label) {
            ctx.fillStyle = pal.label;
            ctx.font = '12px "Courier New", monospace';
            ctx.fillText(label, x + 9, y - 7);
        }
        ctx.restore();
    }

    drawTracerPoint(x, y, label, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.fillStyle = pal.tracerFill;
        ctx.strokeStyle = pal.tracerStroke;
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();

        if (this.showLabels && label) {
            ctx.fillStyle = pal.tracerFill;
            ctx.font = 'bold 12px "Courier New", monospace';
            ctx.fillText(label, x + 9, y - 7);
        }
        ctx.restore();
    }

    drawGroundPivot(x, y, label, pal) {
        const ctx = this.ctx;
        ctx.save();

        // Triángulo de apoyo fijo
        ctx.strokeStyle = pal.ground;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 10, y + 14);
        ctx.lineTo(x + 10, y + 14);
        ctx.closePath();
        ctx.stroke();

        // Rayado de tierra
        ctx.lineWidth = 1.2;
        for (let i = -10; i <= 10; i += 5) {
            ctx.beginPath();
            ctx.moveTo(x + i, y + 14);
            ctx.lineTo(x + i - 4, y + 20);
            ctx.stroke();
        }

        // Pasador central
        ctx.fillStyle = pal.pinFill;
        ctx.strokeStyle = pal.ground;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();

        if (this.showLabels && label) {
            ctx.fillStyle = pal.ground;
            ctx.font = '12px "Courier New", monospace';
            ctx.fillText(label, x + 12, y + 4);
        }
        ctx.restore();
    }

    drawCouplerTriangle(A, B, P, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.fillStyle = pal.couplerFill;
        ctx.strokeStyle = pal.couplerStroke;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(B[0], B[1]);
        ctx.lineTo(P[0], P[1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawConstructionLine(p1, p2, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.construction;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.restore();
    }

    drawSliderGuide(x, y, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.construction;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(x - 160, y);
        ctx.lineTo(x + 160, y);
        ctx.stroke();
        ctx.restore();
    }

    drawSliderBlock(x, y, pal) {
        const ctx = this.ctx;
        const w = 38;
        const h = 22;
        ctx.save();
        ctx.fillStyle = pal.sliderFill;
        ctx.strokeStyle = pal.sliderStroke;
        ctx.lineWidth = 2;
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.strokeRect(x - w / 2, y - h / 2, w, h);
        ctx.restore();
    }

    drawYokeFrame(top, bottom, center, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.linkSecondary;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(top[0], top[1]);
        ctx.lineTo(bottom[0], bottom[1]);
        ctx.stroke();

        ctx.strokeStyle = pal.linkTertiary;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(center[0], center[1]);
        ctx.lineTo(center[0] + 100, center[1]);
        ctx.stroke();
        ctx.restore();
    }

    drawGenevaWheel(cx, cy, radius, nSlots, angle, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);

        ctx.strokeStyle = pal.linkSecondary;
        ctx.fillStyle = pal.wheelFill;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = pal.linkPrimary;
        ctx.lineWidth = 3;
        for (let i = 0; i < nSlots; i++) {
            const slotAngle = (i * KinematicsEngine.TWO_PI) / nSlots;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(radius * Math.cos(slotAngle), radius * Math.sin(slotAngle));
            ctx.stroke();
        }
        ctx.restore();
    }

    drawGenevaDriver(cx, cy, sPin, crankRadius, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.construction;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, crankRadius, 0, KinematicsEngine.TWO_PI);
        ctx.stroke();

        this.drawLink([cx, cy], sPin, pal.linkPrimary, 3.5);
        this.drawJoint(sPin[0], sPin[1], 'Perno', pal);
        ctx.restore();
    }

    drawGear(cx, cy, radius, teeth, angle, color, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);

        ctx.strokeStyle = color;
        ctx.fillStyle = pal.wheelFill;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();

        // Marca radial de referencia para percibir el giro
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius, 0);
        ctx.stroke();

        ctx.lineWidth = 2;
        const dt = KinematicsEngine.TWO_PI / teeth;
        for (let i = 0; i < teeth; i++) {
            const a = i * dt;
            ctx.beginPath();
            ctx.moveTo((radius - 4) * Math.cos(a), (radius - 4) * Math.sin(a));
            ctx.lineTo((radius + 5) * Math.cos(a), (radius + 5) * Math.sin(a));
            ctx.stroke();
        }
        ctx.restore();
    }

    drawRingGear(cx, cy, radius, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.linkTertiary;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, KinematicsEngine.TWO_PI);
        ctx.stroke();
        ctx.restore();
    }

    drawCamProfile(cx, cy, Rb, h, angle, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-angle);

        ctx.fillStyle = pal.couplerFill;
        ctx.strokeStyle = pal.linkPrimary;
        ctx.lineWidth = 2;
        ctx.beginPath();

        const samples = 120;
        for (let i = 0; i <= samples; i++) {
            const th = (i * KinematicsEngine.TWO_PI) / samples;
            const s = th <= Math.PI
                ? (h / 2) * (1 - Math.cos(th))
                : (h / 2) * (1 + Math.cos(th - Math.PI));
            const r = Rb + s;
            const x = r * Math.sin(th);
            const y = r * Math.cos(th);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawRollerFollower(x, y, Rr, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = pal.linkSecondary;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 80);
        ctx.stroke();

        ctx.fillStyle = pal.pinFill;
        ctx.strokeStyle = pal.linkSecondary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, Rr, 0, KinematicsEngine.TWO_PI);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawRatchetWheel(cx, cy, radius, teeth, wheelAngle, pal) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(wheelAngle);

        ctx.strokeStyle = pal.linkSecondary;
        ctx.fillStyle = pal.wheelFill;
        ctx.lineWidth = 1.75;
        ctx.beginPath();

        const dt = KinematicsEngine.TWO_PI / teeth;
        for (let i = 0; i < teeth; i++) {
            const a1 = i * dt;
            const a2 = (i + 1) * dt;
            const rTip = radius;
            const rRoot = radius * 0.85;

            const x1 = rTip * Math.cos(a1);
            const y1 = rTip * Math.sin(a1);
            const x2 = rRoot * Math.cos(a2);
            const y2 = rRoot * Math.sin(a2);

            if (i === 0) ctx.moveTo(x1, y1);
            else ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawVelocityVector(x1, y1, x2, y2, label, pal) {
        const ctx = this.ctx;
        const len = Math.hypot(x2 - x1, y2 - y1);
        if (len < 3) return;

        ctx.save();
        ctx.strokeStyle = pal.velocity;
        ctx.fillStyle = pal.velocity;
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 8 * Math.cos(angle - Math.PI / 6), y2 - 8 * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x2 - 8 * Math.cos(angle + Math.PI / 6), y2 - 8 * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();

        if (this.showLabels && label) {
            ctx.font = '12px "Courier New", monospace';
            ctx.fillText(label, x2 + 6, y2 - 4);
        }
        ctx.restore();
    }

    /* ==================== LECTURAS Y TABLAS ==================== */

    renderMetrics(metrics) {
        const container = document.getElementById('metricsContainer');
        const table = document.createElement('table');
        table.className = 'metrics-table';
        const tbody = document.createElement('tbody');

        for (const [key, val] of Object.entries(metrics)) {
            if (HIDDEN_METRIC_KEYS.has(key)) continue;

            const spec = METRIC_SPEC[key] || { label: key.replace(/_/g, ' '), unit: '', digits: 3 };
            const tr = document.createElement('tr');
            const th = document.createElement('th');
            th.scope = 'row';
            th.textContent = spec.label;

            const td = document.createElement('td');

            if (spec.type === 'point' && Array.isArray(val)) {
                td.textContent = `(${val[0].toFixed(3)}, ${val[1].toFixed(3)}) ${spec.unit || ''}`.trim();
            } else if (spec.type === 'status') {
                td.classList.add('metric-text');
                td.textContent = String(val);
                if (spec.flagKey && key in metrics) {
                    td.classList.add(metrics[spec.flagKey] ? 'state-ok' : 'state-alert');
                }
            } else if (spec.type === 'text' || typeof val !== 'number') {
                td.classList.add('metric-text');
                td.textContent = String(val);
            } else {
                const digits = typeof spec.digits === 'number' ? spec.digits : 3;
                const formatted = val.toFixed(digits);
                td.textContent = spec.unit ? (spec.unit === '°' ? `${formatted}°` : `${formatted} ${spec.unit}`) : formatted;
            }

            tr.appendChild(th);
            tr.appendChild(td);
            tbody.appendChild(tr);
        }

        table.appendChild(tbody);
        container.innerHTML = '';
        container.appendChild(table);
    }

    renderErrorState(msg) {
        const container = document.getElementById('metricsContainer');
        container.innerHTML = '';
        const box = document.createElement('div');
        box.className = 'singularity-notice';
        const title = document.createElement('strong');
        title.textContent = 'Singularidad / fuera de dominio';
        const text = document.createElement('span');
        text.textContent = msg;
        box.appendChild(title);
        box.appendChild(text);
        container.appendChild(box);
    }

    /* ==================== TRATADO Y MATRIZ DE SÍNTESIS ==================== */

    renderTheoryTab() {
        const tocList = document.getElementById('theoryTocList');
        const container = document.getElementById('theoryArticles');
        tocList.innerHTML = '';
        container.innerHTML = '';

        for (const [id, data] of Object.entries(MECHANISM_CATALOG)) {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = `#theory-${id}`;
            a.textContent = data.name;
            li.appendChild(a);
            tocList.appendChild(li);

            const section = document.createElement('section');
            section.className = 'doc-section';
            section.id = `theory-${id}`;

            section.innerHTML = `
                <div class="mech-doc-head">
                    <h2>${data.name}</h2>
                    <button type="button" class="btn-inline" data-load-mech="${id}">Abrir en laboratorio</button>
                </div>
                <p class="mech-doc-subtitle">${data.subtitle}</p>
                <p class="mech-meta-line">
                    <strong>Familia:</strong> ${data.family} ·
                    <strong>Movilidad:</strong> ${data.dof} GDL ·
                    <strong>Transformación:</strong> ${data.input_label} → ${data.output_label}
                </p>
                <p>${data.description}</p>
                <h3>Ecuaciones cinemáticas</h3>
                <div class="math-block">
                    ${data.equation_html}
                    ${data.velocity_html}
                </div>
                <h3>Contexto histórico</h3>
                <p>${data.historical_context}</p>
                <h3>Aplicaciones</h3>
                <ul>
                    ${data.industrial_uses.map((u) => `<li>${u}</li>`).join('')}
                </ul>
            `;
            container.appendChild(section);
        }

        container.querySelectorAll('[data-load-mech]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.openMechanismInWorkbench(e.currentTarget.getAttribute('data-load-mech'));
            });
        });
    }

    renderMatrixTab() {
        const tbody = document.getElementById('matrixTableBody');
        tbody.innerHTML = '';

        MOTION_TRANSFORM_MATRIX.forEach((row) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${row.input}</strong></td>
                <td><strong>${row.output}</strong></td>
                <td>
                    <div class="mech-link-list">
                        ${row.mechanisms.map((mId) => {
                            const m = MECHANISM_CATALOG[mId];
                            return `<button type="button" class="mech-load-btn" data-load-mech="${mId}">${m.name}</button>`;
                        }).join('')}
                    </div>
                </td>
                <td>${row.note}</td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('[data-load-mech]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.openMechanismInWorkbench(e.currentTarget.getAttribute('data-load-mech'));
            });
        });
    }

    openMechanismInWorkbench(mechId) {
        this.loadMechanism(mechId);
        document.querySelector('[data-tab="tab-workbench"]').click();
    }

    /* ==================== EXPORTACIÓN CSV Y SVG ==================== */

    exportCSV() {
        if (!this.trajectory || this.trajectory.length === 0) {
            return;
        }

        let csv = 'step,input_rad,input_deg,x_m,y_m\n';
        this.trajectory.forEach((st, idx) => {
            const pt = st.points.P || st.points.B || st.points.Cout || st.points.ContactPoint || st.points.YokeCenter;
            if (pt) {
                csv += `${idx},${st.input.toFixed(5)},${(st.input * 180 / Math.PI).toFixed(2)},${pt[0].toFixed(6)},${pt[1].toFixed(6)}\n`;
            }
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `atlas_machinarum_${this.currentMechId}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    exportSVG() {
        const w = 800;
        const h = 600;
        const cx = w / 2;
        const cy = h / 2;
        const pal = this.getCanvasPalette();

        let svg = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        svg += `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n`;
        svg += `<!-- ATLAS MACHINARUM — CC0 1.0 Universal -->\n`;
        svg += `<rect width="100%" height="100%" fill="${pal.bg}"/>\n`;
        svg += `<line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${pal.gridAxis}" stroke-width="1"/>\n`;
        svg += `<line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${pal.gridAxis}" stroke-width="1"/>\n`;

        if (this.trajectory && this.trajectory.length > 1) {
            let ptsStr = '';
            this.trajectory.forEach((st, idx) => {
                const pt = st.points.P || st.points.B || st.points.Cout || st.points.ContactPoint || st.points.YokeCenter;
                if (pt) {
                    const sx = (cx + pt[0] * this.scale).toFixed(2);
                    const sy = (cy - pt[1] * this.scale).toFixed(2);
                    ptsStr += `${idx === 0 ? 'M' : 'L'} ${sx} ${sy} `;
                }
            });
            svg += `<path d="${ptsStr.trim()}" fill="none" stroke="${pal.trajectory}" stroke-width="2"/>\n`;
        }

        if (this.lastState && this.lastState.points) {
            for (const [name, pt] of Object.entries(this.lastState.points)) {
                const sx = (cx + pt[0] * this.scale).toFixed(2);
                const sy = (cy - pt[1] * this.scale).toFixed(2);
                svg += `<circle cx="${sx}" cy="${sy}" r="4" fill="${pal.pinFill}" stroke="${pal.pinStroke}" stroke-width="1.5"/>\n`;
                svg += `<text x="${(parseFloat(sx) + 8).toFixed(2)}" y="${(parseFloat(sy) - 6).toFixed(2)}" font-family="Courier New, monospace" font-size="11" fill="${pal.label}">${name}</text>\n`;
            }
        }

        svg += `</svg>\n`;

        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `atlas_machinarum_${this.currentMechId}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

function bootAtlasApp() {
    if (!window.atlasApp) {
        window.atlasApp = new AtlasApp();
    }
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootAtlasApp);
} else {
    bootAtlasApp();
}
