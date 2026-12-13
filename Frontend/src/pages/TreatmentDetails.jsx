import React, { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { DOCTORS_API, TREATMENTS_API } from "../api/services";
import EnquiryForm from "./EnquiryForm";
import { setBreadcrumb } from "../slices/breadcrumbSlice";
import SEO from "../components/SEO";

const normalizeTreatmentSlug = (str) =>
  (str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w]/g, "");

const stripHtml = (html) => {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
};

const formatExperiencePreview = (experienceDescription) => {
  if (!experienceDescription) return "";
  if (typeof experienceDescription === "string") {
    return experienceDescription;
  }
  if (Array.isArray(experienceDescription)) {
    const items = experienceDescription
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          return [item.designation, item.hospitalName]
            .filter(Boolean)
            .join(" - ");
        }
        return "";
      })
      .filter(Boolean);
    return items.join(", ");
  }
  return "";
};

const findMatchingTreatment = (slug, allTreatments) => {
  if (!slug || !Array.isArray(allTreatments) || allTreatments.length === 0) {
    return null;
  }
  const cleanSlug = normalizeTreatmentSlug(slug);
  return (
    allTreatments.find((item) => {
      if (item?.isActive === false) return false;
      const itemSlug = normalizeTreatmentSlug(item.slug);
      const itemName = normalizeTreatmentSlug(item.treatmentName);
      return (
        itemSlug === cleanSlug ||
        itemName === cleanSlug ||
        (itemSlug && cleanSlug.startsWith(itemSlug)) ||
        (cleanSlug && itemSlug.startsWith(cleanSlug)) ||
        (itemName && cleanSlug.startsWith(itemName))
      );
    }) || null
  );
};

const resolveDoctorsForTreatment = (treatmentObj, allDocs) => {
  if (
    !treatmentObj ||
    treatmentObj.treatmentID === undefined ||
    treatmentObj.treatmentID === null ||
    !Array.isArray(allDocs)
  ) {
    return [];
  }
  const targetId = String(treatmentObj.treatmentID);
  return allDocs.filter(
    (doc) =>
      Array.isArray(doc?.treatmentIDs) &&
      doc.treatmentIDs.some((id) => String(id) === targetId)
  );
};

const TreatmentDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { treatment: treatmentSlug } = useParams();
  const storeTreatmentsRaw = useSelector(
    (state) => state.treatments?.treatments?.data
  );
  const storeTreatments = Array.isArray(storeTreatmentsRaw)
    ? storeTreatmentsRaw
    : Array.isArray(storeTreatmentsRaw?.data)
      ? storeTreatmentsRaw.data
      : [];
  const storeDoctors = useSelector((state) => state.doctors?.data);

  const initialTreatment = findMatchingTreatment(treatmentSlug, storeTreatments);
  const initialDoctors = resolveDoctorsForTreatment(
    initialTreatment,
    storeDoctors
  );

  const [treatmentData, setTreatmentData] = useState(initialTreatment);
  const [doctorData, setDoctorData] = useState(initialDoctors);
  const [loading, setLoading] = useState(!initialTreatment);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const formatTreatmentTitle = (target = treatmentData) => {
    if (target?.treatmentName) {
      return target.treatmentName;
    }
    return (
      treatmentSlug
        ?.replace(/-/g, " ")
        ?.toLowerCase()
        ?.split(" ")
        ?.map((word) =>
          word === "and" ? "and" : word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ") || ""
    );
  };

  useEffect(() => {
    let cancelled = false;
    setIsDescExpanded(false);

    const loadTreatmentAndDoctors = async () => {
      const cachedTreatment = findMatchingTreatment(
        treatmentSlug,
        storeTreatments
      );
      if (cachedTreatment) {
        setTreatmentData(cachedTreatment);
        dispatch(setBreadcrumb(["Home", cachedTreatment.treatmentName]));
        setLoading(false);
      } else {
        setLoading(true);
        dispatch(setBreadcrumb(["Home", formatTreatmentTitle(null)]));
      }

      try {
        let targetTreatment = null;

        try {
          const slugRes = await axios.get(
            `${TREATMENTS_API}?slug=${encodeURIComponent(treatmentSlug || "")}`
          );
          const slugList = Array.isArray(slugRes.data)
            ? slugRes.data
            : Array.isArray(slugRes.data?.data)
              ? slugRes.data.data
              : slugRes.data && typeof slugRes.data === "object"
                ? [slugRes.data]
                : [];
          targetTreatment =
            slugList.find((item) => item?.isActive !== false) || null;
        } catch {
          targetTreatment = null;
        }

        if (!targetTreatment) {
          const allRes = await axios.get(TREATMENTS_API);
          const allList = Array.isArray(allRes.data)
            ? allRes.data
            : Array.isArray(allRes.data?.data)
              ? allRes.data.data
              : [];
          targetTreatment = findMatchingTreatment(treatmentSlug, allList);
        }

        if (cancelled) return;

        if (!targetTreatment) {
          setTreatmentData(null);
          setDoctorData([]);
          setLoading(false);
          return;
        }

        setTreatmentData(targetTreatment);
        dispatch(
          setBreadcrumb([
            "Home",
            targetTreatment.treatmentName || formatTreatmentTitle(targetTreatment),
          ])
        );

        let allDocs = Array.isArray(storeDoctors) ? storeDoctors : [];
        if (allDocs.length === 0) {
          try {
            const docsRes = await axios.get(DOCTORS_API);
            allDocs = Array.isArray(docsRes.data?.data)
              ? docsRes.data.data
              : Array.isArray(docsRes.data)
                ? docsRes.data
                : [];
          } catch {
            allDocs = [];
          }
        }

        if (cancelled) return;
        setDoctorData(resolveDoctorsForTreatment(targetTreatment, allDocs));
        setLoading(false);
      } catch {
        if (!cancelled) {
          setTreatmentData(null);
          setDoctorData([]);
          setLoading(false);
        }
      }
    };

    loadTreatmentAndDoctors();
    return () => {
      cancelled = true;
    };
  }, [treatmentSlug]);

  const gotoProfile = (fullName) => {
    dispatch(setBreadcrumb(["Home", "Doctor Profile"]));
    const formattedName = (fullName || "")
      .trim()
      .toLowerCase()
      .replace(/[.\s]+/g, "-")
      .replace(/^-+|-+$/g, "");
    navigate(`/doctor/${formattedName}`);
  };

  const treatmentTitle = formatTreatmentTitle();
  const plainDesc = stripHtml(treatmentData?.description || "");
  const treatmentJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalProcedure",
      "name": treatmentTitle,
      "description":
        treatmentData?.shortDescription ||
        plainDesc ||
        `${treatmentTitle} treatment at Agastya Hospitals, LB Nagar, Hyderabad.`,
      "url": `https://agastyahospitals.com/treatment/${treatmentSlug}`,
      "provider": {
        "@type": "Hospital",
        "name": "Agastya Hospitals",
        "url": "https://agastyahospitals.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "LB Nagar",
          "addressLocality": "Hyderabad",
          "addressRegion": "Telangana",
          "addressCountry": "IN",
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://agastyahospitals.com",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Treatments",
          "item": "https://agastyahospitals.com/treatments",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": treatmentTitle,
          "item": `https://agastyahospitals.com/treatment/${treatmentSlug}`,
        },
      ],
    },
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
    const raw = treatmentData?.description || "";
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
  }, [treatmentData?.description, isDescExpanded]);

  const bannerImage =
    treatmentData?.image ||
    (Array.isArray(treatmentData?.banner) && treatmentData.banner[0]) ||
    "";

  return (
    <div className="container">
      <SEO
        title={`${treatmentTitle} - Best ${treatmentTitle} Treatment in LB Nagar, Hyderabad`}
        description={
          treatmentData?.shortDescription ||
          plainDesc ||
          `Expert ${treatmentTitle} treatment at Agastya Hospitals, LB Nagar, Hyderabad.`
        }
        canonical={`/treatment/${treatmentSlug}`}
        jsonLd={treatmentJsonLd}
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
            <EnquiryForm formType={treatmentTitle + " Enquiry Form"} />
          </div>
          <div className="col-md-8 p-4 specialtypage-details">
            {bannerImage && (
              <img
                className="rounded-5 border-1 shadow-sm"
                src={bannerImage}
                alt={treatmentTitle}
                style={{ width: "100%" }}
              />
            )}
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
              {doctorData?.length > 0 ? (
                doctorData.map((doctor) => {
                  const expPreview = formatExperiencePreview(
                    doctor.experienceDescription
                  );
                  return (
                    <div
                      key={doctor.doctorID || doctor._id}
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
                                {Array.isArray(doctor.qualification)
                                  ? doctor.qualification.join(", ")
                                  : doctor.qualification}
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
                                    {Array.isArray(doctor.languagesKnown)
                                      ? doctor.languagesKnown.join(", ")
                                      : doctor.languagesKnown}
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
                                {expPreview && (
                                  <li>
                                    <span className="label">Expertise:</span>{" "}
                                    <span className="information text-ellipsis-one">
                                      {typeof doctor.experienceDescription ===
                                      "string" ? (
                                        <p
                                          dangerouslySetInnerHTML={{
                                            __html: doctor.experienceDescription,
                                          }}
                                        ></p>
                                      ) : (
                                        expPreview
                                      )}
                                    </span>
                                  </li>
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex justify-end">
                          <button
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
                  );
                })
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

export default TreatmentDetails;
