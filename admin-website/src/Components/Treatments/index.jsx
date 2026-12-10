import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Breadcrumbs } from "../../AbstractElements";
import { Button, Col, Container, Modal, Row } from "reactstrap";
import TableComponent from "../Common/Component/TableComponent";
import TableSkeleton from "../Common/Component/TableSkeleton";
import TreatmentForm from "./TreatmentForm";
import { deleteTreatment, fetchDataGet } from "../../api/Services";
import { SPECIALITIES_API, TREATMENTS_API } from "../../api";
import { toasterConfig } from "../../utils";
import Swal from "sweetalert2";
import {
  FaEye,
  FaEyeSlash,
  FaInfoCircle,
  FaNotesMedical,
  FaPencilAlt,
  FaStethoscope,
  FaTimes,
  FaTrashAlt,
} from "react-icons/fa";
import "./Treatments.css";

const stripHtml = (html = "") => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

const TreatmentThumbnail = ({ src, alt }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!src || imgFailed) {
    return (
      <div className="treatment-thumb-placeholder" title={alt || "Treatment"}>
        <FaNotesMedical />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Treatment"}
      className="treatment-thumb"
      onError={() => setImgFailed(true)}
    />
  );
};

const SpecialtyIcon = ({ src, alt }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!src || imgFailed) {
    return <FaStethoscope />;
  }

  return <img src={src} alt={alt} onError={() => setImgFailed(true)} />;
};

const BooleanStatusBadge = ({ value, variant }) => {
  const isTrue = Boolean(value);

  if (variant === "active") {
    return (
      <span
        className={`treatment-status-pill ${
          isTrue ? "treatment-status-pill--active" : "treatment-status-pill--inactive"
        }`}
      >
        <span
          className={`treatment-status-dot ${
            isTrue ? "treatment-status-dot--active" : "treatment-status-dot--inactive"
          }`}
        />
        {isTrue ? "Active" : "Inactive"}
      </span>
    );
  }

  return (
    <span
      className={`treatment-status-pill ${
        isTrue ? "treatment-status-pill--visible" : "treatment-status-pill--hidden"
      }`}
    >
      {isTrue ? <FaEye size={12} /> : <FaEyeSlash size={12} />}
      {isTrue ? "Visible" : "Hidden"}
    </span>
  );
};

const Treatments = () => {
  const [treatments, setTreatments] = useState([]);
  const [specialities, setSpecialities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const [editingTreatment, setEditingTreatment] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [isSpecialtiesModalOpen, setIsSpecialtiesModalOpen] = useState(false);

  const loadTreatmentsAndSpecialities = useCallback(async () => {
    setLoading(true);
    const [treatmentsRes, specialitiesRes] = await Promise.allSettled([
      fetchDataGet(TREATMENTS_API),
      fetchDataGet(SPECIALITIES_API),
    ]);

    if (treatmentsRes.status === "fulfilled") {
      const payload = treatmentsRes.value;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      setTreatments(list);
    } else {
      const status = treatmentsRes.reason?.response?.status;
      if (status === 404) {
        setTreatments([]);
      } else {
        console.error("Error fetching treatments:", treatmentsRes.reason);
        toasterConfig("danger", "Failed to load treatments");
      }
    }

    if (specialitiesRes.status === "fulfilled") {
      const payload = specialitiesRes.value;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      setSpecialities(list);
    } else if (specialitiesRes.reason?.response?.status !== 404) {
      console.error("Error fetching specialities:", specialitiesRes.reason);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadTreatmentsAndSpecialities();
  }, [loadTreatmentsAndSpecialities]);

  const specialityMap = useMemo(() => {
    const map = new Map();
    specialities.forEach((spec) => {
      if (spec?.specialityID !== undefined && spec?.specialityID !== null) {
        map.set(Number(spec.specialityID), spec);
      }
    });
    return map;
  }, [specialities]);

  const getLinkedSpecialities = (specialityIDs) => {
    if (!Array.isArray(specialityIDs)) return [];
    if (specialityMap.size === 0) return [];
    return specialityIDs
      .map((id) => specialityMap.get(Number(id)))
      .filter(Boolean);
  };

  const filteredTreatments = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return treatments;

    return treatments.filter((item) => {
      const nameMatch = item.treatmentName?.toLowerCase().includes(query);
      const descMatch = stripHtml(item.description).toLowerCase().includes(query);
      const specNames = getLinkedSpecialities(item.specialityID)
        .map((s) => s.specialityName?.toLowerCase() || "")
        .join(" ");
      const statusText = item.isActive ? "active" : "inactive";
      const uiVisibilityText = item.showLinkOnUI ? "visible" : "hidden";

      return (
        nameMatch ||
        descMatch ||
        specNames.includes(query) ||
        statusText === query ||
        uiVisibilityText === query
      );
    });
  }, [treatments, searchText, specialityMap]);

  const handleOpenSpecialtiesModal = (treatment) => {
    setSelectedTreatment(treatment);
    setIsSpecialtiesModalOpen(true);
  };

  const handleCloseSpecialtiesModal = () => {
    setIsSpecialtiesModalOpen(false);
  };

  const handleEditTreatment = (treatment) => {
    setEditingTreatment(treatment);
    setIsEditMode(true);
    setShowTreatmentForm(true);
  };

  const handleCloseForm = () => {
    setShowTreatmentForm(false);
    setEditingTreatment(null);
    setIsEditMode(false);
  };

  const handleDeleteTreatment = async (treatment) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: `You want to delete "${treatment.treatmentName}"? This action cannot be undone.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#fc4438",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        await deleteTreatment(treatment.treatmentID);
        toasterConfig("success", "Treatment deleted successfully!");
        loadTreatmentsAndSpecialities();
      }
    } catch (error) {
      console.error("Error deleting treatment:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to delete treatment. Please try again.";
      toasterConfig("danger", errorMessage);
    }
  };

  const nextTreatmentID = useMemo(() => {
    const maxId = treatments.reduce((max, item) => {
      const id = Number(item?.treatmentID);
      return Number.isFinite(id) && id > max ? id : max;
    }, 0);
    return maxId + 1;
  }, [treatments]);

  const selectedSpecialities = useMemo(() => {
    if (!selectedTreatment) return [];
    return getLinkedSpecialities(selectedTreatment.specialityID);
  }, [selectedTreatment, specialityMap]);

  return (
    <Fragment>
      <Breadcrumbs
        mainTitle={
          showTreatmentForm
            ? isEditMode
              ? "Edit Treatment"
              : "Add Treatment"
            : "Treatments"
        }
        buttonTitle={showTreatmentForm ? "Cancel" : "Add Treatment"}
        btnColor={showTreatmentForm ? "danger" : "primary"}
        onClick={() => {
          if (showTreatmentForm) {
            handleCloseForm();
          } else {
            setEditingTreatment(null);
            setIsEditMode(false);
            setShowTreatmentForm(true);
          }
        }}
      />

      {!showTreatmentForm ? (
        <Container fluid={true}>
        {loading ? (
          <TableSkeleton rows={8} columns={7} />
        ) : (
          <Row className="widget-grid">
            <Col lg="12" md="12" sm="12" xs="12">
              <TableComponent
                isSearch={true}
                searchText={searchText}
                onSearch={(e) => setSearchText(e.target.value)}
                headers={[
                  "Image",
                  "Treatment Name",
                  "Description",
                  "Specialties",
                  "Active",
                  "Show Link On UI",
                  "Action",
                ]}
                tableBody={
                  <tbody>
                    {filteredTreatments.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-muted">
                          No Treatments found
                        </td>
                      </tr>
                    ) : (
                      filteredTreatments.map((item, index) => {
                        const linkedSpecs = getLinkedSpecialities(
                          item.specialityID
                        );
                        const specCount =
                          specialityMap.size > 0
                            ? linkedSpecs.length
                            : Array.isArray(item.specialityID)
                            ? item.specialityID.length
                            : 0;

                        return (
                          <tr
                            key={
                              item._id?.$oid ||
                              item._id ||
                              item.treatmentID ||
                              index
                            }
                          >
                            <td>
                              <TreatmentThumbnail
                                src={item.image}
                                alt={item.treatmentName}
                              />
                            </td>
                            <td>
                              <span className="treatment-name-text">
                                {item.treatmentName || "N/A"}
                              </span>
                            </td>
                            <td>
                              <div
                                className="treatment-desc-cell"
                                title={stripHtml(item.description)}
                              >
                                {stripHtml(item.description) || "N/A"}
                              </div>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="treatment-info-btn"
                                onClick={() => handleOpenSpecialtiesModal(item)}
                                title="View linked specialties"
                                aria-label={`View specialties for ${item.treatmentName}`}
                              >
                                <FaInfoCircle size={14} />
                                <span>Specialties</span>
                                <span className="treatment-info-btn__count">
                                  {specCount}
                                </span>
                              </button>
                            </td>
                            <td>
                              <BooleanStatusBadge
                                value={item.isActive}
                                variant="active"
                              />
                            </td>
                            <td>
                              <BooleanStatusBadge
                                value={item.showLinkOnUI}
                                variant="visibility"
                              />
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <FaPencilAlt
                                  color="#7366ff"
                                  onClick={() => handleEditTreatment(item)}
                                  className="me-2 text-primary cursor-pointer"
                                  title="Edit Treatment"
                                />
                                &nbsp;&nbsp;
                                <span className="text-muted">|</span>
                                &nbsp;&nbsp;
                                <FaTrashAlt
                                  onClick={() => handleDeleteTreatment(item)}
                                  className="text-danger cursor-pointer"
                                  title="Delete Treatment"
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                }
              />
            </Col>
          </Row>
        )}
        </Container>
      ) : (
        <TreatmentForm
          initialData={editingTreatment}
          isEditMode={isEditMode}
          specialities={specialities}
          nextTreatmentID={nextTreatmentID}
          onClose={handleCloseForm}
          onSuccess={() => {
            handleCloseForm();
            loadTreatmentsAndSpecialities();
          }}
        />
      )}

      <Modal
        isOpen={isSpecialtiesModalOpen}
        toggle={handleCloseSpecialtiesModal}
        onClosed={() => setSelectedTreatment(null)}
        centered
        fade={true}
        size="md"
        modalClassName="treatment-specialties-modal"
        backdropClassName="treatment-modal-backdrop"
        contentClassName="treatment-modal-content"
      >
        <div className="treatment-modal-header">
          <div className="treatment-modal-header__left">
            <div className="treatment-modal-header__icon">
              <FaStethoscope />
            </div>
            <div>
              <h5 className="treatment-modal-header__title">
                {selectedTreatment?.treatmentName || "Treatment Specialties"}
              </h5>
              <div className="treatment-modal-header__subtitle">
                <span>Linked Specialties</span>
                <span>•</span>
                <span>
                  {selectedSpecialities.length}{" "}
                  {selectedSpecialities.length === 1 ? "Specialty" : "Specialties"}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="treatment-modal-close"
            onClick={handleCloseSpecialtiesModal}
            aria-label="Close modal"
          >
            <FaTimes size={14} />
          </button>
        </div>

        <div className="treatment-modal-body">
          {selectedSpecialities.length === 0 ? (
            <div className="treatment-spec-empty">
              <FaInfoCircle size={28} className="mb-2 text-muted" />
              <p className="mb-0">No specialties are linked to this treatment.</p>
            </div>
          ) : (
            <div className="treatment-spec-grid">
              {selectedSpecialities.map((spec, idx) => {
                const iconUrl = Array.isArray(spec.icon)
                  ? spec.icon[0]
                  : spec.icon;

                return (
                  <div
                    key={spec.specialityID ?? idx}
                    className="treatment-spec-card"
                    style={{ animationDelay: `${idx * 45}ms` }}
                  >
                    <div className="treatment-spec-card__icon">
                      <SpecialtyIcon
                        src={iconUrl}
                        alt={spec.specialityName || "Speciality"}
                      />
                    </div>
                    <div className="treatment-spec-card__content">
                      <div className="treatment-spec-card__name">
                        {spec.specialityName}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="treatment-modal-footer justify-content-end">
          <Button
            color="primary"
            size="sm"
            onClick={handleCloseSpecialtiesModal}
          >
            Close
          </Button>
        </div>
      </Modal>
    </Fragment>
  );
};

export default Treatments;
