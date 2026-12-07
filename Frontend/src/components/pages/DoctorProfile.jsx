import React, { useEffect, useMemo, useState } from "react";
import { DOCTORS_API, SLOTS_API } from "../../api/services";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setBreadcrumb } from "../../slices/breadcrumbSlice";
import SEO from "../SEO";
import { FaGraduationCap, FaHeart, FaPhoneAlt } from "react-icons/fa";
import { FiChevronDown, FiClock, FiFileText, FiGlobe, FiUser } from "react-icons/fi";
import { BsCalendar3, BsCalendar2Check } from "react-icons/bs";

const HospitalBuildingIcon = ({ size = 54 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M14 14C14 11.7909 15.7909 10 18 10H38C40.2091 10 42 11.7909 42 14V54H14V14Z"
      fill="#9D96A4"
    />
    <rect x="22" y="15" width="12" height="12" rx="2.5" fill="#FFFFFF" />
    <path
      d="M26.8 17.5H29.2V19.8H31.5V22.2H29.2V24.5H26.8V22.2H24.5V19.8H26.8V17.5Z"
      fill="#D92652"
    />
    <rect x="21" y="45" width="5" height="9" rx="1" fill="#817A8A" />
    <path
      d="M28 34C28 32.3431 29.3431 31 31 31H47C48.6569 31 50 32.3431 50 34V54H28V34Z"
      fill="#EABCE6"
    />
    <rect x="32" y="36" width="14" height="2.5" rx="1.25" fill="#F8E1F6" />
    <rect x="32" y="42" width="8" height="3.5" rx="1" fill="#C44ED1" />
    <rect x="42" y="42" width="4" height="3.5" rx="1" fill="#C44ED1" />
    <rect x="36" y="49" width="6" height="5" rx="1" fill="#B941C7" />
    <rect x="11" y="53" width="42" height="2.5" rx="1.25" fill="#7C7585" />
  </svg>
);

const EducationThumbnail = ({ variant }) => {
  if (variant === "ug") {
    return (
      <svg viewBox="0 0 80 86" className="w-full h-full block" aria-hidden="true">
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
      <svg viewBox="0 0 80 86" className="w-full h-full block" aria-hidden="true">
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
        <line x1="12" y1="39" x2="68" y2="39" stroke="#E6EEF5" strokeWidth="2.5" />
        <line x1="12" y1="50" x2="68" y2="50" stroke="#E6EEF5" strokeWidth="2.5" />
        <line x1="12" y1="61" x2="68" y2="61" stroke="#E6EEF5" strokeWidth="2.5" />
        <rect x="26" y="58" width="12" height="16" fill="#2A628F" />
        <circle cx="10" cy="70" r="7" fill="#5A9352" />
      </svg>
    );
  }
  if (variant === "internship") {
    return (
      <svg viewBox="0 0 80 86" className="w-full h-full block" aria-hidden="true">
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
      <line x1="28" y1="36" x2="28" y2="60" stroke="#F8FAFC" strokeWidth="2.5" />
      <line x1="46" y1="36" x2="46" y2="60" stroke="#F8FAFC" strokeWidth="2.5" />
      <rect x="33" y="61" width="14" height="9" fill="#3B6E8C" />
      <circle cx="12" cy="66" r="8" fill="#4E8342" />
    </svg>
  );
};

const DEFAULT_HOSPITAL = "Agastya Hospitals, LB Nagar, Hyderabad";
const DEFAULT_SLOTS = ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM"];

const DEFAULT_EXPERTISE_CARDS = [
  {
    title: "Robotic Knee Replacement",
    description: "Advanced precision surgery using robotic assistance.",
  },
  {
    title: "Joint Replacement",
    description: "Surgical procedures to replace damaged joints.",
  },
  {
    title: "Trauma Surgeries",
    description: "Care for fractures and injuries caused by trauma.",
  },
  {
    title: "Sports Medicine",
    description: "Specialized care for sports-related injuries.",
  },
  {
    title: "General Orthopaedics",
    description: "Care for bones, joints and musculoskeletal conditions.",
  },
  {
    title: "Osteoporosis",
    description: "Diagnosis and management of bone weakness.",
  },
  {
    title: "Rheumatoid Arthritis",
    description: "Management of inflammatory joint conditions.",
  },
  {
    title: "Physiotherapy & Rehab",
    description: "Rehabilitation to restore strength and mobility.",
  },
];

const DEFAULT_AWARDS = [
  "Excellence in Orthopaedic Care",
  "Best Sports Medicine Surgeon",
  "Joint Replacement Excellence",
  "Contribution to Orthopaedic Education",
];

const extractAwardsList = (htmlString) => {
  if (!htmlString || typeof htmlString !== "string") return [];
  const liMatches = [...htmlString.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(
    (m) => m[1].replace(/<[^>]+>/g, "").trim()
  );
  if (liMatches.filter(Boolean).length > 0) {
    return liMatches.filter(Boolean);
  }
  return htmlString
    .replace(/<\/(p|div|br|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

const TrophyIcon = () => (
  <svg
    width="44"
    height="44"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trophyGold" x1="10" y1="6" x2="38" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE17D" />
        <stop offset="50%" stopColor="#E6A82E" />
        <stop offset="100%" stopColor="#B87A14" />
      </linearGradient>
      <linearGradient id="trophyRim" x1="14" y1="6" x2="34" y2="10" gradientUnits="userSpaceOnUse">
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
      (doc) => (doc.fullName || "").toLowerCase().replace(/[.\s-]+/g, "") === cleanSlug
    ) || null
  );
};

const DoctorProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { doctor: fullName } = useParams();
  const storeDoctors = useSelector((state) => state.doctors?.data);
  const initialDoctor = findDoctorBySlug(fullName, storeDoctors);

  const [doctorProfile, setDoctorProfile] = useState(initialDoctor || {});
  const [loading, setLoading] = useState(false);

  const upcomingDates = useMemo(() => getUpcomingDates(5), []);
  const [selectedHospital, setSelectedHospital] = useState(DEFAULT_HOSPITAL);
  const [selectedDate, setSelectedDate] = useState(
    () => upcomingDates[0]?.dateStr || ""
  );
  const [availableSlots, setAvailableSlots] = useState(DEFAULT_SLOTS);
  const [selectedSlot, setSelectedSlot] = useState(DEFAULT_SLOTS[0]);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const formattedName = fullName
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .replace(/^Dr\b/, "Dr");

  const fetchDoctorById = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${DOCTORS_API}?fullName=${encodeURIComponent(formattedName.trim())}`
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
        const docSlug = (doc.fullName || "").toLowerCase().replace(/[.\s-]+/g, "");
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
    const cached = findDoctorBySlug(fullName, storeDoctors);
    if (cached) {
      setDoctorProfile(cached);
      dispatch(setBreadcrumb(["Home", (cached.fullName || formattedName).trim()]));
      return;
    }
    fetchDoctorById();
    dispatch(setBreadcrumb(["Home", formattedName.trim()]));
  }, [fullName]);

  useEffect(() => {
    let cancelled = false;
    const loadSlots = async () => {
      if (!doctorProfile?.doctorID || !selectedDate) {
        setAvailableSlots(DEFAULT_SLOTS);
        setSelectedSlot(DEFAULT_SLOTS[0]);
        return;
      }
      try {
        const res = await axios.get(
          `${SLOTS_API}/available?doctorID=${doctorProfile.doctorID}&date=${selectedDate}`
        );
        if (cancelled) return;
        const firstDay = res.data?.available?.[0];
        const fetched = [
          ...(firstDay?.morningSlot || []),
          ...(firstDay?.eveningSlot || []),
        ].filter(Boolean);
        const nextSlots = fetched.length > 0 ? fetched.slice(0, 5) : DEFAULT_SLOTS;
        setAvailableSlots(nextSlots);
        setSelectedSlot(nextSlots[0]);
      } catch (error) {
        if (!cancelled) {
          setAvailableSlots(DEFAULT_SLOTS);
          setSelectedSlot(DEFAULT_SLOTS[0]);
        }
      }
    };
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [doctorProfile?.doctorID, selectedDate]);

  // Build JSON-LD for doctor
  const docName = doctorProfile?.fullName || formattedName;
  const qualificationText = Array.isArray(doctorProfile.qualification)
    ? doctorProfile.qualification.join(", ")
    : doctorProfile.qualification || "";
  const specialtyText = Array.isArray(doctorProfile.specialityNames)
    ? doctorProfile.specialityNames.join(", ")
    : doctorProfile.specialityNames || doctorProfile.speciality || "";
  const languagesText = Array.isArray(doctorProfile.languagesKnown)
    ? doctorProfile.languagesKnown.join(" · ")
    : doctorProfile.languagesKnown || "";
  const opTimingsText = Array.isArray(doctorProfile.opTimings)
    ? doctorProfile.opTimings.join(", ")
    : doctorProfile.opTimings || "";
  const experienceText = doctorProfile.yearsOfExperience
    ? `${String(doctorProfile.yearsOfExperience).replace(/\+?(\s*years?.*)?$/i, "")}+ Years of Experience`
    : "";

  const educationList = Array.isArray(doctorProfile.education)
    ? doctorProfile.education.filter(Boolean)
    : [];
  const educationCards = [
    {
      variant: "ug",
      title: "UG",
      subtitle: educationList[0] || "Institution name to be verified",
    },
    {
      variant: "pg",
      title: "PG",
      subtitle: educationList[1] || "Institution name to be verified",
    },
    {
      variant: "internship",
      title: "Internship",
      subtitle: educationList[2] || "Institution name to be verified",
    },
    {
      variant: "fellowship",
      title: "Fellowship / Special Training",
      subtitle: educationList[3] || "Add institution (if applicable)",
    },
  ];

  const experienceSteps = [
    {
      key: "internship",
      title: "Internship",
      year: "Add verified year",
      circleSize: "w-[114px] h-[114px]",
      content: <FiFileText className="text-[#1b7a78] text-[20px]" />,
    },
    {
      key: "medical-education",
      title: "Medical Education",
      year: "Add verified year",
      circleSize: "w-[114px] h-[114px]",
      content: <FaGraduationCap className="text-[#3e3b4a] text-[24px]" />,
    },
    {
      key: "clinical-experience",
      title: "Clinical Experience",
      year: "Add verified year",
      circleSize: "w-[114px] h-[114px]",
      content: <HospitalBuildingIcon size={36} />,
    },
    {
      key: "agastya-hospitals",
      title: "Agastya Hospitals",
      year: "Add verified year",
      circleSize: "w-[114px] h-[114px]",
      content: (
        <span className="text-[#1b7a78] text-[10.5px] font-extrabold tracking-wide leading-tight text-center uppercase px-2">
          AGASTYA
          <br />
          HOSPITALS
        </span>
      ),
    },
  ];

  const expertiseCards = useMemo(() => {
    const services = Array.isArray(doctorProfile.servicesOffered)
      ? doctorProfile.servicesOffered.filter(Boolean)
      : [];
    if (services.length === 0) return DEFAULT_EXPERTISE_CARDS;
    return services.slice(0, 8).map((item) => {
      const text = String(item).trim();
      const splitIdx = text.search(/[:—-]\s+/);
      if (splitIdx > 2 && splitIdx < 45) {
        return {
          title: text.slice(0, splitIdx).trim(),
          description: text.slice(splitIdx + 1).replace(/^[\s:—-]+/, "").trim(),
        };
      }
      return {
        title: text,
        description: "Specialized evaluation, treatment, and surgical care.",
      };
    });
  }, [doctorProfile.servicesOffered]);

  const awardItems = useMemo(() => {
    const parsed = extractAwardsList(doctorProfile.awardsAndAchievements);
    return parsed.length > 0 ? parsed.slice(0, 4) : DEFAULT_AWARDS;
  }, [doctorProfile.awardsAndAchievements]);

  const handleBookAppointment = () => {
    dispatch(setBreadcrumb(["Home", "Book Appointment"]));
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate("/book-appointment", {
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
      "name": docName,
      "description": doctorProfile.designation || `${docName} - Specialist Doctor at Agastya Hospitals, LB Nagar, Hyderabad`,
      "url": `https://agastyahospitals.com/doctor/${fullName}`,
      "image": doctorProfile.profilePicture,
      "medicalSpecialty": doctorProfile.specialityNames || doctorProfile.speciality,
      "hospitalAffiliation": {
        "@type": "Hospital",
        "name": "Agastya Hospitals",
        "url": "https://agastyahospitals.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "LB Nagar",
          "addressLocality": "Hyderabad",
          "addressRegion": "Telangana",
          "addressCountry": "IN"
        }
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://agastyahospitals.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Doctors",
          "item": "https://agastyahospitals.com/find-doctor"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": docName,
          "item": `https://agastyahospitals.com/doctor/${fullName}`
        }
      ]
    }
  ];

  return (
    <div className="doctor-profile-page">
      <SEO
        title={`${docName} - Specialist Doctor in LB Nagar, Hyderabad`}
        description={`${docName} at Agastya Hospitals, LB Nagar, Hyderabad. ${doctorProfile.designation || 'Specialist Doctor'} with ${doctorProfile.yearsOfExperience ? doctorProfile.yearsOfExperience + ' years of' : 'extensive'} clinical experience.`}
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
                {doctorProfile.medicalRegNumber && (
                  <p className="doctor-hero-reg">
                    Med Reg No: {doctorProfile.medicalRegNumber}
                  </p>
                )}
                <h2 className="doctor-hero-name">{docName}</h2>
                {qualificationText && (
                  <p className="doctor-hero-qualification">{qualificationText}</p>
                )}
                {doctorProfile.designation && (
                  <p className="doctor-hero-designation">
                    {doctorProfile.designation}
                  </p>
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
                  <h3 className="doctor-booking-card-title">Book Appointment</h3>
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
                  <span className="doctor-booking-label">Select Date</span>
                  <div className="doctor-booking-pills-grid">
                    {upcomingDates.map((item) => {
                      const isActive = selectedDate === item.dateStr;
                      return (
                        <button
                          key={item.dateStr}
                          type="button"
                          className={`doctor-booking-pill ${isActive ? "is-active" : ""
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
                  <span className="doctor-booking-label">Available Slots</span>
                  <div className="doctor-booking-pills-grid">
                    {availableSlots.map((slot) => {
                      const formatted = formatSlotDisplay(slot);
                      const isActive = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          className={`doctor-booking-pill is-slot ${isActive ? "is-active" : ""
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

          <section className="doctor-about-section">
            <div className="doctor-about-container">
              <div className="doctor-about-content">
                <div className="doctor-about-heading-row">
                  <span className="doctor-about-accent-bar" aria-hidden="true" />
                  <h2 className="doctor-about-heading">
                    About{" "}
                    <span className="doctor-about-heading-name">{docName}</span>
                  </h2>
                </div>

                {doctorProfile.about && (
                  <div
                    className={`doctor-about-text ql-snow ${isAboutExpanded ? "is-expanded" : ""
                      }`}
                  >
                    <p
                      className="text-justify f-14"
                      dangerouslySetInnerHTML={{
                        __html: doctorProfile.about,
                      }}
                    ></p>
                    <p
                      className="text-justify f-14"
                      dangerouslySetInnerHTML={{ __html: doctorProfile.expertise }}
                    />
                  </div>
                )}

                <button
                  type="button"
                  className="doctor-about-readmore"
                  onClick={() => setIsAboutExpanded((prev) => !prev)}
                >
                  {isAboutExpanded ? "Read Less ↑" : "Read More →"}
                </button>

              </div>

              <div className="doctor-about-visual-card" aria-hidden="true">
                <HospitalBuildingIcon size={54} />
              </div>
            </div>
          </section>

          <section className="w-full bg-white py-12 border-b border-[#eef2f6]">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6 space-y-14">
              {/* Education Section */}
              <div>
                <div className="flex items-center gap-3 mb-7">
                  <span
                    className="w-1 h-6 rounded-full bg-[#ed2553] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                    Education
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {educationCards.map((card) => (
                    <div
                      key={card.variant}
                      className="flex items-center gap-3.5 rounded-2xl bg-[#f4f8ff] border border-[#e7effb] p-3.5 shadow-[0_8px_24px_rgba(12,41,74,0.05)] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="w-[74px] h-[80px] rounded-xl overflow-hidden shrink-0 bg-[#e6eef8] shadow-sm">
                        <EducationThumbnail variant={card.variant} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[#ed2553] text-[20px] font-bold leading-snug mb-1">
                          {card.title}
                        </h3>
                        <p className="text-[#0c294a] text-[14px] font-bold leading-snug break-words m-0">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Professional Experience Section */}
              <div>
                <div className="flex items-center gap-3 mb-10">
                  <span
                    className="w-1 h-6 rounded-full bg-[#ed2553] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                    Professional Experience
                  </h2>
                </div>

                <div className="relative grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4">
                  <div
                    className="hidden md:block absolute left-[12.5%] right-[12.5%] top-[125px] h-[1.5px] bg-gradient-to-r from-[#f7d8df] via-[#e28298] to-[#b52a4c] pointer-events-none z-0"
                    aria-hidden="true"
                  />

                  {experienceSteps.map((step) => (
                    <div
                      key={step.key}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="h-[116px] flex items-end justify-center mb-3">
                        <div
                          className={`${step.circleSize} rounded-full bg-[#edf7f7] border-[1.5px] border-[#1b7a78] flex items-center justify-center shadow-sm`}
                        >
                          {step.content}
                        </div>
                      </div>
                      <h3 className="relative z-10 text-[13.5px] font-bold text-[#0c294a] leading-snug text-center m-0">
                        {step.title}
                      </h3>
                      <span className="mt-2 inline-block rounded-full bg-[#fdf0f3] px-3.5 py-1 text-[11.5px] font-medium text-[#7a646b] text-center">
                        {step.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Areas of Expertise Section */}
              <div>
                <div className="flex items-center gap-3 mb-7">
                  <span
                    className="w-1 h-6 rounded-full bg-[#ed2553] shrink-0"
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
                      className="expertise-card flex flex-col justify-end"
                    >
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </div>
                      <a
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
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Awards & Achievements Section */}
              <div className="border-t border-[#eef2f6] pt-12">
                <div className="flex items-center gap-3 mb-7">
                  <span
                    className="w-1 h-6 rounded-full bg-[#ed2553] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[22px] md:text-[26px] font-extrabold text-[#0c294a] leading-tight m-0">
                    Awards &amp; Achievements
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {awardItems.map((award, idx) => (
                    <div
                      key={`${award}-${idx}`}
                      className="flex items-center gap-3.5 rounded-2xl bg-[#f4f8ff] border border-[#e7effb] px-5 py-4 min-h-[94px] shadow-[0_6px_20px_rgba(12,41,74,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <TrophyIcon />
                      <p className="text-[#0c294a] text-[13.5px] font-bold leading-snug m-0">
                        {award}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="container p-5">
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
                    <ul className="mt-2">
                      {doctorProfile.designation
                        ? doctorProfile.designation : "N/A"}
                    </ul>

                    {/* <ul className="mt-2">
                  {doctorProfile.qualification
                    ? doctorProfile.qualification?.map((edu) => (
                      <li className="f-12 text-muted mb-n1">{edu}</li>
                    ))
                    : "N/A"}
                </ul> */}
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
                          value: doctorProfile.medicalRegNumber,
                        },
                        {
                          label: "Years of Exp",
                          value: doctorProfile.yearsOfExperience,
                        },
                        {
                          label: "Languages",
                          value: doctorProfile.languagesKnown,
                        },
                        { label: "OPD Timings", value: doctorProfile.opTimings },
                      ].map((list) => (
                        <li className="mb-2">
                          <label className="f-12 text-muted">{list.label}:</label>
                          <br />
                          {Array.isArray(list.value) ? (
                            list.value.map((subList) =>
                              list.label === "OPD Timings" ? (
                                <p className="f-12 f-w-700">{subList} </p>
                              ) : (
                                <p className="f-12 f-w-700">{subList} </p>
                              )
                            )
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
                <div className="pl-2 border-bottom pb-3 ql-snow">
                  <h3 className="f-w-700 f-18 mb-2">Overview</h3>
                  <p
                    className="text-justify f-14"
                    dangerouslySetInnerHTML={{
                      __html: doctorProfile.about,
                    }}
                  ></p>
                  <p
                    className="text-justify f-14"
                    dangerouslySetInnerHTML={{ __html: doctorProfile.expertise }}
                  />
                </div>
                <div className="pl-2 border-bottom py-3 ql-snow">
                  <h3 className="f-w-700 f-18 mb-2">Educational Qualifications</h3>
                  <ul style={{ listStyleType: "disc", paddingLeft: "20px" }}>
                    {doctorProfile.education
                      ? doctorProfile.education?.map((edu) => (
                        <li className="f-14 mb-1">{edu}</li>
                      ))
                      : "N/A"}
                  </ul>
                </div>
                <div className="pl-2 border-bottom py-3 ql-snow">
                  <h3 className="f-w-700 f-18 mb-2">Work Experience</h3>
                  <p
                    className="ql-editor text-justify f-14"
                    dangerouslySetInnerHTML={{
                      __html: doctorProfile.experienceDescription,
                    }}
                  />
                </div>
                <div id="doctor-expertise-details" className="pl-2 border-bottom py-3 ql-snow">
                  <h3 className="f-w-700 f-18 mb-2">Expertise</h3>
                  <ul style={{ listStyleType: "disc", paddingLeft: "20px" }}>
                    {doctorProfile.servicesOffered
                      ? doctorProfile.servicesOffered?.map((service) => (
                        <li className="f-14 mb-1">{service}</li>
                      ))
                      : "N/A"}
                  </ul>
                </div>
                <div className="pl-2 border-bottom py-3 ql-snow">
                  <h3 className="f-w-700 f-18 mb-2">Awards and Achievements</h3>
                  <p
                    className="ql-editor text-justify f-14"
                    dangerouslySetInnerHTML={{
                      __html: doctorProfile.awardsAndAchievements,
                    }}
                  />
                </div>{" "}
                <div className="pl-2 py-3">
                  <h3 className="f-w-700 f-18 mb-2">Research & Publications</h3>
                  <p
                    className="ql-editor text-justify f-14"
                    dangerouslySetInnerHTML={{
                      __html: doctorProfile.researchAndPublications,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </>)}
    </div>
  );
};

export default DoctorProfile;
