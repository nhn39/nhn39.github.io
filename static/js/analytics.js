// ========================================
// Google Tag
// ========================================

const googleScript = document.createElement("script");

googleScript.async = true;
googleScript.src = "https://www.googletagmanager.com/gtm.js?id=GTM-WR6R9QQW";

document.head.appendChild(googleScript);

window.dataLayer = window.dataLayer || [];

function gtag() {
    window.dataLayer.push(arguments);
}

gtag("js", new Date());

// ========================================
// Microsoft Clarity
// ========================================

// ========================================
// Custom Event Tracking
// ========================================
