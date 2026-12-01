import React, { useRef, useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
// import { fetchSpecialties } from "../slices/specialtySlice";
import axios from "axios";
import { DOCTORS_API, SPECIALITIES_API } from "../api/services";
import EnquiryForm from "./EnquiryForm";
import { setBreadcrumb } from "../slices/breadcrumbSlice";
import SEO from "../components/SEO";

const normalizeSpecialtySlug = (str) =>
  (str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w]/g, "");

const resolveSpecialtyFromStore = (slug, allSpecs, allDocs) => {
  if (!slug || !Array.isArray(allSpecs) || allSpecs.length === 0) {
    return { specialty: undefined, doctors: [] };
  }
  const cleanSlug = normalizeSpecialtySlug(slug);
  const matched = allSpecs.find((s) => {
    const specName = normalizeSpecialtySlug(s.specialityName);
    const specSlug = normalizeSpecialtySlug(s.urlSlug);
    return (
      specName === cleanSlug ||
      specSlug === cleanSlug ||
      (specSlug && cleanSlug.startsWith(specSlug)) ||
      (cleanSlug && specSlug.startsWith(cleanSlug)) ||
      (specName && cleanSlug.startsWith(specName))
    );
  });
  if (!matched) return { specialty: undefined, doctors: [] };
  const matchedDoctors =
    Array.isArray(matched.doctor) && Array.isArray(allDocs)
      ? matched.doctor
          .map((docId) => allDocs.find((d) => d.doctorID === docId))
          .filter(Boolean)
      : [];
  return { specialty: matched, doctors: matchedDoctors };
};

const SpecialtyDetails = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { specialty: specialityName } = useParams();
  const storeSpecialties = useSelector((state) => state.specialties?.specialties?.data);
  const storeDoctors = useSelector((state) => state.doctors?.data);

  const initialResolved = resolveSpecialtyFromStore(
    specialityName,
    storeSpecialties,
    storeDoctors
  );

  const [specialties, setSpecialties] = useState(initialResolved.specialty);
  const [doctorData, setDoctorData] = useState(initialResolved.doctors);
  const [loading, setLoading] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const formatSpecialtyTitle = () => {
    if (specialties?.specialityName) {
      return specialties.specialityName;
    }
    return specialityName
      ?.replace(/-/g, " ")
      ?.toLowerCase()
      ?.split(" ")
      ?.map((word) =>
        word === "and" ? "and" : word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");
  };

  const fetchSpecialties = async () => {
    try {
      setLoading(true);
      let targetSpecialty = null;

      const response = await axios.get(
        `${SPECIALITIES_API}?specialityName=${encodeURIComponent(formatSpecialtyTitle())}`
      );
      if (response.data && response.data.length > 0) {
        targetSpecialty = response.data[0];
      } else {
        // Fallback: fetch all specialties and match by normalized slug
        const allSpecRes = await axios.get(SPECIALITIES_API);
        const allSpecs = allSpecRes.data?.data || allSpecRes.data || [];
        const normalize = (str) =>
          (str || "")
            .toLowerCase()
            .replace(/&/g, "and")
            .replace(/[^\w]/g, "");
        const cleanSlug = normalize(specialityName);
        targetSpecialty = allSpecs.find((s) => {
          const specName = normalize(s.specialityName);
          const specSlug = normalize(s.urlSlug);
          return (
            specName === cleanSlug ||
            specSlug === cleanSlug ||
            (specSlug && cleanSlug.startsWith(specSlug)) ||
            (cleanSlug && specSlug.startsWith(cleanSlug)) ||
            (specName && cleanSlug.startsWith(specName))
          );
        });
      }

      if (targetSpecialty && targetSpecialty.doctor && targetSpecialty.doctor.length > 0) {
        // Fetch all doctor data in parallel
        const doctorsList = await Promise.all(
          targetSpecialty.doctor.map(async (doc) => {
            try {
              const docResponse = await axios.get(
                `${DOCTORS_API}?doctorID=${doc}`
              );
              return docResponse.data?.data || null;
            } catch {
              return null;
            }
          })
        );
        const doctorDataList = doctorsList.filter(Boolean);
        setDoctorData(doctorDataList);
      } else {
        setDoctorData([]);
      }
      setSpecialties(targetSpecialty || null);
      setLoading(false);
    } catch (error) {
      setDoctorData([]);
      setSpecialties(null);
      setLoading(false);
    }
  };
  const hasFetched = useRef(false);
  useEffect(() => {
    setIsDescExpanded(false);
    const resolved = resolveSpecialtyFromStore(
      specialityName,
      storeSpecialties,
      storeDoctors
    );
    if (resolved.specialty && resolved.specialty.pageDescription) {
      setSpecialties(resolved.specialty);
      setDoctorData(resolved.doctors);
      dispatch(setBreadcrumb(["Home", resolved.specialty.specialityName]));
      return;
    }
    fetchSpecialties();
    dispatch(setBreadcrumb(["Home", formatSpecialtyTitle()]));
  }, [specialityName]);

  const gotoProfile = (fullName) => {
    dispatch(setBreadcrumb(["Home", "Doctor Profile"]));
    const formattedName = (fullName || "").trim().toLowerCase().replace(/[.\s]+/g, "-").replace(/^-+|-+$/g, "");
    navigate(`/doctor/${formattedName}`);
  };

  // Build JSON-LD structured data for this specialty
  const specTitle = formatSpecialtyTitle();
  const specialtyJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalSpecialty",
      "name": specTitle,
      "description": specialties?.shortDescription || `${specTitle} department at Agastya Hospitals, LB Nagar, Hyderabad. Expert care, advanced procedures, and dedicated specialists.`,
      "url": `https://agastyahospitals.com/specialty/${specialityName}`,
      "provider": {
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
          "name": "Specialties",
          "item": "https://agastyahospitals.com/specialties"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": specTitle,
          "item": `https://agastyahospitals.com/specialty/${specialityName}`
        }
      ]
    }
  ];

  // Truncate HTML to maxChars visible characters, preserving tag structure
  const truncateHtml = (html, maxChars) => {
    if (typeof document === "undefined") {
      const plainText = String(html || "").replace(/<[^>]*>/g, "");
      if (plainText.length <= maxChars) return { html, isTruncated: false };
      let charCount = 0;
      let out = "";
      const tagStack = [];
      const voidTags = new Set(["br", "hr", "img", "input", "meta", "link"]);
      const tokens = String(html || "").match(/<[^>]+>|[^<]+/g) || [];
      for (const tok of tokens) {
        if (tok.startsWith("<")) {
          if (tok.startsWith("</")) {
            const name = tok.slice(2, -1).trim().toLowerCase();
            out += tok;
            const idx = tagStack.lastIndexOf(name);
            if (idx !== -1) tagStack.splice(idx, 1);
          } else {
            out += tok;
            const m = tok.match(/^<([a-zA-Z0-9]+)/);
            const name = m ? m[1].toLowerCase() : "";
            if (name && !voidTags.has(name) && !tok.endsWith("/>")) {
              tagStack.push(name);
            }
          }
        } else {
          const remaining = maxChars - charCount;
          if (remaining <= 0) break;
          if (tok.length > remaining) {
            out += tok.slice(0, remaining);
            charCount = maxChars;
            break;
          }
          out += tok;
          charCount += tok.length;
        }
      }
      for (let i = tagStack.length - 1; i >= 0; i--) {
        out += `</${tagStack[i]}>`;
      }
      return { html: out, isTruncated: true };
    }
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const plainText = tmp.textContent || tmp.innerText || "";
    if (plainText.length <= maxChars) return { html, isTruncated: false };

    let charCount = 0;
    const walkAndTruncate = (node) => {
      if (charCount >= maxChars) {
        node.remove();
        return;
      }
      if (node.nodeType === Node.TEXT_NODE) {
        const remaining = maxChars - charCount;
        if (node.textContent.length > remaining) {
          node.textContent = node.textContent.slice(0, remaining);
          charCount = maxChars;
        } else {
          charCount += node.textContent.length;
        }
      } else if (node.childNodes) {
        [...node.childNodes].forEach(walkAndTruncate);
      }
    };

    const clone = document.createElement("div");
    clone.innerHTML = html;
    walkAndTruncate(clone);
    return { html: clone.innerHTML, isTruncated: true };
  };

  const displayDescription = useMemo(() => {
    const raw = specialties?.pageDescription || "";
    if (!raw) return raw;
    const { isTruncated } = truncateHtml(raw, 1000);
    if (isDescExpanded) {
      if (!isTruncated) return raw;
      return (
        raw +
        '<span class="read-less-trigger" tabindex="0" role="button" style="color:#0d6efd;cursor:pointer;font-weight:600;"> read less...</span>'
      );
    }
    const { html: truncatedHtml } = truncateHtml(raw, 1000);
    if (!isTruncated) return truncatedHtml;
    return (
      truncatedHtml +
      '<span class="read-more-trigger" tabindex="0" role="button" style="color:#0d6efd;cursor:pointer;font-weight:600;"> read more...</span>'
    );
  }, [specialties?.pageDescription, isDescExpanded]);


  return (
    <div className="container">
      <SEO
        title={`${formatSpecialtyTitle()} - Best ${formatSpecialtyTitle()} Hospital in LB Nagar, Hyderabad`}
        description={specialties?.shortDescription || `Expert ${formatSpecialtyTitle()} care at Agastya Hospitals, LB Nagar, Hyderabad. Experienced specialists, advanced diagnostics, and personalized treatment plans.`}
        canonical={`/specialty/${specialityName}`}
        jsonLd={specialtyJsonLd}
      />
      {loading ? (
        <div className="text-center">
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
        <div className="row m-0">
          <div className="col-md-4">
            <EnquiryForm formType={formatSpecialtyTitle() + " Enquiry Form"} />
          </div>
          <div className="col-md-8 p-4 specialtypage-details">
            <img
              className="rounded-5 border-1 shadow-sm"
              src={specialties?.banner[0]}
              style={{ width: "100%" }}
            />
            <h2 className="f-30 f-w-700 mt-4 mb-3">Overview</h2>
            <div className="ql-snow">
              <div
                className="ql-editor"
                dangerouslySetInnerHTML={{ __html: displayDescription }}
                onClick={(e) => {
                  if (e.target?.classList?.contains("read-more-trigger")) {
                    setIsDescExpanded(true);
                  } else if (e.target?.classList?.contains("read-less-trigger")) {
                    setIsDescExpanded(false);
                  }
                }}
              />
            </div>
            <div className="mt-5">
              <h2 className="f-30 f-w-700 mb-3">Our Specialist Doctors</h2>
            </div>
            <div className="row">
              {doctorData?.length != 0 ? (
                doctorData?.map((doctor) => (
                  <div
                    key={doctor.doctorID}
                    className="col-lg-12 col-md-12 col-sm-12 col-xs-12"
                  >
                    <div className="doctor-card">
                      <div className="row g-0">
                        <div className="col-lg-4 col-md-4 col-sm-12 col-xs-12 doctor-photo">
                          <img
                            src={doctor.profilePicture}
                            className="img-fluid rounded-3"
                            alt={doctor.fullName || "Doctor"}
                            style={{ height: "14rem" }}
                          />
                        </div>
                        <div className="col-lg-8 col-md-8 col-sm-12 col-xs-12">
                          <div className="doctor-info">
                            <h5 className="name">{doctor.fullName}</h5>
                            <p className="qualification">
                              {doctor.qualification.join(", ")}
                            </p>
                            <p className="designation">{doctor.designation}</p>
                            <ul
                              className="detailsgrid"
                              style={{ listStyle: "inside" }}
                            >
                              <li>
                                <span className="label">Experience:</span>{" "}
                                <span className="information">
                                  {doctor.yearsOfExperience} Years
                                </span>
                              </li>
                              <li>
                                <span className="label">Speaks:</span>{" "}
                                <span className="information">
                                  {doctor.languagesKnown.join(", ")}
                                </span>
                              </li>
                              <li>
                                <span className="label">Consultation:</span>{" "}
                                <span className="information text-ellipsis-one">
                                  {doctor.opTimings &&
                                    doctor.opTimings.length > 0
                                    ? doctor.opTimings.join(", ")
                                    : "Not Available"}
                                </span>
                              </li>
                              <li>
                                <span className="label">Expertise:</span>{" "}
                                <span className="information text-ellipsis-one">
                                  <p
                                    dangerouslySetInnerHTML={{
                                      __html: doctor.experienceDescription,
                                    }}
                                  ></p>
                                </span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex justify-end">
                        <button
                          href="#"
                          className="ctabtn viewprofile"
                          onClick={() => gotoProfile(doctor.fullName)}
                        >
                          View Profile
                        </button>
                        <button
                          className="ctabtn bookappointment"
                          onClick={() => {
                            dispatch(
                              setBreadcrumb(["Home", "Book Appointment"])
                            );
                            navigate("/book-appointment");
                          }}
                        >
                          <span>
                            <img src="https://res.cloudinary.com/sdk28cdn/image/upload/v1758389743/agastya/circlearrow.svg" />
                          </span>{" "}
                          Book Appointment
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div>No doctors found...</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpecialtyDetails;
