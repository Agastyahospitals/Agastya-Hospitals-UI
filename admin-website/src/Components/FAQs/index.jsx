import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Breadcrumbs } from "../../AbstractElements";
import { Col, Container, Row } from "reactstrap";
import TableComponent from "../Common/Component/TableComponent";
import TableSkeleton from "../Common/Component/TableSkeleton";
import FaqForm from "./FaqForm";
import { deleteFaq, fetchDataGet } from "../../api/Services";
import { DOCTORS_API, FAQS_API } from "../../api";
import { toasterConfig } from "../../utils";
import Swal from "sweetalert2";
import { FaPencilAlt, FaTrashAlt, FaUserMd } from "react-icons/fa";
import "./Faqs.css";

const stripHtml = (html = "") => {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

const FaqStatusBadge = ({ isActive }) => {
  const active = Boolean(isActive);
  return (
    <span
      className={`faq-status-pill ${
        active ? "faq-status-pill--active" : "faq-status-pill--inactive"
      }`}
    >
      <span
        className={`faq-status-dot ${
          active ? "faq-status-dot--active" : "faq-status-dot--inactive"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
};

const FAQs = () => {
  const [faqs, setFaqs] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const loadFaqsAndDoctors = useCallback(async () => {
    setLoading(true);
    const [faqsRes, doctorsRes] = await Promise.allSettled([
      fetchDataGet(FAQS_API),
      fetchDataGet(DOCTORS_API),
    ]);

    if (faqsRes.status === "fulfilled") {
      const payload = faqsRes.value;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      setFaqs(list);
    } else {
      const status = faqsRes.reason?.response?.status;
      if (status === 404) {
        setFaqs([]);
      } else {
        console.error("Error fetching FAQs:", faqsRes.reason);
        toasterConfig("danger", "Failed to load FAQs");
      }
    }

    if (doctorsRes.status === "fulfilled") {
      const payload = doctorsRes.value;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      setDoctors(list);
    } else if (doctorsRes.reason?.response?.status !== 404) {
      console.error("Error fetching doctors:", doctorsRes.reason);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadFaqsAndDoctors();
  }, [loadFaqsAndDoctors]);

  const doctorMap = useMemo(() => {
    const map = new Map();
    doctors.forEach((doc) => {
      if (doc?.doctorID !== undefined && doc?.doctorID !== null) {
        map.set(
          Number(doc.doctorID),
          doc.fullName || doc.doctorName || `Doctor #${doc.doctorID}`
        );
      }
    });
    return map;
  }, [doctors]);

  const getDoctorName = (doctorID) => {
    if (doctorID === undefined || doctorID === null || doctorID === "") {
      return "N/A";
    }
    return doctorMap.get(Number(doctorID)) || `Doctor #${doctorID}`;
  };

  const filteredFaqs = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return faqs;

    return faqs.filter((item) => {
      const doctorName = getDoctorName(item.doctorID).toLowerCase();
      const questionMatch = item.question?.toLowerCase().includes(query);
      const answerMatch = stripHtml(item.answer).toLowerCase().includes(query);
      const orderMatch = String(item.displayOrder ?? "").includes(query);
      const statusText = item.isActive ? "active" : "inactive";

      return (
        doctorName.includes(query) ||
        questionMatch ||
        answerMatch ||
        orderMatch ||
        statusText === query
      );
    });
  }, [faqs, searchText, doctorMap]);

  const nextFaqID = useMemo(() => {
    const maxId = faqs.reduce((max, item) => {
      const id = Number(item?.faqID);
      return Number.isFinite(id) && id > max ? id : max;
    }, 0);
    return maxId + 1;
  }, [faqs]);

  const handleEditFaq = (faq) => {
    setEditingFaq(faq);
    setIsEditMode(true);
    setShowFaqForm(true);
  };

  const handleCloseForm = () => {
    setShowFaqForm(false);
    setEditingFaq(null);
    setIsEditMode(false);
  };

  const handleDeleteFaq = async (faq) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: `You want to delete this FAQ? This action cannot be undone.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#fc4438",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        await deleteFaq(faq.faqID);
        toasterConfig("success", "FAQ deleted successfully!");
        loadFaqsAndDoctors();
      }
    } catch (error) {
      console.error("Error deleting FAQ:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to delete FAQ. Please try again.";
      toasterConfig("danger", errorMessage);
    }
  };

  return (
    <Fragment>
      <Breadcrumbs
        mainTitle={
          showFaqForm ? (isEditMode ? "Edit FAQ" : "Add FAQ") : "FAQs"
        }
        buttonTitle={showFaqForm ? "Cancel" : "Add FAQ"}
        btnColor={showFaqForm ? "danger" : "primary"}
        onClick={() => {
          if (showFaqForm) {
            handleCloseForm();
          } else {
            setEditingFaq(null);
            setIsEditMode(false);
            setShowFaqForm(true);
          }
        }}
      />

      {!showFaqForm ? (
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
                    "Doctor",
                    "Question",
                    "Answer",
                    "Display Order",
                    "Active",
                    "Action",
                  ]}
                  tableBody={
                    <tbody>
                      {filteredFaqs.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center py-4 text-muted">
                            No FAQs found
                          </td>
                        </tr>
                      ) : (
                        filteredFaqs.map((item, index) => (
                          <tr
                            key={
                              item._id?.$oid ||
                              item._id ||
                              item.faqID ||
                              index
                            }
                          >
                            <td>
                              <span className="faq-doctor-pill">
                                <FaUserMd size={12} />
                                {getDoctorName(item.doctorID)}
                              </span>
                            </td>
                            <td>
                              <div
                                className="faq-question-cell"
                                title={item.question || ""}
                              >
                                {item.question || "N/A"}
                              </div>
                            </td>
                            <td>
                              <div
                                className="faq-answer-cell"
                                title={stripHtml(item.answer)}
                              >
                                {stripHtml(item.answer) || "N/A"}
                              </div>
                            </td>
                            <td>
                              <span className="faq-order-badge">
                                {item.displayOrder ?? "-"}
                              </span>
                            </td>
                            <td>
                              <FaqStatusBadge isActive={item.isActive} />
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <FaPencilAlt
                                  color="#7366ff"
                                  onClick={() => handleEditFaq(item)}
                                  className="me-2 text-primary cursor-pointer"
                                  title="Edit FAQ"
                                />
                                &nbsp;&nbsp;
                                <span className="text-muted">|</span>
                                &nbsp;&nbsp;
                                <FaTrashAlt
                                  onClick={() => handleDeleteFaq(item)}
                                  className="text-danger cursor-pointer"
                                  title="Delete FAQ"
                                />
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  }
                />
              </Col>
            </Row>
          )}
        </Container>
      ) : (
        <FaqForm
          initialData={editingFaq}
          isEditMode={isEditMode}
          doctors={doctors}
          nextFaqID={nextFaqID}
          onClose={handleCloseForm}
          onSuccess={() => {
            handleCloseForm();
            loadFaqsAndDoctors();
          }}
        />
      )}
    </Fragment>
  );
};

export default FAQs;
