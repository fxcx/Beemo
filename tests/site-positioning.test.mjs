import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

const siteContent = JSON.parse(
  await readFile(new URL("../data/site-content.json", import.meta.url), "utf8"),
);

test("growth services lead while software and AI remain available", () => {
  const categories = siteContent.serviceCategories;
  const allServices = categories.flatMap((category) => category.services);

  assert.equal(categories[0].id, "digital-growth");
  assert.equal(categories[1].id, "software");
  assert.ok(allServices.some((service) => service.title.includes("Google Ads")));
  assert.ok(allServices.some((service) => service.slug === "software-a-medida" && service.visible !== false));
  assert.ok(allServices.some((service) => service.slug === "ia-agentes" && service.visible !== false));
});

test("selected legacy services are not presented in the software category", () => {
  const software = siteContent.serviceCategories.find((category) => category.id === "software");
  const publicCards = software.services.filter((service) => service.visible !== false && service.showInCategory !== false);
  const removedSlugs = ["sistemas-de-contabilidad", "sistemas-educativos", "mantenimiento-de-software"];

  assert.ok(removedSlugs.every((slug) => !publicCards.some((service) => service.slug === slug)));
  assert.ok(removedSlugs.every((slug) => software.services.some((service) => service.slug === slug && service.visible !== false)));
});

test("main navigation keeps the private admin panel unlisted", () => {
  const mainNavigation = siteContent.contact.mainNavigation;
  assert.equal(mainNavigation.some((item) => item.href === "/admin" || item.href === "/reputacion" || item.label === "Reviews"), false);
});

test("main navigation opens the public pricing page", () => {
  const mainNavigation = siteContent.contact.mainNavigation;
  assert.ok(mainNavigation.some((item) => item.label === "Precios" && item.href === "/precios"));
});

