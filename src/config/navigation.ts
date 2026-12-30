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
  phone: "+880 1932-878112",
  label: "Contact us: +880 1932-878112",
  href: "tel:+8801932878112",
};

export const FOOTER_GET_INVOLVED_ITEMS: readonly NavItem[] = [
  { label: "Create Event", href: "/create-event" },
  { label: "Manage Events", href: "/manage-events" },
  { label: "Joined Events", href: "/joined-events" },
  { label: "My Profile", href: "/profile" },
  { label: "Join as Volunteer", href: "/register" },
];

export const FOOTER_CAUSE_ITEMS: readonly NavItem[] = [
  { label: "Donation", href: "/upcoming-events?type=Donation" },
  { label: "Cleanup", href: "/upcoming-events?type=Cleanup" },
  { label: "Plantation", href: "/upcoming-events?type=Plantation" },
  { label: "Food Drive", href: "/upcoming-events?type=Food%20Drive" },
  { label: "Education", href: "/upcoming-events?type=Education" },
  { label: "Healthcare", href: "/upcoming-events?type=Healthcare" },
];

export const FOOTER_CONTACT_INFO = {
  addressLine1: "House 24, Road 7, Dhanmondi",
  addressLine2: "Dhaka 1209, Bangladesh",
  phone: "+880 1932-878112",
  phoneHref: "tel:+8801932878112",
  email: "contact@goodtogether.org",
  emailHref: "mailto:contact@goodtogether.org",
  hours: "Sun – Thu: 9am – 6pm",
};
