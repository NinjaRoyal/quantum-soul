
export function galaxyPosition(p, time, W, H) {

    const centerX = W / 2;
    const centerY = H / 2;

    const radius = p.radius;
    const rotation = time * 0.0006;

    const angle =
        p.arm * (Math.PI / 2) +
        radius * 0.025 +
        rotation +
        p.spread;

    return {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius * 0.55
    };
}

export function smoothStep(value) {

    const t = Math.max(0, Math.min(1, value));

    return t * t * (3 - 2 * t);
}
