
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const password = document.getElementById("password");
const encryptBtn = document.getElementById("encryptBtn");
const status = document.getElementById("status");

let selectedFile = null;
let previewURL = null;

imageInput.addEventListener("change", () => {
    selectedFile = imageInput.files[0] || null;

    if (previewURL) URL.revokeObjectURL(previewURL);

    preview.hidden = true;

    if (!selectedFile) return;

    previewURL = URL.createObjectURL(selectedFile);
    preview.src = previewURL;
    preview.hidden = false;

    status.textContent = "Image loaded successfully.";
});

export async function deriveKey(password, salt) {
    const encoder = new TextEncoder();

    const material = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 600000,
            hash: "SHA-256"
        },
        material,
        {
            name: "AES-GCM",
            length: 256
        },
        false,
        ["encrypt", "decrypt"]
    );
}

function toBase64(bytes) {
    let binary = "";

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

encryptBtn.addEventListener("click", async () => {

    if (!selectedFile) {
        status.textContent = "Please select an image.";
        return;
    }

    if (password.value.length < 12) {
        status.textContent = "Use at least 12 password characters.";
        return;
    }

    encryptBtn.disabled = true;
    status.textContent = "Encrypting image...";

    try {
        const salt = crypto.getRandomValues(
            new Uint8Array(16)
        );

        const iv = crypto.getRandomValues(
            new Uint8Array(12)
        );

        const key = await deriveKey(password.value, salt);

        const imageData = await selectedFile.arrayBuffer();

        const encrypted = await crypto.subtle.encrypt(
            {
                name: "AES-GCM",
                iv: iv
            },
            key,
            imageData
        );

        const payload = {
            version: 1,
            algorithm: "AES-256-GCM",
            iterations: 600000,
            salt: toBase64(salt),
            iv: toBase64(iv),
            type: selectedFile.type,
            data: toBase64(new Uint8Array(encrypted))
        };

        const blob = new Blob(
            [JSON.stringify(payload)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "encrypted.json";
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        status.textContent = "Encryption successful!";

    } catch (error) {
        status.textContent = "Error: " + error.message;
    } finally {
        encryptBtn.disabled = false;
    }
});
