import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DOCTORS_API, SLOTS_API } from "../../api/services";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setBreadcrumb } from "../../slices/breadcrumbSlice";
import { fetchTreatments } from "../../slices/treatmentSlice";
import SEO from "../SEO";
import { FaHeart, FaPhoneAlt } from "react-icons/fa";
import {
  FiArrowUpRight,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiClock,
  FiGlobe,
  FiUser,
} from "react-icons/fi";
import { BsCalendar3, BsCalendar2Check } from "react-icons/bs";

const ExperienceThumbnail = ({ variant = 0 }) => {
  const skyTop = variant % 2 === 0 ? "#CBE4FF" : "#D6ECFF";
  const skyBottom = "#F4F8FF";
  const gradId = `expSky-${variant % 2}`;

  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${gradId})`} />
      <rect x="0" y="76" width="100" height="24" fill="#D4E3F3" />
      <rect x="14" y="45" width="16" height="33" rx="2" fill="#DCE9F8" />
      <rect x="70" y="45" width="16" height="33" rx="2" fill="#DCE9F8" />
      <rect x="27" y="25" width="46" height="53" rx="3" fill="#FFFFFF" />
      <rect x="25" y="22" width="50" height="5" rx="2" fill="#022B50" />
      <circle cx="50" cy="36" r="7.5" fill="#FDECEF" />
      <path
        d="M48.6 31.8H51.4V34.6H54.2V37.4H51.4V40.2H48.6V37.4H45.8V34.6H48.6V31.8Z"
        fill="#CD1E29"
      />
      <rect x="34" y="48" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="46" y="48" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="58" y="48" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="34" y="56" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="46" y="56" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="58" y="56" width="8" height="5" rx="1" fill="#9BC0E6" />
      <rect x="18" y="52" width="6" height="4.5" rx="1" fill="#7CA8D6" />
      <rect x="18" y="60" width="6" height="4.5" rx="1" fill="#7CA8D6" />
      <rect x="76" y="52" width="6" height="4.5" rx="1" fill="#7CA8D6" />
      <rect x="76" y="60" width="6" height="4.5" rx="1" fill="#7CA8D6" />
      <rect x="43" y="65" width="14" height="13" rx="2" fill="#022B50" />
      <circle cx="14" cy="74" r="7" fill="#5D9956" />
      <circle cx="86" cy="74" r="7" fill="#5D9956" />
    </svg>
  );
};

const ExperienceCircleVisual = ({
  image,
  alt,
  isCurrent,
  variantIndex = 0,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [image]);

  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={alt || "Hospital experience"}
        loading="lazy"
        className="w-full h-full object-cover"
        onError={() => setImgError(true)}
      />
    );
  }

  if (isCurrent) {
    return (
      <span className="text-[#022b50] text-[10.5px] font-extrabold tracking-wide leading-tight text-center uppercase px-2">
        AGASTYA
        <br />
        HOSPITALS
      </span>
    );
  }

  return <ExperienceThumbnail variant={variantIndex} />;
};

const EducationThumbnail = ({ variant }) => {
  if (variant === "ug") {
    return (
      <svg
        viewBox="0 0 80 86"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyUg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8EC5FC" />
            <stop offset="100%" stopColor="#DCEEFF" />
          </linearGradient>
        </defs>
        <rect width="80" height="86" fill="url(#skyUg)" />
        <rect x="0" y="70" width="80" height="16" fill="#7FB069" />
        <rect x="10" y="34" width="60" height="38" fill="#F2DEC0" />
        <polygon points="10,34 40,20 70,34" fill="#D4B483" />
        <rect x="33" y="13" width="14" height="9" rx="2" fill="#E6C99B" />
        <rect x="16" y="40" width="6" height="28" fill="#DFC398" />
        <rect x="28" y="40" width="6" height="28" fill="#DFC398" />
        <rect x="46" y="40" width="6" height="28" fill="#DFC398" />
        <rect x="58" y="40" width="6" height="28" fill="#DFC398" />
        <rect x="36" y="48" width="8" height="24" rx="4" fill="#5C4033" />
        <circle cx="8" cy="64" r="9" fill="#588B47" />
        <circle cx="72" cy="64" r="9" fill="#588B47" />
      </svg>
    );
  }
  if (variant === "pg") {
    return (
      <svg
        viewBox="0 0 80 86"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyPg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6EC1F8" />
            <stop offset="100%" stopColor="#D7EEFF" />
          </linearGradient>
        </defs>
        <rect width="80" height="86" fill="url(#skyPg)" />
        <rect x="0" y="72" width="80" height="14" fill="#B5C7D3" />
        <rect x="8" y="24" width="64" height="50" rx="2" fill="#E6EEF5" />
        <rect x="12" y="29" width="24" height="41" fill="#5FA8D3" />
        <rect x="40" y="34" width="28" height="36" fill="#77B6DB" />
        <line
          x1="12"
          y1="39"
          x2="68"
          y2="39"
          stroke="#E6EEF5"
          strokeWidth="2.5"
        />
        <line
          x1="12"
          y1="50"
          x2="68"
          y2="50"
          stroke="#E6EEF5"
          strokeWidth="2.5"
        />
        <line
          x1="12"
          y1="61"
          x2="68"
          y2="61"
          stroke="#E6EEF5"
          strokeWidth="2.5"
        />
        <rect x="26" y="58" width="12" height="16" fill="#2A628F" />
        <circle cx="10" cy="70" r="7" fill="#5A9352" />
      </svg>
    );
  }
  if (variant === "internship") {
    return (
      <svg
        viewBox="0 0 80 86"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyInt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#92C9F9" />
            <stop offset="100%" stopColor="#E4F2FE" />
          </linearGradient>
        </defs>
        <rect width="80" height="86" fill="url(#skyInt)" />
        <rect x="0" y="70" width="80" height="16" fill="#89A894" />
        <rect x="8" y="28" width="64" height="44" rx="3" fill="#F4EFEA" />
        <rect x="12" y="34" width="56" height="12" rx="2" fill="#FFFFFF" />
        <rect x="18" y="38" width="44" height="2.5" rx="1.2" fill="#637081" />
        <rect x="24" y="42" width="32" height="2" rx="1" fill="#9AA5B1" />
        <rect x="16" y="50" width="14" height="18" rx="1.5" fill="#4682A9" />
        <rect x="33" y="50" width="14" height="22" rx="1.5" fill="#2C5E80" />
        <rect x="50" y="50" width="14" height="18" rx="1.5" fill="#4682A9" />
        <circle cx="70" cy="68" r="8" fill="#528A49" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 86" className="w-full h-full block" aria-hidden="true">
      <defs>
        <linearGradient id="skyFel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#77C3F7" />
          <stop offset="100%" stopColor="#E0F1FF" />
        </linearGradient>
      </defs>
      <rect width="80" height="86" fill="url(#skyFel)" />
      <rect x="0" y="68" width="80" height="18" fill="#6FA35D" />
      <rect x="10" y="30" width="60" height="40" rx="2" fill="#F8FAFC" />
      <rect x="14" y="36" width="52" height="10" fill="#7FB3D5" />
      <rect x="14" y="50" width="52" height="10" fill="#7FB3D5" />
      <line
        x1="28"
        y1="36"
        x2="28"
        y2="60"
        stroke="#F8FAFC"
        strokeWidth="2.5"
      />
      <line
        x1="46"
        y1="36"
        x2="46"
        y2="60"
        stroke="#F8FAFC"
        strokeWidth="2.5"
      />
      <rect x="33" y="61" width="14" height="9" fill="#3B6E8C" />
      <circle cx="12" cy="66" r="8" fill="#4E8342" />
    </svg>
  );
};

const DEFAULT_HOSPITAL = "Agastya Hospitals, LB Nagar, Hyderabad";

const getTodayDateStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDatePill = (dateInput) => {
  if (!dateInput) return null;
  const dateStr = String(dateInput).slice(0, 10);
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    dateStr,
    dayLabel: dayNames[d.getDay()],
    dateNum: String(d.getDate()),
  };
};

const normalizeSlotList = (slots) => {
  if (Array.isArray(slots)) {
    return slots.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof slots === "string") {
    return slots.trim().split(/\s+/).filter(Boolean);
  }
  return [];
};

const stripHtml = (html) => {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
};

const isMeaningfulValue = (val) => {
  if (val === null || val === undefined) return false;
  const text = stripHtml(String(val)).trim();
  if (!text) return false;
  const lower = text.toLowerCase();
  return !["na", "n/a", "not updated", "not available", "none", "-"].includes(
    lower,
  );
};

const extractCleanList = (htmlString) => {
  if (!htmlString || typeof htmlString !== "string") return [];
  const cleanItem = (str) =>
    stripHtml(str)
      .replace(/^[•·\-–—]\s*/, "")
      .trim();

  const liMatches = [...htmlString.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((m) => cleanItem(m[1]))
    .filter(isMeaningfulValue);
  if (liMatches.length > 0) {
    return liMatches;
  }

  return htmlString
    .replace(/<\/(p|div|br|li)>/gi, "\n")
    .split(/\n+/)
    .map(cleanItem)
    .filter(isMeaningfulValue);
};

const extractPublicationsList = (htmlString) => {
  if (!htmlString || typeof htmlString !== "string") return [];
  const rawChunks = [
    ...htmlString.matchAll(/<(li|p)[^>]*>([\s\S]*?)<\/\1>/gi),
  ].map((m) => m[2]);
  const chunks =
    rawChunks.length > 0 ? rawChunks : htmlString.split(/\n+/).filter(Boolean);
  return chunks
    .map((chunk) => {
      const hrefMatch = chunk.match(/href=["']([^"']+)["']/i);
      const text = stripHtml(chunk)
        .replace(/^[•·\-–—]\s*/, "")
        .trim();
      if (!isMeaningfulValue(text)) return null;
      return { text, url: hrefMatch ? hrefMatch[1] : "" };
    })
    .filter(Boolean);
};

const PublicationBanner = ({ item, index }) => {
  if (isMeaningfulValue(item.image)) {
    return (
      <div className="h-[188px] w-full bg-[#eef5fc] overflow-hidden border-b border-[#edf2f7]">
        <img
          src={item.image}
          alt={item.title || "Publication"}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (item.banner === "kssta") {
    return (
      <div className="h-[188px] w-full bg-[#03198a] bg-gradient-to-br from-[#02126e] via-[#041d9c] to-[#082db8] px-4 py-3.5 text-white flex items-center justify-between gap-3 overflow-hidden border-b border-[#edf2f7]">
        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] text-white/80 font-medium mb-1.5 truncate m-0">
            Knee Surgery, Sports Traumatology, Arthroscopy &gt; Article
          </p>
          <p className="text-[12.5px] font-bold leading-snug text-white line-clamp-4 mb-2 m-0">
            {item.bannerHeadline || item.title}
          </p>
          <p className="text-[8.5px] text-white/75 m-0">
            Published: 16 July 2019
          </p>
        </div>
        <div className="w-[76px] shrink-0 flex flex-col items-start">
          <div className="w-[62px] h-[80px] rounded bg-[#0c3fb8] border border-white/30 p-1.5 flex flex-col justify-between shadow-md mb-1.5">
            <span className="text-[11px] font-extrabold tracking-tight text-[#7dd3fc] leading-none">
              KSSTA
            </span>
            <span className="text-[6.5px] leading-tight text-white/85">
              Knee Surgery Sports Traumatology Arthroscopy
            </span>
            <div className="h-3 rounded-sm bg-white/15" />
          </div>
          <span className="text-[7.5px] leading-tight text-white/85 underline">
            Knee Surgery, Sports Traumatology, Arthroscopy
          </span>
        </div>
      </div>
    );
  }

  if (item.banner === "cureus") {
    return (
      <div className="h-[188px] w-full bg-white px-5 py-3.5 flex flex-col justify-between overflow-hidden border-b border-[#edf2f7]">
        <div className="flex items-center justify-center gap-2 border-b border-[#e2f1ef] pb-2">
          <span className="w-6 h-6 rounded-full border-2 border-[#0d9488] flex items-center justify-center text-[#0d9488] text-[10px] font-bold">
            +
          </span>
          <div className="text-left">
            <p className="text-[16px] font-bold text-[#1f2937] leading-none m-0">
              Cureus
            </p>
            <p className="text-[7.5px] text-[#64748b] leading-none mt-0.5 m-0">
              Publishing Beyond Open Access
            </p>
          </div>
        </div>
        <p className="text-[9.5px] text-[#0f766e] truncate m-0">
          {item.bannerMeta || "Cureus · Peer-Reviewed Open Access"}
        </p>
        <p className="text-[13px] font-extrabold text-[#111827] leading-snug line-clamp-3 m-0">
          {item.bannerHeadline || item.title}
        </p>
      </div>
    );
  }

  return (
    <div className="h-[188px] w-full bg-[#eef5fc] px-5 flex flex-col items-center justify-center text-center border-b border-[#edf2f7]">
      <p className="text-[#0c294a] text-[15px] font-extrabold tracking-wider uppercase m-0">
        RESEARCH
      </p>
      <p className="text-[#64748b] text-[12px] font-medium mt-1 text-center m-0">
        {item.bannerSubtitle || `Publication ${index + 1}`}
      </p>
    </div>
  );
};

const MembershipShieldBg = ({ id }) => (
  <svg
    viewBox="0 0 300 348"
    preserveAspectRatio="none"
    className="absolute inset-0 w-full h-full pointer-events-none"
    style={{
      filter: "drop-shadow(0 8px 18px rgba(2, 43, 80, 0.18))",
    }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={id} x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stopColor="#07547D" />
        <stop offset="48%" stopColor="#03416B" />
        <stop offset="100%" stopColor="#011D37" />
      </linearGradient>
    </defs>

    {/* Main shield body */}
    <path
      d="
      M16 0
      H284
      L300 23
      V230
      Q300 261 273 278
      L150 348
      L27 278
      Q0 261 0 230
      V23
      Z
    "
      fill={`url(#${id})`}
      stroke="#126187"
      strokeWidth="2"
    />

    {/* Inner shield border */}
    <path
      d="
      M24 16
      H276
      L284 29
      V229
      Q284 252 264 265
      L150 337
      L36 265
      Q16 252 16 229
      V29
      Z
    "
      fill="none"
      stroke="rgba(130, 175, 197, 0.55)"
      strokeWidth="1.5"
    />
  </svg>
);

const extractAwardsList = (htmlString) => extractCleanList(htmlString);

const TrophyIcon = () => (
  <svg
    width="60"
    height="60"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="trophyGold"
        x1="10"
        y1="6"
        x2="38"
        y2="34"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FFE17D" />
        <stop offset="50%" stopColor="#E6A82E" />
        <stop offset="100%" stopColor="#B87A14" />
      </linearGradient>
      <linearGradient
        id="trophyRim"
        x1="14"
        y1="6"
        x2="34"
        y2="10"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FFF2B2" />
        <stop offset="100%" stopColor="#D6951D" />
      </linearGradient>
    </defs>
    {/* Left & right handles */}
    <path
      d="M14 11H9C7.9 11 7 11.9 7 13V16C7 19.3 9.7 22 13 22H15"
      stroke="#C98A1A"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M34 11H39C40.1 11 41 11.9 41 13V16C41 19.3 38.3 22 35 22H33"
      stroke="#C98A1A"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Cup body */}
    <path
      d="M14 9H34V18C34 23.5228 29.5228 28 24 28C18.4772 28 14 23.5228 14 18V9Z"
      fill="url(#trophyGold)"
    />
    {/* Top rim */}
    <ellipse cx="24" cy="9" rx="10" ry="2.2" fill="url(#trophyRim)" />
    {/* Cup highlight */}
    <path
      d="M17.5 12V17.5C17.5 21 19.5 23.8 22 25"
      stroke="#FFF3C4"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Stem */}
    <rect x="21.5" y="28" width="5" height="6.5" rx="1" fill="#C48316" />
    {/* Pedestal */}
    <path d="M17 34.5H31L33 38.5H15L17 34.5Z" fill="#B57512" />
    <rect x="13" y="38.5" width="22" height="4.5" rx="1.2" fill="#4A2E14" />
    <rect x="18" y="39.8" width="12" height="1.8" rx="0.9" fill="#E8B23A" />
  </svg>
);

const getUpcomingDates = (count = 5) => {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dates = [];
  const today = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    dates.push({
      dateStr: `${year}-${month}-${day}`,
      dayLabel: dayNames[d.getDay()],
      dateNum: String(d.getDate()),
    });
  }
  return dates;
};

const formatSlotDisplay = (slot) => {
  if (!slot) return { raw: "", time: "", period: "" };
  const trimmed = String(slot).trim();
  const amPmMatch = trimmed.match(/^(\d{1,2}:\d{2})\s*(AM|PM)$/i);
  if (amPmMatch) {
    return {
      raw: trimmed,
      time: amPmMatch[1],
      period: amPmMatch[2].toUpperCase(),
    };
  }
  const timeMatch = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const mins = timeMatch[2];
    const period = hours >= 12 ? "PM" : "AM";
    if (hours === 0) hours = 12;
    else if (hours > 12) hours -= 12;
    return {
      raw: trimmed,
      time: `${hours}:${mins}`,
      period,
    };
  }
  return { raw: trimmed, time: trimmed, period: "" };
};

const findDoctorBySlug = (slug, allDocs) => {
  if (!slug || !Array.isArray(allDocs) || allDocs.length === 0) return null;
  const cleanSlug = slug.toLowerCase().replace(/[.\s-]+/g, "");
  return (
    allDocs.find(
      (doc) =>
        (doc.fullName || "").toLowerCase().replace(/[.\s-]+/g, "") ===
        cleanSlug,
    ) || null
  );
};

const DoctorProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { doctor: fullName } = useParams();
  const storeDoctors = useSelector((state) => state.doctors?.data);
  const storeTreatments = useSelector((state) => state.treatments?.treatments);
  const treatmentsLoading = useSelector((state) => state.treatments?.loading);
  const initialDoctor = findDoctorBySlug(fullName, storeDoctors);

  const [doctorProfile, setDoctorProfile] = useState(initialDoctor || {});
  const [loading, setLoading] = useState(false);

  const defaultUpcomingDates = useMemo(() => getUpcomingDates(5), []);
  const [selectedHospital, setSelectedHospital] = useState(DEFAULT_HOSPITAL);
  const [dateOptions, setDateOptions] = useState(defaultUpcomingDates);
  const [selectedDate, setSelectedDate] = useState(
    () => defaultUpcomingDates[0]?.dateStr || "",
  );
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [educationIndex, setEducationIndex] = useState(0);
  const [experienceIndex, setExperienceIndex] = useState(0);
  const [expertiseIndex, setExpertiseIndex] = useState(0);
  const [awardIndex, setAwardIndex] = useState(0);
  const [membershipIndex, setMembershipIndex] = useState(0);
  const publicationsScrollRef = useRef(null);
  const [canScrollPubUp, setCanScrollPubUp] = useState(false);
  const [canScrollPubDown, setCanScrollPubDown] = useState(false);
  const dateScrollRef = useRef(null);
  const slotScrollRef = useRef(null);
  const [canScrollDateLeft, setCanScrollDateLeft] = useState(false);
  const [canScrollDateRight, setCanScrollDateRight] = useState(false);
  const [canScrollSlotLeft, setCanScrollSlotLeft] = useState(false);
  const [canScrollSlotRight, setCanScrollSlotRight] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const hasRequestedTreatmentsRef = useRef(false);
  const formattedName = fullName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .replace(/^Dr\b/, "Dr");

  const fetchDoctorById = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${DOCTORS_API}?fullName=${encodeURIComponent(formattedName.trim())}`,
      );
      if (response.data?.data && response.data.data.length > 0) {
        setDoctorProfile(response.data.data[0]);
        setLoading(false);
        return;
      }

      // Fallback: fetch all doctors and match by normalized slug
      const allDoctorsRes = await axios.get(DOCTORS_API);
      const allDocs = allDoctorsRes.data?.data || allDoctorsRes.data || [];
      const cleanSlug = (fullName || "").toLowerCase().replace(/[.\s-]+/g, "");
      const matched = allDocs.find((doc) => {
        const docSlug = (doc.fullName || "")
          .toLowerCase()
          .replace(/[.\s-]+/g, "");
        return docSlug === cleanSlug;
      });
      if (matched) {
        setDoctorProfile(matched);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsAboutExpanded(false);
    setEducationIndex(0);
    setExperienceIndex(0);
    setExpertiseIndex(0);
    setAwardIndex(0);
    setMembershipIndex(0);
    setOpenFaqIndex(0);
    if (publicationsScrollRef.current) {
      publicationsScrollRef.current.scrollTop = 0;
    }
    const cached = findDoctorBySlug(fullName, storeDoctors);
    if (cached) {
      setDoctorProfile(cached);
      dispatch(
        setBreadcrumb(["Home", (cached.fullName || formattedName).trim()]),
      );
      return;
    }
    fetchDoctorById();
    dispatch(setBreadcrumb(["Home", formattedName.trim()]));
  }, [fullName]);

  useEffect(() => {
    let cancelled = false;
    const loadScheduledDates = async () => {
      if (!doctorProfile?.doctorID) {
        setDateOptions(defaultUpcomingDates);
        setSelectedDate(defaultUpcomingDates[0]?.dateStr || "");
        return;
      }
      try {
        const res = await axios.get(
          `${SLOTS_API}?doctorID=${doctorProfile.doctorID}`,
        );
        if (cancelled) return;
        const slotDocs = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.value || [];
        const todayStr = getTodayDateStr();
        const dateMap = new Map();

        slotDocs.forEach((doc) => {
          if (doc?.isActive === false) return;
          (doc?.schedule || []).forEach((block) => {
            (block?.eachSchedule || []).forEach((entry) => {
              const dateStr = String(entry?.date || "").slice(0, 10);
              const slots = [
                ...normalizeSlotList(entry?.morningSlot),
                ...normalizeSlotList(entry?.eveningSlot),
              ];
              if (
                dateStr >= todayStr &&
                slots.length > 0 &&
                !dateMap.has(dateStr)
              ) {
                const pill = formatDatePill(dateStr);
                if (pill) dateMap.set(dateStr, pill);
              }
            });
          });
        });

        const scheduledDates = Array.from(dateMap.values()).sort((a, b) =>
          a.dateStr.localeCompare(b.dateStr),
        );
        const nextDates =
          scheduledDates.length > 0 ? scheduledDates : defaultUpcomingDates;
        setDateOptions(nextDates);
        setSelectedDate((prev) =>
          nextDates.some((d) => d.dateStr === prev)
            ? prev
            : nextDates[0]?.dateStr || "",
        );
      } catch (error) {
        if (!cancelled) {
          setDateOptions(defaultUpcomingDates);
        }
      }
    };
    loadScheduledDates();
    return () => {
      cancelled = true;
    };
  }, [doctorProfile?.doctorID, defaultUpcomingDates]);

  useEffect(() => {
    let cancelled = false;
    const loadSlots = async () => {
      if (!doctorProfile?.doctorID || !selectedDate) {
        setAvailableSlots([]);
        setSelectedSlot("");
        return;
      }
      setIsLoadingSlots(true);
      try {
        const res = await axios.get(
          `${SLOTS_API}/available?doctorID=${doctorProfile.doctorID}&date=${selectedDate}`,
        );
        if (cancelled) return;
        if (res.data?.error) {
          setAvailableSlots([]);
          setSelectedSlot("");
          return;
        }
        const firstDay = res.data?.available?.[0];
        const fetched = [
          ...normalizeSlotList(firstDay?.morningSlot),
          ...normalizeSlotList(firstDay?.eveningSlot),
        ];
        setAvailableSlots(fetched);
        setSelectedSlot(fetched[0] || "");
      } catch (error) {
        if (!cancelled) {
          setAvailableSlots([]);
          setSelectedSlot("");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSlots(false);
        }
      }
    };
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [doctorProfile?.doctorID, selectedDate]);

  const allTreatments = useMemo(() => {
    if (Array.isArray(storeTreatments?.data)) return storeTreatments.data;
    if (Array.isArray(storeTreatments?.data?.data)) {
      return storeTreatments.data.data;
    }
    if (Array.isArray(storeTreatments)) return storeTreatments;
    return [];
  }, [storeTreatments]);

  useEffect(() => {
    const hasIds =
      Array.isArray(doctorProfile?.treatmentIDs) &&
      doctorProfile.treatmentIDs.some(
        (id) => id !== undefined && id !== null && id !== "",
      );
    if (
      hasIds &&
      allTreatments.length === 0 &&
      !treatmentsLoading &&
      !hasRequestedTreatmentsRef.current
    ) {
      hasRequestedTreatmentsRef.current = true;
      dispatch(fetchTreatments());
    }
  }, [
    allTreatments.length,
    dispatch,
    doctorProfile?.treatmentIDs,
    treatmentsLoading,
  ]);

  const doctorTreatments = useMemo(() => {
    const ids = Array.isArray(doctorProfile?.treatmentIDs)
      ? [
          ...new Set(
            doctorProfile.treatmentIDs.filter(
              (id) => id !== undefined && id !== null && id !== "",
            ),
          ),
        ]
      : [];
    if (ids.length === 0 || allTreatments.length === 0) {
      return [];
    }

    const treatmentById = new Map();
    allTreatments.forEach((item) => {
      if (!item || typeof item !== "object") return;
      if (
        item.treatmentID !== undefined &&
        item.treatmentID !== null &&
        item.treatmentID !== ""
      ) {
        treatmentById.set(String(item.treatmentID), item);
      }
    });

    return ids
      .map((id) => treatmentById.get(String(id)))
      .filter(
        (item) =>
          item &&
          item.isActive !== false &&
          isMeaningfulValue(item.treatmentName || item.name || item.title),
      );
  }, [allTreatments, doctorProfile?.treatmentIDs]);

  // Build JSON-LD for doctor
  const docName = doctorProfile?.fullName || formattedName;
  const medicalRegText = isMeaningfulValue(doctorProfile.medicalRegNumber)
    ? String(doctorProfile.medicalRegNumber).trim()
    : "";
  const qualificationText = Array.isArray(doctorProfile.qualification)
    ? doctorProfile.qualification
        .map((q) => String(q).trim())
        .filter(isMeaningfulValue)
        .join(", ")
    : isMeaningfulValue(doctorProfile.qualification)
      ? String(doctorProfile.qualification).trim()
      : "";
  const designationText = isMeaningfulValue(doctorProfile.designation)
    ? String(doctorProfile.designation).trim()
    : "";
  const specialtyText = Array.isArray(doctorProfile.specialityNames)
    ? doctorProfile.specialityNames
        .map((s) => String(s).trim())
        .filter(isMeaningfulValue)
        .join(", ")
    : isMeaningfulValue(doctorProfile.specialityNames)
      ? String(doctorProfile.specialityNames).trim()
      : isMeaningfulValue(doctorProfile.speciality)
        ? String(doctorProfile.speciality).trim()
        : "";
  const languagesText = Array.isArray(doctorProfile.languagesKnown)
    ? doctorProfile.languagesKnown
        .map((l) => String(l).trim())
        .filter(isMeaningfulValue)
        .join(" · ")
    : isMeaningfulValue(doctorProfile.languagesKnown)
      ? String(doctorProfile.languagesKnown).trim()
      : "";
  const opTimingsText = Array.isArray(doctorProfile.opTimings)
    ? doctorProfile.opTimings
        .map((t) => String(t).trim())
        .filter(isMeaningfulValue)
        .join(", ")
    : isMeaningfulValue(doctorProfile.opTimings)
      ? String(doctorProfile.opTimings).trim()
      : "";
  const experienceText = isMeaningfulValue(doctorProfile.yearsOfExperience)
    ? `${String(doctorProfile.yearsOfExperience)
        .trim()
        .replace(/\+?(\s*years?.*)?$/i, "")
        .trim()}+ Years of Experience`
    : "";

  const hasAbout = isMeaningfulValue(doctorProfile.about);
  const hasExpertiseHtml = isMeaningfulValue(doctorProfile.expertise);
  const isStructuredExperience = Array.isArray(
    doctorProfile.experienceDescription,
  );

  const educationList = useMemo(() => {
    if (!Array.isArray(doctorProfile.education)) return [];
    return doctorProfile.education
      .map((item) => {
        if (item && typeof item === "object") {
          const type = isMeaningfulValue(item.educationType)
            ? String(item.educationType).trim()
            : "";
          const inst = isMeaningfulValue(item.institution)
            ? String(item.institution).trim()
            : "";
          const yr = isMeaningfulValue(item.year)
            ? String(item.year).trim()
            : "";
          const img = isMeaningfulValue(item.image)
            ? String(item.image).trim()
            : "";
          if (!type && !inst && !yr) return null;
          return {
            isStructured: true,
            educationType: type,
            institution: inst,
            year: yr,
            image: img,
            displayText: [type, inst, yr].filter(Boolean).join(" - "),
          };
        }
        const text = String(item || "").trim();
        if (!isMeaningfulValue(text)) return null;
        return { isStructured: false, text, displayText: text };
      })
      .filter(Boolean);
  }, [doctorProfile.education]);

  const educationCards = useMemo(
    () =>
      educationList.map((edu, idx) => {
        const typeText = edu.isStructured ? edu.educationType : edu.text;
        const lower = (typeText || "").toLowerCase();
        let variant = "fellowship";
        let title = edu.isStructured
          ? edu.educationType || "Qualification"
          : "Qualification";

        if (lower.includes("internship")) {
          variant = "internship";
          if (!edu.isStructured) title = "Internship";
        } else if (
          lower.includes("fellow") ||
          lower.includes("certified") ||
          lower.includes("faris") ||
          lower.includes("fmas") ||
          lower.includes("fiages") ||
          lower.includes("facrsi") ||
          lower.includes("fnb") ||
          lower.includes("pdf") ||
          lower.includes("gold medal")
        ) {
          variant = "fellowship";
          if (!edu.isStructured) title = "Fellowship / Special Training";
        } else if (idx === 0) {
          variant = "ug";
          if (!edu.isStructured) title = "UG";
        } else if (idx === 1) {
          variant = "pg";
          if (!edu.isStructured) title = "PG";
        }

        let subtitle = edu.isStructured
          ? edu.institution || (!edu.year ? edu.educationType : "")
          : edu.text;
        let year = edu.isStructured ? edu.year : "";

        if (!year && subtitle) {
          const yearMatch = subtitle.match(
            /^(.*?)\s+(\(?(?:19|20)\d{2}(?:\s*[-–—]\s*(?:(?:19|20)\d{2}|present))?\)?)$/i,
          );
          if (yearMatch && yearMatch[1].trim()) {
            subtitle = yearMatch[1].trim();
            year = yearMatch[2].trim();
          }
        }

        return {
          variant,
          title,
          subtitle,
          year,
          image: edu.isStructured ? edu.image : "",
        };
      }),
    [educationList],
  );

  const hasMoreEducation = educationCards.length > 4;
  const maxEducationIndex = hasMoreEducation ? educationCards.length - 4 : 0;

  const visibleEducationCards = useMemo(() => {
    if (educationCards.length === 0) return [];
    if (!hasMoreEducation) return educationCards;
    const clampedIndex = Math.min(educationIndex, maxEducationIndex);
    return educationCards.slice(clampedIndex, clampedIndex + 4);
  }, [hasMoreEducation, educationCards, educationIndex, maxEducationIndex]);

  const handlePrevEducation = () => {
    setEducationIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextEducation = () => {
    setEducationIndex((prev) => Math.min(maxEducationIndex, prev + 1));
  };

  const structuredExperienceItems = useMemo(() => {
    if (!Array.isArray(doctorProfile.experienceDescription)) return [];
    return [...doctorProfile.experienceDescription]
      .filter(
        (item) =>
          item &&
          typeof item === "object" &&
          (isMeaningfulValue(item.designation) ||
            isMeaningfulValue(item.hospitalName) ||
            isMeaningfulValue(item.fromYear) ||
            isMeaningfulValue(item.toYear) ||
            item.isCurrent),
      )
      .sort((a, b) => {
        const aCurrent = Boolean(a?.isCurrent);
        const bCurrent = Boolean(b?.isCurrent);
        if (aCurrent !== bCurrent) return aCurrent ? 1 : -1;
        return Number(a?.displayOrder ?? 0) - Number(b?.displayOrder ?? 0);
      });
  }, [doctorProfile.experienceDescription]);

  const experienceListItems = useMemo(
    () =>
      isStructuredExperience
        ? []
        : extractCleanList(doctorProfile.experienceDescription),
    [doctorProfile.experienceDescription, isStructuredExperience],
  );

  const hasExperienceDescription = isStructuredExperience
    ? structuredExperienceItems.length > 0
    : isMeaningfulValue(doctorProfile.experienceDescription);

  const useTimelineExperience = isStructuredExperience
    ? structuredExperienceItems.length > 0
    : experienceListItems.length >= 2 &&
      experienceListItems.length <= 4 &&
      experienceListItems.every((item) => item.length <= 120);

  const experienceSteps = useMemo(() => {
    if (!useTimelineExperience) return [];

    if (isStructuredExperience) {
      return structuredExperienceItems.map((item, idx) => {
        const circleSize = 80 + idx * 10;
        const isCurrent = Boolean(item.isCurrent);
        const designation = isMeaningfulValue(item.designation)
          ? String(item.designation).trim()
          : "";
        const hospitalName = isMeaningfulValue(item.hospitalName)
          ? String(item.hospitalName).trim()
          : "";
        const location = isMeaningfulValue(item.location)
          ? String(item.location).trim()
          : "";
        const fromYear = isMeaningfulValue(item.fromYear)
          ? String(item.fromYear).trim()
          : "";
        const toYear = isMeaningfulValue(item.toYear)
          ? String(item.toYear).trim()
          : "";
        const image = isMeaningfulValue(item.image)
          ? String(item.image).trim()
          : "";

        let yearLabel = "";
        if (fromYear && isCurrent) {
          yearLabel = `${fromYear} - Present`;
        } else if (fromYear && toYear) {
          yearLabel =
            fromYear === toYear ? fromYear : `${fromYear} - ${toYear}`;
        } else if (fromYear) {
          yearLabel = fromYear;
        } else if (toYear) {
          yearLabel = toYear;
        } else if (isCurrent) {
          yearLabel = "Present";
        }

        if (isCurrent) {
          const currentHospitalTitle = hospitalName
            .toLowerCase()
            .includes("agastya")
            ? hospitalName
            : "Agastya Hospitals";
          const currentSubtitle = [location].filter(Boolean).join(", ");

          return {
            key: item.experienceID ?? `exp-${idx}`,
            title: designation || currentHospitalTitle,
            subtitle: currentSubtitle,
            year: yearLabel,
            circleSize,
            image,
            alt: hospitalName || currentHospitalTitle,
            isCurrent: true,
            variantIndex: idx,
          };
        }

        const subtitle = designation
          ? [hospitalName, location].filter(Boolean).join(", ")
          : location;

        return {
          key: item.experienceID ?? `exp-${idx}`,
          title: designation || hospitalName,
          subtitle,
          year: yearLabel,
          circleSize,
          image,
          alt: [hospitalName, designation].filter(Boolean).join(" - "),
          isCurrent: false,
          variantIndex: idx,
        };
      });
    }

    return experienceListItems.map((item, idx) => ({
      key: `exp-${idx}`,
      title: item,
      subtitle: "",
      year: "",
      circleSize: 80 + idx * 10,
      image: "",
      alt: item,
      isCurrent: false,
      variantIndex: idx,
    }));
  }, [
    experienceListItems,
    isStructuredExperience,
    structuredExperienceItems,
    useTimelineExperience,
  ]);

  const hasMoreExperience = experienceSteps.length > 4;
  const maxExperienceIndex = hasMoreExperience ? experienceSteps.length - 4 : 0;

  const visibleExperienceSteps = useMemo(() => {
    if (experienceSteps.length === 0) return [];
    if (!hasMoreExperience) return experienceSteps;
    const clampedIndex = Math.min(experienceIndex, maxExperienceIndex);
    return experienceSteps.slice(clampedIndex, clampedIndex + 4);
  }, [hasMoreExperience, experienceSteps, experienceIndex, maxExperienceIndex]);

  const handlePrevExperience = () => {
    setExperienceIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextExperience = () => {
    setExperienceIndex((prev) => Math.min(maxExperienceIndex, prev + 1));
  };

  const expertiseCards = useMemo(() => {
    const services = Array.isArray(doctorProfile.servicesOffered)
      ? doctorProfile.servicesOffered
          .map((s) => String(s).trim())
          .filter(isMeaningfulValue)
      : [];
    const sourceItems =
      services.length > 0
        ? services
        : extractCleanList(doctorProfile.expertise);
    if (sourceItems.length === 0) return [];
    return sourceItems.slice(0, 8).map((item) => {
      const text = String(item).trim();
      const splitIdx = text.search(/[:—-]\s+/);
      if (splitIdx > 2 && splitIdx < 45) {
        return {
          title: text.slice(0, splitIdx).trim(),
          description: text
            .slice(splitIdx + 1)
            .replace(/^[\s:—-]+/, "")
            .trim(),
        };
      }
      return {
        title: text,
        description: "Specialized evaluation, treatment, and surgical care.",
      };
    });
  }, [doctorProfile.servicesOffered, doctorProfile.expertise]);

  const hasMoreExpertise = expertiseCards.length > 4;
  const maxExpertiseIndex = hasMoreExpertise ? expertiseCards.length - 4 : 0;

  const visibleExpertiseCards = useMemo(() => {
    if (expertiseCards.length === 0) return [];
    if (!hasMoreExpertise) return expertiseCards;
    const clampedIndex = Math.min(expertiseIndex, maxExpertiseIndex);
    return expertiseCards.slice(clampedIndex, clampedIndex + 4);
  }, [hasMoreExpertise, expertiseCards, expertiseIndex, maxExpertiseIndex]);

  const handlePrevExpertise = () => {
    setExpertiseIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextExpertise = () => {
    setExpertiseIndex((prev) => Math.min(maxExpertiseIndex, prev + 1));
  };

  const awardItems = useMemo(() => {
    if (Array.isArray(doctorProfile.awardsAndAchievements)) {
      return [...doctorProfile.awardsAndAchievements]
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            (isMeaningfulValue(item.title) ||
              isMeaningfulValue(item.description)),
        )
        .sort(
          (a, b) => Number(a?.displayOrder ?? 0) - Number(b?.displayOrder ?? 0),
        )
        .map((item) => ({
          key: item.achievementID,
          title: isMeaningfulValue(item.title) ? String(item.title).trim() : "",
          subtitle: isMeaningfulValue(item.organization)
            ? String(item.organization).trim()
            : "",
          description: isMeaningfulValue(item.description)
            ? String(item.description).trim()
            : "",

          year: isMeaningfulValue(item.year) ? String(item.year).trim() : "",
        }));
    }
    return extractAwardsList(doctorProfile.awardsAndAchievements).map(
      (text, idx) => ({
        key: `award-${idx}`,
        title: text,
        subtitle: "",
        description: "",
      }),
    );
  }, [doctorProfile.awardsAndAchievements]);

  const hasMoreAwards = awardItems.length > 3;
  const maxAwardIndex = hasMoreAwards ? awardItems.length - 3 : 0;

  const visibleAwardItems = useMemo(() => {
    if (awardItems.length === 0) return [];
    if (!hasMoreAwards) return awardItems;
    const clampedIndex = Math.min(awardIndex, maxAwardIndex);
    return awardItems.slice(clampedIndex, clampedIndex + 3);
  }, [hasMoreAwards, awardItems, awardIndex, maxAwardIndex]);

  const handlePrevAward = () => {
    setAwardIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextAward = () => {
    setAwardIndex((prev) => Math.min(maxAwardIndex, prev + 1));
  };

  const membershipItems = useMemo(() => {
    const raw =
      Array.isArray(doctorProfile.professionalMemberships) &&
      doctorProfile.professionalMemberships.length > 0
        ? doctorProfile.professionalMemberships
        : doctorProfile.memberships;
    if (!Array.isArray(raw) || raw.length === 0) return [];
    return [...raw]
      .sort(
        (a, b) => Number(a?.displayOrder ?? 0) - Number(b?.displayOrder ?? 0),
      )
      .map((item) => {
        if (typeof item === "string") {
          const parts = item.split(/\s*[-–:]\s*/);
          return parts.length > 1
            ? { code: parts[0].trim(), name: parts.slice(1).join(" - ").trim() }
            : { code: item.trim(), name: "" };
        }
        return {
          code:
            item.abbreviation ||
            item.code ||
            item.shortName ||
            item.title ||
            "",
          name: item.organizationName || item.name || item.description || "",
        };
      })
      .filter(
        (item) => isMeaningfulValue(item.code) || isMeaningfulValue(item.name),
      );
  }, [doctorProfile.professionalMemberships, doctorProfile.memberships]);

  const hasMoreMemberships = membershipItems.length > 3;
  const maxMembershipIndex = hasMoreMemberships
    ? membershipItems.length - 3
    : 0;

  const visibleMemberships = useMemo(() => {
    if (membershipItems.length === 0) return [];
    if (!hasMoreMemberships) return membershipItems;
    return membershipItems.slice(membershipIndex, membershipIndex + 4);
  }, [hasMoreMemberships, membershipItems, membershipIndex]);

  const handlePrevMembership = () => {
    setMembershipIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextMembership = () => {
    setMembershipIndex((prev) => Math.min(maxMembershipIndex, prev + 1));
  };

  const publicationItems = useMemo(() => {
    if (Array.isArray(doctorProfile.researchAndPublications)) {
      return [...doctorProfile.researchAndPublications]
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            item.showOnUI !== false &&
            (isMeaningfulValue(item.description) ||
              isMeaningfulValue(item.journal) ||
              isMeaningfulValue(item.title)),
        )
        .sort(
          (a, b) => Number(a?.displayOrder ?? 0) - Number(b?.displayOrder ?? 0),
        )
        .map((item, idx) => {
          const titleText = isMeaningfulValue(item.description)
            ? String(item.description).trim()
            : isMeaningfulValue(item.title)
              ? String(item.title).trim()
              : String(item.journal).trim();
          const journalText =
            isMeaningfulValue(item.journal) &&
            `Journal: ${String(item.journal).trim()}`;
          const publishedText = isMeaningfulValue(item.published)
            ? `Published: ${String(item.published).trim()}`
            : "";
          const lower = `${titleText} ${journalText}`.toLowerCase();
          let banner = "research";
          if (
            lower.includes("knee surgery, sports traumatology") ||
            lower.includes("kssta")
          ) {
            banner = "kssta";
          } else if (lower.includes("cureus")) {
            banner = "cureus";
          }
          return {
            banner,
            image: isMeaningfulValue(item.image)
              ? String(item.image).trim()
              : "",
            bannerHeadline: titleText,
            bannerSubtitle: `Publication ${idx + 1}`,
            title: titleText,
            journal: journalText,
            meta: publishedText || "Published Research Article",
            url: isMeaningfulValue(item.publicationLink)
              ? String(item.publicationLink).trim()
              : isMeaningfulValue(item.url)
                ? String(item.url).trim()
                : "",
            isPlaceholder: false,
          };
        });
    }

    const parsed = extractPublicationsList(
      doctorProfile.researchAndPublications,
    );
    if (parsed.length === 0) return [];

    return parsed.map((entry, idx) => {
      const lower = entry.text.toLowerCase();
      let banner = "research";
      if (
        lower.includes("knee surgery, sports traumatology") ||
        lower.includes("kssta")
      ) {
        banner = "kssta";
      } else if (lower.includes("cureus")) {
        banner = "cureus";
      }
      return {
        banner,
        image: "",
        bannerHeadline: entry.text,
        bannerSubtitle: `Publication ${idx + 1}`,
        title: entry.text,
        journal: "Peer-Reviewed Publication",
        meta: "Published Research Article",
        url: entry.url,
        isPlaceholder: false,
      };
    });
  }, [doctorProfile.researchAndPublications]);

  const updatePublicationScrollState = useCallback(() => {
    const el = publicationsScrollRef.current;
    if (!el) return;
    setCanScrollPubUp(el.scrollTop > 4);
    setCanScrollPubDown(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  }, []);

  useEffect(() => {
    updatePublicationScrollState();
    window.addEventListener("resize", updatePublicationScrollState);
    return () =>
      window.removeEventListener("resize", updatePublicationScrollState);
  }, [publicationItems, updatePublicationScrollState]);

  const scrollPublications = (direction) => {
    const el = publicationsScrollRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientHeight * 0.78));
    el.scrollBy({
      top: direction === "down" ? step : -step,
      behavior: "smooth",
    });
  };

  const updateDateScrollState = useCallback(() => {
    const el = dateScrollRef.current;
    if (!el) {
      setCanScrollDateLeft(false);
      setCanScrollDateRight(false);
      return;
    }
    setCanScrollDateLeft(el.scrollLeft > 2);
    setCanScrollDateRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  const updateSlotScrollState = useCallback(() => {
    const el = slotScrollRef.current;
    if (!el) {
      setCanScrollSlotLeft(false);
      setCanScrollSlotRight(false);
      return;
    }
    setCanScrollSlotLeft(el.scrollLeft > 2);
    setCanScrollSlotRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateDateScrollState();
    window.addEventListener("resize", updateDateScrollState);
    return () => window.removeEventListener("resize", updateDateScrollState);
  }, [dateOptions, updateDateScrollState]);

  useEffect(() => {
    const el = slotScrollRef.current;
    if (el) {
      el.scrollLeft = 0;
    }
    updateSlotScrollState();
    window.addEventListener("resize", updateSlotScrollState);
    return () => window.removeEventListener("resize", updateSlotScrollState);
  }, [availableSlots, isLoadingSlots, updateSlotScrollState]);

  const scrollBookingCarousel = (ref, direction) => {
    const el = ref.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === "right" ? step : -step,
      behavior: "smooth",
    });
  };

  const treatmentItems = useMemo(() => {
    if (!Array.isArray(doctorTreatments) || doctorTreatments.length === 0) {
      return [];
    }
    return doctorTreatments
      .map((treatment) => {
        const name = String(
          treatment.treatmentName || treatment.name || treatment.title || "",
        ).trim();
        const slug =
          treatment.slug ||
          name
            .toLowerCase()
            .replace(/&/g, "and")
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-");
        return {
          id: treatment._id || treatment.treatmentID,
          name,
          slug,
          showLinkOnUI: treatment.showLinkOnUI === true,
        };
      })
      .filter((treatment) => isMeaningfulValue(treatment.name));
  }, [doctorTreatments]);

  const faqItems = useMemo(() => {
    if (!Array.isArray(doctorProfile.faqs) || doctorProfile.faqs.length === 0) {
      return [];
    }
    const getDisplayOrder = (faq) => {
      if (
        faq?.displayOrder === undefined ||
        faq?.displayOrder === null ||
        faq?.displayOrder === ""
      ) {
        return Number.MAX_SAFE_INTEGER;
      }
      const parsed = Number(faq.displayOrder);
      return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
    };
    return [...doctorProfile.faqs]
      .filter((faq) => faq?.isActive !== false)
      .sort((a, b) => getDisplayOrder(a) - getDisplayOrder(b))
      .map((faq) => ({
        id: faq._id || faq.faqID,
        question: faq.question || faq.q || "",
        answer: faq.answer || faq.a || "",
      }))
      .filter(
        (faq) =>
          isMeaningfulValue(faq.question) && isMeaningfulValue(faq.answer),
      );
  }, [doctorProfile.faqs]);

  const hasDynamicSections =
    educationCards.length > 0 ||
    hasExperienceDescription ||
    expertiseCards.length > 0 ||
    awardItems.length > 0 ||
    membershipItems.length > 0 ||
    publicationItems.length > 0 ||
    treatmentItems.length > 0 ||
    faqItems.length > 0;

  const handleBookAppointment = () => {
    dispatch(setBreadcrumb(["Home", "Book Appointment"]));
    window.scrollTo({ top: 0, behavior: "smooth" });
    const params = new URLSearchParams();
    if (
      doctorProfile.doctorID !== undefined &&
      doctorProfile.doctorID !== null
    ) {
      params.set("doctorID", String(doctorProfile.doctorID));
    }
    if (selectedDate) {
      params.set("date", selectedDate);
    }
    if (selectedSlot) {
      params.set("slot", selectedSlot);
    }
    const query = params.toString();
    navigate(query ? `/book-appointment?${query}` : "/book-appointment", {
      state: {
        doctorID: doctorProfile.doctorID,
        doctorName: docName,
        hospital: selectedHospital,
        date: selectedDate,
        slot: selectedSlot,
      },
    });
  };
  const doctorJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Physician",
      name: docName,
      description:
        doctorProfile.designation ||
        `${docName} - Specialist Doctor at Agastya Hospitals, LB Nagar, Hyderabad`,
      url: `https://agastyahospitals.com/doctor/${fullName}`,
      image: doctorProfile.profilePicture,
      medicalSpecialty:
        doctorProfile.specialityNames || doctorProfile.speciality,
      hospitalAffiliation: {
        "@type": "Hospital",
        name: "Agastya Hospitals",
        url: "https://agastyahospitals.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "LB Nagar",
          addressLocality: "Hyderabad",
          addressRegion: "Telangana",
          addressCountry: "IN",
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://agastyahospitals.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Doctors",
          item: "https://agastyahospitals.com/find-doctor",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: docName,
          item: `https://agastyahospitals.com/doctor/${fullName}`,
        },
      ],
    },
  ];

  return (
    <div className="doctor-profile-page">
      <SEO
        title={`${docName} - Specialist Doctor in LB Nagar, Hyderabad`}
        description={`${docName} at Agastya Hospitals, LB Nagar, Hyderabad. ${doctorProfile.designation || "Specialist Doctor"} with ${doctorProfile.yearsOfExperience ? doctorProfile.yearsOfExperience + " years of" : "extensive"} clinical experience.`}
        canonical={`/doctor/${fullName}`}
        ogImage={doctorProfile.profilePicture}
        jsonLd={doctorJsonLd}
      />
      {loading ? (
        <div className="container p-5 text-center">
          <div
            className="spinner-grow text-primary"
            style={{ width: "3rem", height: "3rem" }}
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-center">Loading...</p>
        </div>
      ) : (
        <>
          <section className="doctor-hero-section">
            <div className="doctor-hero-container">
              <div className="doctor-hero-photo-wrap">
                <img
                  src={doctorProfile.profilePicture}
                  className="doctor-hero-photo"
                  alt={docName}
                />
              </div>

              <div className="doctor-hero-info">
                <span className="doctor-hero-badge">MEET OUR DOCTOR</span>
                {medicalRegText && (
                  <p className="doctor-hero-reg">
                    Med Reg No: {medicalRegText}
                  </p>
                )}
                <h2 className="doctor-hero-name">{docName}</h2>
                {qualificationText && (
                  <p className="doctor-hero-qualification">
                    {qualificationText}
                  </p>
                )}
                {designationText && (
                  <p className="doctor-hero-designation">{designationText}</p>
                )}

                <div className="doctor-hero-meta-grid">
                  {experienceText && (
                    <div className="doctor-hero-meta-item is-strong">
                      <FiUser className="doctor-hero-meta-icon" />
                      <span>{experienceText}</span>
                    </div>
                  )}
                  {specialtyText && (
                    <div className="doctor-hero-meta-item is-strong">
                      <FaHeart className="doctor-hero-meta-icon" />
                      <span>{specialtyText}</span>
                    </div>
                  )}
                  {languagesText && (
                    <div className="doctor-hero-meta-item">
                      <FiGlobe className="doctor-hero-meta-icon" />
                      <span>{languagesText}</span>
                    </div>
                  )}
                  {opTimingsText && (
                    <div className="doctor-hero-meta-item">
                      <FiClock className="doctor-hero-meta-icon" />
                      <span>OPD Timings: {opTimingsText}</span>
                    </div>
                  )}
                </div>

                {/* <div className="doctor-hero-actions">
                  <button
                    type="button"
                    className="doctor-hero-book-btn"
                    onClick={handleBookAppointment}
                  >
                    <BsCalendar2Check />
                    <span>Book Appointment &rarr;</span>
                  </button>
                  <a
                    href="tel:+919459108108"
                    className="doctor-hero-call-btn"
                  >
                    <FaPhoneAlt />
                    <span>Call Now</span>
                  </a>
                </div> */}
              </div>

              <div className="doctor-booking-card">
                <div className="doctor-booking-card-header">
                  <BsCalendar3 />
                  <h3 className="doctor-booking-card-title">
                    Book Appointment
                  </h3>
                </div>

                <div className="doctor-booking-field">
                  <label
                    htmlFor="doctor-hospital-select"
                    className="doctor-booking-label"
                  >
                    Hospital
                  </label>
                  <div className="doctor-booking-select-wrap">
                    <select
                      id="doctor-hospital-select"
                      className="doctor-booking-select"
                      value={selectedHospital}
                      onChange={(e) => setSelectedHospital(e.target.value)}
                    >
                      <option value={DEFAULT_HOSPITAL}>
                        {DEFAULT_HOSPITAL}
                      </option>
                    </select>
                    <FiChevronDown className="doctor-booking-select-arrow" />
                  </div>
                </div>

                <div className="doctor-booking-field">
                  <div className="doctor-booking-label-row">
                    <span className="doctor-booking-label">Select Date</span>
                    {(canScrollDateLeft || canScrollDateRight) && (
                      <div className="doctor-booking-carousel-nav">
                        <button
                          type="button"
                          className="doctor-booking-carousel-btn"
                          onClick={() =>
                            scrollBookingCarousel(dateScrollRef, "left")
                          }
                          disabled={!canScrollDateLeft}
                          aria-label="Previous dates"
                        >
                          <FiChevronLeft />
                        </button>
                        <button
                          type="button"
                          className="doctor-booking-carousel-btn"
                          onClick={() =>
                            scrollBookingCarousel(dateScrollRef, "right")
                          }
                          disabled={!canScrollDateRight}
                          aria-label="Next dates"
                        >
                          <FiChevronRight />
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    ref={dateScrollRef}
                    className="doctor-booking-carousel-track"
                    onScroll={updateDateScrollState}
                  >
                    {dateOptions.map((item) => {
                      const isActive = selectedDate === item.dateStr;
                      return (
                        <button
                          key={item.dateStr}
                          type="button"
                          className={`doctor-booking-pill ${
                            isActive ? "is-active" : ""
                          }`}
                          onClick={() => setSelectedDate(item.dateStr)}
                        >
                          <span className="doctor-booking-pill-top">
                            {item.dayLabel}
                          </span>
                          <span className="doctor-booking-pill-bottom">
                            {item.dateNum}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="doctor-booking-field">
                  <div className="doctor-booking-label-row">
                    <span className="doctor-booking-label">Available Slots</span>
                    {!isLoadingSlots &&
                      (canScrollSlotLeft || canScrollSlotRight) && (
                        <div className="doctor-booking-carousel-nav">
                          <button
                            type="button"
                            className="doctor-booking-carousel-btn"
                            onClick={() =>
                              scrollBookingCarousel(slotScrollRef, "left")
                            }
                            disabled={!canScrollSlotLeft}
                            aria-label="Previous slots"
                          >
                            <FiChevronLeft />
                          </button>
                          <button
                            type="button"
                            className="doctor-booking-carousel-btn"
                            onClick={() =>
                              scrollBookingCarousel(slotScrollRef, "right")
                            }
                            disabled={!canScrollSlotRight}
                            aria-label="Next slots"
                          >
                            <FiChevronRight />
                          </button>
                        </div>
                      )}
                  </div>
                  {isLoadingSlots ? (
                    <div className="doctor-booking-empty">
                      Checking available slots...
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="doctor-booking-empty">
                      No slots available for this date
                    </div>
                  ) : (
                    <div
                      ref={slotScrollRef}
                      className="doctor-booking-carousel-track"
                      onScroll={updateSlotScrollState}
                    >
                      {availableSlots.map((slot) => {
                        const formatted = formatSlotDisplay(slot);
                        const isActive = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            className={`doctor-booking-pill is-slot ${
                              isActive ? "is-active" : ""
                            }`}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            <span className="doctor-booking-pill-top">
                              {formatted.time}
                            </span>
                            {formatted.period && (
                              <span className="doctor-booking-pill-bottom">
                                {formatted.period}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="doctor-booking-submit-btn"
                  onClick={handleBookAppointment}
                >
                  Book Appointment
                </button>
              </div>
            </div>
          </section>

          {(hasAbout || hasExpertiseHtml) && (
            <section className="doctor-about-section">
              <div className="doctor-about-container">
                <div className="doctor-about-content">
                  <div className="doctor-about-heading-row">
                    <span
                      className="doctor-about-accent-bar"
                      aria-hidden="true"
                    />
                    <h2 className="doctor-about-heading">
                      About{" "}
                      <span className="doctor-about-heading-name">
                        {docName}
                      </span>
                    </h2>
                  </div>

                  <div
                    className={`doctor-about-text ql-snow ${
                      isAboutExpanded ? "is-expanded" : ""
                    }`}
                  >
                    {hasAbout && (
                      <p
                        className="text-justify f-14"
                        dangerouslySetInnerHTML={{
                          __html: doctorProfile.about,
                        }}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    className="doctor-about-readmore"
                    onClick={() => setIsAboutExpanded((prev) => !prev)}
                  >
                    {isAboutExpanded ? "Read Less ↑" : "Read More →"}
                  </button>
                </div>

                {/*<div className="doctor-about-visual-card" aria-hidden="true">
                  <HospitalBuildingIcon size={54} />
                </div>*/}
              </div>
            </section>
          )}

          {hasDynamicSections && (
            <section className="w-full bg-white py-12 border-b border-[#eef2f6]">
              <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-14">
                {/* Education Section */}
                {educationCards.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-7">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Education
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 md:gap-5">
                      {hasMoreEducation && (
                        <button
                          type="button"
                          onClick={handlePrevEducation}
                          disabled={educationIndex === 0}
                          aria-label="Previous education"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            educationIndex === 0
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronLeft className="text-[16px]" />
                        </button>
                      )}

                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {visibleEducationCards.map((card, idx) => (
                          <div
                            key={`${card.variant}-${card.title}-${Math.min(educationIndex, maxEducationIndex) + idx}`}
                            className="flex items-center gap-3.5 rounded-2xl bg-[#f4f8ff] border border-[#e7effb] p-3.5 shadow-[0_8px_24px_rgba(12,41,74,0.05)] transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <div className="w-[74px] h-[80px] rounded-xl overflow-hidden shrink-0 bg-[#e6eef8] shadow-sm">
                              {card.image ? (
                                <img
                                  src={card.image}
                                  alt={card.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <EducationThumbnail variant={card.variant} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-[#cd1e29] text-[16px] font-bold leading-snug mb-1">
                                {card.title}
                              </h3>
                              {card.subtitle && (
                                <p className="text-[#0c294a] text-[14px] font-bold leading-snug break-words m-0">
                                  {card.subtitle}
                                </p>
                              )}
                              {card.year && (
                                <p className="text-[#0c294a] text-[14px] font-bold leading-snug mt-0.5 m-0">
                                  {card.year}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {hasMoreEducation && (
                        <button
                          type="button"
                          onClick={handleNextEducation}
                          disabled={educationIndex >= maxEducationIndex}
                          aria-label="Next education"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            educationIndex >= maxEducationIndex
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronRight className="text-[16px]" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Professional Experience Section */}
                {hasExperienceDescription && (
                  <div>
                    <div className="flex items-center gap-3 mb-10">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Professional Experience
                      </h2>
                    </div>

                    {useTimelineExperience ? (
                      (() => {
                        const maxCircleSize =
                          experienceSteps.length > 0
                            ? Math.max(
                                ...experienceSteps.map((s) => s.circleSize),
                              )
                            : 80;
                        const displaySteps = visibleExperienceSteps;
                        return (
                          <div className="flex items-center gap-3 md:gap-5">
                            {hasMoreExperience && (
                              <button
                                type="button"
                                onClick={handlePrevExperience}
                                disabled={experienceIndex === 0}
                                aria-label="Previous experience"
                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                                  experienceIndex === 0
                                    ? "bg-[#e7effc] text-white cursor-default"
                                    : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                                }`}
                              >
                                <FiChevronLeft className="text-[16px]" />
                              </button>
                            )}

                            <div
                              className={`flex-1 relative grid gap-y-8 gap-x-4 ${
                                displaySteps.length === 1
                                  ? "grid-cols-1 max-w-xs mx-l"
                                  : displaySteps.length === 2
                                    ? "grid-cols-2 md:grid-cols-2 max-w-2xl mx-l"
                                    : displaySteps.length === 3
                                      ? "grid-cols-2 md:grid-cols-3 max-w-4xl mx-l"
                                      : "grid-cols-2 md:grid-cols-4"
                              }`}
                            >
                              {displaySteps.length > 1 && (
                                <div
                                  style={{ top: `${maxCircleSize + 20}px` }}
                                  className={`hidden md:block absolute h-[1.5px] bg-gradient-to-r from-[#f7d8df] via-[#e28298] to-[#b52a4c] pointer-events-none z-0 ${
                                    displaySteps.length === 2
                                      ? "left-[25%] right-[25%]"
                                      : displaySteps.length === 3
                                        ? "left-[16.67%] right-[16.67%]"
                                        : "left-[12.5%] right-[12.5%]"
                                  }`}
                                  aria-hidden="true"
                                />
                              )}

                              {displaySteps.map((step) => (
                                <div
                                  key={step.key}
                                  className="flex flex-col items-center text-center"
                                >
                                  <div
                                    style={{ height: `${maxCircleSize}px` }}
                                    className="flex items-end justify-center mb-3"
                                  >
                                    <div
                                      style={{
                                        width: `${step.circleSize}px`,
                                        height: `${step.circleSize}px`,
                                      }}
                                      className={`rounded-full border-[1.5px] border-[#022b50] flex items-center justify-center shadow-sm overflow-hidden ${
                                        step.image ? "bg-white" : "bg-[#f4f8ff]"
                                      }`}
                                    >
                                      <ExperienceCircleVisual
                                        image={step.image}
                                        alt={step.alt}
                                        isCurrent={step.isCurrent}
                                        variantIndex={step.variantIndex}
                                      />
                                    </div>
                                  </div>
                                  <h3 className="relative z-10 inline-block bg-white px-3 text-[13.5px] font-bold text-[#0c294a] leading-snug text-center m-0">
                                    {step.title}
                                  </h3>
                                  {step.subtitle && (
                                    <p className="mt-1 text-[12px] font-medium text-[#52657a] leading-snug text-center m-0">
                                      {step.subtitle}
                                    </p>
                                  )}
                                  {step.year && (
                                    <span className="mt-2 inline-block rounded-full bg-[#f4f8ff] px-3.5 py-1 text-[11.5px] font-medium text-[#cd1e29] text-center">
                                      {step.year}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>

                            {hasMoreExperience && (
                              <button
                                type="button"
                                onClick={handleNextExperience}
                                disabled={experienceIndex >= maxExperienceIndex}
                                aria-label="Next experience"
                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                                  experienceIndex >= maxExperienceIndex
                                    ? "bg-[#e7effc] text-white cursor-default"
                                    : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                                }`}
                              >
                                <FiChevronRight className="text-[16px]" />
                              </button>
                            )}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="rounded-2xl bg-[#f7fafe] border border-[#ebf1f8] p-6 shadow-[0_4px_18px_rgba(12,41,74,0.03)] ql-snow">
                        <div
                          className="ql-editor text-[#374c63] text-[14px] leading-relaxed p-0"
                          dangerouslySetInnerHTML={{
                            __html: doctorProfile.experienceDescription,
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Areas of Expertise Section */}
                {expertiseCards.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-7">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Areas of Expertise
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                      {expertiseCards.map((item, idx) => (
                        <div
                          key={`${item.title}-${idx}`}
                          className="expertise-card flex flex-col items-center justify-center text-center"
                        >
                          <div>
                            <h3>{item.title}</h3>
                            {/* <p>{item.description}</p> */}
                          </div>
                          {/* <a
                            href="#doctor-expertise-details"
                            onClick={(e) => {
                              e.preventDefault();
                              document
                                .getElementById("doctor-expertise-details")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="inline-flex items-center gap-1.5 w-fit"
                          >
                            Read More &rarr;
                          </a> */}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Awards & Achievements Section */}
                {awardItems.length > 0 && (
                  <div className="border-t border-[#eef2f6] pt-12">
                    <div className="flex items-center gap-3 mb-7">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Awards &amp; Achievements
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 md:gap-5">
                      {hasMoreAwards && (
                        <button
                          type="button"
                          onClick={handlePrevAward}
                          disabled={awardIndex === 0}
                          aria-label="Previous awards"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            awardIndex === 0
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronLeft className="text-[16px]" />
                        </button>
                      )}

                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleAwardItems.map((award, idx) => (
                          <div
                            key={award.key ?? `${award.title}-${Math.min(awardIndex, maxAwardIndex) + idx}`}
                            className="flex items-start gap-3.5 rounded-2xl bg-[#f4f8ff] border border-[#e7effb] px-2 py-4 h-full shadow-[0_6px_20px_rgba(12,41,74,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <div className="pt-0.5 trophy shrink-0">
                              <TrophyIcon />
                            </div>
                            <div className="min-w-0 flex-1">
                              {award.title && (
                                <p className="text-[#0c294a] text-[14px] font-bold leading-snug break-words m-0">
                                  {award.title}
                                </p>
                              )}
                              {award.subtitle && (
                                <p className="text-[#52657a] text-[12px] leading-relaxed mt-1.5 break-words m-0">
                                  {award.subtitle}
                                </p>
                              )}
                              {award.description && (
                                <p className="text-[#52657a] text-[12px] leading-relaxed mt-1.5 break-words m-0">
                                  {award.description}
                                </p>
                              )}
                              {award.year && (
                                <p className="text-[#52657a] text-[12px] leading-relaxed mt-1.5 break-words m-0">
                                  {award.year}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      

                      {hasMoreAwards && (
                        <button
                          type="button"
                          onClick={handleNextAward}
                          disabled={awardIndex >= maxAwardIndex}
                          aria-label="Next awards"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            awardIndex >= maxAwardIndex
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronRight className="text-[16px]" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Memberships Section */}
                {membershipItems.length > 0 && (
                  <div className="border-t border-[#eef2f6] pt-12">
                    <div className="flex items-center gap-3 mb-8">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Memberships
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 md:gap-5">
                      {hasMoreMemberships && (
                        <button
                          type="button"
                          onClick={handlePrevMembership}
                          disabled={membershipIndex === 0}
                          aria-label="Previous memberships"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            membershipIndex === 0
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronLeft className="text-[16px]" />
                        </button>
                      )}

                      <div
                        className={`flex-1 grid gap-6 ${
                          visibleMemberships.length === 1
                            ? "grid-cols-1 max-w-[340px]"
                            : visibleMemberships.length === 2
                              ? "grid-cols-1 md:grid-cols-2 max-w-[700px]"
                              : "grid-cols-1 md:grid-cols-4"
                        }`}
                      >
                        {visibleMemberships.map((item, idx) => (
                          <div
                            key={`${item.code}-${idx}`}
                            className={`relative membership-card min-h-[268px] flex-col items-center justify-center px-8 pt-6 pb-12 text-center transition-transform duration-200 hover:-translate-y-1 ${
                              !hasMoreMemberships || idx === 0
                                ? "flex"
                                : "hidden md:flex"
                            }`}
                          >
                            <MembershipShieldBg
                              id={`membership-shield-${idx}`}
                            />
                            <div className="relative z-10 flex flex-col items-center text-center">
                              <h3 className="text-white text-[19px] font-extrabold tracking-wide leading-tight mb-2.5 text-center m-0">
                                {item.code}
                              </h3>
                              {item.name && (
                                <p className="text-white/95 text-[13.5px] leading-[1.45] font-normal text-center max-w-[235px] m-0">
                                  {item.name}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {hasMoreMemberships && (
                        <button
                          type="button"
                          onClick={handleNextMembership}
                          disabled={membershipIndex >= maxMembershipIndex}
                          aria-label="Next memberships"
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-200 ${
                            membershipIndex >= maxMembershipIndex
                              ? "bg-[#e7effc] text-white cursor-default"
                              : "bg-[#022b50] text-white hover:bg-[#086375] cursor-pointer shadow-sm"
                          }`}
                        >
                          <FiChevronRight className="text-[16px]" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Research & Publications Section */}
                {publicationItems.length > 0 && (
                  <div className="border-t border-[#eef2f6] pt-12">
                    <div className="flex items-center gap-3 mb-6">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Research &amp; Publications
                      </h2>
                    </div>

                    {(publicationItems.length > 4 ||
                      canScrollPubUp ||
                      canScrollPubDown) && (
                      <div className="flex justify-center mb-4">
                        <button
                          type="button"
                          onClick={() => scrollPublications("up")}
                          disabled={!canScrollPubUp}
                          aria-label="Scroll publications up"
                          className={`w-7 h-7 rounded-full border border-[#e6edf5] bg-white shadow-sm flex items-center justify-center transition-colors ${
                            !canScrollPubUp
                              ? "text-[#b6c2cf] cursor-default"
                              : "text-[#0c294a] hover:border-[#0c294a] cursor-pointer"
                          }`}
                        >
                          <FiChevronUp className="text-[14px]" />
                        </button>
                      </div>
                    )}

                    <div
                      ref={publicationsScrollRef}
                      onScroll={updatePublicationScrollState}
                      className="publications-scroll-area max-h-[760px] md:max-h-[770px] overflow-y-auto scroll-smooth pr-1.5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-1">
                        {publicationItems.map((item, idx) => (
                          <div
                            key={`${item.title}-${idx}`}
                            className="min-h-[360px] bg-white rounded-2xl border border-[#edf2f7] shadow-[0_8px_24px_rgba(12,41,74,0.06)] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <PublicationBanner item={item} index={idx} />

                            <div className="p-4 flex-1 flex flex-col justify-between">
                              <div>
                                <h3 className="text-[#0c294a] text-[15px] font-bold leading-snug mb-2 mt-0">
                                  {item.title}
                                </h3>
                                <p className="text-[#52657a] text-[12.5px] leading-relaxed mb-1 mt-0">
                                  {item.journal}
                                </p>
                                <p
                                  className={`text-[12px] leading-relaxed mt-0 ${
                                    item.isPlaceholder
                                      ? "text-[#64748b] mb-0"
                                      : "text-[#52657a] mb-3"
                                  }`}
                                >
                                  {item.meta}
                                </p>
                              </div>

                              {!item.isPlaceholder &&
                                (item.url ? (
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#cd1e29] text-[12.5px] font-bold hover:underline w-fit no-underline"
                                  >
                                    View Publication &#8599;
                                  </a>
                                ) : (
                                  <a
                                    href="#doctor-research-details"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      document
                                        .getElementById(
                                          "doctor-research-details",
                                        )
                                        ?.scrollIntoView({
                                          behavior: "smooth",
                                        });
                                    }}
                                    className="inline-flex items-center gap-1 text-[#cd1e29] text-[12.5px] font-bold hover:underline w-fit no-underline"
                                  >
                                    View Publication &#8599;
                                  </a>
                                ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {(publicationItems.length > 4 ||
                      canScrollPubUp ||
                      canScrollPubDown) && (
                      <div className="flex justify-center mt-5">
                        <button
                          type="button"
                          onClick={() => scrollPublications("down")}
                          disabled={!canScrollPubDown}
                          aria-label="Scroll publications down"
                          className={`w-7 h-7 rounded-full border border-[#e6edf5] bg-white shadow-sm flex items-center justify-center transition-colors ${
                            !canScrollPubDown
                              ? "text-[#b6c2cf] cursor-default"
                              : "text-[#0c294a] hover:border-[#0c294a] cursor-pointer"
                          }`}
                        >
                          <FiChevronDown className="text-[14px]" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Treatments & Procedures Offered Section */}
                {treatmentItems.length > 0 && (
                  <div className="border-t border-[#eef2f6] pt-12">
                    <div className="flex items-center gap-3 mb-7">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Treatments &amp; Procedures Offered
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                      {treatmentItems.map((treatment, idx) => {
                        const rowClassName = `doctor-treatments-link group flex items-center justify-between gap-4 py-3.5 border-b border-[#e5ecf4] no-underline ${
                          idx === 0
                            ? "border-t border-[#e5ecf4]"
                            : idx === 1
                              ? "md:border-t md:border-[#e5ecf4]"
                              : ""
                        }`;
                        const content = (
                          <>
                            <span
                              className={`text-[#374c63] text-[13.5px] font-medium transition-colors ${
                                treatment.showLinkOnUI
                                  ? "group-hover:text-[#0c294a]"
                                  : ""
                              }`}
                            >
                              {treatment.name}
                            </span>
                            {/* {treatment.showLinkOnUI && (
                              <FiArrowUpRight className="text-[#cd1e29] text-[15px] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            )} */}
                         <FiArrowUpRight
                            className={`text-[#cd1e29] text-[15px] shrink-0 ${
                              treatment.showLinkOnUI && treatment.slug
                                ? "transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                : ""
                            }`}
                          />
                          </>
                        );
                        if (treatment.showLinkOnUI && treatment.slug) {
                          return (
                            <Link
                              key={treatment.id || `${treatment.name}-${idx}`}
                              to={`/treatment/${treatment.slug}`}
                              onClick={() => {
                                dispatch(
                                  setBreadcrumb(["Home", treatment.name]),
                                );
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className={rowClassName}
                            >
                              {content}
                            </Link>
                          );
                        }
                        return (
                          <div
                            key={treatment.id || `${treatment.name}-${idx}`}
                            className={rowClassName}
                          >
                            {content}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Frequently Asked Questions Section */}
                {faqItems.length > 0 && (
                  <div className="border-t border-[#eef2f6] pt-12">
                    <div className="flex items-center gap-3 mb-7">
                      <span
                        className="w-1 h-6 rounded-full bg-[#cd1e29] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                        Frequently Asked Questions
                      </h2>
                    </div>

                    <div className="rounded-2xl bg-[#f7fafe] border border-[#ebf1f8] px-6 py-2 shadow-[0_4px_18px_rgba(12,41,74,0.03)] divide-y divide-[#e6edf5]">
                      {faqItems.map((faq, idx) => {
                        const isOpen = openFaqIndex === idx;
                        return (
                          <div key={faq.id || `${faq.question}-${idx}`}>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenFaqIndex((prev) =>
                                  prev === idx ? -1 : idx,
                                )
                              }
                              aria-expanded={isOpen}
                              className="w-full flex items-center justify-between gap-4 py-4 bg-transparent border-0 text-left cursor-pointer"
                            >
                              <span className="text-[#0c294a] text-[13.5px] md:text-[14px] font-bold leading-snug">
                                {faq.question}
                              </span>
                              {isOpen ? (
                                <FiChevronUp className="text-[#cd1e29] text-[15px] shrink-0" />
                              ) : (
                                <FiChevronDown className="text-[#cd1e29] text-[15px] shrink-0" />
                              )}
                            </button>
                            {isOpen && (
                              <div
                                className="pb-4 pr-6 text-[#475569] text-[12.5px] md:text-[13px] leading-relaxed [&>p]:m-0"
                                dangerouslySetInnerHTML={{ __html: faq.answer }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* <div className="container p-5">
            <div className="row mx-5 doctor-left-section">
              <div className="col-md-4 col-lg-4 col-sm-12 col-xs-12">
                <div className="rounded-0 bg-light p-4">
                  <img
                    src={doctorProfile.profilePicture}
                    className="img-fluid rounded-4"
                    alt={doctorProfile.fullName || "Doctor Profile"}
                    style={{ width: "60%", objectFit: "cover" }}
                  />
                  <div className="mt-3 border-bottom pb-3">
                    <h4 className="f-24 f-w-700">{doctorProfile.fullName}</h4>
                    {designationText && (
                      <ul className="mt-2">{designationText}</ul>
                    )}
                  </div>
                  <div className="mt-3 doctor-profile-info">
                    <ul>
                      {[
                        {
                          label: "Specialty",
                          value: doctorProfile.specialityNames,
                        },
                        { label: "Degrees", value: doctorProfile.qualification },
                        {
                          label: "Med Reg No",
                          value: medicalRegText,
                        },
                        {
                          label: "Years of Exp",
                          value: isMeaningfulValue(doctorProfile.yearsOfExperience)
                            ? String(doctorProfile.yearsOfExperience).trim()
                            : "",
                        },
                        {
                          label: "Languages",
                          value: doctorProfile.languagesKnown,
                        },
                        { label: "OPD Timings", value: doctorProfile.opTimings },
                      ]
                        .filter((list) =>
                          Array.isArray(list.value)
                            ? list.value.some(isMeaningfulValue)
                            : isMeaningfulValue(list.value)
                        )
                        .map((list) => (
                          <li key={list.label} className="mb-2">
                            <label className="f-12 text-muted">{list.label}:</label>
                            <br />
                            {Array.isArray(list.value) ? (
                              list.value.filter(isMeaningfulValue).map((subList, idx) => (
                                <p key={idx} className="f-12 f-w-700">
                                  {subList}
                                </p>
                              ))
                            ) : (
                              <p className="f-12 f-w-700">{list.value}</p>
                            )}
                          </li>
                        ))}
                    </ul>
                  </div>
                  <div className="mt-4 text-start">
                    <button
                      className="btn rounded-pill px-3 py-2 book-btn f-12"
                      onClick={() => {
                        dispatch(setBreadcrumb(["Home", "Book Appointment"]));
                        navigate("/book-appointment");
                      }}
                    >
                      Book Appointment
                    </button>
                  </div>
                </div>
              </div>
              <div className="col-md-8 col-lg-8 col-sm-12 col-xs-12 pt-2">
                {(hasAbout || hasExpertiseHtml) && (
                  <div className="pl-2 border-bottom pb-3 ql-snow">
                    <h3 className="f-w-700 f-18 mb-2">Overview</h3>
                    {hasAbout && (
                      <p
                        className="text-justify f-14"
                        dangerouslySetInnerHTML={{
                          __html: doctorProfile.about,
                        }}
                      />
                    )}
                    {hasExpertiseHtml && (
                      <p
                        className="text-justify f-14"
                        dangerouslySetInnerHTML={{ __html: doctorProfile.expertise }}
                      />
                    )}
                  </div>
                )}
                {educationList.length > 0 && (
                  <div className="pl-2 border-bottom py-3 ql-snow">
                    <h3 className="f-w-700 f-18 mb-2">Educational Qualifications</h3>
                    <ul style={{ listStyleType: "disc", paddingLeft: "20px" }}>
                      {educationList.map((edu, idx) => (
                        <li key={idx} className="f-14 mb-1">
                          {edu}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {hasExperienceDescription && (
                  <div className="pl-2 border-bottom py-3 ql-snow">
                    <h3 className="f-w-700 f-18 mb-2">Work Experience</h3>
                    <p
                      className="ql-editor text-justify f-14"
                      dangerouslySetInnerHTML={{
                        __html: doctorProfile.experienceDescription,
                      }}
                    />
                  </div>
                )}
                {treatmentItems.length > 0 && (
                  <div id="doctor-expertise-details" className="pl-2 border-bottom py-3 ql-snow">
                    <h3 className="f-w-700 f-18 mb-2">Expertise</h3>
                    <ul style={{ listStyleType: "disc", paddingLeft: "20px" }}>
                      {treatmentItems.map((service, idx) => (
                        <li key={service.id || idx} className="f-14 mb-1">
                          {service.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {awardItems.length > 0 && (
                  <div className="pl-2 border-bottom py-3 ql-snow">
                    <h3 className="f-w-700 f-18 mb-2">Awards and Achievements</h3>
                    <p
                      className="ql-editor text-justify f-14"
                      dangerouslySetInnerHTML={{
                        __html: doctorProfile.awardsAndAchievements,
                      }}
                    />
                  </div>
                )}
                {publicationItems.length > 0 && (
                  <div id="doctor-research-details" className="pl-2 py-3">
                    <h3 className="f-w-700 f-18 mb-2">Research & Publications</h3>
                    <p
                      className="ql-editor text-justify f-14"
                      dangerouslySetInnerHTML={{
                        __html: doctorProfile.researchAndPublications,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div> */}
        </>
      )}
    </div>
  );
};

export default DoctorProfile;
