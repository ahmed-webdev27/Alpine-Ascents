// Keeps one visitor count and only adds once per browser session
const visitorElement = document.getElementById("visitors");

if (visitorElement) {
    try {
        let count = Number(localStorage.getItem("visitors")) || 0;

        if (sessionStorage.getItem("visitor-counted") !== "true") {
            count += 1;
            localStorage.setItem("visitors", String(count));
            sessionStorage.setItem("visitor-counted", "true");
        }

        visitorElement.textContent = String(count);
    } catch (error) {
        console.error("Unable to access browser storage for the visitor counter.", error);
        visitorElement.textContent = "Unavailable";
    }
}

// Updates the bottom ticker with the current date and time
function updateTime() {
    const ticker = document.getElementById("ticker");

    if (ticker) {
        const now = new Date();
        ticker.textContent =
            "Welcome to Alpine Ascents | Date: " +
            now.toLocaleDateString() + " | Time: " +
            now.toLocaleTimeString() + " | Mountain Adventures";
    }
}

updateTime();
window.setInterval(updateTime, 1000);

// Starts small scroll animations when the browser allows them
if (window.AOS) {
    window.AOS.init({
        duration: 700,
        easing: "ease-out-cubic",
        once: true,
        offset: 80,
        disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches
    });
}

// Gives each informative feature card its own accessible details popup
const detailCards = document.querySelectorAll(".feature[data-details]");

if (detailCards.length > 0) {
    const detailsModal = document.createElement("div");
    detailsModal.className = "modal fade";
    detailsModal.id = "cardDetailsModal";
    detailsModal.tabIndex = -1;
    detailsModal.setAttribute("aria-labelledby", "cardDetailsTitle");
    detailsModal.setAttribute("aria-hidden", "true");

    const modalDialog = document.createElement("div");
    modalDialog.className = "modal-dialog modal-dialog-centered";
    const modalContent = document.createElement("div");
    modalContent.className = "modal-content";
    const modalHeader = document.createElement("div");
    modalHeader.className = "modal-header";
    const modalTitle = document.createElement("h2");
    modalTitle.className = "modal-title fs-5";
    modalTitle.id = "cardDetailsTitle";
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "btn-close";
    closeButton.setAttribute("data-bs-dismiss", "modal");
    closeButton.setAttribute("aria-label", "Close details");
    const modalBody = document.createElement("div");
    modalBody.className = "modal-body";
    const modalDescription = document.createElement("p");
    modalDescription.className = "mb-0";

    modalHeader.append(modalTitle, closeButton);
    modalBody.append(modalDescription);
    modalContent.append(modalHeader, modalBody);
    modalDialog.append(modalContent);
    detailsModal.append(modalDialog);
    document.body.append(detailsModal);

    const cardDetailsPopup = new bootstrap.Modal(detailsModal);

    detailCards.forEach(function (card) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "feature-details-button btn btn-sm";
        button.textContent = "View details";
        button.addEventListener("click", function () {
            const title = card.querySelector("h3, h4, strong, span");
            modalTitle.textContent = title
                ? title.textContent.trim()
                : "More details";
            modalDescription.textContent = card.dataset.details;
            cardDetailsPopup.show();
        });
        card.append(button);
    });
}

// Lets users center the map on their current location
const locationMapElement = document.getElementById("locationMap");

if (locationMapElement) {
    const locateMeButton = document.getElementById("locateMeButton");
    const loadMapButton = document.getElementById("loadMapButton");
    const locationStatus = document.getElementById("locationStatus");

    if (loadMapButton && locationStatus) {
        loadMapButton.addEventListener("click", function () {
            locationMapElement.src = locationMapElement.dataset.alpsMap;
            locationMapElement.title = "Google Maps satellite view of the Alps";
            locationStatus.textContent = "Showing a satellite map of the Alps.";
        });
    }

    if (locateMeButton && locationStatus) {
        locateMeButton.addEventListener("click", function () {
            if (!navigator.geolocation) {
                locationStatus.textContent = window.isSecureContext === false
                    ? "Location access requires HTTPS or localhost."
                    : "This browser does not support geolocation.";
                return;
            }

            locateMeButton.disabled = true;
            locationStatus.textContent = "Requesting your location...";

            navigator.geolocation.getCurrentPosition(
                function (position) {
                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    const mapUrl = new URL("https://maps.google.com/maps");
                    mapUrl.search = new URLSearchParams({
                        q: latitude + "," + longitude,
                        t: "k",
                        z: "15",
                        output: "embed"
                    }).toString();

                    locationMapElement.src = mapUrl.toString();
                    locationMapElement.title = "Google Maps satellite view of your current location";
                    locationStatus.textContent =
                        "Map centered on your current location. Estimated accuracy: " +
                        Math.round(position.coords.accuracy) + " meters.";
                    locateMeButton.disabled = false;
                },
                function (error) {
                    if (error.code === 1) {
                        locationStatus.textContent = "Location permission was denied. Allow location access in your browser to use this feature.";
                    } else if (error.code === 2) {
                        locationStatus.textContent = "Your location is currently unavailable. Try again when your device has a location signal.";
                    } else if (error.code === 3) {
                        locationStatus.textContent = "Finding your location timed out. Please try again.";
                    } else {
                        locationStatus.textContent = "Your location could not be determined. Please try again.";
                    }

                    locateMeButton.disabled = false;
                },
                { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
            );
        });
    }
}

// Adds simple inline validation to a form
function setupFormValidation(formId, fields, nameFieldId, successMessage, resultId, storageKey) {
    const form = document.getElementById(formId);

    if (!form) {
        return;
    }

    function showError(field, message) {
        const error = document.getElementById(field.id + "Error");
        field.classList.add("is-invalid");
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", error ? error.id : "");
        if (error) {
            error.textContent = message;
        }
        return false;
    }

    function clearError(field) {
        const error = document.getElementById(field.id + "Error");
        field.classList.remove("is-invalid");
        field.setAttribute("aria-invalid", "false");
        if (error) {
            error.textContent = "";
        }
    }

    function validateField(field, rules) {
        const value = field.value.trim();

        if (field.required && value === "") {
            return showError(field, rules.empty);
        }

        if (field.type === "email" && value !== "") {
            if (!value.includes("@")) {
                return showError(field, "Please include an '@' in the email address.");
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
                return showError(field, "Please enter a valid email address.");
            }
        }

        if (rules.minLength && value.length < rules.minLength) {
            return showError(field, "Please provide a bit more detail (at least 10 characters).");
        }

        clearError(field);
        return true;
    }

    fields.forEach(function (rules) {
        const field = document.getElementById(rules.id);

        if (!field) {
            return;
        }

        field.addEventListener("blur", function () {
            validateField(field, rules);
        });

        field.addEventListener("input", function () {
            clearError(field);
            const result = document.getElementById(resultId);
            if (result) {
                result.textContent = "";
                result.style.color = "";
            }
        });
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        let firstInvalidField = null;

        fields.forEach(function (rules) {
            const field = document.getElementById(rules.id);
            if (!validateField(field, rules) && firstInvalidField === null) {
                firstInvalidField = field;
            }
        });

        if (firstInvalidField) {
            firstInvalidField.focus();
            return;
        }

        const nameField = document.getElementById(nameFieldId);
        const name = nameField ? nameField.value.trim() : "";
        const result = document.getElementById(resultId);
        const submission = {
            submittedAt: new Date().toISOString()
        };

        Array.from(form.elements).forEach(function (field) {
            if (field.name && !field.disabled && field.type !== "submit") {
                submission[field.name] = field.value.trim();
            }
        });

        try {
            const savedSubmissions = JSON.parse(localStorage.getItem(storageKey) || "[]");
            if (!Array.isArray(savedSubmissions)) {
                throw new Error("Stored form submissions are not an array.");
            }
            savedSubmissions.push(submission);
            localStorage.setItem(storageKey, JSON.stringify(savedSubmissions));
        } catch (error) {
            console.error("Unable to save form submission in local storage.", error);
            result.textContent = "Unable to save your submission in this browser. Check browser storage and try again.";
            result.style.color = "#d93025";
            return;
        }

        result.textContent = name
            ? successMessage(name)
            : successMessage("");
        result.style.color = "green";
        form.reset();
        fields.forEach(function (rules) {
            clearError(document.getElementById(rules.id));
        });
    });
}

setupFormValidation(
    "contactForm",
    [
        { id: "name", empty: "This field is required" },
        { id: "email", empty: "Please enter your email" },
        { id: "message", empty: "Please write your message", minLength: 10 }
    ],
    "name",
    function (name) {
        return name
            ? "Thank you " + name + "! Your message has been sent. We’ll get back to you soon."
            : "Thank you! We’ll get back to you soon.";
    },
    "result",
    "alpine-contact-submissions"
);

setupFormValidation(
    "questionForm",
    [
        { id: "questionEmail", empty: "Please enter your email" },
        { id: "questionText", empty: "Please write your question", minLength: 10 }
    ],
    "questionName",
    function (name) {
        return name
            ? "Thank you " + name + "! Your question is submitted. We'll answer it soon."
            : "Thank you! Your question was saved in this browser.";
    },
    "questionResult",
    "alpine-question-submissions"
);
