export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Upcoming Events", href: "/upcoming-events" },
  { label: "Features", href: "/#features" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Newsletter", href: "/#newsletter" },
];

export interface PrivateNavItem extends NavItem {
  description: string;
  icon: "create" | "manage" | "joined" | "profile";
}

export const USER_DROPDOWN_ITEMS: readonly PrivateNavItem[] = [
  {
    label: "Create Event",
    href: "/create-event",
    description: "Host a new community drive",
    icon: "create",
  },
  {
    label: "Manage Events",
    href: "/manage-events",
    description: "Edit or remove your events",
    icon: "manage",
  },
  {
    label: "Joined Events",
    href: "/joined-events",
    description: "Track events you joined",
    icon: "joined",
  },
  {
    label: "Profile",
    href: "/profile",
    description: "View & update your details",
    icon: "profile",
  },
];

export const TOP_HEADER_CONTACT = {
  label: "Contact us: +880 1711-000000",
  href: "tel:+8801711000000",
};
