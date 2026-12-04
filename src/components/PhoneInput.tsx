"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { countries, type Country } from "@/content/countries";
import { composePhone } from "@/lib/phone";
import Icon from "./Icon";

const PAKISTAN = countries.find((c) => c[0] === "PK")!;

const Flag = ({ code }: { code: string }) => (
  // Tiny local SVGs, lazy-loaded as the list scrolls; next/image would add nothing here.
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/flags/${code}.svg`}
    alt=""
    width={24}
    height={16}
    loading="lazy"
    className="h-4 w-6 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.12)]"
  />
);

// Phone field with a country-code picker (flag + calling code, searchable), Pakistan by default.
// The visitor types the rest of the number; the full number (+92 3001234567) is posted through a hidden
// input named "phone". `error` shows the message under the field; `fieldProps` carries aria-invalid etc.
export default function PhoneInput({
  labelText,
  error,
  fieldClass,
  fieldProps,
}: {
  labelText: React.ReactNode;
  error: boolean;
  fieldClass: string;
  fieldProps: Record<string, unknown>;
}) {
  const [country, setCountry] = useState<Country>(PAKISTAN);
  const [national, setNational] = useState("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const inputId = `${id}-input`;
  const listId = `${id}-list`;

  // Search by name ("pak"), or by calling code ("92", "+92").
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return countries;
    const digits = q.replace(/^\+/, "");
    if (/^\d+$/.test(digits)) return countries.filter((c) => c[2].startsWith(digits));
    const starts = countries.filter((c) => c[1].toLowerCase().startsWith(q));
    const contains = countries.filter((c) => !c[1].toLowerCase().startsWith(q) && c[1].toLowerCase().includes(q));
    return [...starts, ...contains];
  }, [query]);

  // Close when clicking or tapping outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // On open: focus the search box and show the chosen country, like a native picker.
  useEffect(() => {
    if (!open) return;
    search.current?.focus({ preventScroll: true });
    list.current?.parentElement?.scrollIntoView({ block: "nearest" });
    // Centre the chosen country in the list (scrollTop, so the page itself doesn't move).
    const ul = list.current;
    const item = ul?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (ul && item) ul.scrollTop = item.offsetTop - ul.clientHeight / 2 + item.offsetHeight / 2;
    // Only on opening: later moves are handled below.
  }, [open]);

  // Keep the highlighted country in view while moving with the arrow keys.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const openList = () => {
    setQuery("");
    setActive(Math.max(0, countries.indexOf(country)));
    setOpen(true);
  };
  const choose = (c: Country) => {
    setCountry(c);
    setOpen(false);
    document.getElementById(inputId)?.focus();
  };

  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault(); // never submit the form from the search box
      if (shown[active]) choose(shown[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const [code, name, dial] = country;

  return (
    <div ref={root} className="group relative">
      <label htmlFor={inputId} className="block">
        {labelText}
      </label>
      <input type="hidden" name="phone" value={composePhone(dial, national)} />
      <div className="flex items-stretch">
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`Country code: ${name} +${dial}`}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              openList();
            }
          }}
          className={`flex shrink-0 items-center gap-1.5 border-b py-3 pr-3 text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-garden group-has-[[aria-invalid=true]]:border-[#a33a2b] ${
            open ? "border-brass-dark" : "border-ink/50"
          }`}
        >
          <Flag code={code} />
          <span className="tabular-nums">+{dial}</span>
          <Icon name="chevron" className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <input
          {...fieldProps}
          id={inputId}
          data-field="phone"
          type="tel"
          required
          inputMode="tel"
          autoComplete="tel-national"
          enterKeyHint="next"
          placeholder={dial === "92" ? "300 1234567" : "Phone number"}
          value={national}
          onChange={(e) => setNational(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1`}
        />
      </div>
      {/* Right under the field, so it stays in view above the phone keyboard. */}
      {error && (
        <span id="form-error" role="alert" className="mt-2 block text-sm text-[#a33a2b]">
          {dial === "92"
            ? "Please enter your full phone number, like 300 1234567."
            : "Please check your phone number."}
        </span>
      )}

      {open && (
        <div className="absolute inset-x-0 top-full z-[45] mt-1.5 sm:right-auto sm:w-80 scroll-mt-20 rounded-md border border-ink/10 bg-[#fbf8f2] shadow-[0_16px_40px_rgb(0_0_0/0.14)]">
          <div className="flex items-center gap-2 border-b border-ink/15 px-3.5">
            <Icon name="search" className="size-4 shrink-0 text-muted" />
            <input
              ref={search}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
              aria-label="Search countries"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onSearchKey}
              className="min-w-0 flex-1 border-0 bg-transparent py-3 text-base text-ink placeholder:text-ink/60 focus:ring-0 focus:outline-none"
            />
          </div>
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label="Country codes"
            className="relative max-h-[min(16rem,45dvh)] overflow-y-auto overscroll-contain p-1.5"
          >
            {shown.map((c, i) => {
              const selected = c === country;
              return (
                <li
                  key={c[0]}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(c)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded px-3 py-2 text-[0.96875rem] ${
                    i === active ? "bg-brass/25 ring-1 ring-brass-dark/40 ring-inset" : ""
                  } ${selected ? "font-semibold" : ""}`}
                >
                  <Flag code={c[0]} />
                  <span className="min-w-0 flex-1 truncate">{c[1]}</span>
                  <span className="text-muted tabular-nums">+{c[2]}</span>
                </li>
              );
            })}
            {shown.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">No country found</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
