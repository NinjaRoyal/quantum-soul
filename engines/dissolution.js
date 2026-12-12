
import { smoothStep } from "./galaxy.js";


export function prepareDissolution(
    particles1,
    particles2,
    W,
    H
) {

    const count = Math.max(
        particles1.length,
        particles2.length
    );

    const result = [];

    for (let i = 0; i < count; i++) {

        const a = particles1[
            Math.floor(
                i * particles1.length / count
            )
        ];

        const b = particles2[
            Math.floor(
                i * particles2.length / count
            )
        ];

        result.push({

            a,
            b,

            angle: Math.random() * Math.PI * 2,

            radius: Math.sqrt(Math.random()) *
                    Math.min(W, H) * 0.45,

            speed: 0.4 + Math.random() * 0.5
        });
    }

    return result;
}


export function drawDissolution(
    ctx,
    transition,
    elapsed,
    W,
    H
) {

    const time = elapsed / 1000;

    const explosion = smoothStep(time / 5);

    const formation = smoothStep(
        (time - 9) / 5
    );

    ctx.save();

    for (const p of transition) {

        const angle =
            p.angle +
            time * p.speed +
            p.radius * 0.015;

        const vx =
            W / 2 +
            Math.cos(angle) * p.radius;

        const vy =
            H / 2 +
            Math.sin(angle) * p.radius * 0.75;

        let x, y, r, g, b, size;

        if (time < 9) {

            x = p.a.targetX * (1 - explosion)
                + vx * explosion;

            y = p.a.targetY * (1 - explosion)
                + vy * explosion;

            r = p.a.r * (1 - explosion)
                + 110 * explosion;

            g = p.a.g * (1 - explosion)
                + 180 * explosion;

            b = p.a.b * (1 - explosion)
                + 255 * explosion;

            size = p.a.size;

        } else {

            x = vx * (1 - formation)
                + p.b.targetX * formation;

            y = vy * (1 - formation)
                + p.b.targetY * formation;

            r = 110 * (1 - formation)
                + p.b.r * formation;

            g = 180 * (1 - formation)
                + p.b.g * formation;

            b = 255 * (1 - formation)
                + p.b.b * formation;

            size = p.b.size;
        }

        ctx.fillStyle = `rgb(
            ${Math.round(r)},
            ${Math.round(g)},
            ${Math.round(b)}
        )`;

        ctx.fillRect(x, y, size, size);
    }

    // Quantum shockwave

    if (time < 3) {

        ctx.globalAlpha = 1 - time / 3;

        ctx.strokeStyle = "#7deaff";

        ctx.lineWidth = 2;

        ctx.shadowBlur = 20;

        ctx.shadowColor = "#00eaff";

        ctx.beginPath();

        ctx.arc(
            W / 2,
            H / 2,
            time * Math.min(W, H) * 0.3,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    }

    ctx.restore();
}
