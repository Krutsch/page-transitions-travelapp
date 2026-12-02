import Router from "router-dom";
import { $$, $, render, hydro } from "hydro-js";

const mailIcon = ($("#mailIcon") as HTMLTemplateElement).content.cloneNode(
  true,
).firstChild;
const plusIcon = ($("#plusIcon") as HTMLTemplateElement).content.cloneNode(
  true,
).firstChild;
const footer = $("footer")!;
let hasRouted = false;
addEventListener("afterRouting", () => {
  if (footer.hidden) footer.hidden = false;
  if (hasRouted) $("[data-outlet] h1")?.focus({ preventScroll: true });
  hasRouted = true;
});

new Router(
  [
    {
      path: "/",
      templateUrl: "/pages/home.html",
      leave() {
        return hideOrShow(true);
      },
      beforeEnter() {
        if (hydro.person?.fullname) {
          $(".profile-name")!.textContent = hydro.person.fullname;
        }
        setCurrentRoute("/", "Home");
        render(mailIcon, ".side-icon svg");
      },
      afterEnter() {
        $("header")!.className = "index";
        setRouteControls(false, false);
        return hideOrShow(false);
      },
      restoreScroll: true,
    },
    {
      path: "/place",
      templateUrl: "/pages/place.html",
      leave() {
        return hideOrShow(true);
      },
      beforeEnter() {
        if (hydro.person?.fullname) {
          $(".profile-name")!.textContent = hydro.person.fullname;
        }
        setCurrentRoute("/place", "Honolulu");
        render(plusIcon, ".side-icon svg");
      },
      afterEnter() {
        $("header")!.className = "place";
        setRouteControls(false, true);
        return hideOrShow(false);
      },
      restoreScroll: true,
    },
    {
      path: "/group",
      templateUrl: "/pages/group.html",
      leave() {
        ($(".profile-photo") as HTMLButtonElement).style.removeProperty(
          "transform",
        );
        return hideOrShow(true);
      },
      beforeEnter() {
        $(".profile-name")!.textContent = "Honolulu";
        setCurrentRoute("/group", "Group Trip to Hawaii");
        render(plusIcon, ".side-icon svg");
      },
      afterEnter() {
        $("header")!.className = "group";
        setRouteControls(true, true);
        return hideOrShow(false);
      },
      restoreScroll: true,
    },
  ],
  { scrollBehavior: "auto" },
);

const headerImg = $(".header-img")!;
addEventListener("beforeRouting", () => {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    headerImg.classList.add("header-img-transition");
  }
});

function setCurrentRoute(path: string, title: string) {
  document.title = `${title} | Travelapp`;
  $$(".nav-wrapper a").forEach((link) => {
    const current = link.getAttribute("href") === path;
    link.classList.toggle("active-link", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function setRouteControls(group: boolean, canSave: boolean) {
  $$('[class*="profile-"][data-pos]').forEach((element) => {
    (element as HTMLButtonElement).disabled = !group;
  });
  ($(".follow") as HTMLElement).inert = group;
  ($(".side-icon") as HTMLButtonElement).disabled = !canSave;
}

function hideOrShow(hide: boolean) {
  const outlet = $("[data-outlet]")!;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    outlet.getAnimations().forEach((animation) => animation.cancel());
    headerImg.classList.remove("header-img-transition");
    return Promise.resolve();
  }
  return outlet.animate(
    [{ opacity: hide ? "1" : "0" }, { opacity: hide ? "0" : "1" }],
    {
      duration: 190,
      fill: "forwards",
      easing: "ease-in",
    },
  ).finished;
}
