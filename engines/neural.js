
export function createNeuralNetwork(W, H, bounds) {

    const nodes = [];
    const connections = [];

    const count = W < 768 ? 100 : 220;

    const b = bounds;

    // Generate nodes outside the photograph

    for (let i = 0; i < count; i++) {

        let x, y;
        let attempts = 0;

        do {

            x = Math.random() * W;
            y = Math.random() * H;

            attempts++;

        } while (
            x >= b.x - 12 &&
            x <= b.x + b.width + 12 &&
            y >= b.y - 12 &&
            y <= b.y + b.height + 12 &&
            attempts < 100
        );

        if (
            x >= b.x &&
            x <= b.x + b.width &&
            y >= b.y &&
            y <= b.y + b.height
        ) continue;

        nodes.push({

            x, y,

            phase: Math.random() * Math.PI * 2,

            size: 0.8 + Math.random() * 1.6,

            color: Math.random() > 0.5
                ? "#00eaff"
                : "#a855f7"
        });
    }

    const distanceLimit = Math.min(W, H) * 0.12;

    for (let i = 0; i < nodes.length; i++) {

        for (let j = i + 1; j < nodes.length; j++) {

            const a = nodes[i];
            const b = nodes[j];

            const distance = Math.hypot(
                a.x - b.x,
                a.y - b.y
            );

            if (distance < distanceLimit) {

                connections.push({

                    a: i,
                    b: j,

                    phase: Math.random(),

                    speed: 0.2 + Math.random() * 0.4,

                    pulse: Math.random() < 0.10
                });
            }
        }
    }

    return { nodes, connections, bounds };
}


export function drawNeuralNetwork(
    ctx, network, elapsed, opacity = 1
) {

    const time = elapsed * 0.001;
    const b = network.bounds;

    ctx.save();

    // Protect photograph clarity

    ctx.beginPath();

    ctx.rect(
        0, 0,
        ctx.canvas.width,
        ctx.canvas.height
    );

    ctx.rect(
        b.x, b.y,
        b.width, b.height
    );

    ctx.clip("evenodd");

    const positions = network.nodes.map(p => ({

        x: p.x + Math.sin(time + p.phase) * 7,

        y: p.y + Math.cos(time + p.phase) * 7,

        size: p.size,
        color: p.color
    }));

    // Brighter neural connections

    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#6495ff";
    ctx.globalAlpha = opacity * 0.42;

    ctx.beginPath();

    for (const connection of network.connections) {

        const a = positions[connection.a];
        const b = positions[connection.b];

        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
    }

    ctx.stroke();

    // Glowing nodes

    for (const p of positions) {

        ctx.globalAlpha = opacity * 0.85;

        ctx.shadowBlur = 9;
        ctx.shadowColor = p.color;

        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // Travelling electrical pulses

    for (const connection of network.connections) {

        if (!connection.pulse) continue;

        const a = positions[connection.a];
        const b = positions[connection.b];

        const progress = (
            time * connection.speed +
            connection.phase
        ) % 1;

        const x = a.x + (b.x - a.x) * progress;
        const y = a.y + (b.y - a.y) * progress;

        ctx.globalAlpha = opacity;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00eaff";

        ctx.fillStyle = "#d5ffff";

        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}
