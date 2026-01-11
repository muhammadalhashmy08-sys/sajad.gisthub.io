const CORRECT_PASSWORD = "2025";

/* 🔑 إنشاء المفتاح */
async function getKey(password) {
  const enc = new TextEncoder();
  const keyData = enc.encode(password.padEnd(32, "0"));

  return crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

/* 🔒 تشفير */
async function encryptText() {
  const password = document.getElementById("password").value;
  const input = document.getElementById("encryptInput").value;
  const output = document.getElementById("encryptOutput");

  if (!password) { alert("❗ أدخل كلمة السر"); return; }
  if (password !== CORRECT_PASSWORD) { alert("❌ كلمة السر غير صحيحة"); return; }
  if (!input) { alert("❗ أدخل نص للتشفير"); return; }

  const key = await getKey(password);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(input);

  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );

  const ivBase64 = btoa(String.fromCharCode(...iv));
  const dataBase64 = btoa(String.fromCharCode(...new Uint8Array(cipher)));

  output.value = ivBase64 + "." + dataBase64;
}

/* 🔓 فك التشفير */
async function decryptText() {
  const password = document.getElementById("password").value;
  const input = document.getElementById("decryptInput").value;
  const output = document.getElementById("decryptOutput");

  if (!password) { alert("❗ أدخل كلمة السر"); return; }
  if (password !== CORRECT_PASSWORD) { alert("❌ كلمة السر غير صحيحة"); return; }
  if (!input.includes(".")) { alert("❌ الشفرة غير صالحة"); return; }

  try {
    const [ivPart, dataPart] = input.split(".");
    const iv = Uint8Array.from(atob(ivPart), c => c.charCodeAt(0));
    const data = Uint8Array.from(atob(dataPart), c => c.charCodeAt(0));

    const key = await getKey(password);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      data
    );

    output.value = new TextDecoder().decode(decrypted);
  } catch {
    alert("❌ فشل فك التشفير – كلمة السر أو النص غير صحيح");
  }
}

/* 📋 نسخ */
function copyEncrypted() {
  const text = document.getElementById("encryptOutput").value;
  if (text) navigator.clipboard.writeText(text);
}

/* 🖥️📱 كشف الجهاز وDark/Light Mode */
window.addEventListener("load", () => {
  const modal = document.getElementById("deviceModal");
  const title = document.getElementById("deviceTitle");
  const text = document.getElementById("deviceText");

  if (!modal) return;

  const isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent);
  if (isMobile) {
    title.innerText = "📱 وضع الهاتف مفعل";
    text.innerText = "تم تهيئة النظام ليتناسب مع الموبايل";
  } else {
    title.innerText = "💻 وضع الكمبيوتر مفعل";
    text.innerText = "تم تفعيل جميع ميزات التشفير المتقدمة";
  }

  modal.style.display = "flex";

  // Dark / Light Mode تلقائي حسب الجهاز
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.body.classList.add('dark-mode');
  }
});

function closeModal() {
  document.getElementById("deviceModal").style.display = "none";
}