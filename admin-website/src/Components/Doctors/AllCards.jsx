import React, { Fragment, useEffect, useState } from "react";
import { Col } from "reactstrap";
import { DOCTORS_API } from "../../api";
import { fetchDataGet } from "../../api/Services";
import CardSkeleton from "../Common/Component/CardSkeleton";
import { deleteDoctor } from "../../slices/doctorsSlice";
import { toasterConfig } from "../../utils";
import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { FaTrashAlt, FaUserMd } from "react-icons/fa";
import "./AllCards.css";

const stripHtml = (html = "") => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

const DoctorAvatar = ({ src, alt }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="doctor-profile-card__avatar-wrap">
      {!src || imgFailed ? (
        <FaUserMd className="doctor-profile-card__avatar-fallback" />
      ) : (
        <img
          src={src}
          className="doctor-profile-card__avatar"
          alt={alt || "Doctor"}
          onError={() => setImgFailed(true)}
        />
      )}
    </div>
  );
};

const DoctorMetaRow = ({ label, value }) => {
  const displayValue = value && String(value).trim() ? value : "N/A";
  return (
    <li className="doctor-profile-card__meta-item">
      <span className="doctor-profile-card__meta-bullet">•</span>
      <span className="doctor-profile-card__meta-label">{label}:</span>
      <span
        className="doctor-profile-card__meta-value"
        title={String(displayValue)}
      >
        {displayValue}
      </span>
    </li>
  );
};

const AllCards = ({ onEditDoctor, refreshTrigger = 0 }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();

  const fetchDoctorsData = async () => {
    try {
      setLoading(true);
      const data = await fetchDataGet(DOCTORS_API);
      setDoctors(Array.isArray(data?.data) ? data.data : []);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorsData();
  }, [refreshTrigger]);

  const handleCardClick = (doctor) => {
    if (onEditDoctor) {
      onEditDoctor(doctor);
    }
  };

  const handleDeleteDoctor = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this doctor?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#fc4438",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await dispatch(deleteDoctor(id));
          if (response) {
            toasterConfig(
              "success",
              response.data?.message || "Deleted successfully"
            );
            fetchDoctorsData();
          } else {
            toasterConfig("danger", "Something went wrong");
          }
        } catch (error) {
          toasterConfig("danger", "Something went wrong");
        }
      }
    });
  };

  if (loading) {
    return <CardSkeleton count={6} />;
  }

  return (
    <Fragment>
      {doctors.map((doctor, index) => {
        const qualificationText = Array.isArray(doctor.qualification)
          ? doctor.qualification.filter(Boolean).join(", ")
          : doctor.qualification || "";
        const contactText = `${doctor?.countryCode || ""}${
          doctor?.countryCode && doctor?.mobile ? " - " : ""
        }${doctor?.mobile || ""}`;
        const languagesText = Array.isArray(doctor.languagesKnown)
          ? doctor.languagesKnown.filter(Boolean).join(", ")
          : doctor.languagesKnown || "";
        const consultationText =
          Array.isArray(doctor.opTimings) && doctor.opTimings.length > 0
            ? doctor.opTimings.join(", ")
            : "Not Available";
        const expertiseText = stripHtml(doctor.expertise);

        return (
          <Col
            key={doctor._id || doctor.doctorID || doctor.id || index}
            xl="6"
            sm="12"
            xxl="4"
            className="col-ed-6 box-col-6 doctor-grid-col"
          >
            <div
              className="doctor-profile-card"
              onClick={() => handleCardClick(doctor)}
            >
              <div className="doctor-profile-card__grid">
                <div className="doctor-profile-card__left">
                  <DoctorAvatar
                    src={doctor.profilePicture}
                    alt={doctor.fullName}
                  />
                  <button
                    type="button"
                    className="doctor-profile-card__delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDoctor(doctor.doctorID);
                    }}
                    title="Delete Doctor"
                    aria-label={`Delete ${doctor.fullName}`}
                  >
                    <FaTrashAlt size={13} />
                  </button>
                </div>

                <div className="doctor-profile-card__right">
                  <div className="doctor-profile-card__header">
                    <h5
                      className="doctor-profile-card__name"
                      title={doctor.fullName || ""}
                    >
                      {doctor.fullName || "N/A"}
                    </h5>
                    <span
                      className={`doctor-status-pill ${
                        doctor.isActive
                          ? "doctor-status-pill--active"
                          : "doctor-status-pill--inactive"
                      }`}
                    >
                      <span
                        className={`doctor-status-dot ${
                          doctor.isActive
                            ? "doctor-status-dot--active"
                            : "doctor-status-dot--inactive"
                        }`}
                      />
                      {doctor.isActive ? "Active" : "InActive"}
                    </span>
                  </div>
                  <div
                    className="doctor-profile-card__qual"
                    title={qualificationText}
                  >
                    {qualificationText || "N/A"}
                  </div>
                  <div
                    className="doctor-profile-card__designation"
                    title={doctor.designation || ""}
                  >
                    {doctor.designation || "N/A"}
                  </div>

                  <ul className="doctor-profile-card__meta-list">
                    <DoctorMetaRow label="Gender" value={doctor.gender} />
                    <DoctorMetaRow label="Contact" value={contactText} />
                    <DoctorMetaRow label="Email" value={doctor.email} />
                    <DoctorMetaRow
                      label="Experience"
                      value={
                        doctor.yearsOfExperience !== undefined &&
                        doctor.yearsOfExperience !== null &&
                        doctor.yearsOfExperience !== ""
                          ? `${doctor.yearsOfExperience} Years`
                          : "N/A"
                      }
                    />
                    <DoctorMetaRow label="Speaks" value={languagesText} />
                    <DoctorMetaRow
                      label="Consultation"
                      value={consultationText}
                    />
                    <DoctorMetaRow label="Expertise" value={expertiseText} />
                  </ul>
                </div>
              </div>
            </div>
          </Col>
        );
      })}
    </Fragment>
  );
};

export default AllCards;
