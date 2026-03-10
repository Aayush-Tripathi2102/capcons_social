/* eslint-disable react-hooks/immutability */
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  defaultCountries,
  FlagImage,
  parseCountry,
  usePhoneInput,
} from "react-international-phone";
import { AtSign, Check, ChevronDown, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";

const RE_HAS_AT = /@/;
const RE_PHONE_START = /^[+\d]/;
const RE_PHONE_CHARS = /^[+\d\s()\-]*$/;
const RE_HAS_ALPHA = /[a-zA-Z]/;

type InputMode = "email" | "phone";

function detectMode(val: string, emailLocked: boolean): InputMode {
  if (!val) return "email";
  if (emailLocked || RE_HAS_AT.test(val)) return "email";
  if (RE_HAS_ALPHA.test(val) && !RE_PHONE_START.test(val)) return "email";
  if (RE_PHONE_START.test(val) && RE_PHONE_CHARS.test(val)) return "phone";
  return "email";
}

export interface SmartContactInputProps {
  defaultCountry?: string;
  value?:
    | string
    | {
        value: string;
        mode: "email" | "phone";
        phone?: string;
        dialCode?: string;
      };
  onChange?: (data: {
    value: string;
    mode: "email" | "phone";
    phone?: string;
    dialCode?: string;
  }) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
  label?: string;
  hint?: string;
  id?: string;
  name?: string;
  autoComplete?: string;
  type?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

function CountryMenuItems({
  selectedIso2,
  onSelect,
}: {
  selectedIso2: string;
  onSelect: (iso2: string) => void;
}) {
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => searchRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, []);

  const filtered = defaultCountries.filter((c) => {
    const p = parseCountry(c);
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      `+${p.dialCode}`.includes(search) ||
      p.iso2.includes(search.toLowerCase())
    );
  });

  return (
    <>
      <div className="flex items-center gap-2 border-b border-input px-3 py-2">
        <Search
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <input
          ref={searchRef}
          className="w-full bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground/60"
          placeholder="Search country or code…"
          value={search}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="max-h-60 overflow-y-auto overscroll-contain">
        {filtered.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            No results
          </p>
        )}
        {filtered.map((c) => {
          const country = parseCountry(c);
          return (
            <MenuItem key={country.iso2} onClick={() => onSelect(country.iso2)}>
              <FlagImage
                iso2={country.iso2}
                size={18}
                className="shrink-0 rounded-[2px]"
              />
              <span className="flex-1 truncate">{country.name}</span>
              <span className="tabular-nums text-xs text-muted-foreground">
                +{country.dialCode}
              </span>
              {country.iso2 === selectedIso2 && (
                <Check className="size-3.5 text-primary" aria-hidden />
              )}
            </MenuItem>
          );
        })}
      </div>
    </>
  );
}

export function SmartContactInput({
  defaultCountry = "us",
  value: controlledValue,
  onChange,
  placeholder,
  disabled,
  size = "default",
  className,
  label = "Email or phone",
  id,
  name,
  onBlur,
  autoComplete: customAutoComplete,
  type: customType,
  "aria-invalid": ariaInvalid,
}: SmartContactInputProps) {
  const getInitialValue = () => {
    if (typeof controlledValue === "object" && controlledValue !== null) {
      return controlledValue.value;
    }
    return controlledValue ?? "";
  };

  const [rawValue, setRawValue] = useState(getInitialValue());
  const [mode, setMode] = useState<InputMode>(
    typeof controlledValue === "object" && controlledValue !== null
      ? controlledValue.mode
      : "email",
  );
  const [emailLocked, setEmailLocked] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const prevMode = useRef<InputMode>(mode);

  // Sync internal state when controlled value changes from outside
  useEffect(() => {
    if (typeof controlledValue === "object" && controlledValue !== null) {
      setRawValue(controlledValue.value);
      setMode(controlledValue.mode);
    } else if (typeof controlledValue === "string") {
      setRawValue(controlledValue);
      // We don't automatically know the mode from just a string if it changed from outside,
      // but detectMode will help if it's called.
    }
  }, [controlledValue]);

  const {
    inputValue: phoneValue,
    handlePhoneValueChange,
    inputRef: phoneRef,
    country,
    setCountry,
  } = usePhoneInput({
    defaultCountry,
    value: mode === "phone" ? rawValue : "",
    countries: defaultCountries,
    onChange: ({ inputValue, phone }) => {
      if (mode === "phone")
        onChange?.({
          value: inputValue,
          mode: "phone",
          phone,
          dialCode: country.dialCode,
        });
    },
  });

  // ── Country select handler ────────────────────────────────────────
  const handleCountrySelect = useCallback(
    (iso2: string) => {
      setCountry(iso2);
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [setCountry],
  );

  // ── Main input change ─────────────────────────────────────────────
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;

      const nextLock =
        val === ""
          ? false
          : emailLocked ||
            RE_HAS_AT.test(val) ||
            (RE_HAS_ALPHA.test(val) && !RE_PHONE_START.test(val));

      setEmailLocked(nextLock);

      const nextMode = detectMode(val, nextLock);
      setMode(nextMode);

      if (nextMode === "phone") {
        // Delegate to react-international-phone
        handlePhoneValueChange(e);
      } else {
        setRawValue(val);
        onChange?.({ value: val, mode: "email" });
      }

      // Restore focus + caret on mode switch
      if (nextMode !== prevMode.current) {
        prevMode.current = nextMode;
        requestAnimationFrame(() => {
          const el = inputRef.current;
          if (el) {
            el.focus();
            el.setSelectionRange(el.value.length, el.value.length);
          }
        });
      }
    },
    [emailLocked, handlePhoneValueChange, onChange],
  );

  const displayValue = mode === "phone" ? phoneValue : rawValue;
  const inputType = mode === "email" ? "email" : "tel";
  const inputMode = mode === "email" ? "email" : "tel";
  const autoComplete = mode === "email" ? "email" : "tel";
  const defaultPlaceholder =
    mode === "email" ? "you@example.com" : `+${country.dialCode} 000 000 0000`;

  return (
    <InputGroup className="overflow-hidden!">
      {/* ── Phone mode: country selector addon ── */}
      {mode === "phone" && (
        <InputGroupAddon align="inline-start">
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-full gap-1.5 rounded-none px-2 text-sm"
                  aria-label={`Country: ${country.name}`}
                  disabled={disabled}
                />
              }
            >
              <FlagImage
                iso2={country.iso2}
                size={18}
                className="rounded-[2px] pl-1"
              />
              <span className="tabular-nums text-xs text-muted-foreground">
                +{country.dialCode}
              </span>
              <ChevronDown
                className="size-3 text-muted-foreground/60"
                aria-hidden
              />
            </MenuTrigger>
            <MenuPopup className="w-72 p-0" align="start">
              <CountryMenuItems
                selectedIso2={country.iso2}
                onSelect={handleCountrySelect}
              />
            </MenuPopup>
          </Menu>
        </InputGroupAddon>
      )}

      {/* ── Email mode: @ icon addon ── */}
      {mode === "email" && (
        <InputGroupAddon align="inline-start" className=" pl-2">
          <InputGroupText className=" size-5 pl-0.5">
            <AtSign className="size-4" aria-hidden />
          </InputGroupText>
        </InputGroupAddon>
      )}

      {/* ── The actual input — single DOM node, never remounted ── */}
      <InputGroupInput
        id={id}
        name={name}
        ref={(el) => {
          // Assign to our main ref
          (
            inputRef as React.MutableRefObject<HTMLInputElement | null>
          ).current = el;

          // Assign to react-international-phone's ref
          // Using a safer approach to avoid 'never' issues or type mismatches
          if (phoneRef) {
            if (typeof phoneRef === "function") {
              (phoneRef as (instance: HTMLInputElement | null) => void)(el);
            } else {
              (
                phoneRef as React.MutableRefObject<HTMLInputElement | null>
              ).current = el;
            }
          }
        }}
        type={customType || inputType}
        inputMode={inputMode}
        autoComplete={customAutoComplete || autoComplete}
        value={displayValue}
        onChange={handleChange}
        onBlur={onBlur}
        placeholder={placeholder ?? defaultPlaceholder}
        className="bg-white text-xs!"
        disabled={disabled}
        size={size}
        aria-label={label}
        aria-invalid={ariaInvalid}
      />
    </InputGroup>
  );
}
