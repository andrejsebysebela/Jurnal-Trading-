import { Award, BarChart3, CalendarDays, CalendarRange, ChefHat, Layers, LayoutDashboard, Settings, Wallet } from "lucide-react";

export const NAV = [
  { section: "journal", items: [
    { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
    { href: "/trades", key: "trades", icon: Layers },
    { href: "/calendar", key: "calendar", icon: CalendarDays },
    { href: "/statistics", key: "statistics", icon: BarChart3 },
    { href: "/certificates", key: "certificates", icon: Award },
  ] },
  { section: "kitchen", items: [
    { href: "/recipes", key: "recipes", icon: ChefHat },
    { href: "/meal-plan", key: "mealPlan", icon: CalendarRange },
  ] },
  { section: "management", items: [
    { href: "/accounts", key: "accounts", icon: Wallet },
    { href: "/settings", key: "settings", icon: Settings },
  ] },
] as const;
