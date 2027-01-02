importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCcvbBUC16BSMZaoT_j_V5H-ntcRCvIQMo",
  authDomain: "love-junction-d8b2d.firebaseapp.com",
  projectId: "love-junction-d8b2d",
  storageBucket: "love-junction-d8b2d.firebasestorage.app",
  messagingSenderId: "659659683288",
  appId: "1:659659683288:web:252031b19260265c3a2ead"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || "Love Junction";
  const body = payload.notification?.body || payload.data?.body || "You have a new notification";
  self.registration.showNotification(title, {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    data: payload.data || {}
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("/home"));
});