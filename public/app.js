const form = document.getElementById("signupForm");
const statusText = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");

const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const pwdProgressFill = document.getElementById("pwdProgressFill");
const pwdHintText = document.getElementById("pwdHintText");

const UBA_WEBSITE_URL = "https://ibank.ubagroup.com/";

// Show / Hide Password Eye Toggles
document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.target);
        if (target) {
            target.type = target.type === "password" ? "text" : "password";
        }
    });
});

// Live Password Strength Bar & Hint
passwordInput.addEventListener("input", () => {
    const val = passwordInput.value;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Za-z]/.test(val)) score++;
    if (/\d/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const widths = ["0%", "25%", "50%", "80%", "100%"];
    const colors = ["#E5E7EB", "#DC2626", "#F59E0B", "#16A34A", "#15803D"];

    pwdProgressFill.style.width = val.length === 0 ? "0%" : widths[score];
    pwdProgressFill.style.backgroundColor = val.length === 0 ? "#E5E7EB" : colors[score];

    if (val.length >= 8 && /[A-Za-z]/.test(val) && /\d/.test(val)) {
        pwdHintText.textContent = "Strong password ready.";
        pwdHintText.style.color = "#16A34A";
    } else {
        pwdHintText.textContent = "Use 8+ chars with letters & numbers.";
        pwdHintText.style.color = "#6B7280";
    }
});

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    statusText.textContent = "";
    statusText.style.color = "#DC2626";

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const countrySelect = document.getElementById("countryCode");
    const countryCode = countrySelect.value;
    const countryName = countrySelect.options[countrySelect.selectedIndex].dataset.country || "Cameroon";
    const rawPhone = document.getElementById("phone").value.trim();
    const category = document.getElementById("category").value;
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const consent = document.getElementById("consent").checked;

    if (!fullName || !email || !rawPhone || !category) {
        statusText.textContent = "Please complete all required fields.";
        return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        statusText.textContent = "Password must be at least 8 characters with letters and numbers.";
        passwordInput.focus();
        return;
    }

    if (password !== confirmPassword) {
        statusText.textContent = "Passwords do not match.";
        confirmPasswordInput.focus();
        return;
    }

    if (!consent) {
        statusText.textContent = "Please agree to the Website Terms of Use and Privacy Policy.";
        return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span>Saving registration...</span>";

    const formattedPhone = rawPhone.startsWith("+") ? rawPhone : `${countryCode} ${rawPhone}`;

    const data = {
        fullName,
        email,
        phone: formattedPhone,
        country: countryName,
        category,
        consent
    };

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Registration failed.");
        }

        statusText.style.color = "#16A34A";
        statusText.textContent =
            "Registration saved! Redirecting you to the official UBA website...";

        setTimeout(function() {
            window.location.assign(UBA_WEBSITE_URL);
        }, 1500);

    } catch (error) {
        statusText.style.color = "#DC2626";
        statusText.textContent = error.message;

        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <span>Register &amp; Enter UBA Website</span>
            <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
        `;
    }
});