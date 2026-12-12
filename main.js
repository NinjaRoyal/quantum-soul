
const unlockBtn =
    document.getElementById("unlockBtn");

const password =
    document.getElementById("unlockPassword");

const status =
    document.getElementById("status");

const lockScreen =
    document.getElementById("lockScreen");

const canvas =
    document.getElementById("quantumCanvas");


function fromBase64(value) {

    return Uint8Array.from(
        atob(value),
        char => char.charCodeAt(0)
    );
}


async function decryptImage(path, secret) {

    const response = await fetch(path, {
        cache: "no-store"
    });

    if (!response.ok) {

        throw new Error(
            "Cannot load " + path +
            " — HTTP " + response.status
        );
    }

    const payload = await response.json();

    const salt = fromBase64(payload.salt);

    const iv = fromBase64(payload.iv);

    const encrypted = fromBase64(payload.data);

    const keyMaterial =
        await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(secret),
            "PBKDF2",
            false,
            ["deriveKey"]
        );

    const key =
        await crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt,
                iterations: payload.iterations || 600000,
                hash: "SHA-256"
            },
            keyMaterial,
            {
                name: "AES-GCM",
                length: 256
            },
            false,
            ["decrypt"]
        );

    let decrypted;

    try {

        decrypted = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv
            },
            key,
            encrypted
        );

    } catch (error) {

        throw new Error(
            "Decryption failed for " + path +
            ". Check the password."
        );
    }

    const blob = new Blob(
        [decrypted],
        {
            type: payload.type || "image/jpeg"
        }
    );

    const url = URL.createObjectURL(blob);

    try {

        const image = new Image();

        image.src = url;

        await image.decode();

        console.log(
            "Memory decoded:",
            path,
            image.width,
            image.height
        );

        return image;

    } finally {

        URL.revokeObjectURL(url);
    }
}


async function unlock() {

    if (unlockBtn.disabled) return;

    const secret = password.value;

    if (!secret) {

        status.textContent =
            "Enter your quantum key.";

        return;
    }

    unlockBtn.disabled = true;

    try {

        status.textContent =
            "Loading quantum engines...";

        const { startParticles } =
            await import("./engines/particles.js");

        console.log("Quantum engines loaded");

        status.textContent =
            "Decrypting Memory 01...";

        const image1 = await decryptImage(
            "./assets/images/encrypted.json",
            secret
        );

        status.textContent =
            "Decrypting Memory 02...";

        const image2 = await decryptImage(
            "./assets/images/encrypted2.json",
            secret
        );

        status.textContent =
            "Initializing Dual Universe...";

        // Explicitly reveal the canvas

        canvas.hidden = false;

        canvas.removeAttribute("hidden");

        canvas.style.setProperty(
            "display",
            "block",
            "important"
        );

        canvas.style.visibility = "visible";

        canvas.style.opacity = "1";

        lockScreen.style.display = "none";

        // Start both memories

        startParticles(
            canvas,
            image1,
            image2
        );

        password.value = "";

        status.textContent = "";

        console.log(
            "QUANTUM SOUL V1.1 INITIALIZED"
        );

    } catch (error) {

        console.error(
            "QUANTUM ERROR:",
            error
        );

        canvas.hidden = true;

        canvas.style.setProperty(
            "display",
            "none",
            "important"
        );

        lockScreen.style.display = "";

        document.getElementById(
            "quantumDirector"
        )?.remove();

        status.textContent =
            error.message;

    } finally {

        unlockBtn.disabled = false;
    }
}


unlockBtn.addEventListener(
    "click",
    unlock
);

password.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            unlock();
        }
    }
);

console.log("Quantum Soul V1.1 ready");
