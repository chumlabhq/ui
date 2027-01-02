"use client";

import { useState } from "react";
import { CascadingDropdown, type CascadingOption, type CascadingValue } from "@chumlab/ui/cascading-dropdown";

const searchableCategoryOptions: CascadingOption[] = [
  {
    value: "electronics",
    label: "Electronics",
    selectionMode: "single" as const,
    children: [
      { value: "smartphones", label: "Smartphones" },
      { value: "laptops", label: "Laptops" },
      { value: "tablets", label: "Tablets" },
      { value: "headphones", label: "Headphones" },
      { value: "cameras", label: "Cameras" },
      { value: "speakers", label: "Speakers" },
      { value: "monitors", label: "Monitors" },
      { value: "keyboards", label: "Keyboards" },
      { value: "mice", label: "Mice" },
      { value: "printers", label: "Printers" },
    ],
  },
  {
    value: "clothing",
    label: "Clothing",
    selectionMode: "multi" as const,
    children: [
      { value: "shirts", label: "Shirts" },
      { value: "pants", label: "Pants" },
      { value: "dresses", label: "Dresses" },
      { value: "jackets", label: "Jackets" },
      { value: "shoes", label: "Shoes" },
      { value: "hats", label: "Hats" },
      { value: "socks", label: "Socks" },
      { value: "scarves", label: "Scarves" },
      { value: "belts", label: "Belts" },
      { value: "gloves", label: "Gloves" },
    ],
  },
  {
    value: "home",
    label: "Home & Garden",
    selectionMode: "single" as const,
    children: [
      { value: "furniture", label: "Furniture" },
      { value: "lighting", label: "Lighting" },
      { value: "rugs", label: "Rugs" },
      { value: "curtains", label: "Curtains" },
      { value: "bedding", label: "Bedding" },
      { value: "kitchenware", label: "Kitchenware" },
      { value: "gardening", label: "Gardening Tools" },
      { value: "plants", label: "Plants" },
    ],
  },
  {
    value: "sports",
    label: "Sports & Outdoors",
    selectionMode: "multi" as const,
    children: [
      { value: "running", label: "Running" },
      { value: "cycling", label: "Cycling" },
      { value: "swimming", label: "Swimming" },
      { value: "yoga", label: "Yoga" },
      { value: "camping", label: "Camping" },
      { value: "hiking", label: "Hiking" },
      { value: "fishing", label: "Fishing" },
      { value: "basketball", label: "Basketball" },
    ],
  },
  {
    value: "books",
    label: "Books",
    selectionMode: "single" as const,
    children: [
      { value: "fiction", label: "Fiction" },
      { value: "non-fiction", label: "Non-Fiction" },
      { value: "science", label: "Science" },
      { value: "history", label: "History" },
      { value: "biography", label: "Biography" },
      { value: "poetry", label: "Poetry" },
      { value: "comics", label: "Comics & Manga" },
    ],
  },
];

export default function CascadingDropdownExample() {
  const [styledSearchValue2, setStyledSearchValue2] = useState<CascadingValue>({});
  return (
    <div className="w-full sm:max-w-96">
      <CascadingDropdown
        options={searchableCategoryOptions}
        value={styledSearchValue2}
        onValueChange={(val) => setStyledSearchValue2(val)}
        placeholder="Purple search theme..."
        showMenuSearch
        showSubmenuSearch
        menuSearchPlaceholder="Search categories..."
        submenuSearchPlaceholder="Filter items..."
        searchIcon={
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className="w-4 h-4 shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z"
              clipRule="evenodd"
            />
          </svg>
        }
        classes={{
          searchControl: "flex items-center gap-2 px-3 py-2.5 bg-violet-500/10 border-b border-violet-500",
          searchInput: "flex-1 bg-transparent text-sm focus:outline-none text-[color-mix(in_srgb,#7c3aed_45%,var(--cl-text))] placeholder:text-cl-text-tertiary",
          searchIcon: "w-4 h-4 shrink-0 text-[color-mix(in_srgb,#7c3aed_65%,var(--cl-text))]",
          subSearchControl: "flex items-center gap-1.5 mx-2 mt-1.5 mb-1 px-1 py-1 border-b border-violet-500",
          subSearchInput: "flex-1 bg-transparent text-xs focus:outline-none text-[color-mix(in_srgb,#7c3aed_45%,var(--cl-text))] placeholder:text-cl-text-tertiary",
          subSearchIcon: "w-3 h-3 shrink-0 text-[color-mix(in_srgb,#7c3aed_65%,var(--cl-text))]",
        }}
      />
    </div>
  );
}
