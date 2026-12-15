"use client";
import { Activity, BarChart3, Bell, BellRing, Cpu, Gauge, History, LayoutDashboard, Radio, Settings, ShieldAlert, User, Users } from "lucide-react";
import { Shell, type NavItem } from "./shell";
const ADMIN: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard }, { href: "/admin/sensors", label: "Sensors", icon: Activity },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 }, { href: "/admin/alerts", label: "Alerts", icon: ShieldAlert },
  { href: "/admin/users", label: "Users", icon: Users }, { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/devices", label: "Devices", icon: Cpu }, { href: "/admin/settings", label: "Settings", icon: Settings },
];
const USER: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard }, { href: "/dashboard/sensors", label: "Live Monitoring", icon: Radio },
  { href: "/dashboard/history", label: "Sensor History", icon: History }, { href: "/dashboard/alerts", label: "Alerts", icon: ShieldAlert },
  { href: "/dashboard/notifications", label: "Notifications", icon: BellRing }, { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/dashboard/settings", label: "Settings", icon: Gauge },
];
export const AdminShell = (p: { userName: string; children: React.ReactNode }) => <Shell nav={ADMIN} title="Admin" {...p} />;
export const UserShell = (p: { userName: string; children: React.ReactNode }) => <Shell nav={USER} title="User" {...p} />;
