import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SidebarGroup } from "@/components/layout/SidebarGroup";
import { navItems } from "@/components/layout/navItems";
import { renderizarComponente } from "./test-utils";

const recursos = navItems.find((item) => item.label === "Recursos");

test("grupo Recursos abre e fica destacado em qualquer página de PEI ou PEA", () => {
  renderizarComponente(<SidebarGroup group={recursos} />, ["/peas"], "*");
  expect(screen.getByRole("button", { name: "Recursos" })).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Consultar PEAs" })).toBeVisible();
});

test("grupo Recursos também abre na área de PEI", () => {
  renderizarComponente(<SidebarGroup group={recursos} />, ["/peis/novo"], "*");
  expect(screen.getByRole("button", { name: "Recursos" })).toHaveAttribute("aria-expanded", "true");
});
