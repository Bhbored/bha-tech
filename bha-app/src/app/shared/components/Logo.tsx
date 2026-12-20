import { Link } from "react-router-dom";

export function BrandMark() {
  return (
    <svg viewBox="0 0 1870 575" fill="currentColor" aria-hidden="true" className="brand-mark">
      <path
        fillRule="evenodd"
        d="M0 0h409c192 0 216 174 142 268 129 73 109 307-114 307H0V231h392c120 0 113-124 4-124H0ZM106 334v140h325c113 0 110-140-3-140Z"
      />
      <path d="M663 0h111v226h342V0h112v416L1504 0l366 575h-152l-218-359-232 359h-152V325H774v250H663Z" />
      <path fill="var(--brand)" d="M816 364h206L816 575Z" />
    </svg>
  );
}

export function BrandLockup() {
  return (
    <>
      <BrandMark />
      <span>TECH</span>
    </>
  );
}

export function Logo() {
  return (
    <Link to="/" className="brand-logo" aria-label="BHA Tech home">
      <BrandLockup />
    </Link>
  );
}
