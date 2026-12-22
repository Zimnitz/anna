"use strict";

const base = self.registration.scope;
const url = path => new URL(path, base).href;
const home = url("./");
const index = url("./index.html");

const prefix = `english-adventure:${base}:`;
const cacheName = `${prefix}v3`;

const files = [
  home,
  url("./vokabeln.js"),
  url("./manifest.webmanifest"),
  url("./icon-180.png"),
  url("./icon-192.png"),
  url("./icon-512.png")
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(file => new Request(file, { cache: "reload" })));
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith(prefix) && key !== cacheName)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const requested = new URL(event.request.url);
  if (event.request.mode === "navigate") requested.search = "";
  const key = requested.href === index ? home : requested.href;
  if (!files.includes(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(event.request);
  })());
});
