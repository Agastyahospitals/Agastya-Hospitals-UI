import React, { useRef } from "react";
import { useEffect } from "react";
import { useState } from "react";
import { DOCTORS_API } from "../../api/services";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setBreadcrumb } from "../../slices/breadcrumbSlice";
import SEO from "../SEO";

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
  const location = useLocation();
  const { doctor: fullName } = useParams();
  const storeDoctors = useSelector((state) => state.doctors?.data);
  const initialDoctor = findDoctorBySlug(fullName, storeDoctors);

  const [doctorProfile, setDoctorProfile] = useState(initialDoctor || {});
  const [loading, setLoading] = useState(false);
  // const doctorID = location.state?.doctorID;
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
    const cached = findDoctorBySlug(fullName, storeDoctors);
    if (cached) {
      setDoctorProfile(cached);
      dispatch(setBreadcrumb(["Home", (cached.fullName || formattedName).trim()]));
      return;
    }
    fetchDoctorById();
    dispatch(setBreadcrumb(["Home", formattedName.trim()]));
  }, [fullName]);

  // Build JSON-LD for doctor
  const docName = doctorProfile?.fullName || formattedName;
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
    <div className="container p-5 doctor-profile-page">
      <SEO
        title={`${docName} - Specialist Doctor in LB Nagar, Hyderabad`}
        description={`${docName} at Agastya Hospitals, LB Nagar, Hyderabad. ${doctorProfile.designation || 'Specialist Doctor'} with ${doctorProfile.yearsOfExperience ? doctorProfile.yearsOfExperience + ' years of' : 'extensive'} clinical experience.`}
        canonical={`/doctor/${fullName}`}
        ogImage={doctorProfile.profilePicture}
        jsonLd={doctorJsonLd}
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
            <div className="pl-2 border-bottom py-3 ql-snow">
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
      )}
    </div>
  );
};

export default DoctorProfile;
