/**
 * ATLAS MACHINARUM — Catálogo Técnico y Tratado Analítico / Technical Catalog & Analytical Treatise
 * Ecuaciones nativas en MathML, parámetros SI y referencias históricas (ES / EN).
 * Native MathML equations, SI parameters, and historical references (ES / EN).
 * Dominio público / Public domain (CC0 1.0 Universal).
 */

export const MOTION_FILTERS = [
    { id: "all", label: "Todos los movimientos (11)" },
    { id: "rot_to_rec", label: "Rotación continua → Traslación alternativa" },
    { id: "rot_to_osc", label: "Rotación continua → Rotación oscilante" },
    { id: "rot_to_int", label: "Rotación → Rotación intermitente" },
    { id: "rot_to_rot", label: "Rotación continua → Rotación continua" },
    { id: "rot_to_line", label: "Rotación → Línea recta" },
    { id: "path_to_path", label: "Trayectoria 2D → Trayectoria escalada" }
];

export const MECHANISM_CATALOG = {
    "slider_crank": {
        id: "slider_crank",
        name: "Biela-manivela",
        subtitle: "Conversión de rotación continua en traslación alternativa",
        family: "Eslabonamientos planos",
        dof: 1,
        motion_category: "rot_to_rec",
        input_label: "Rotación continua",
        output_label: "Traslación alternativa",
        params: {
            crank: { label: "Radio de manivela (R)", val: 0.05, min: 0.01, max: 0.15, step: 0.005, unit: "m" },
            rod: { label: "Longitud de biela (L)", val: 0.20, min: 0.05, max: 0.40, step: 0.01, unit: "m" },
            offset: { label: "Descentrado (E)", val: 0.0, min: -0.05, max: 0.05, step: 0.005, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>x</mi><mi>B</mi></msub><mo>(</mo><mi>θ</mi><mo>)</mo>
                <mo>=</mo>
                <mi>R</mi><mi>cos</mi><mi>θ</mi>
                <mo>+</mo>
                <msqrt>
                    <msup><mi>L</mi><mn>2</mn></msup>
                    <mo>−</mo>
                    <msup>
                        <mrow><mo>(</mo><mi>E</mi><mo>−</mo><mi>R</mi><mi>sin</mi><mi>θ</mi><mo>)</mo></mrow>
                        <mn>2</mn>
                    </msup>
                </msqrt>
            </math>`,
        velocity_html: `
            <math display="block">
                <msub><mover><mi>x</mi><mo>˙</mo></mover><mi>B</mi></msub><mo>(</mo><mi>θ</mi><mo>)</mo>
                <mo>=</mo>
                <mo>−</mo><mi>R</mi><mi>ω</mi>
                <mrow>
                    <mo>(</mo>
                    <mi>sin</mi><mi>θ</mi>
                    <mo>+</mo>
                    <mfrac>
                        <mrow><mi>R</mi><mi>sin</mi><mo>(</mo><mn>2</mn><mi>θ</mi><mo>)</mo></mrow>
                        <mrow><mn>2</mn><msqrt><msup><mi>L</mi><mn>2</mn></msup><mo>−</mo><msup><mi>R</mi><mn>2</mn></msup><msup><mi>sin</mi><mn>2</mn></msup><mi>θ</mi></msqrt></mrow>
                    </mfrac>
                    <mo>)</mo>
                </mrow>
                <mspace width="1em"/>
                <mtext>(para </mtext><mi>E</mi><mo>=</mo><mn>0</mn><mtext>)</mtext>
            </math>`,
        description: `Convierte el giro continuo de una manivela en el vaivén rectilíneo de una corredera. Debido a la longitud finita de la biela <em>L</em>, la ley de movimiento no es armónica pura: aparecen armónicos pares en la aceleración (fuerzas de inercia de segundo orden) que determinan el equilibrado dinámico en motores y compresores. La rotación completa es admisible solo cuando <em>L</em> ≥ <em>R</em> + |<em>E</em>|.`,
        historical_context: `El testimonio arqueológico más antiguo con transmisión hidráulica corresponde al aserradero romano de Hierápolis (siglo III d.C.). Fue descrito con detalle técnico por Al-Jazari en 1206 y adoptado en las máquinas de vapor del siglo XVIII y los motores alternativos modernos.`,
        industrial_uses: [
            "Motores de combustión interna alternativos (ciclos Otto y Diésel).",
            "Compresores de aire y bombas de émbolo recíproco.",
            "Prensas mecánicas excéntricas de estampado y forja.",
            "Máquinas de coser industriales y accionamientos de sierras alternativas."
        ]
    },

    "four_bar": {
        id: "four_bar",
        name: "Cuatro barras (4R)",
        subtitle: "Eslabonamiento articulado cerrado de un grado de libertad",
        family: "Eslabonamientos planos",
        dof: 1,
        motion_category: "rot_to_osc",
        input_label: "Rotación continua",
        output_label: "Rotación oscilante",
        params: {
            ground: { label: "Bancada fija (r₁)", val: 0.20, min: 0.05, max: 0.40, step: 0.01, unit: "m" },
            crank: { label: "Manivela de entrada (r₂)", val: 0.05, min: 0.01, max: 0.20, step: 0.005, unit: "m" },
            coupler: { label: "Acoplador (r₃)", val: 0.15, min: 0.05, max: 0.35, step: 0.01, unit: "m" },
            rocker: { label: "Balancín de salida (r₄)", val: 0.15, min: 0.05, max: 0.35, step: 0.01, unit: "m" },
            cp_length: { label: "Distancia al punto P", val: 0.10, min: 0.0, max: 0.30, step: 0.01, unit: "m" },
            cp_angle: { label: "Ángulo de desfase P", val: 0.5, min: -3.14, max: 3.14, step: 0.1, unit: "rad" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>r</mi><mn>1</mn></msub>
                <mo>+</mo>
                <msub><mi>r</mi><mn>4</mn></msub><msup><mi>e</mi><mrow><mi>i</mi><msub><mi>θ</mi><mn>4</mn></msub></mrow></msup>
                <mo>=</mo>
                <msub><mi>r</mi><mn>2</mn></msub><msup><mi>e</mi><mrow><mi>i</mi><msub><mi>θ</mi><mn>2</mn></msub></mrow></msup>
                <mo>+</mo>
                <msub><mi>r</mi><mn>3</mn></msub><msup><mi>e</mi><mrow><mi>i</mi><msub><mi>θ</mi><mn>3</mn></msub></mrow></msup>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>cos</mi><mi>μ</mi>
                <mo>=</mo>
                <mfrac>
                    <mrow><msubsup><mi>r</mi><mn>3</mn><mn>2</mn></msubsup><mo>+</mo><msubsup><mi>r</mi><mn>4</mn><mn>2</mn></msubsup><mo>−</mo><msup><mi>D</mi><mn>2</mn></msup></mrow>
                    <mrow><mn>2</mn><msub><mi>r</mi><mn>3</mn></msub><msub><mi>r</mi><mn>4</mn></msub></mrow>
                </mfrac>
                <mo>,</mo><mspace width="1em"/>
                <mi>D</mi><mo>=</mo><mo>‖</mo><msub><mi mathvariant="bold">O</mi><mn>4</mn></msub><mo>−</mo><mi mathvariant="bold">A</mi><mo>‖</mo>
            </math>`,
        description: `Posee movilidad <em>M</em> = 3(4 − 1) − 2(4) = 1. La ley de Grashof establece si algún eslabón puede girar 360° de manera continua: cuando <em>s</em> + <em>l</em> ≤ <em>p</em> + <em>q</em>, el eslabón más corto puede completar giros. El ángulo de transmisión <em>μ</em> entre el acoplador y el balancín cuantifica la componente efectiva de fuerza; en práctica de diseño suele mantenerse entre 45° y 135°.`,
        historical_context: `Formalizado por Franz Reuleaux (1876) como unidad elemental de cadenas cerradas y tratado analíticamente por Ferdinand Freudenstein (1955) en la síntesis algebraica de mecanismos.`,
        industrial_uses: [
            "Suspensiones vehiculares independientes de doble horquilla.",
            "Aparatos de bombeo petrolero de balancín.",
            "Limpiaparabrisas y compuertas articuladas.",
            "Cinemática de palas cargadoras, retroexcavadoras y prensas de rodillera."
        ]
    },

    "scotch_yoke": {
        id: "scotch_yoke",
        name: "Yugo escocés",
        subtitle: "Conversión a movimiento armónico simple sin armónicos secundarios",
        family: "Corredera y ranura",
        dof: 1,
        motion_category: "rot_to_rec",
        input_label: "Rotación continua",
        output_label: "Traslación alternativa",
        params: {
            crank: { label: "Radio de manivela (R)", val: 0.05, min: 0.01, max: 0.15, step: 0.005, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <mi>x</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mi>R</mi><mi>cos</mi><mo>(</mo><mi>ω</mi><mi>t</mi><mo>)</mo>
                <mo>,</mo><mspace width="1em"/>
                <mi>v</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mo>−</mo><mi>R</mi><mi>ω</mi><mi>sin</mi><mo>(</mo><mi>ω</mi><mi>t</mi><mo>)</mo>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>a</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mo>−</mo><mi>R</mi><msup><mi>ω</mi><mn>2</mn></msup><mi>cos</mi><mo>(</mo><mi>ω</mi><mi>t</mi><mo>)</mo>
                <mspace width="1em"/>
                <mtext>(distorsión armónica THD = 0 %)</mtext>
            </math>`,
        description: `Proyecta ortogonalmente la posición de un perno rotatorio sobre una ranura recta perpendicular al eje de salida. A diferencia de la biela-manivela, posición, velocidad y aceleración son senoides puras sin armónicos de orden superior. Como compromiso mecánico, el contacto deslizante en la ranura soporta cargas laterales directas y mayor desgaste.`,
        historical_context: `Empleado extensamente en bombas de vapor y maquinaria marina británica durante el siglo XIX; hoy sigue vigente en actuadores de válvulas de cuarto de vuelta y bancos de ensayo senoidal.`,
        industrial_uses: [
            "Actuadores neumáticos e hidráulicos para válvulas esféricas y de mariposa.",
            "Equipos de ensayo de fatiga y calibración de acelerómetros.",
            "Compresores herméticos compactos.",
            "Sierras de vaivén de carrera corta."
        ]
    },

    "geneva": {
        id: "geneva",
        name: "Cruz de Malta (Geneva)",
        subtitle: "Indexación angular intermitente con bloqueo mecánico",
        family: "Mecanismos intermitentes",
        dof: 1,
        motion_category: "rot_to_int",
        input_label: "Rotación continua",
        output_label: "Rotación intermitente",
        params: {
            n_slots: { label: "Número de ranuras (N)", val: 4, min: 3, max: 8, step: 1, unit: "ranuras" },
            center_distance: { label: "Distancia entre ejes (C)", val: 0.10, min: 0.05, max: 0.25, step: 0.01, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>R</mi><mn>2</mn></msub><mo>=</mo><mi>C</mi><mi>sin</mi><mo>(</mo><mfrac><mi>π</mi><mi>N</mi></mfrac><mo>)</mo>
                <mo>,</mo><mspace width="1em"/>
                <msub><mi>R</mi><mn>3</mn></msub><mo>=</mo><mi>C</mi><mi>cos</mi><mo>(</mo><mfrac><mi>π</mi><mi>N</mi></mfrac><mo>)</mo>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>tan</mi><mi>β</mi><mo>(</mo><msub><mi>θ</mi><mn>2</mn></msub><mo>)</mo>
                <mo>=</mo>
                <mfrac>
                    <mrow><mo>−</mo><msub><mi>R</mi><mn>2</mn></msub><mi>sin</mi><msub><mi>θ</mi><mn>2</mn></msub></mrow>
                    <mrow><mi>C</mi><mo>−</mo><msub><mi>R</mi><mn>2</mn></msub><mi>cos</mi><msub><mi>θ</mi><mn>2</mn></msub></mrow>
                </mfrac>
                <mspace width="1em"/>
                <mtext>para </mtext>
                <mo>|</mo><msub><mi>θ</mi><mn>2</mn></msub><mo>|</mo><mo>≤</mo>
                <mfrac><mi>π</mi><mn>2</mn></mfrac><mo>−</mo><mfrac><mi>π</mi><mi>N</mi></mfrac>
            </math>`,
        description: `Transforma una rotación continua en pasos angulares discretos separados por un período de reposo (<em>dwell</em>). El perno conductor entra y sale de cada ranura de forma tangente, anulando la velocidad angular inicial y reduciendo el choque al enganchar; durante el reposo, un disco de bloqueo inmoviliza la rueda conducida.`,
        historical_context: `Originado en la relojería suiza de Ginebra en el siglo XVII como limitador de cuerda en resortes reales; luego se utilizó masivamente para el arrastre intermitente de película en proyectores cinematográficos de 35 mm.`,
        industrial_uses: [
            "Mesas rotativas de indexado en líneas de ensamble y máquinas transfer.",
            "Proyectores cinematográficos mecánicos de 35 mm y 70 mm.",
            "Llenadoras, etiquetadoras y dosificadoras de envasado.",
            "Cambiadores de herramientas en centros de mecanizado."
        ]
    },

    "gears": {
        id: "gears",
        name: "Par de engranajes rectos",
        subtitle: "Transmisión dentada con relación de velocidades constante",
        family: "Transmisiones dentadas",
        dof: 1,
        motion_category: "rot_to_rot",
        input_label: "Rotación continua",
        output_label: "Rotación continua",
        params: {
            n1: { label: "Dientes conductor (n₁)", val: 20, min: 10, max: 60, step: 1, unit: "dientes" },
            n2: { label: "Dientes conducido (n₂)", val: 40, min: 10, max: 80, step: 1, unit: "dientes" },
            module: { label: "Módulo normalizado (m)", val: 0.002, min: 0.001, max: 0.005, step: 0.0005, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>d</mi><mn>1</mn></msub><mo>=</mo><mi>m</mi><mo>·</mo><msub><mi>n</mi><mn>1</mn></msub>
                <mo>,</mo><mspace width="1em"/>
                <msub><mi>d</mi><mn>2</mn></msub><mo>=</mo><mi>m</mi><mo>·</mo><msub><mi>n</mi><mn>2</mn></msub>
                <mo>,</mo><mspace width="1em"/>
                <mi>a</mi><mo>=</mo><mfrac><mrow><msub><mi>d</mi><mn>1</mn></msub><mo>+</mo><msub><mi>d</mi><mn>2</mn></msub></mrow><mn>2</mn></mfrac>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>i</mi><mo>=</mo>
                <mfrac><msub><mi>ω</mi><mn>1</mn></msub><msub><mi>ω</mi><mn>2</mn></msub></mfrac>
                <mo>=</mo>
                <mo>−</mo><mfrac><msub><mi>n</mi><mn>2</mn></msub><msub><mi>n</mi><mn>1</mn></msub></mfrac>
                <mo>=</mo>
                <mo>−</mo><mfrac><msub><mi>r</mi><mn>2</mn></msub><msub><mi>r</mi><mn>1</mn></msub></mfrac>
            </math>`,
        description: `Cumple la ley fundamental del engrane: la normal común en el punto de contacto pasa siempre por el punto primitivo fijo <em>P</em>, manteniendo constante la relación de velocidades angulares. Los perfiles de evolvente de círculo toleran pequeñas variaciones en la distancia entre centros <em>a</em> sin degradar la relación de transmisión.`,
        historical_context: `La geometría de perfiles de evolvente fue formulada por Leonhard Euler en la década de 1760 y sistematizada para la práctica industrial por Robert Willis en el siglo XIX.`,
        industrial_uses: [
            "Reductores de velocidad de ejes paralelos.",
            "Cajas de avances y cabezales de tornos y fresadoras.",
            "Bombas oleohidráulicas de engranajes externos.",
            "Trenes de distribución y sincronización de ejes."
        ]
    },

    "planetary": {
        id: "planetary",
        name: "Tren epicicloidal (planetario)",
        subtitle: "Transmisión coaxial gobernada por la ecuación de Willis",
        family: "Transmisiones dentadas",
        dof: 1,
        motion_category: "rot_to_rot",
        input_label: "Rotación continua",
        output_label: "Rotación continua",
        params: {
            n_sun: { label: "Dientes del sol (Zs)", val: 20, min: 12, max: 40, step: 2, unit: "dientes" },
            n_planet: { label: "Dientes del satélite (Zp)", val: 20, min: 10, max: 30, step: 1, unit: "dientes" },
            n_ring: { label: "Dientes de la corona (Zr)", val: 60, min: 36, max: 100, step: 2, unit: "dientes" },
            module: { label: "Módulo (m)", val: 0.002, min: 0.001, max: 0.005, step: 0.0005, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>Z</mi><mi>r</mi></msub><mo>=</mo><msub><mi>Z</mi><mi>s</mi></msub><mo>+</mo><mn>2</mn><msub><mi>Z</mi><mi>p</mi></msub>
                <mspace width="1em"/>
                <mtext>(condición de cierre coaxial)</mtext>
            </math>`,
        velocity_html: `
            <math display="block">
                <mfrac>
                    <mrow><msub><mi>ω</mi><mi>s</mi></msub><mo>−</mo><msub><mi>ω</mi><mi>c</mi></msub></mrow>
                    <mrow><msub><mi>ω</mi><mi>r</mi></msub><mo>−</mo><msub><mi>ω</mi><mi>c</mi></msub></mrow>
                </mfrac>
                <mo>=</mo>
                <mo>−</mo><mfrac><msub><mi>Z</mi><mi>r</mi></msub><msub><mi>Z</mi><mi>s</mi></msub></mfrac>
                <mspace width="1em"/>
                <mo>⇒</mo>
                <mspace width="1em"/>
                <mfrac><msub><mi>ω</mi><mi>s</mi></msub><msub><mi>ω</mi><mi>c</mi></msub></mfrac>
                <mo>=</mo>
                <mn>1</mn><mo>+</mo><mfrac><msub><mi>Z</mi><mi>r</mi></msub><msub><mi>Z</mi><mi>s</mi></msub></mfrac>
                <mspace width="0.6em"/>
                <mtext>(con </mtext><msub><mi>ω</mi><mi>r</mi></msub><mo>=</mo><mn>0</mn><mtext>)</mtext>
            </math>`,
        description: `Reparte el par entre varios satélites dispuestos simétricamente alrededor del eje central, logrando altas relaciones de reducción en un volumen coaxial compacto. La relación de Willis vincula las velocidades angulares del sol (<em>ω<sub>s</sub></em>), el portasatélites (<em>ω<sub>c</sub></em>) y la corona (<em>ω<sub>r</sub></em>). En el simulador se modela la corona fija (<em>ω<sub>r</sub></em> = 0).`,
        historical_context: `Presente en el mecanismo helenístico de Anticitera (ca. 150 a.C.) para modelar la anomalía lunar y utilizado por James Watt en 1781 como alternativa cinemática al cigüeñal patentado por Pickard.`,
        industrial_uses: [
            "Transmisiones automáticas vehiculares y divisores de potencia híbridos.",
            "Multiplicadoras de aerogeneradores y reductores navales.",
            "Reductores coaxiales en articulaciones de robots industriales.",
            "Mandos finales de tracción en maquinaria vial y minera."
        ]
    },

    "peaucellier": {
        id: "peaucellier",
        name: "Inversor de Peaucellier-Lipkin",
        subtitle: "Generación de línea recta matemáticamente exacta mediante pasadores",
        family: "Mecanismos de línea recta",
        dof: 1,
        motion_category: "rot_to_line",
        input_label: "Rotación oscilante",
        output_label: "Traslación rectilínea exacta",
        params: {
            a: { label: "Manivela y base (a)", val: 0.10, min: 0.05, max: 0.20, step: 0.01, unit: "m" },
            b: { label: "Brazos largos (b)", val: 0.28, min: 0.15, max: 0.45, step: 0.01, unit: "m" },
            c: { label: "Lado del rombo (c)", val: 0.14, min: 0.05, max: 0.22, step: 0.01, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <mo>‖</mo><mi mathvariant="bold">P</mi><mo>−</mo><mi mathvariant="bold">O</mi><mo>‖</mo>
                <mo>·</mo>
                <mo>‖</mo><mi mathvariant="bold">A</mi><mo>−</mo><mi mathvariant="bold">O</mi><mo>‖</mo>
                <mo>=</mo>
                <msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><msup><mi>c</mi><mn>2</mn></msup>
                <mo>=</mo><msup><mi>k</mi><mn>2</mn></msup>
            </math>`,
        velocity_html: `
            <math display="block">
                <msub><mi>x</mi><mi>P</mi></msub>
                <mo>=</mo>
                <mfrac><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><msup><mi>c</mi><mn>2</mn></msup></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac>
                <mo>=</mo><mtext>constante</mtext>
            </math>`,
        description: `Utiliza la transformación geométrica de inversión circular en el plano mediante un rombo articulado de lado <em>c</em> y dos brazos largos <em>b</em> anclados al polo <em>O</em>. Como el punto <em>A</em> recorre una circunferencia que pasa por <em>O</em>, su inverso <em>P</em> describe una <strong>recta matemáticamente exacta</strong> empleando únicamente pares de revolución (sin guías prismáticas).`,
        historical_context: `Concebido por el oficial francés Charles-Nicolas Peaucellier en 1864 y redescubierto de forma independiente por Yom Tov Lipkin en 1870, resolviendo un problema abierto desde el siglo XVIII.`,
        industrial_uses: [
            "Guías lineales articuladas sin correderas deslizantes.",
            "Bancadas ópticas e instrumentos de metrología de baja fricción.",
            "Mecanismos históricos de guiado de vástagos en máquinas de vapor y bombas."
        ]
    },

    "chebyshev": {
        id: "chebyshev",
        name: "Línea recta de Chebyshev",
        subtitle: "Aproximación rectilínea minimax en cuatro barras cruzado",
        family: "Mecanismos de línea recta",
        dof: 1,
        motion_category: "rot_to_line",
        input_label: "Rotación continua",
        output_label: "Traslación rectilínea aproximada",
        params: {
            a: { label: "Factor de escala (a)", val: 0.10, min: 0.04, max: 0.25, step: 0.01, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>r</mi><mn>1</mn></msub><mo>=</mo><mn>2</mn><mi>a</mi><mo>,</mo><mspace width="0.8em"/>
                <msub><mi>r</mi><mn>2</mn></msub><mo>=</mo><mi>a</mi><mo>,</mo><mspace width="0.8em"/>
                <msub><mi>r</mi><mn>3</mn></msub><mo>=</mo><msub><mi>r</mi><mn>4</mn></msub><mo>=</mo><mn>2.5</mn><mi>a</mi><mo>,</mo><mspace width="0.8em"/>
                <mi>c</mi><mi>p</mi><mo>=</mo><mn>1.25</mn><mi>a</mi>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>max</mi><mo>|</mo><mi>y</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>−</mo><mn>1.5</mn><mi>a</mi><mo>|</mo>
                <mo>≤</mo><mn>0.0008</mn><mi>a</mi>
                <mspace width="1em"/>
                <mtext>(tramo central útil)</mtext>
            </math>`,
        description: `Eslabonamiento de cuatro barras en configuración cruzada diseñado por Pafnuty Chebyshev para aproximar una recta horizontal con desviación acotada en el tramo central. Con solo 4 eslabones —frente a los 7 móviles del inversor de Peaucellier— consigue un error lateral muy reducido en su zona de trabajo, ilustrando el compromiso entre exactitud teórica y simplicidad constructiva.`,
        historical_context: `Estudiado por Chebyshev hacia 1850 dentro de sus trabajos sobre aproximación uniforme de funciones, que dieron origen a los polinomios que llevan su nombre.`,
        industrial_uses: [
            "Mecanismos de marcha articulada en robots caminantes.",
            "Guiado lateral en suspensiones traseras y plataformas elevadoras.",
            "Manipuladores planos de posicionamiento rectilíneo con bajo número de piezas."
        ]
    },

    "pantograph": {
        id: "pantograph",
        name: "Pantógrafo articulado",
        subtitle: "Copia y escalado homotético de trayectorias en el plano",
        family: "Copia y escalado",
        dof: 2,
        motion_category: "path_to_path",
        input_label: "Trayectoria 2D",
        output_label: "Trayectoria escalada",
        params: {
            L1: { label: "Brazo corto (L₁)", val: 0.20, min: 0.10, max: 0.40, step: 0.02, unit: "m" },
            L2: { label: "Extensión (L₂)", val: 0.40, min: 0.15, max: 0.60, step: 0.02, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <msub><mi mathvariant="bold">r</mi><mtext>out</mtext></msub>
                <mo>=</mo>
                <mi>k</mi><mo>·</mo><msub><mi mathvariant="bold">r</mi><mtext>in</mtext></msub>
                <mo>,</mo><mspace width="1em"/>
                <mi>k</mi><mo>=</mo>
                <mfrac><mrow><msub><mi>L</mi><mn>1</mn></msub><mo>+</mo><msub><mi>L</mi><mn>2</mn></msub></mrow><msub><mi>L</mi><mn>1</mn></msub></mfrac>
            </math>`,
        velocity_html: `
            <math display="block">
                <msub><mi mathvariant="bold">v</mi><mtext>out</mtext></msub><mo>=</mo><mi>k</mi><mo>·</mo><msub><mi mathvariant="bold">v</mi><mtext>in</mtext></msub>
                <mo>,</mo><mspace width="1em"/>
                <msub><mi mathvariant="bold">a</mi><mtext>out</mtext></msub><mo>=</mo><mi>k</mi><mo>·</mo><msub><mi mathvariant="bold">a</mi><mtext>in</mtext></msub>
            </math>`,
        description: `Cadena de paralelogramo articulado de dos grados de libertad basada en una homotecia con centro en el polo fijo <em>O</em>. Cualquier curva plana recorrida por el punto de entrada <em>D<sub>in</sub></em> se reproduce exactamente en el punto de salida <em>C<sub>out</sub></em> escalada por el factor constante <em>k</em> = (<em>L</em><sub>1</sub> + <em>L</em><sub>2</sub>) / <em>L</em><sub>1</sub>, conservando ángulos y semejanza geométrica.`,
        historical_context: `Inventado por Christoph Scheiner en 1603 para copiar y escalar planos y grabados. Fue de uso habitual en cartografía, ingeniería y grabado mecánico durante más de tres siglos.`,
        industrial_uses: [
            "Grabadoras mecánicas por pantógrafo para punzones, matrices y placas.",
            "Colectores de corriente ferroviarios en contacto con catenaria.",
            "Brazos articulados balanceados en equipos médicos e industriales.",
            "Fresadoras copiadoras manuales."
        ]
    },

    "cam_follower": {
        id: "cam_follower",
        name: "Leva radial con seguidor",
        subtitle: "Ley de alzada armónica mediante par cinemático superior",
        family: "Contacto superior",
        dof: 1,
        motion_category: "rot_to_rec",
        input_label: "Rotación continua",
        output_label: "Traslación alternativa",
        params: {
            base_radius: { label: "Radio base (Rb)", val: 0.10, min: 0.05, max: 0.20, step: 0.01, unit: "m" },
            lift: { label: "Alzada máxima (h)", val: 0.05, min: 0.01, max: 0.10, step: 0.005, unit: "m" },
            roller_radius: { label: "Radio del rodillo (Rr)", val: 0.02, min: 0.01, max: 0.05, step: 0.005, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <mi>r</mi><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo><msub><mi>R</mi><mi>b</mi></msub><mo>+</mo><msub><mi>R</mi><mi>r</mi></msub><mo>+</mo><mi>s</mi><mo>(</mo><mi>θ</mi><mo>)</mo>
                <mo>,</mo><mspace width="1em"/>
                <mi>s</mi><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo>
                <mfrac><mi>h</mi><mn>2</mn></mfrac><mo>(</mo><mn>1</mn><mo>−</mo><mi>cos</mi><mi>θ</mi><mo>)</mo>
            </math>`,
        velocity_html: `
            <math display="block">
                <mi>tan</mi><mi>φ</mi>
                <mo>=</mo>
                <mfrac><mn>1</mn><mi>r</mi></mfrac>
                <mfrac><mrow><mi>d</mi><mi>r</mi></mrow><mrow><mi>d</mi><mi>θ</mi></mrow></mfrac>
                <mspace width="1em"/>
                <mtext>(criterio usual: </mtext><mo>|</mo><mi>φ</mi><mo>|</mo><mo>≤</mo><mn>30</mn><mo>°</mo><mtext>)</mtext>
            </math>`,
        description: `Permite prescribir directamente una ley de desplazamiento <em>s</em>(<em>θ</em>) arbitraria, incluyendo pausas (<em>dwells</em>) y perfiles cicloidales o polinómicos que controlan la aceleración y el tirón (<em>jerk</em>). El ángulo de presión <em>φ</em> entre la normal al perfil y el eje del seguidor debe mantenerse habitualmente por debajo de 30° para evitar acuñamiento en las guías.`,
        historical_context: `Empleadas desde la Edad Media en martinetes hidráulicos y autómatas, su análisis matemático moderno se consolidó en el siglo XX con el diseño de árboles de levas de alta velocidad.`,
        industrial_uses: [
            "Árboles de levas de distribución de válvulas en motores alternativos.",
            "Tornos automáticos mecánicos monohusillo.",
            "Máquinas textiles, envasadoras y alimentadores sincronizados.",
            "Bombas mecánicas de inyección y dosificación."
        ]
    },

    "ratchet": {
        id: "ratchet",
        name: "Trinquete y uñeta",
        subtitle: "Avance angular discreto con retención unidireccional",
        family: "Mecanismos intermitentes",
        dof: 1,
        motion_category: "rot_to_int",
        input_label: "Rotación oscilante",
        output_label: "Rotación intermitente",
        params: {
            teeth: { label: "Cantidad de dientes (Z)", val: 12, min: 6, max: 36, step: 1, unit: "dientes" },
            radius: { label: "Radio exterior (R)", val: 0.10, min: 0.05, max: 0.25, step: 0.01, unit: "m" }
        },
        equation_html: `
            <math display="block">
                <mi>Δ</mi><mi>θ</mi>
                <mo>=</mo>
                <mfrac><mrow><mn>2</mn><mi>π</mi></mrow><mi>Z</mi></mfrac>
                <mo>=</mo>
                <mfrac><mrow><mn>360</mn><mo>°</mo></mrow><mi>Z</mi></mfrac>
                <mspace width="1em"/>
                <mtext>(paso angular mínimo)</mtext>
            </math>`,
        velocity_html: `
            <math display="block">
                <msub><mi>θ</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub>
                <mo>=</mo>
                <msub><mi>θ</mi><mi>k</mi></msub><mo>+</mo><mi>Δ</mi><mi>θ</mi>
                <mspace width="1em"/>
                <mtext>(avance unidireccional bloqueado)</mtext>
            </math>`,
        description: `Combina una rueda con dientes asimétricos (diente de sierra) y una uñeta articulada. En la carrera directa, la uñeta empuja el flanco recto y produce un avance angular discreto; en el retroceso, desliza sobre el flanco inclinado mientras el trinquete de retención impide el giro inverso bajo carga.`,
        historical_context: `Utilizado desde la antigüedad en cabrestantes, gatos de izaje y maquinaria de elevación, y como base estructural de los escapes mecánicos en relojería.`,
        industrial_uses: [
            "Llaves crique y herramientas manuales de apriete.",
            "Cabrestantes, malacates y guinches de retención mecánica.",
            "Frenos de estacionamiento y tensores mecánicos.",
            "Alimentadores paso a paso en máquinas de manufactura."
        ]
    }
};

export const MOTION_TRANSFORM_MATRIX = [
    {
        input: "Rotación continua",
        output: "Traslación alternativa",
        mechanisms: ["slider_crank", "scotch_yoke", "cam_follower"],
        note: "La biela-manivela introduce armónicos secundarios; el yugo escocés entrega armónico simple puro; la leva permite programar perfiles con reposo."
    },
    {
        input: "Rotación continua",
        output: "Rotación oscilante",
        mechanisms: ["four_bar"],
        note: "La inversión manivela-balancín (Grashof) transforma giro completo en oscilación acotada con ángulo de transmisión verificable."
    },
    {
        input: "Rotación continua / oscilante",
        output: "Rotación intermitente",
        mechanisms: ["geneva", "ratchet"],
        note: "La cruz de Malta indexa con entrada tangencial y bloqueo por collarín; el trinquete avanza paso a paso con retención unidireccional."
    },
    {
        input: "Rotación continua",
        output: "Rotación continua (otra relación)",
        mechanisms: ["gears", "planetary"],
        note: "El par recto invierte el sentido con ejes paralelos; el tren epicicloidal entrega relaciones elevadas en disposición coaxial."
    },
    {
        input: "Rotación continua / oscilante",
        output: "Traslación rectilínea",
        mechanisms: ["peaucellier", "chebyshev"],
        note: "Peaucellier-Lipkin genera una recta exacta mediante inversión circular; Chebyshev logra una aproximación minimax con menos eslabones."
    },
    {
        input: "Trayectoria 2D arbitraria",
        output: "Trayectoria homotética escalada",
        mechanisms: ["pantograph"],
        note: "Reproduce cualquier curva plana multiplicada por un factor geométrico constante preservando semejanza."
    }
];

export const MOTION_FILTERS_EN = [
    { id: "all", label: "All motions (11)" },
    { id: "rot_to_rec", label: "Continuous rotation → Reciprocating translation" },
    { id: "rot_to_osc", label: "Continuous rotation → Oscillating rotation" },
    { id: "rot_to_int", label: "Rotation → Intermittent rotation" },
    { id: "rot_to_rot", label: "Continuous rotation → Continuous rotation" },
    { id: "rot_to_line", label: "Rotation → Straight line" },
    { id: "path_to_path", label: "2D path → Scaled path" }
];

const MECHANISM_CATALOG_EN_OVERRIDES = {
    "slider_crank": {
        name: "Slider-crank",
        subtitle: "Conversion of continuous rotation into reciprocating translation",
        family: "Planar linkages",
        input_label: "Continuous rotation",
        output_label: "Reciprocating translation",
        param_labels: {
            crank: { label: "Crank radius (R)" },
            rod: { label: "Connecting rod length (L)" },
            offset: { label: "Offset (E)" }
        },
        velocity_html: `
            <math display="block">
                <msub><mover><mi>x</mi><mo>˙</mo></mover><mi>B</mi></msub><mo>(</mo><mi>θ</mi><mo>)</mo>
                <mo>=</mo>
                <mo>−</mo><mi>R</mi><mi>ω</mi>
                <mrow>
                    <mo>(</mo>
                    <mi>sin</mi><mi>θ</mi>
                    <mo>+</mo>
                    <mfrac>
                        <mrow><mi>R</mi><mi>sin</mi><mo>(</mo><mn>2</mn><mi>θ</mi><mo>)</mo></mrow>
                        <mrow><mn>2</mn><msqrt><msup><mi>L</mi><mn>2</mn></msup><mo>−</mo><msup><mi>R</mi><mn>2</mn></msup><msup><mi>sin</mi><mn>2</mn></msup><mi>θ</mi></msqrt></mrow>
                    </mfrac>
                    <mo>)</mo>
                </mrow>
                <mspace width="1em"/>
                <mtext>(for </mtext><mi>E</mi><mo>=</mo><mn>0</mn><mtext>)</mtext>
            </math>`,
        description: `Converts continuous rotation of a crank into reciprocating straight-line translation of a slider. Because of the finite connecting rod length <em>L</em>, the motion law is not pure simple harmonic: even harmonics appear in the acceleration (secondary inertia forces) that govern dynamic balancing in engines and compressors. Full rotation is feasible only when <em>L</em> ≥ <em>R</em> + |<em>E</em>|.`,
        historical_context: `The earliest archaeological evidence with hydraulic drive comes from the Roman sawmill at Hierapolis (3rd century AD). It was documented in technical detail by Al-Jazari in 1206 and widely adopted in 18th-century steam engines and modern reciprocating engines.`,
        industrial_uses: [
            "Reciprocating internal combustion engines (Otto and Diesel cycles).",
            "Reciprocating air compressors and piston pumps.",
            "Mechanical eccentric stamping and forging presses.",
            "Industrial sewing machines and reciprocating saw drives."
        ]
    },

    "four_bar": {
        name: "Four-bar linkage (4R)",
        subtitle: "Closed single-DOF articulated planar linkage",
        family: "Planar linkages",
        input_label: "Continuous rotation",
        output_label: "Oscillating rotation",
        param_labels: {
            ground: { label: "Fixed ground link (r₁)" },
            crank: { label: "Input crank (r₂)" },
            coupler: { label: "Coupler link (r₃)" },
            rocker: { label: "Output rocker (r₄)" },
            cp_length: { label: "Distance to coupler point P" },
            cp_angle: { label: "Coupler point offset angle P" }
        },
        description: `Has mobility <em>M</em> = 3(4 − 1) − 2(4) = 1. Grashof's law determines whether any link can rotate a full 360° continuously: when <em>s</em> + <em>l</em> ≤ <em>p</em> + <em>q</em>, the shortest link can perform full revolutions. The transmission angle <em>μ</em> between coupler and rocker measures the effective force component; in engineering practice it is usually kept between 45° and 135°.`,
        historical_context: `Formalized by Franz Reuleaux (1876) as the elementary unit of closed kinematic chains and treated analytically by Ferdinand Freudenstein (1955) in algebraic linkage synthesis.`,
        industrial_uses: [
            "Independent double-wishbone vehicle suspensions.",
            "Beam pumping units (pumpjacks) in oil extraction.",
            "Windshield wipers and articulated hatches.",
            "Loader bucket linkages, excavators, and toggle presses."
        ]
    },

    "scotch_yoke": {
        name: "Scotch yoke",
        subtitle: "Conversion to pure simple harmonic motion without secondary harmonics",
        family: "Slider and slot",
        input_label: "Continuous rotation",
        output_label: "Reciprocating translation",
        param_labels: {
            crank: { label: "Crank radius (R)" }
        },
        velocity_html: `
            <math display="block">
                <mi>a</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mo>−</mo><mi>R</mi><msup><mi>ω</mi><mn>2</mn></msup><mi>cos</mi><mo>(</mo><mi>ω</mi><mi>t</mi><mo>)</mo>
                <mspace width="1em"/>
                <mtext>(harmonic distortion THD = 0%)</mtext>
            </math>`,
        description: `Orthogonally projects a rotating crank pin onto a straight slot perpendicular to the output axis. Unlike the slider-crank, displacement, velocity, and acceleration are pure sinusoids free of higher harmonics. The mechanical trade-off is sliding contact in the slot under direct side loads and accelerated wear.`,
        historical_context: `Widely used in 19th-century British steam pumps and marine machinery; still standard in quarter-turn valve actuators and sinusoidal test rigs.`,
        industrial_uses: [
            "Pneumatic and hydraulic actuators for ball and butterfly valves.",
            "Fatigue test rigs and accelerometer calibration shakers.",
            "Compact hermetic compressors.",
            "Short-stroke reciprocating saws."
        ]
    },

    "geneva": {
        name: "Geneva drive (Maltese cross)",
        subtitle: "Intermittent angular indexing with mechanical dwell lock",
        family: "Intermittent mechanisms",
        input_label: "Continuous rotation",
        output_label: "Intermittent rotation",
        param_labels: {
            n_slots: { label: "Number of slots (N)", unit: "slots" },
            center_distance: { label: "Center distance (C)" }
        },
        velocity_html: `
            <math display="block">
                <mi>tan</mi><mi>β</mi><mo>(</mo><msub><mi>θ</mi><mn>2</mn></msub><mo>)</mo>
                <mo>=</mo>
                <mfrac>
                    <mrow><mo>−</mo><msub><mi>R</mi><mn>2</mn></msub><mi>sin</mi><msub><mi>θ</mi><mn>2</mn></msub></mrow>
                    <mrow><mi>C</mi><mo>−</mo><msub><mi>R</mi><mn>2</mn></msub><mi>cos</mi><msub><mi>θ</mi><mn>2</mn></msub></mrow>
                </mfrac>
                <mspace width="1em"/>
                <mtext>for </mtext>
                <mo>|</mo><msub><mi>θ</mi><mn>2</mn></msub><mo>|</mo><mo>≤</mo>
                <mfrac><mi>π</mi><mn>2</mn></mfrac><mo>−</mo><mfrac><mi>π</mi><mi>N</mi></mfrac>
            </math>`,
        description: `Transforms continuous rotation into discrete angular steps separated by a dwell period. The drive pin enters and leaves each slot tangentially, giving zero initial angular velocity and reducing engagement shock; during dwell, a locking disc immobilizes the driven wheel.`,
        historical_context: `Originated in 17th-century Geneva watchmaking as a mainspring overwinding stop; later used extensively for intermittent film transport in 35 mm cinema projectors.`,
        industrial_uses: [
            "Rotary indexing tables in assembly lines and transfer machines.",
            "Mechanical 35 mm and 70 mm film projectors.",
            "Filling, labeling, and dosing packaging machines.",
            "Tool changers in machining centers."
        ]
    },

    "gears": {
        name: "Spur gear pair",
        subtitle: "Toothed transmission with constant angular velocity ratio",
        family: "Gear transmissions",
        input_label: "Continuous rotation",
        output_label: "Continuous rotation",
        param_labels: {
            n1: { label: "Driving gear teeth (n₁)", unit: "teeth" },
            n2: { label: "Driven gear teeth (n₂)", unit: "teeth" },
            module: { label: "Standard module (m)" }
        },
        description: `Satisfies the fundamental law of gearing: the common normal at the contact point always passes through the fixed pitch point <em>P</em>, keeping the angular velocity ratio constant. Involute tooth profiles tolerate small variations in center distance <em>a</em> without degrading the transmission ratio.`,
        historical_context: `Involute tooth geometry was formulated by Leonhard Euler in the 1760s and systematized for industrial practice by Robert Willis in the 19th century.`,
        industrial_uses: [
            "Parallel-shaft speed reducers.",
            "Feed gearboxes and headstocks of lathes and milling machines.",
            "External-gear hydraulic pumps.",
            "Timing trains and shaft synchronization drives."
        ]
    },

    "planetary": {
        name: "Planetary (epicyclic) gear train",
        subtitle: "Coaxial transmission governed by Willis's equation",
        family: "Gear transmissions",
        input_label: "Continuous rotation",
        output_label: "Continuous rotation",
        param_labels: {
            n_sun: { label: "Sun gear teeth (Zs)", unit: "teeth" },
            n_planet: { label: "Planet gear teeth (Zp)", unit: "teeth" },
            n_ring: { label: "Ring gear teeth (Zr)", unit: "teeth" },
            module: { label: "Module (m)" }
        },
        equation_html: `
            <math display="block">
                <msub><mi>Z</mi><mi>r</mi></msub><mo>=</mo><msub><mi>Z</mi><mi>s</mi></msub><mo>+</mo><mn>2</mn><msub><mi>Z</mi><mi>p</mi></msub>
                <mspace width="1em"/>
                <mtext>(coaxial mesh condition)</mtext>
            </math>`,
        velocity_html: `
            <math display="block">
                <mfrac>
                    <mrow><msub><mi>ω</mi><mi>s</mi></msub><mo>−</mo><msub><mi>ω</mi><mi>c</mi></msub></mrow>
                    <mrow><msub><mi>ω</mi><mi>r</mi></msub><mo>−</mo><msub><mi>ω</mi><mi>c</mi></msub></mrow>
                </mfrac>
                <mo>=</mo>
                <mo>−</mo><mfrac><msub><mi>Z</mi><mi>r</mi></msub><msub><mi>Z</mi><mi>s</mi></msub></mfrac>
                <mspace width="1em"/>
                <mo>⇒</mo>
                <mspace width="1em"/>
                <mfrac><msub><mi>ω</mi><mi>s</mi></msub><msub><mi>ω</mi><mi>c</mi></msub></mfrac>
                <mo>=</mo>
                <mn>1</mn><mo>+</mo><mfrac><msub><mi>Z</mi><mi>r</mi></msub><msub><mi>Z</mi><mi>s</mi></msub></mfrac>
                <mspace width="0.6em"/>
                <mtext>(with </mtext><msub><mi>ω</mi><mi>r</mi></msub><mo>=</mo><mn>0</mn><mtext>)</mtext>
            </math>`,
        description: `Shares torque across multiple planet gears arranged symmetrically around the central axis, achieving high reduction ratios in a compact coaxial package. Willis's relation links the angular velocities of sun (<em>ω<sub>s</sub></em>), carrier (<em>ω<sub>c</sub></em>), and ring (<em>ω<sub>r</sub></em>). The simulator models a fixed ring gear (<em>ω<sub>r</sub></em> = 0).`,
        historical_context: `Present in the Hellenistic Antikythera mechanism (ca. 150 BC) to model the lunar anomaly and used by James Watt in 1781 as a kinematic alternative to Pickard's patented crank.`,
        industrial_uses: [
            "Automatic automotive transmissions and hybrid power-split units.",
            "Wind-turbine gearboxes and marine reduction drives.",
            "Coaxial reducers in industrial robot joints.",
            "Final wheel drives in earthmoving and mining machinery."
        ]
    },

    "peaucellier": {
        name: "Peaucellier-Lipkin inversor",
        subtitle: "Mathematically exact straight-line generation using pin joints only",
        family: "Straight-line mechanisms",
        input_label: "Oscillating rotation",
        output_label: "Exact straight-line translation",
        param_labels: {
            a: { label: "Crank and base (a)" },
            b: { label: "Long arms (b)" },
            c: { label: "Rhombus side (c)" }
        },
        velocity_html: `
            <math display="block">
                <msub><mi>x</mi><mi>P</mi></msub>
                <mo>=</mo>
                <mfrac><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><msup><mi>c</mi><mn>2</mn></msup></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac>
                <mo>=</mo><mtext>constant</mtext>
            </math>`,
        description: `Applies planar circular inversion through an articulated rhombus of side <em>c</em> and two long arms <em>b</em> pivoted at the fixed pole <em>O</em>. Since point <em>A</em> traces a circle passing through <em>O</em>, its inverse point <em>P</em> describes a <strong>mathematically exact straight line</strong> using only revolute joints (no prismatic guides).`,
        historical_context: `Devised by French officer Charles-Nicolas Peaucellier in 1864 and independently rediscovered by Yom Tov Lipkin in 1870, settling a problem open since the 18th century.`,
        industrial_uses: [
            "Articulated linear guides without sliding ways.",
            "Low-friction optical benches and metrology instruments.",
            "Historical piston-rod guidance mechanisms in steam engines and pumps."
        ]
    },

    "chebyshev": {
        name: "Chebyshev straight-line linkage",
        subtitle: "Minimax straight-line approximation via crossed four-bar linkage",
        family: "Straight-line mechanisms",
        input_label: "Continuous rotation",
        output_label: "Approximate straight-line translation",
        param_labels: {
            a: { label: "Scale factor (a)" }
        },
        velocity_html: `
            <math display="block">
                <mi>max</mi><mo>|</mo><mi>y</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>−</mo><mn>1.5</mn><mi>a</mi><mo>|</mo>
                <mo>≤</mo><mn>0.0008</mn><mi>a</mi>
                <mspace width="1em"/>
                <mtext>(useful central stroke)</mtext>
            </math>`,
        description: `Crossed four-bar linkage designed by Pafnuty Chebyshev to approximate a horizontal straight line with bounded deviation across its central stroke. With only 4 links—compared to 7 moving links in the Peaucellier inversor—it achieves minimal lateral error over its working range, illustrating the trade-off between exact geometry and mechanical simplicity.`,
        historical_context: `Studied by Chebyshev around 1850 as part of his work on uniform function approximation, which gave rise to Chebyshev polynomials.`,
        industrial_uses: [
            "Articulated leg linkages in walking robots.",
            "Lateral guidance in rear suspensions and lifting platforms.",
            "Low-part-count planar straight-line manipulators."
        ]
    },

    "pantograph": {
        name: "Articulated pantograph",
        subtitle: "Homothetic copying and scaling of planar trajectories",
        family: "Copying and scaling",
        input_label: "2D path",
        output_label: "Scaled path",
        param_labels: {
            L1: { label: "Short arm (L₁)" },
            L2: { label: "Extension (L₂)" }
        },
        description: `Two-DOF articulated parallelogram chain based on a homothety centered at fixed pole <em>O</em>. Any planar curve traced by input point <em>D<sub>in</sub></em> is reproduced exactly at output point <em>C<sub>out</sub></em> scaled by the constant factor <em>k</em> = (<em>L</em><sub>1</sub> + <em>L</em><sub>2</sub>) / <em>L</em><sub>1</sub>, preserving angles and geometric similarity.`,
        historical_context: `Invented by Christoph Scheiner in 1603 for copying and scaling drawings and engravings. Used extensively in cartography, engineering drafting, and mechanical engraving for over three centuries.`,
        industrial_uses: [
            "Mechanical pantograph engravers for punches, dies, and nameplates.",
            "Railway current collectors contacting overhead catenary lines.",
            "Counterbalanced articulated arms in medical and industrial equipment.",
            "Manual copy-milling machines."
        ]
    },

    "cam_follower": {
        name: "Radial cam with roller follower",
        subtitle: "Harmonic lift law via higher kinematic pair",
        family: "Higher-pair contact",
        input_label: "Continuous rotation",
        output_label: "Reciprocating translation",
        param_labels: {
            base_radius: { label: "Base radius (Rb)" },
            lift: { label: "Maximum lift (h)" },
            roller_radius: { label: "Roller radius (Rr)" }
        },
        velocity_html: `
            <math display="block">
                <mi>tan</mi><mi>φ</mi>
                <mo>=</mo>
                <mfrac><mn>1</mn><mi>r</mi></mfrac>
                <mfrac><mrow><mi>d</mi><mi>r</mi></mrow><mrow><mi>d</mi><mi>θ</mi></mrow></mfrac>
                <mspace width="1em"/>
                <mtext>(standard criterion: </mtext><mo>|</mo><mi>φ</mi><mo>|</mo><mo>≤</mo><mn>30</mn><mo>°</mo><mtext>)</mtext>
            </math>`,
        description: `Allows prescribing an arbitrary displacement law <em>s</em>(<em>θ</em>), including dwells and cycloidal or polynomial profiles controlling acceleration and jerk. The pressure angle <em>φ</em> between the profile normal and the follower axis is normally kept below 30° to prevent jamming in the follower guides.`,
        historical_context: `Used since the Middle Ages in water-powered trip hammers and automata; modern mathematical cam synthesis matured in the 20th century with high-speed camshaft design.`,
        industrial_uses: [
            "Valve-train camshafts in reciprocating engines.",
            "Single-spindle mechanical automatic screw machines.",
            "Textile looms, packaging machinery, and synchronized feeders.",
            "Mechanical fuel-injection and metering pumps."
        ]
    },

    "ratchet": {
        name: "Ratchet and pawl",
        subtitle: "Discrete angular advance with unidirectional hold",
        family: "Intermittent mechanisms",
        input_label: "Oscillating rotation",
        output_label: "Intermittent rotation",
        param_labels: {
            teeth: { label: "Number of teeth (Z)", unit: "teeth" },
            radius: { label: "Outer radius (R)" }
        },
        equation_html: `
            <math display="block">
                <mi>Δ</mi><mi>θ</mi>
                <mo>=</mo>
                <mfrac><mrow><mn>2</mn><mi>π</mi></mrow><mi>Z</mi></mfrac>
                <mo>=</mo>
                <mfrac><mrow><mn>360</mn><mo>°</mo></mrow><mi>Z</mi></mfrac>
                <mspace width="1em"/>
                <mtext>(minimum angular step)</mtext>
            </math>`,
        velocity_html: `
            <math display="block">
                <msub><mi>θ</mi><mrow><mi>k</mi><mo>+</mo><mn>1</mn></mrow></msub>
                <mo>=</mo>
                <msub><mi>θ</mi><mi>k</mi></msub><mo>+</mo><mi>Δ</mi><mi>θ</mi>
                <mspace width="1em"/>
                <mtext>(locked unidirectional advance)</mtext>
            </math>`,
        description: `Combines an asymmetric sawtooth wheel with a pivoted pawl. On the forward stroke, the pawl drives the steep tooth flank for discrete angular advance; on the return stroke, it rides over the inclined flank while the retaining pawl blocks reverse rotation under load.`,
        historical_context: `Used since antiquity in capstans, hoisting jacks, and lifting gear, and as a structural precursor to mechanical clock escapements.`,
        industrial_uses: [
            "Ratchet wrenches and manual tightening tools.",
            "Capstans, winches, and mechanical holding hoists.",
            "Parking brakes and mechanical tensioners.",
            "Step-by-step feed mechanisms in manufacturing equipment."
        ]
    }
};

export const MECHANISM_CATALOG_EN = Object.fromEntries(
    Object.entries(MECHANISM_CATALOG).map(([id, base]) => {
        const ov = MECHANISM_CATALOG_EN_OVERRIDES[id] || {};
        const params = Object.fromEntries(
            Object.entries(base.params).map(([k, p]) => {
                const pov = (ov.param_labels && ov.param_labels[k]) || {};
                return [k, { ...p, ...pov }];
            })
        );
        const { param_labels, ...restOv } = ov;
        return [id, { ...base, ...restOv, params }];
    })
);

export const MOTION_TRANSFORM_MATRIX_EN = [
    {
        input: "Continuous rotation",
        output: "Reciprocating translation",
        mechanisms: ["slider_crank", "scotch_yoke", "cam_follower"],
        note: "Slider-crank introduces secondary harmonics; Scotch yoke delivers pure simple harmonic motion; radial cams allow arbitrary profiles with dwells."
    },
    {
        input: "Continuous rotation",
        output: "Oscillating rotation",
        mechanisms: ["four_bar"],
        note: "The Grashof crank-rocker inversion converts full rotation into bounded oscillation with a verifiable transmission angle."
    },
    {
        input: "Continuous / oscillating rotation",
        output: "Intermittent rotation",
        mechanisms: ["geneva", "ratchet"],
        note: "Geneva drives index with tangential pin entry and dwell locking; ratchet mechanisms advance step by step with unidirectional retention."
    },
    {
        input: "Continuous rotation",
        output: "Continuous rotation (different ratio)",
        mechanisms: ["gears", "planetary"],
        note: "Spur gear pairs reverse direction on parallel shafts; planetary trains achieve high reduction ratios in a coaxial layout."
    },
    {
        input: "Continuous / oscillating rotation",
        output: "Straight-line translation",
        mechanisms: ["peaucellier", "chebyshev"],
        note: "Peaucellier-Lipkin generates an exact straight line by circular inversion; Chebyshev provides a minimax approximation with fewer links."
    },
    {
        input: "Arbitrary 2D trajectory",
        output: "Scaled homothetic trajectory",
        mechanisms: ["pantograph"],
        note: "Reproduces any planar curve multiplied by a constant geometric scale factor while preserving similarity."
    }
];

export function getMotionFilters(lang = "es") {
    return lang === "en" ? MOTION_FILTERS_EN : MOTION_FILTERS;
}

export function getMechanismCatalog(lang = "es") {
    return lang === "en" ? MECHANISM_CATALOG_EN : MECHANISM_CATALOG;
}

export function getMotionTransformMatrix(lang = "es") {
    return lang === "en" ? MOTION_TRANSFORM_MATRIX_EN : MOTION_TRANSFORM_MATRIX;
}

