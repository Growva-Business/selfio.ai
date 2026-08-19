const links = [
  { href: "/royal-portrait", label: "Royal Portrait" },
  { href: "/magic-self", label: "Magic Self" },
  { href: "/wedding-photo", label: "Wedding Photo" },
  { href: "/kid-to-adult", label: "Kid to Adult" },
  { href: "/travel-studio", label: "Travel Studio" },
  { href: "/fitness", label: "Fitness" },
  { href: "/group-photo", label: "Group Photo" },
  { href: "/pricing", label: "Pricing" },
];

export default function Sidebar() {
  return (
    <nav className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Selfio.ai</p>
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} className="block rounded px-2 py-1 text-sm hover:bg-gray-100">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
