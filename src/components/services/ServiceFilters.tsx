"use client";

import { Search, RotateCcw } from "lucide-react";

export type SortOrder = "default" | "low-high" | "high-low";

interface ServiceFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  selectedLocation: string;
  setSelectedLocation: (value: string) => void;
  sortOrder: SortOrder;
  setSortOrder: (value: SortOrder) => void;
  categories: string[];
  locations: string[];
  onReset: () => void;
}

export default function ServiceFilters({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  selectedLocation,
  setSelectedLocation,
  sortOrder,
  setSortOrder,
  categories,
  locations,
  onReset,
}: ServiceFiltersProps) {
  const selectClassName =
      "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground outline-none focus:border-primary";
  return (
    <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-card-foreground">
          Find Your Wedding Services
        </h2>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2 text-sm font-medium text-primary transition hover:opacity-80"
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div>
          <label
            htmlFor="service-search"
            className="mb-2 block text-sm font-medium text-muted-foreground"
          >
            Search Services
          </label>

          <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3 focus-within:border-primary">
            <Search size={17} className="shrink-0 text-muted-foreground" />

            <input
              id="service-search"
              type="search"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
                  className="h-11 w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="service-category"
            className="mb-2 block text-sm font-medium text-muted-foreground"
          >
            Category
          </label>

          <select
            id="service-category"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className={selectClassName}
          >
            <option className="bg-card text-card-foreground" value="">
              All Categories
            </option>

            {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                  className="bg-card text-card-foreground"
                >
                  {category}
                </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label
            htmlFor="service-location"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Location
          </label>

          <select
            id="service-location"
            value={selectedLocation}
            onChange={(event) => setSelectedLocation(event.target.value)}
            className={selectClassName}
          >
            <option value="">All Locations</option>

            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        {/* Price Sorting */}
        <div>
          <label
            htmlFor="service-sort"
            className="mb-2 block text-sm font-medium text-muted-foreground"
          >
            Sort by Price
          </label>

          <select
            id="service-sort"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as SortOrder)
            }
            className={selectClassName}
          >
            <option value="default">Default Order</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>
      </div>
    </section>
  );
}