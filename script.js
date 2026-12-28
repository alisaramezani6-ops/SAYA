

const cartoons = [
    {
        name: "السا و آنا",
        category: "پرنسس‌ها",
        video: "videos/elsa.mp4",
        poster: "posters/elsa-anna-frozen-1000.webp"
    },
    {
        name: "پرنسس سوفیا",
        category: "پرنسس‌ها",
        video: "videos/sofia.mp4",
        poster: "posters/images.jpg"
    },
    {
        name: "ماجراجویی جادویی",
        category: "ماجراجویی",
        video: "videos/3060724-0-InYourDreams-720.mp4",
        poster: "posters/images (1).jpg"
    },
    {
        name: "کارتون خنده‌دار",
        category: "کمدی",
        video: "videos/comedy.mp4",
        poster: "posters/toy.webp"
    },
    {
        name: "دنیای رنگارنگ",
        category: "انیمیشن",
        video: "videos/animation.mp4",
        poster: "posters/images (2).jpg"
    }
];

let favorites = JSON.parse(
    localStorage.getItem("sayaFavorites") || "[]"
);
const list = document.getElementById("cartoonList");

function displayCartoons(items) {

    list.innerHTML = "";

    items.forEach(cartoon => {

        const card = document.createElement("div");

        card.className = "cartoon-card";
        card.tabIndex = 0;

        const isFavorite = favorites.includes(cartoon.name);

        card.innerHTML = `
            <img src="${cartoon.poster}" alt="">
            <h3>${cartoon.name}</h3>
            <p>${cartoon.category}</p>

            <button class="favorite-button">
                ${isFavorite ? "❤️" : "🤍"}
                علاقه‌مندی
            </button>
        `;

        card.onclick = () => playCartoon(cartoon);

        card.querySelector(".favorite-button").onclick = event => {
            event.stopPropagation();
            toggleFavorite(cartoon.name);
        };

        card.onkeydown = event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                playCartoon(cartoon);
            }
        };

        list.appendChild(card);
    });
}

function playCartoon(cartoon) {
    const player = document.getElementById("videoPlayer");
    const section = document.getElementById("playerSection");

    addToHistory(cartoon);

    document.getElementById("videoTitle").textContent = cartoon.name;

    player.src = cartoon.video;
    section.hidden = false;

    player.play().catch(() => {
        section.scrollIntoView({ behavior: "smooth" });
    });

    section.scrollIntoView({ behavior: "smooth" });
}

function closePlayer() {
    const player = document.getElementById("videoPlayer");

    player.pause();
    player.removeAttribute("src");
    player.load();

    document.getElementById("playerSection").hidden = true;
}

function filterCartoons(category) {
    if (category === "همه") {
        displayCartoons(cartoons);
    } else {
        displayCartoons(
            cartoons.filter(item => item.category === category)
        );
    }
}

function showHome() {
    filterCartoons("همه");
    closePlayer();
    window.scrollTo(0, 0);
}

displayCartoons(cartoons);


document.getElementById("searchBox").addEventListener("input", function() {
    const search = this.value.trim().toLowerCase();

    const results = cartoons.filter(cartoon =>
        cartoon.name.toLowerCase().includes(search)
    );

    displayCartoons(results);
});

// SAYA TV Remote Control

document.addEventListener("keydown", function(event) {

    const active = document.activeElement;

    // اجازه بده کنترل‌های ویدیو و تایپ متن کار خودشان را انجام دهند
    if (
        active.tagName === "VIDEO" ||
        active.tagName === "INPUT"
    ) {
        if (event.key !== "Escape" && event.key !== "Backspace") {
            return;
        }
    }

    // بستن پخش‌کننده
    if (
        event.key === "Escape" ||
        event.key === "Backspace"
    ) {
        const section = document.getElementById("playerSection");

        if (!section.hidden) {
            event.preventDefault();
            closePlayer();
        }

        return;
    }

    const directions = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right"
    };

    const direction = directions[event.key];

    if (!direction) return;

    const elements = Array.from(
        document.querySelectorAll(
            "button, input, .cartoon-card"
        )
    ).filter(element => {
        return element.getClientRects().length > 0;
    });

    if (!elements.length) return;

    event.preventDefault();

    const current = document.activeElement;

    if (!elements.includes(current)) {
        elements[0].focus();
        return;
    }

    const currentRect = current.getBoundingClientRect();

    const currentX = currentRect.left + currentRect.width / 2;
    const currentY = currentRect.top + currentRect.height / 2;

    let bestElement = null;
    let bestScore = Infinity;

    elements.forEach(element => {
        if (element === current) return;

        const rect = element.getBoundingClientRect();

        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        const dx = x - currentX;
        const dy = y - currentY;

        let valid = false;

        if (direction === "right" && dx > 0) valid = true;
        if (direction === "left" && dx < 0) valid = true;
        if (direction === "down" && dy > 0) valid = true;
        if (direction === "up" && dy < 0) valid = true;

        if (!valid) return;

        const score = Math.hypot(dx, dy);

        if (score < bestScore) {
            bestScore = score;
            bestElement = element;
        }
    });

    if (bestElement) {
        bestElement.focus();
        bestElement.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }
});

function fullScreen() {

    const player = document.getElementById("videoPlayer");

    if (player.requestFullscreen) {
        player.requestFullscreen();
    } else if (player.webkitEnterFullscreen) {
        player.webkitEnterFullscreen();
    }

}

// SAYA Favorites System



function toggleFavorite(name) {

    if (favorites.includes(name)) {
        favorites = favorites.filter(item => item !== name);
    } else {
        favorites.push(name);
    }

    localStorage.setItem(
        "sayaFavorites",
        JSON.stringify(favorites)
    );

    displayCartoons(cartoons);
}

function showFavorites() {

    const favoriteCartoons = cartoons.filter(cartoon =>
        favorites.includes(cartoon.name)
    );

    displayCartoons(favoriteCartoons);
}

let watchHistory = JSON.parse(
    localStorage.getItem("sayaHistory") || "[]"
);

function addToHistory(cartoon) {

    watchHistory = watchHistory.filter(
        item => item.name !== cartoon.name
    );

    watchHistory.unshift(cartoon);

    localStorage.setItem(
        "sayaHistory",
        JSON.stringify(watchHistory)
    );
}

function showHistory() {
    displayCartoons(watchHistory);
}
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("SAYA Offline Ready!");
            })
            .catch(error => {
                console.log("Service Worker Error:", error);
            });
    });
}