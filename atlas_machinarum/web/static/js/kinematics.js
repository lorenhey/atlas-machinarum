/**
 * ATLAS MACHINARUM — Motor Cinemático Analítico / Analytical Kinematics Engine
 * Resolución analítica en plano 2D (unidades SI: m, rad, rad/s).
 * Planar 2D analytical solving (SI units: m, rad, rad/s).
 * Dominio público / Public domain (CC0 1.0 Universal).
 */

export class KinematicsEngine {
    static TWO_PI = 2 * Math.PI;

    /**
     * Biela-Manivela / Slider-Crank Mechanism
     */
    static solveSliderCrank(params, theta, lang = 'es') {
        const isEn = lang === 'en';
        const { crank: R, rod: L, offset: E = 0.0 } = params;
        const Ax = R * Math.cos(theta);
        const Ay = R * Math.sin(theta);

        const deltaY = E - Ay;
        if (Math.abs(deltaY) > L) {
            throw new Error(
                isEn
                    ? `Geometric incompatibility: L (${L.toFixed(3)} m) < |E − Ay| (${Math.abs(deltaY).toFixed(4)} m)`
                    : `Incompatibilidad geométrica: L (${L.toFixed(3)} m) < |E − Ay| (${Math.abs(deltaY).toFixed(4)} m)`
            );
        }

        const deltaX = Math.sqrt(Math.max(0, L * L - deltaY * deltaY));
        const Bx = Ax + deltaX;
        const By = E;

        // Velocidad analítica de la corredera / Analytical slider velocity (omega = 1 rad/s)
        const dDeltaY_dTheta = -R * Math.cos(theta);
        const vx = deltaX < 1e-6
            ? 0
            : -R * Math.sin(theta) - (deltaY * dDeltaY_dTheta) / deltaX;

        // Ángulo de la biela / Connecting rod angle (phi)
        const phi = Math.asin(Math.max(-1, Math.min(1, (Ay - E) / L)));

        const fullRot = L >= (R + Math.abs(E));
        return {
            input: theta,
            points: {
                O: [0, 0],
                A: [Ax, Ay],
                B: [Bx, By]
            },
            vectors: {
                vB: [vx, 0]
            },
            metrics: {
                stroke_pos: Bx,
                rod_angle_deg: (phi * 180 / Math.PI),
                slider_velocity: vx,
                grashof: fullRot
                    ? (isEn ? "Full rotation feasible" : "Rotación completa admisible")
                    : (isEn ? "Limited oscillation" : "Oscilación limitada")
            }
        };
    }

    /**
     * Eslabonamiento de Cuatro Barras / Four-Bar Linkage
     */
    static solveFourBar(params, theta2, assemblyMode = 1, lang = 'es') {
        const isEn = lang === 'en';
        const { ground: r1, crank: r2, coupler: r3, rocker: r4, cp_length = 0.0, cp_angle = 0.0 } = params;
        const O2 = [0, 0];
        const O4 = [r1, 0];

        const Ax = r2 * Math.cos(theta2);
        const Ay = r2 * Math.sin(theta2);

        const Dx = r1 - Ax;
        const Dy = -Ay;
        const D2 = Dx * Dx + Dy * Dy;
        const D = Math.sqrt(D2);

        if (D > r3 + r4 || D < Math.abs(r3 - r4)) {
            throw new Error(
                isEn
                    ? `Loop does not close at θ₂ = ${(theta2 * 180 / Math.PI).toFixed(1)}° (D = ${D.toFixed(3)} m)`
                    : `El lazo no cierra en θ₂ = ${(theta2 * 180 / Math.PI).toFixed(1)}° (D = ${D.toFixed(3)} m)`
            );
        }

        const cosAlpha = Math.max(-1, Math.min(1, (r3 * r3 + D2 - r4 * r4) / (2 * r3 * D)));
        const alpha = Math.acos(cosAlpha);
        const gamma = Math.atan2(Dy, Dx);

        const theta3 = gamma - assemblyMode * alpha;

        const Bx = Ax + r3 * Math.cos(theta3);
        const By = Ay + r3 * Math.sin(theta3);

        const cosMu = Math.max(-1, Math.min(1, (r3 * r3 + r4 * r4 - D2) / (2 * r3 * r4)));
        const mu = Math.acos(cosMu);

        const thetaP = theta3 + cp_angle;
        const Px = Ax + cp_length * Math.cos(thetaP);
        const Py = Ay + cp_length * Math.sin(thetaP);

        const omega2 = 1.0;
        const vAx = -r2 * omega2 * Math.sin(theta2);
        const vAy = r2 * omega2 * Math.cos(theta2);

        const lengths = [
            { id: 'ground', val: r1 },
            { id: 'crank', val: r2 },
            { id: 'coupler', val: r3 },
            { id: 'rocker', val: r4 }
        ].sort((a, b) => a.val - b.val);

        const s = lengths[0];
        const l = lengths[3];
        const p = lengths[1];
        const q = lengths[2];

        let grashof = "";
        if (s.val + l.val < p.val + q.val - 1e-9) {
            if (s.id === 'crank') grashof = isEn ? "Crank-rocker" : "Manivela-balancín";
            else if (s.id === 'ground') grashof = isEn ? "Double-crank" : "Doble manivela";
            else if (s.id === 'coupler') grashof = isEn ? "Double-rocker (Grashof)" : "Doble balancín (Grashof)";
            else grashof = isEn ? "Rocker-crank" : "Balancín-manivela";
        } else if (Math.abs((s.val + l.val) - (p.val + q.val)) <= 1e-9) {
            grashof = isEn ? "Change-point" : "Punto de cambio";
        } else {
            grashof = isEn ? "Non-Grashof (double-rocker)" : "No-Grashof (doble balancín)";
        }

        const muDeg = mu * 180 / Math.PI;
        const optimalTransmission = muDeg >= 45 && muDeg <= 135;

        return {
            input: theta2,
            points: {
                O2,
                A: [Ax, Ay],
                B: [Bx, By],
                O4,
                P: [Px, Py]
            },
            vectors: {
                vA: [vAx, vAy]
            },
            metrics: {
                transmission_angle_deg: muDeg,
                transmission_quality: optimalTransmission
                    ? (isEn ? "Acceptable (45°–135°)" : "Admisible (45°–135°)")
                    : (isEn ? "Outside optimal range" : "Fuera de rango óptimo"),
                transmission_ok: optimalTransmission,
                grashof_type: grashof,
                coupler_angle_deg: (theta3 * 180 / Math.PI)
            }
        };
    }

    /**
     * Yugo Escocés / Scotch Yoke Mechanism
     */
    static solveScotchYoke(params, theta, lang = 'es') {
        const isEn = lang === 'en';
        const { crank: R } = params;
        const Ax = R * Math.cos(theta);
        const Ay = R * Math.sin(theta);

        const Yx = Ax;
        const Yy = 0;

        const vx = -R * Math.sin(theta);
        const ax = -R * Math.cos(theta);

        return {
            input: theta,
            points: {
                O: [0, 0],
                A: [Ax, Ay],
                YokeCenter: [Yx, Yy],
                YokeTop: [Yx, R * 1.5],
                YokeBottom: [Yx, -R * 1.5],
                SliderPin: [Ax, Ay]
            },
            vectors: {
                vYoke: [vx, 0]
            },
            metrics: {
                displacement: Yx,
                velocity: vx,
                acceleration: ax,
                harmonic_purity: isEn ? "Pure simple harmonic (THD 0%)" : "Armónico simple puro (THD 0 %)"
            }
        };
    }

    /**
     * Cruz de Malta / Geneva Drive
     */
    static solveGeneva(params, theta, lang = 'es') {
        const isEn = lang === 'en';
        const { n_slots: N = 4, center_distance: C = 0.1 } = params;
        const R2 = C * Math.sin(Math.PI / N);
        const R3 = C * Math.cos(Math.PI / N);
        const alpha = Math.PI / 2 - Math.PI / N;

        let thetaNorm = ((((theta + Math.PI) % KinematicsEngine.TWO_PI) + KinematicsEngine.TWO_PI) % KinematicsEngine.TWO_PI) - Math.PI;

        const O2 = [0, 0];
        const O3 = [C, 0];

        const PinX = R2 * Math.cos(thetaNorm);
        const PinY = R2 * Math.sin(thetaNorm);

        const engaged = Math.abs(thetaNorm) <= alpha;
        let beta = 0;

        if (engaged) {
            beta = Math.atan2(-PinY, C - PinX);
        } else {
            beta = Math.sign(thetaNorm || 1) * (Math.PI / N);
        }

        return {
            input: theta,
            points: {
                O2,
                O3,
                Pin: [PinX, PinY]
            },
            vectors: {},
            metrics: {
                engaged: engaged
                    ? (isEn ? "Active indexing" : "Arrastre activo")
                    : (isEn ? "Locked dwell" : "Reposo bloqueado (dwell)"),
                driven_angle_deg: (beta * 180 / Math.PI),
                crank_radius: R2,
                wheel_radius: R3,
                dwell_ratio: `${(((KinematicsEngine.TWO_PI - 2 * alpha) / KinematicsEngine.TWO_PI) * 100).toFixed(1)} %`
            }
        };
    }

    /**
     * Par de Engranajes Rectos / Spur Gear Pair
     */
    static solveGears(params, theta1, lang = 'es') {
        const isEn = lang === 'en';
        const { n1 = 20, n2 = 40, module = 0.002, internal = false } = params;
        const r1 = (module * n1) / 2.0;
        const r2 = (module * n2) / 2.0;
        const C = internal ? (r2 - r1) : (r1 + r2);
        const ratio = internal ? (n1 / n2) : (-n1 / n2);
        const theta2 = theta1 * ratio;

        return {
            input: theta1,
            points: {
                O1: [0, 0],
                O2: [C, 0],
                PitchPoint: [r1, 0]
            },
            vectors: {},
            metrics: {
                gear_ratio: `${Math.abs(n2 / n1).toFixed(2)} : 1`,
                driven_angle_deg: (theta2 * 180 / Math.PI),
                center_distance: C,
                pitch_r1: r1,
                pitch_r2: r2,
                type: internal
                    ? (isEn ? "Internal gear pair" : "Engranaje interno")
                    : (isEn ? "External gear pair" : "Engranaje externo")
            }
        };
    }

    /**
     * Tren Epicicloidal / Planetary Gear Train
     */
    static solvePlanetary(params, thetaSun, lang = 'es') {
        const isEn = lang === 'en';
        const { n_sun = 20, n_planet = 20, n_ring = 60, module = 0.002 } = params;
        const rSun = (n_sun * module) / 2;
        const rPlanet = (n_planet * module) / 2;
        const rRing = (n_ring * module) / 2;
        const rCarrier = rSun + rPlanet;

        // Ecuación de Willis / Willis equation (corona fija / fixed ring: omega_r = 0)
        const ratioCarrier = n_sun / (n_sun + n_ring);
        const thetaCarrier = thetaSun * ratioCarrier;

        const thetaPlanetRel = -(n_sun / n_planet) * (thetaSun - thetaCarrier);
        const thetaPlanet = thetaCarrier + thetaPlanetRel;

        const Px = rCarrier * Math.cos(thetaCarrier);
        const Py = rCarrier * Math.sin(thetaCarrier);

        const meshValid = (n_sun + 2 * n_planet) === n_ring;

        return {
            input: thetaSun,
            points: {
                Center: [0, 0],
                CarrierPin: [Px, Py]
            },
            vectors: {},
            metrics: {
                ratio_carrier: ratioCarrier,
                carrier_angle_deg: (thetaCarrier * 180 / Math.PI),
                planet_spin_deg: (thetaPlanet * 180 / Math.PI),
                reduction: `${(1 / ratioCarrier).toFixed(2)} : 1`,
                mesh_closure: meshValid
                    ? (isEn ? "Exact coaxial mesh" : "Cierre coaxial exacto")
                    : (isEn ? "Mismatch (Zr ≠ Zs + 2Zp)" : "Desajuste (Zr ≠ Zs + 2Zp)"),
                mesh_ok: meshValid,
                sun_radius: rSun,
                planet_radius: rPlanet,
                ring_radius: rRing
            }
        };
    }

    /**
     * Inversor de Peaucellier-Lipkin / Peaucellier-Lipkin Exact Straight-Line Inversor
     */
    static solvePeaucellier(params, theta, lang = 'es') {
        const isEn = lang === 'en';
        const { a = 0.1, b = 0.3, c = 0.1 } = params;
        if (b <= c) {
            throw new Error(
                isEn
                    ? "Long arm b must be strictly greater than rhombus side c."
                    : "El brazo largo b debe ser estrictamente mayor que el lado del rombo c."
            );
        }

        const O = [0, 0];
        const Oprime = [a, 0];

        const Ax = a + a * Math.cos(theta);
        const Ay = a * Math.sin(theta);

        const distOA = Math.sqrt(Ax * Ax + Ay * Ay);
        if (distOA < 1e-4 || distOA > 2 * a + 1e-9) {
            throw new Error(
                isEn
                    ? "Singular configuration: point A converges to fixed pole O (θ ≈ 180°)."
                    : "Configuración singular: el punto A converge al polo fijo O (θ ≈ 180°)."
            );
        }

        const k2 = b * b - c * c;
        const distOP = k2 / distOA;

        const halfDiagAP = (distOP - distOA) / 2;
        if (Math.abs(halfDiagAP) > c) {
            throw new Error(
                isEn
                    ? `Rhombus collapses at θ = ${(theta * 180 / Math.PI).toFixed(1)}° (half-diagonal ${Math.abs(halfDiagAP).toFixed(3)} m > c = ${c.toFixed(3)} m).`
                    : `El rombo se colapsa en θ = ${(theta * 180 / Math.PI).toFixed(1)}° (semidiagonal ${Math.abs(halfDiagAP).toFixed(3)} m > c = ${c.toFixed(3)} m).`
            );
        }

        const ux = Ax / distOA;
        const uy = Ay / distOA;

        const Px = ux * distOP;
        const Py = uy * distOP;

        const midX = ux * (distOA + distOP) / 2;
        const midY = uy * (distOA + distOP) / 2;

        const halfDiagBC = Math.sqrt(Math.max(0, c * c - halfDiagAP * halfDiagAP));

        const Bx = midX - uy * halfDiagBC;
        const By = midY + ux * halfDiagBC;
        const Cx = midX + uy * halfDiagBC;
        const Cy = midY - ux * halfDiagBC;

        return {
            input: theta,
            points: {
                O,
                Oprime,
                A: [Ax, Ay],
                B: [Bx, By],
                C: [Cx, Cy],
                P: [Px, Py]
            },
            vectors: {},
            metrics: {
                line_x: Px,
                theoretical_x: k2 / (2 * a),
                error_straightness: Math.abs(Px - k2 / (2 * a)),
                potency: k2
            }
        };
    }

    /**
     * Eslabonamiento de Línea Recta de Chebyshev / Chebyshev Straight-Line Linkage
     */
    static solveChebyshev(params, theta2, lang = 'es') {
        const isEn = lang === 'en';
        const { a = 0.1 } = params;
        const r1 = 2 * a;
        const r2 = a;
        const r3 = 2.5 * a;
        const r4 = 2.5 * a;
        const cp = 1.25 * a;

        const O2 = [0, 0];
        const O4 = [r1, 0];

        const Ax = r2 * Math.cos(theta2);
        const Ay = r2 * Math.sin(theta2);

        const Dx = r1 - Ax;
        const Dy = -Ay;
        const D2 = Dx * Dx + Dy * Dy;
        const D = Math.sqrt(D2);

        if (D > r3 + r4 || D < Math.abs(r3 - r4)) {
            throw new Error(
                isEn
                    ? "Stroke limit reached in the Chebyshev linkage."
                    : "Límite de carrera alcanzado en el eslabonamiento de Chebyshev."
            );
        }

        const cosAlpha = Math.max(-1, Math.min(1, (r3 * r3 + D2 - r4 * r4) / (2 * r3 * D)));
        const alpha = Math.acos(cosAlpha);
        const gamma = Math.atan2(Dy, Dx);

        const theta3 = gamma + alpha;

        const Bx = Ax + r3 * Math.cos(theta3);
        const By = Ay + r3 * Math.sin(theta3);

        const Px = Ax + cp * Math.cos(theta3);
        const Py = Ay + cp * Math.sin(theta3);

        return {
            input: theta2,
            points: {
                O2,
                A: [Ax, Ay],
                B: [Bx, By],
                O4,
                P: [Px, Py]
            },
            vectors: {},
            metrics: {
                vertical_pos: Py,
                straightness_plane_height: 1.5 * a,
                deviation: Math.abs(Py - 1.5 * a)
            }
        };
    }

    /**
     * Pantógrafo / Pantograph Linkage
     */
    static solvePantograph(params, t) {
        const { L1 = 0.2, L2 = 0.4 } = params;
        const scaleFactor = (L1 + L2) / L1;

        const inputR = 0.08;
        const inX = inputR * (Math.cos(t) + 0.5 * Math.cos(2 * t));
        const inY = inputR * (Math.sin(t) - 0.5 * Math.sin(2 * t));

        const baseOffset = [0.25, 0.15];
        const Din = [baseOffset[0] + inX, baseOffset[1] + inY];

        const O = [0, 0];
        const Cout = [Din[0] * scaleFactor, Din[1] * scaleFactor];

        const A = [Din[0], Din[1]];
        const B = [Cout[0] * (L1 / (L1 + L2)), Cout[1] * (L1 / (L1 + L2))];
        const C = [A[0] + (B[0] - O[0]), A[1] + (B[1] - O[1])];

        return {
            input: t,
            points: {
                O,
                Din,
                Cout,
                A,
                B,
                C
            },
            vectors: {},
            metrics: {
                scale_ratio: `${scaleFactor.toFixed(2)} : 1`,
                input_pos: Din,
                output_pos: Cout
            }
        };
    }

    /**
     * Leva Radial con Seguidor de Rodillo / Radial Cam with Roller Follower
     */
    static solveCamFollower(params, theta) {
        const { base_radius: Rb = 0.1, lift: h = 0.05, roller_radius: Rr = 0.02 } = params;
        const thetaMod = ((theta % KinematicsEngine.TWO_PI) + KinematicsEngine.TWO_PI) % KinematicsEngine.TWO_PI;

        let s = 0;
        let ds_dtheta = 0;
        if (thetaMod <= Math.PI) {
            s = (h / 2) * (1 - Math.cos(thetaMod));
            ds_dtheta = (h / 2) * Math.sin(thetaMod);
        } else {
            s = (h / 2) * (1 + Math.cos(thetaMod - Math.PI));
            ds_dtheta = -(h / 2) * Math.sin(thetaMod - Math.PI);
        }

        const centerDistance = Rb + Rr + s;
        const RollerCenter = [0, centerDistance];
        const ContactPoint = [0, centerDistance - Rr];

        const pressureAngleDeg = Math.atan2(ds_dtheta, centerDistance) * 180 / Math.PI;

        return {
            input: theta,
            points: {
                CamCenter: [0, 0],
                RollerCenter,
                ContactPoint
            },
            vectors: {},
            metrics: {
                lift_mm: s * 1000,
                pressure_angle_deg: pressureAngleDeg,
                roller_height: centerDistance
            }
        };
    }

    /**
     * Trinquete y Uñeta / Ratchet & Pawl Mechanism
     */
    static solveRatchet(params, theta, lang = 'es') {
        const isEn = lang === 'en';
        const { teeth = 12, radius = 0.1 } = params;
        const toothAngle = KinematicsEngine.TWO_PI / teeth;

        const oscAngle = (Math.PI / 6) * Math.sin(theta);
        const leverPivot = [0, 0];
        const leverLength = radius * 1.3;
        const leverEnd = [leverLength * Math.sin(oscAngle), leverLength * Math.cos(oscAngle)];

        const thetaNorm = ((theta % KinematicsEngine.TWO_PI) + KinematicsEngine.TWO_PI) % KinematicsEngine.TWO_PI;
        const advancePhase = thetaNorm <= Math.PI / 2 || thetaNorm >= 1.5 * Math.PI;
        const wheelAngle = Math.max(0, oscAngle);

        return {
            input: theta,
            points: {
                WheelCenter: [0, 0],
                LeverPivot: leverPivot,
                LeverEnd: leverEnd,
                PawlPin: [leverEnd[0] + radius * 0.2 * Math.cos(oscAngle), leverEnd[1] - radius * 0.2 * Math.sin(oscAngle)]
            },
            vectors: {},
            metrics: {
                teeth_count: teeth,
                pitch_angle_deg: toothAngle * 180 / Math.PI,
                wheel_angle_rad: wheelAngle,
                phase: advancePhase
                    ? (isEn ? "Forward drive" : "Empuje directo")
                    : (isEn ? "Free return (locked)" : "Retorno libre (bloqueado)"),
                direction: isEn ? "Unidirectional anti-reverse" : "Unidireccional antirretorno"
            }
        };
    }

    /**
     * Despachador universal / Universal solver dispatcher
     */
    static solve(name, params, inputVal, lang = 'es') {
        switch (name) {
            case 'slider_crank': return this.solveSliderCrank(params, inputVal, lang);
            case 'four_bar': return this.solveFourBar(params, inputVal, 1, lang);
            case 'scotch_yoke': return this.solveScotchYoke(params, inputVal, lang);
            case 'geneva': return this.solveGeneva(params, inputVal, lang);
            case 'gears': return this.solveGears(params, inputVal, lang);
            case 'planetary': return this.solvePlanetary(params, inputVal, lang);
            case 'peaucellier': return this.solvePeaucellier(params, inputVal, lang);
            case 'chebyshev': return this.solveChebyshev(params, inputVal, lang);
            case 'pantograph': return this.solvePantograph(params, inputVal);
            case 'cam_follower': return this.solveCamFollower(params, inputVal);
            case 'ratchet': return this.solveRatchet(params, inputVal, lang);
            default:
                throw new Error(lang === 'en' ? `Unknown mechanism: ${name}` : `Mecanismo desconocido: ${name}`);
        }
    }

    /**
     * Genera una trayectoria completa muestreada / Generates a full sampled trajectory
     */
    static generateTrajectory(name, params, steps = 180, lang = 'es') {
        const path = [];
        const start = name === 'peaucellier' ? -Math.PI : 0;
        const stepSize = KinematicsEngine.TWO_PI / steps;
        for (let i = 0; i < steps; i++) {
            const theta = start + i * stepSize;
            try {
                const state = this.solve(name, params, theta, lang);
                path.push(state);
            } catch (err) {
                continue;
            }
        }
        return path;
    }
}
