import { observe } from "progressive-picture";
import { setReactivity, $, $$, hydro } from "hydro-js";
import { addPlace, openMenu, closeMenu } from "./animation.js";

observe();

const headerImg = $(".header-img")!;
const followElem = $(".follow")!;
const span = $(".follow span")!;
const menuDrawer = $(".menudrawer") as HTMLElement;
const menuButton = $("[aria-controls='site-menu']") as HTMLButtonElement;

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
const scheduleBindings = () =>
  canBindReactiveDOM()
    ? setBindings()
    : requestAnimationFrame(scheduleBindings);

scheduleBindings();

function setBindings() {
  setReactivity(document.body, {
    toggle() {
      followElem.classList.toggle("active-follow");
      const willFollow = span.textContent === "Follow";
      followElem.setAttribute("aria-pressed", String(willFollow));
      if (willFollow) {
        span.textContent = "✔ Following";
        hydro.person.followers += 1;
      } else {
        span.textContent = "Follow";
        hydro.person.followers -= 1;
      }
    },
    toggleMenu() {
      setMenuOpen(!isOpen);
    },
    savePlace({ currentTarget }: Event) {
      const button = currentTarget as HTMLButtonElement;
      addPlace();
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("aria-pressed") !== "true"),
      );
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
      const pIdx = Number(profileClass.slice("profile-".length));

      const newPerson = { ...hydro.persons[pIdx] };
      hydro.person.fullname = newPerson.fullname;
      hydro.person.firstname = newPerson.firstname;
      hydro.person.followers = newPerson.followers;
      hydro.person.following = newPerson.following;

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
