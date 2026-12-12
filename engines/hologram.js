
export function drawHologram(ctx, bounds, elapsed, opacity = 1) {

    const { x, y, width, height } = bounds;

    const time = elapsed / 1000;

    ctx.save();

    // Animated energy border

    const gradient = ctx.createLinearGradient(
        x, y, x + width, y + height
    );

    gradient.addColorStop(0, "#00eaff");
    gradient.addColorStop(0.5, "#a855f7");
    gradient.addColorStop(1, "#00eaff");

    ctx.globalAlpha =
        opacity * (0.75 + Math.sin(time * 2) * 0.25);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.5;

    ctx.shadowBlur = 18;
    ctx.shadowColor = "#00eaff";

    ctx.strokeRect(
        x - 3,
        y - 3,
        width + 6,
        height + 6
    );

    // Futuristic corner brackets

    ctx.globalAlpha = opacity;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8ffaff";

    const pad = 10;
    const length = 24;

    const corners = [
        [x - pad, y - pad, 1, 1],
        [x + width + pad, y - pad, -1, 1],
        [x - pad, y + height + pad, 1, -1],
        [x + width + pad, y + height + pad, -1, -1]
    ];

    for (const [cx, cy, dx, dy] of corners) {

        ctx.beginPath();

        ctx.moveTo(cx + dx * length, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * length);

        ctx.stroke();
    }

    // Holographic scanning beam

    ctx.save();

    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();

    const scanY = y + ((time * 90) % height);

    const beam = ctx.createLinearGradient(
        0, scanY - 45,
        0, scanY + 3
    );

    beam.addColorStop(0, "rgba(0,234,255,0)");
    beam.addColorStop(1, "rgba(0,234,255,0.14)");

    ctx.shadowBlur = 0;
    ctx.fillStyle = beam;

    ctx.fillRect(
        x,
        scanY - 45,
        width,
        48
    );

    ctx.globalAlpha = opacity * 0.65;

    ctx.fillStyle = "#aaffff";

    ctx.fillRect(
        x,
        scanY,
        width,
        1.5
    );

    ctx.restore();

    // Digital status text

    ctx.shadowBlur = 6;
    ctx.shadowColor = "#00eaff";

    ctx.globalAlpha = opacity * 0.8;
    ctx.fillStyle = "#7deaff";

    ctx.font = "10px monospace";
    ctx.textAlign = "center";

    if (y > 30) {
        ctx.fillText(
            "QUANTUM SOUL // HOLOGRAPHIC FIELD",
            x + width / 2,
            y - 20
        );
    }

    if (y + height + 30 < ctx.canvas.height) {
        ctx.fillText(
            "SIGNAL STABLE",
            x + width / 2,
            y + height + 25
        );
    }

    ctx.restore();
}
