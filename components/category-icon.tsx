import {
  Armchair,
  Bell,
  BookOpen,
  Candy,
  ChefHat,
  Cookie,
  Footprints,
  House,
  Leaf,
  Package,
  PackageSearch,
  Pill,
  Plug,
  Shirt,
  Soup,
  ToyBrick,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Medicines: Pill,
  Foods: Soup,
  Sweets: Candy,
  Snacks: Cookie,
  Spices: Leaf,
  "Brass idols": Bell,
  Clothes: Shirt,
  "Shoes & slippers": Footprints,
  Books: BookOpen,
  Utensils: ChefHat,
  Samples: PackageSearch,
  "Home shifting": House,
  "Small electricals": Plug,
  Toys: ToyBrick,
  Furniture: Armchair,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Package;
  return <Icon aria-hidden className={className} strokeWidth={1.5} />;
}
