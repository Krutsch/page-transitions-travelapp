import { observe } from "progressive-picture";
import {
  setReactivity,
  $,
  $$,
  getValue,
  hydro,
  observe as observeReactive,
  reactive,
} from "hydro-js";
import { showPlaceSaved, openMenu, closeMenu } from "./animation.js";

observe();

const headerImg = $(".header-img")!;
const followElem = $(".follow")!;
const followLabel = $(".follow span")!;
const menuDrawer = $(".menudrawer") as HTMLElement;
const menuButton = $("[aria-controls='site-menu']") as HTMLButtonElement;
const profileIndex = reactive(0);
const followedProfiles = reactive<Record<number, boolean>>({});

hydro.placeSaved = false;
hydro.observe("placeSaved", (saved: boolean) => {
  $(".side-icon")!.setAttribute("aria-pressed", String(saved));
  showPlaceSaved(saved);
});

let isOpen = false;

function setMenuOpen(open: boolean) {
  isOpen = open;
  menuDrawer.classList.toggle("hide-menu", !open);
  menuDrawer.inert = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  if (open) openMenu();
  else closeMenu();
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isOpen) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

addEventListener("beforeRouting", () => {
  if (isOpen) setMenuOpen(false);
});

const canBindReactiveDOM = () => Boolean(hydro.person && hydro.persons);
const scheduleBindings = () => {
  if (!canBindReactiveDOM()) {
    requestAnimationFrame(scheduleBindings);
    return;
  }
  setBindings();
  syncSelectedProfile();
  observeReactive(profileIndex, syncSelectedProfile);
  observeReactive(followedProfiles, syncSelectedProfile);
};

scheduleBindings();

function syncSelectedProfile() {
  const index = getValue(profileIndex);
  const person = hydro.persons[index];
  const isFollowing = getValue(followedProfiles)[index] === true;

  Object.assign(hydro.person, person, {
    followers: person.followers + Number(isFollowing),
  });
  followElem.classList.toggle("active-follow", isFollowing);
  followElem.setAttribute("aria-pressed", String(isFollowing));
  followLabel.textContent = isFollowing ? "✔ Following" : "Follow";
}

function setBindings() {
  setReactivity(document.body, {
    toggle() {
      const index = getValue(profileIndex);
      const profiles = getValue(followedProfiles);
      followedProfiles({ ...profiles, [index]: !profiles[index] });
    },
    toggleMenu() {
      setMenuOpen(!isOpen);
    },
    savePlace() {
      hydro.placeSaved = !hydro.placeSaved;
    },
    transitionend() {
      headerImg.classList.remove("header-img-transition");
    },
    selectProfile({ currentTarget }: Event) {
      if (location.pathname !== "/group") return;

      const div = currentTarget as HTMLButtonElement;
      const profileDiv = $(".profile-photo") as HTMLButtonElement;

      const index = Number(div.dataset.pos);
      const profileClass = [...div.classList.values()].find((className) =>
        /^profile-\d+$/.test(className),
      );
      if (!profileClass) return;
      profileIndex(Number(profileClass.slice("profile-".length)));

      profileDiv.setAttribute("aria-pressed", "false");
      div.setAttribute("aria-pressed", "true");

      profileDiv.classList.remove("profile-photo");
      profileDiv.classList.add("profile-photo-secondary");
      profileDiv.style.transform = `perspective(1px) translate3d(${
        -70 + index * 55
      }px, -70px, 0) scale(0.25)`;
      profileDiv.dataset.pos = String(index);

      div.classList.remove("profile-photo-secondary");
      div.classList.add("profile-photo");
      div.style.transform = `perspective(1px) translate3d(-70px, -70px, 0) scale(0.25)`;
      div.dataset.pos = "0";
    },
  });
  menuButton.disabled = false;
}

const startInvisible = "start-invisible";
$$(`.${startInvisible}`).forEach((elem) => {
  elem.classList.remove(startInvisible);
});

// Listener for HMR
// @ts-ignore
if (process.env.NODE_ENV !== "production") {
  addEventListener("afterRouting", () => {
    if (document.body.textContent!.includes("{{") && canBindReactiveDOM()) {
      setBindings();
    }
    $$(`.${startInvisible}`).forEach((elem) => {
      elem.classList.remove(startInvisible);
    });
  });
}
