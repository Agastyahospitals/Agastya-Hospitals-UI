import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Breadcrumbs } from "../../AbstractElements";
import { Col, Container, Row } from "reactstrap";
import TableComponent from "../Common/Component/TableComponent";
import TableSkeleton from "../Common/Component/TableSkeleton";
import TreatmentForm from "./TreatmentForm";
import { deleteTreatment, fetchDataGet } from "../../api/Services";
import { TREATMENTS_API } from "../../api";
import { toasterConfig } from "../../utils";
import Swal from "sweetalert2";
import {
  FaEye,
  FaEyeSlash,
  FaNotesMedical,
  FaPencilAlt,
  FaTrashAlt,
} from "react-icons/fa";
import "./Treatments.css";

const stripHtml = (html = "") => {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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

const BooleanStatusBadge = ({ value, variant }) => {
  const isTrue = Boolean(value);

  if (variant === "active") {
    return (
      <span
        className={`treatment-status-pill ${
          isTrue
            ? "treatment-status-pill--active"
            : "treatment-status-pill--inactive"
        }`}
      >
        <span
          className={`treatment-status-dot ${
            isTrue
              ? "treatment-status-dot--active"
              : "treatment-status-dot--inactive"
          }`}
        />
        {isTrue ? "Active" : "Inactive"}
      </span>
    );
  }

  return (
    <span
      className={`treatment-status-pill ${
        isTrue
          ? "treatment-status-pill--visible"
          : "treatment-status-pill--hidden"
      }`}
    >
      {isTrue ? <FaEye size={12} /> : <FaEyeSlash size={12} />}
      {isTrue ? "Visible" : "Hidden"}
    </span>
  );
};

const Treatments = () => {
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const [editingTreatment, setEditingTreatment] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const loadTreatments = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await fetchDataGet(TREATMENTS_API);
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];
      setTreatments(list);
    } catch (error) {
      const status = error.response?.status;
      if (status === 404) {
        setTreatments([]);
      } else {
        console.error("Error fetching treatments:", error);
        toasterConfig("danger", "Failed to load treatments");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTreatments();
  }, [loadTreatments]);

  const filteredTreatments = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return treatments;

    return treatments.filter((item) => {
      const nameMatch = item.treatmentName?.toLowerCase().includes(query);
      const descMatch = stripHtml(item.description)
        .toLowerCase()
        .includes(query);
      const statusText = item.isActive ? "active" : "inactive";
      const uiVisibilityText = item.showLinkOnUI ? "visible" : "hidden";

      return (
        nameMatch ||
        descMatch ||
        statusText === query ||
        uiVisibilityText === query
      );
    });
  }, [treatments, searchText]);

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
        loadTreatments();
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
            <TableSkeleton rows={8} columns={6} />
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
                    "Active",
                    "Show Link On UI",
                    "Show On Header Nav",
                    "Action",
                  ]}
                  tableBody={
                    <tbody>
                      {filteredTreatments.length === 0 ? (
                        <tr>
                          <td
                            colSpan="6"
                            className="text-center py-4 text-muted"
                          >
                            No Treatments found
                          </td>
                        </tr>
                      ) : (
                        filteredTreatments.map((item, index) => {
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
                                <BooleanStatusBadge
                                  value={item.showOnNav}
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
          nextTreatmentID={nextTreatmentID}
          onClose={handleCloseForm}
          onSuccess={() => {
            handleCloseForm();
            loadTreatments();
          }}
        />
      )}
    </Fragment>
  );
};

export default Treatments;
