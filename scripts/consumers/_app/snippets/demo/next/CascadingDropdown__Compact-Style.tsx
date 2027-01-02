import { CascadingDropdown, type CascadingOption } from "@chumlab/ui/cascading-dropdown";

const categoryOptions: CascadingOption[] = [
  {
    value: "electronics",
    label: "Electronics",
    selectionMode: "single",
    children: [
      { value: "phones", label: "Phones" },
      { value: "laptops", label: "Laptops" },
      { value: "tablets", label: "Tablets" },
      { value: "accessories", label: "Accessories" },
    ],
  },
  {
    value: "clothing",
    label: "Clothing",
    selectionMode: "single",
    children: [
      { value: "mens", label: "Men's" },
      { value: "womens", label: "Women's" },
      { value: "kids", label: "Kids" },
    ],
  },
  {
    value: "home",
    label: "Home & Garden",
    selectionMode: "single",
    children: [
      { value: "furniture", label: "Furniture" },
      { value: "decor", label: "Decor" },
      { value: "garden", label: "Garden" },
    ],
  },
];

export default function CascadingDropdownExample() {
  return (
    <CascadingDropdown
      options={categoryOptions}
      placeholder="Compact..."
      classes={{
        root: "",
        control: "",
        // pointer-coarse:min-h-11: compact for a mouse, a 44px target for a finger.
        trigger: "flex items-center justify-between gap-1.5 w-full px-2.5 py-1.5 pointer-coarse:min-h-11 text-xs rounded-cl-md transition-colors cursor-pointer border border-cl-border-input bg-cl-bg-panel text-cl-text-chrome hover:border-cl-border-input-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cl-accent",
        content: "rounded-cl-md shadow-lg overflow-visible bg-cl-bg-elevated border border-cl-border",
        item: "flex items-center justify-between px-2.5 py-1.5 pointer-coarse:min-h-11 cursor-pointer text-xs hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover text-cl-text-secondary first:rounded-t-cl-md last:rounded-b-cl-md",
        subContent: "rounded-cl-md shadow-lg ms-0.5 bg-cl-bg-elevated border border-cl-border",
        subPositioner: "",
        subItem: "flex items-center gap-1.5 px-2.5 py-1.5 pointer-coarse:min-h-11 cursor-pointer text-xs hover:bg-cl-bg-hover data-[highlighted]:bg-cl-bg-hover data-[selected]:bg-cl-accent/10 text-cl-text-secondary first:rounded-t-cl-md last:rounded-b-cl-md",
        label: "block text-sm font-medium mb-1 text-cl-text-secondary",
        message: "text-sm mt-1 text-cl-error data-[valid]:text-cl-success",
        icon: "w-3 h-3",
        itemIcon: "w-3 h-3",
        itemIndicator: "w-4 h-4 shrink-0 text-cl-accent",
        itemControl: "w-3.5 h-3.5 rounded border flex items-center justify-center border-cl-border-input",
        empty: "px-3 py-4 text-sm text-center text-cl-text-secondary",
        loading: "px-3 py-4 text-sm text-center text-cl-text-secondary",
      }}
    />
  );
}
