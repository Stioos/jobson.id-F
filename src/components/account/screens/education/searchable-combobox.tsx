"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface ComboboxOption {
  value: string;
  label: string;
  group?: string;
  icon?: React.ReactNode;
}

interface SearchableComboboxProps {
  options: (string | ComboboxOption)[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  allowManualEntry?: boolean;
  manualEntryPlaceholder?: string;
  showSearchIcon?: boolean;
  chevronPosition?: "left" | "right";
  selectedValues?: string[];
  keepOpenOnSelect?: boolean;
  className?: string;
  disabled?: boolean;
}

/**
 * Searchable combobox built on shadcn Popover + Command (cmdk).
 *
 * - Type-to-search across all options
 * - Optional grouped display (when options carry a `group` field)
 * - "Other / Add Manually" support: when `allowManualEntry` is true, an extra
 *   command item lets the user enter a custom value via a small inline input
 */
export function SearchableCombobox({
  options,
  value,
  onChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found.",
  allowManualEntry = true,
  manualEntryPlaceholder = "Enter manually…",
  showSearchIcon = false,
  chevronPosition = "right",
  selectedValues,
  keepOpenOnSelect = false,
  className,
  disabled = false,
}: SearchableComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [manualMode, setManualMode] = React.useState(false);
  const [manualValue, setManualValue] = React.useState("");
  const [searchQuery, setSearchQuery] = React.useState("");

  // Normalize incoming options
  const normalized: ComboboxOption[] = React.useMemo(
    () =>
      options.map((o) =>
        typeof o === "string" ? { value: o, label: o } : { group: undefined, ...o }
      ),
    [options]
  );

  // Group options for display
  const grouped = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>();
    for (const o of normalized) {
      const g = o.group || "All";
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(o);
    }
    return Array.from(map.entries());
  }, [normalized]);

  const hasGroups = grouped.length > 1 || (grouped.length === 1 && grouped[0][0] !== "All");

  const handleSelect = (val: string) => {
    onChange(val);
    if (!keepOpenOnSelect) {
      setOpen(false);
    }
    setManualMode(false);
    setManualValue("");
    setSearchQuery("");
  };

  const handleManualSubmit = () => {
    const trimmed = manualValue.trim();
    if (!trimmed) return;
    handleSelect(trimmed);
  };

  const isSelectedVal = (val: string) =>
    selectedValues ? selectedValues.includes(val) : value === val;

  const selectedOption = React.useMemo(
    () => (value ? normalized.find((o) => o.value === value) : undefined),
    [value, normalized]
  );

  const triggerLabel = React.useMemo(() => {
    if (selectedValues && selectedValues.length > 0) {
      return selectedValues
        .map((v) => normalized.find((o) => o.value === v)?.label ?? v)
        .join(", ");
    }
    if (!value) return null;
    return selectedOption ? selectedOption.label : value; // show custom/manual value as-is
  }, [value, selectedValues, normalized, selectedOption]);
  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || open || normalized.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const currentIdx = normalized.findIndex((o) => o.value === value);
      const nextIdx =
        e.key === "ArrowDown"
          ? currentIdx < 0
            ? 0
            : (currentIdx + 1) % normalized.length
          : currentIdx <= 0
            ? normalized.length - 1
            : currentIdx - 1;
      onChange(normalized[nextIdx].value);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            "h-10 w-full justify-between rounded-xl border border-border bg-background px-3 text-xs font-normal text-foreground shadow-none transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:hover:bg-white/[0.04]",
            open && "border-violet-500/60 ring-2 ring-violet-500/15",
            !value && (!selectedValues || selectedValues.length === 0) && "text-muted-foreground dark:text-slate-400",
            className
          )}
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            {chevronPosition === "left" && (
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
            )}
            {showSearchIcon && (
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            {selectedOption?.icon && (
              <span className="flex shrink-0 items-center">{selectedOption.icon}</span>
            )}
            <span className="truncate">{triggerLabel || placeholder}</span>
          </span>
          {chevronPosition === "right" && (
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] min-w-[260px] max-w-[92vw] rounded-xl border border-border bg-popover p-0 shadow-xl dark:border-white/10"
        align="start"
        side="bottom"
        avoidCollisions={false}
      >
        {manualMode ? (
          <div className="flex flex-col gap-2 p-2">
            <input
              autoFocus
              type="text"
              value={manualValue}
              onChange={(e) => setManualValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleManualSubmit();
                }
              }}
              placeholder={manualEntryPlaceholder}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 rounded-md text-xs"
                onClick={() => {
                  setManualMode(false);
                  setManualValue("");
                }}
              >
                Back
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-7 rounded-md bg-cyan-500 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                onClick={handleManualSubmit}
              >
                Use this
              </Button>
            </div>
          </div>
        ) : (
          <Command
            filter={(itemValue, search) => {
              const q = search.trim().toLowerCase();
              if (!q) return 1;
              return itemValue.toLowerCase().includes(q) ? 1 : 0;
            }}
          >
            <CommandInput
              placeholder={searchPlaceholder}
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="h-10 text-xs"
            />
            <CommandList className="max-h-64 p-1">
              <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">
                {allowManualEntry && searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => handleSelect(searchQuery.trim())}
                    className="mx-auto inline-flex items-center gap-1.5 rounded-lg bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-500/25 dark:text-violet-300 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add &ldquo;{searchQuery.trim()}&rdquo;
                  </button>
                ) : (
                  emptyText
                )}
              </CommandEmpty>
              {hasGroups
                ? grouped.map(([group, items]) => (
                    <CommandGroup key={group} heading={group} className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {items.map((o) => (
                        <CommandItem
                          key={o.value}
                          value={o.label}
                          onSelect={() => handleSelect(o.value)}
                          className="cursor-pointer rounded-lg px-2.5 py-2 text-xs data-[selected=true]:bg-violet-500/10 data-[selected=true]:text-foreground dark:data-[selected=true]:bg-violet-500/20"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-3.5 w-3.5 text-violet-600 dark:text-violet-400",
                              isSelectedVal(o.value) ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {o.icon && <span className="mr-2 flex shrink-0 items-center">{o.icon}</span>}
                          <span className="truncate">{o.label}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))
                : (
                  <CommandGroup>
                    {normalized.map((o) => (
                      <CommandItem
                        key={o.value}
                        value={o.label}
                        onSelect={() => handleSelect(o.value)}
                        className="cursor-pointer rounded-lg px-2.5 py-2 text-xs data-[selected=true]:bg-violet-500/10 data-[selected=true]:text-foreground dark:data-[selected=true]:bg-violet-500/20"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-3.5 w-3.5 text-violet-600 dark:text-violet-400",
                            isSelectedVal(o.value) ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {o.icon && <span className="mr-2 flex shrink-0 items-center">{o.icon}</span>}
                        <span className="truncate">{o.label}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              {allowManualEntry && (
                <CommandGroup className="mt-1 border-t border-border/60 pt-1 dark:border-white/10">
                  <CommandItem
                    value="__manual_entry__"
                    onSelect={() => setManualMode(true)}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-violet-600 data-[selected=true]:bg-violet-500/10 data-[selected=true]:text-violet-700 dark:text-violet-400 dark:data-[selected=true]:bg-violet-500/20"
                  >
                    <Plus className="mr-2 h-3.5 w-3.5" />
                    Other / Add manually
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}
