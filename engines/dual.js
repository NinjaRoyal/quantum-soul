import { butterflies, sakura } from "./fantasy.js";
import { portal, lightning } from "./multiverse.js";

import { smoothStep } from "./galaxy.js";


function fitImage(image, x, y, w, h) {

    const scale = Math.min(
        w / image.width,
        h / image.height
    );

    const width = image.width * scale;

    const height = image.height * scale;

    return {

        x: x + (w - width) / 2,

        y: y + (h - height) / 2,

        width,
        height
    };
}


function interpolate(a, b, t) {

    return {

        x: a.x + (b.x - a.x) * t,

        y: a.y + (b.y - a.y) * t,

        width:
            a.width + (b.width - a.width) * t,

        height:
            a.height + (b.height - a.height) * t
    };
}


export function createDualLayout(
    image1,
    image2,
    W,
    H
) {

    const width = Math.max(1, Math.min(W * .25, 420));
    const height = Math.max(1, Math.min(H * .60, H - 190));
    const cy = H * .46;
    const frame = cx => ({x:cx-width/2,y:cy-height/2,width,height});
    return {left:frame(W*.27), right:frame(W*.73)};
}


function drawMemory(
    ctx,
    image,
    bounds,
    color,
    opacity,
    label,
    time
) {

    const { x, y, width, height } = bounds;

    ctx.save();

    ctx.globalAlpha = opacity;

    ctx.imageSmoothingEnabled = true;

    ctx.imageSmoothingQuality = "high";

    ctx.fillStyle = "#080d1b";
    ctx.fillRect(x,y,width,height);
    const photo = fitImage(image,x,y,width,height);
    ctx.drawImage(image,photo.x,photo.y,photo.width,photo.height);

    // Energy border

    ctx.strokeStyle = color;

    ctx.shadowColor = color;

    ctx.shadowBlur =
        14 + Math.sin(time * 2) * 6;

    ctx.lineWidth = 1.5;

    ctx.strokeRect(
        x - 3,
        y - 3,
        width + 6,
        height + 6
    );

    // Corner brackets

    const pad = 9;

    const length = Math.min(22, width / 4);

    const corners = [

        [x - pad, y - pad, 1, 1],

        [x + width + pad, y - pad, -1, 1],

        [x - pad, y + height + pad, 1, -1],

        [x + width + pad,
         y + height + pad, -1, -1]
    ];

    ctx.lineWidth = 2.5;

    for (const [cx, cy, dx, dy] of corners) {

        ctx.beginPath();

        ctx.moveTo(cx + dx * length, cy);

        ctx.lineTo(cx, cy);

        ctx.lineTo(cx, cy + dy * length);

        ctx.stroke();
    }

    ctx.shadowBlur = 5;

    ctx.fillStyle = color;

    ctx.font = "11px monospace";

    ctx.textAlign = "center";

    ctx.fillText(
        label,
        x + width / 2,
        y + height + 25
    );

    ctx.restore();
}


function drawEnergyBridge(
    ctx,
    left,
    right,
    time,
    opacity
) {

    const x1 = left.x + left.width + 10;

    const x2 = right.x - 10;

    const y1 = left.y + left.height / 2;

    const y2 = right.y + right.height / 2;

    const middle = (x1 + x2) / 2;

    ctx.save();

    ctx.globalAlpha = opacity;

    const gradient =
        ctx.createLinearGradient(
            x1, y1, x2, y2
        );

    gradient.addColorStop(0, "#00eaff");

    gradient.addColorStop(1, "#a855f7");

    ctx.strokeStyle = gradient;

    ctx.shadowColor = "#818cf8";

    ctx.shadowBlur = 12;

    ctx.lineWidth = 1.2;

    // Three flowing energy streams

    for (let i = -1; i <= 1; i++) {

        ctx.beginPath();

        ctx.moveTo(x1, y1);

        ctx.quadraticCurveTo(
            middle,
            (y1 + y2) / 2 +
            i * 55 +
            Math.sin(time * 2 + i) * 10,
            x2,
            y2
        );

        ctx.stroke();
    }

    // Travelling energy particles

    for (let i = 0; i < 18; i++) {

        const t =
            (time * 0.3 + i / 18) % 1;

        const x = x1 + (x2 - x1) * t;

        const y =
            y1 + (y2 - y1) * t +
            Math.sin(t * Math.PI * 2 +
                     time * 3) *
            Math.sin(t * Math.PI) * 18;

        ctx.fillStyle = "#c4faff";

        ctx.beginPath();

        ctx.arc(x, y, 1.7, 0, Math.PI * 2);

        ctx.fill();
    }

    ctx.restore();
}


export function drawDualUniverse(
    ctx,
    image1,
    image2,
    centerBounds,
    layout,
    elapsed
) {

    const time = elapsed / 1000;

    const progress = smoothStep(time / 5);

    // Second photograph moves to the right

    const right = interpolate(
        centerBounds,
        layout.right,
        progress
    );

    // First photograph returns on the left

    const left = {

        ...layout.left,

        x: layout.left.x -
           (1 - progress) * 80
    };

    drawEnergyBridge(
        ctx,
        left,
        right,
        time,
        progress
    );

    const cx = ctx.canvas.width / 2;
    const cy = (left.y+left.height/2+right.y+right.height/2)/2;
    const radius = Math.max(3, Math.min(ctx.canvas.width*.035, ctx.canvas.height*.06));
    ctx.save();
    ctx.globalAlpha = progress;
    const glow = ctx.createRadialGradient(cx,cy,0,cx,cy,radius*2.4);
    glow.addColorStop(0,"#e0faff"); glow.addColorStop(.25,"#818cf8"); glow.addColorStop(1,"transparent");
    ctx.fillStyle=glow; ctx.fillRect(cx-radius*2.4,cy-radius*2.4,radius*4.8,radius*4.8);
    ctx.strokeStyle="#a5b4fc";
    for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,radius*(1+i*.25),radius*(.45+i*.12),time*.7+i,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
    portal(ctx, left, elapsed, progress, "#00eaff");
    portal(ctx, right, elapsed, progress, "#a855f7");
    lightning(ctx, left, right, elapsed, progress);
    drawMemory(
        ctx,
        image1,
        left,
        "#00eaff",
        progress,
        "MEMORY 01",
        time
    );

    drawMemory(
        ctx,
        image2,
        right,
        "#a855f7",
        1,
        "MEMORY 02",
        time
    );

    butterflies(ctx, left, elapsed, progress);
    sakura(ctx, right, elapsed, progress);

    // Final cinematic title

    ctx.save();

    ctx.globalAlpha = progress;

    ctx.textAlign = "center";

    ctx.fillStyle = "#b8eaff";

    ctx.shadowColor = "#00eaff";

    ctx.shadowBlur = 10;

    ctx.font = ctx.canvas.width < 768
        ? "11px monospace"
        : "16px monospace";

    ctx.fillText(
        "QUANTUM SOUL // DUAL UNIVERSE",
        ctx.canvas.width / 2,
        25
    );

    ctx.shadowBlur = 0;
    ctx.font = "12px monospace";
    ctx.fillText("TWO MEMORIES. ONE UNIVERSE.", ctx.canvas.width/2, ctx.canvas.height-82);
    ctx.restore();
}
