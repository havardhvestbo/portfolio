// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NavLink, SocialLink } from "@/entities/portfolio/model/portfolio";
import { Navbar } from "@/widgets/navigation/ui/Navbar";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/cv",
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn(), theme: "light" }),
}));

const navLinks: NavLink[] = [
  { href: "/#projects", label: "Projects", group: "primary" },
  { href: "/#contact", label: "Contact", group: "primary" },
  { href: "/cv", label: "CV", group: "secondary" },
];

const social: Record<string, SocialLink> = {
  github: { url: "https://github.com/example", label: "GitHub" },
};

const menuButton = () => screen.getByRole("button", { name: "Menu" });
const queryMenu = () => screen.queryByRole("dialog", { name: "Mobile navigation" });

function openMenu() {
  fireEvent.click(menuButton());
  return within(screen.getByRole("dialog", { name: "Mobile navigation" }));
}

async function expectMenuClosed() {
  await waitFor(() => expect(queryMenu()).not.toBeInTheDocument());
  expect(document.body.style.overflow).toBe("");
  expect(screen.getByRole("banner")).not.toHaveAttribute("inert");
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

describe("Navbar", () => {
  it("marks the page you are on", () => {
    render(<Navbar navLinks={navLinks} social={social} />);

    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");
  });

  it("scrolls to a section that is already on the page instead of leaving it", () => {
    const section = document.createElement("section");
    section.id = "contact";
    section.scrollIntoView = vi.fn();
    document.body.append(section);
    render(<Navbar navLinks={navLinks} social={social} />);

    const stayedOnPage = !fireEvent.click(screen.getByRole("link", { name: "Contact" }));
    const leftThePage = fireEvent.click(screen.getByRole("link", { name: "Projects" }));

    expect(stayedOnPage).toBe(true);
    expect(section.scrollIntoView).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("#contact");
    expect(leftThePage).toBe(true);
  });

  it("holds the page still and moves focus into the menu while it is open", () => {
    render(<Navbar navLinks={navLinks} social={social} />);

    const menu = openMenu();

    expect(document.body.style.overflow).toBe("hidden");
    expect(document.querySelector("header")).toHaveAttribute("inert");
    expect(menu.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("keeps Tab inside the open menu", () => {
    render(<Navbar navLinks={navLinks} social={social} />);
    const menu = openMenu();
    const first = menu.getByRole("button", { name: "Close" });
    const last = menu.getByRole("link", { name: "GitHub" });

    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it.each([
    ["the close button", (menu: ReturnType<typeof within>) => fireEvent.click(menu.getByRole("button", { name: "Close" }))],
    ["a link", (menu: ReturnType<typeof within>) => fireEvent.click(menu.getByRole("link", { name: "Projects" }))],
    ["Escape", () => fireEvent.keyDown(document, { key: "Escape" })],
  ])("closes with %s and hands focus back", async (_, close) => {
    render(<Navbar navLinks={navLinks} social={social} />);

    close(openMenu());

    await expectMenuClosed();
    expect(menuButton()).toHaveFocus();
  });
});
