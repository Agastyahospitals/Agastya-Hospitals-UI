import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  Col,
  Container,
  Form,
  FormGroup,
  Input,
  Label,
  Row,
} from "reactstrap";
import Select from "react-select";
import HTMLTextEditor from "../Common/Component/HTMLTextEditor";
import ValidationAlert from "../Common/Component/ValidationAlert";
import { createFaq, fetchDataGet, updateFaq } from "../../api/Services";
import { DOCTORS_API } from "../../api";
import { toasterConfig } from "../../utils";

const stripHtml = (html = "") => html.replace(/<[^>]+>/g, "").trim();

const initialFormState = {
  doctorID: "",
  question: "",
  answer: "",
  displayOrder: "",
  isActive: true,
};

const FaqForm = ({
  initialData = null,
  isEditMode = false,
  doctors = [],
  nextFaqID = 1,
  onClose,
  onSuccess,
}) => {
  const [formState, setFormState] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState(doctors);

  useEffect(() => {
    if (Array.isArray(doctors) && doctors.length > 0) {
      setAvailableDoctors(doctors);
      return;
    }

    const loadDoctors = async () => {
      try {
        const res = await fetchDataGet(DOCTORS_API);
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setAvailableDoctors(list);
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };

    loadDoctors();
  }, [doctors]);

  useEffect(() => {
    if (isEditMode && initialData) {
      setFormState({
        doctorID:
          initialData.doctorID !== undefined && initialData.doctorID !== null
            ? Number(initialData.doctorID)
            : "",
        question: initialData.question || "",
        answer: initialData.answer || "",
        displayOrder:
          initialData.displayOrder !== undefined &&
          initialData.displayOrder !== null
            ? String(initialData.displayOrder)
            : "",
        isActive:
          initialData.isActive !== undefined
            ? Boolean(initialData.isActive)
            : true,
      });
      setFormErrors({});
      setIsSubmitted(false);
    } else {
      setFormState(initialFormState);
      setFormErrors({});
      setIsSubmitted(false);
    }
  }, [isEditMode, initialData]);

  const doctorOptions = useMemo(
    () =>
      availableDoctors
        .filter(
          (doc) => doc?.doctorID !== undefined && doc?.doctorID !== null
        )
        .map((doc) => ({
          value: Number(doc.doctorID),
          label: doc.fullName || doc.doctorName || `Doctor #${doc.doctorID}`,
        })),
    [availableDoctors]
  );

  const selectedDoctorOption = useMemo(() => {
    if (formState.doctorID === "" || formState.doctorID === null) return null;
    return (
      doctorOptions.find((opt) => opt.value === Number(formState.doctorID)) ||
      null
    );
  }, [doctorOptions, formState.doctorID]);

  const validateField = (name, value) => {
    switch (name) {
      case "doctorID":
        return value === "" || value === null || value === undefined
          ? "Please select a doctor"
          : "";
      case "question":
        return !value || !value.trim() ? "Question is required" : "";
      case "answer":
        return !stripHtml(value) ? "Answer is required" : "";
      case "displayOrder":
        if (value === "" || value === null || value === undefined) return "";
        return Number.isNaN(Number(value)) || Number(value) < 1
          ? "Display order must be a positive number"
          : "";
      default:
        return "";
    }
  };

  const handleDoctorChange = (selectedOption) => {
    const nextDoctorId = selectedOption ? Number(selectedOption.value) : "";
    setFormState((prev) => ({
      ...prev,
      doctorID: nextDoctorId,
    }));
    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        doctorID: validateField("doctorID", nextDoctorId),
      }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleAnswerChange = (value) => {
    setFormState((prev) => ({ ...prev, answer: value }));
    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        answer: validateField("answer", value),
      }));
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormState((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitted(true);

    const errors = {
      doctorID: validateField("doctorID", formState.doctorID),
      question: validateField("question", formState.question),
      answer: validateField("answer", formState.answer),
      displayOrder: validateField("displayOrder", formState.displayOrder),
    };
    setFormErrors(errors);

    const isValid = Object.values(errors).every((msg) => msg === "");
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      const basePayload = {
        doctorID: Number(formState.doctorID),
        question: formState.question.trim(),
        answer: formState.answer,
        ...(formState.displayOrder !== "" && {
          displayOrder: Number(formState.displayOrder),
        }),
        isActive: Boolean(formState.isActive),
      };

      if (isEditMode && initialData?.faqID !== undefined) {
        await updateFaq(initialData.faqID, basePayload);
        toasterConfig("success", "FAQ updated successfully");
      } else {
        await createFaq({
          faqID: Number(nextFaqID) || 1,
          ...basePayload,
        });
        toasterConfig("success", "FAQ added successfully");
      }

      setFormState(initialFormState);
      if (onSuccess) {
        onSuccess();
      } else if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Error saving FAQ:", error);
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (isEditMode
          ? "Failed to update FAQ. Please try again."
          : "Failed to add FAQ. Please try again.");
      toasterConfig("danger", errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "38px",
      borderColor: formErrors.doctorID
        ? "#dc3545"
        : state.isFocused
        ? "#7366ff"
        : "#ced4da",
      boxShadow: state.isFocused
        ? "0 0 0 0.2rem rgba(115, 102, 255, 0.2)"
        : "none",
      "&:hover": {
        borderColor: formErrors.doctorID ? "#dc3545" : "#7366ff",
      },
    }),
  };

  return (
    <Container fluid={true}>
      <Row>
        <Col sm="12">
          <Card>
            <CardBody>
              <Form
                className="needs-validation"
                noValidate
                onSubmit={handleSubmit}
              >
                <Row>
                  <Col md="6" className="mb-3">
                    <Label className="form-label" for="doctorID">
                      Doctor <span className="text-danger">*</span>
                    </Label>
                    <Select
                      inputId="doctorID"
                      options={doctorOptions}
                      value={selectedDoctorOption}
                      onChange={handleDoctorChange}
                      placeholder="Select doctor..."
                      styles={selectStyles}
                      isClearable
                      noOptionsMessage={() => "No doctors available"}
                    />
                    <ValidationAlert error={formErrors.doctorID} />
                  </Col>

                  <Col md="6" className="mb-3">
                    <Label className="form-label" for="displayOrder">
                      Display Order
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      name="displayOrder"
                      id="displayOrder"
                      value={formState.displayOrder}
                      onChange={handleInputChange}
                      placeholder="Enter display order (e.g. 1)"
                      invalid={!!formErrors.displayOrder}
                    />
                    <ValidationAlert error={formErrors.displayOrder} />
                  </Col>

                  <Col md="12" className="mb-3">
                    <Label className="form-label" for="question">
                      Question <span className="text-danger">*</span>
                    </Label>
                    <Input
                      type="text"
                      name="question"
                      id="question"
                      value={formState.question}
                      onChange={handleInputChange}
                      placeholder="Enter FAQ question"
                      invalid={!!formErrors.question}
                    />
                    <ValidationAlert error={formErrors.question} />
                  </Col>

                  <Col md="12" className="mb-3">
                    <Label className="form-label">
                      Answer <span className="text-danger">*</span>
                    </Label>
                    <div
                      className={`faq-editor-wrapper ${
                        formErrors.answer ? "is-invalid" : ""
                      }`}
                    >
                      <HTMLTextEditor
                        name="answer"
                        state={formState.answer}
                        handleChange={handleAnswerChange}
                        onBlur={() => {
                          if (isSubmitted) {
                            setFormErrors((prev) => ({
                              ...prev,
                              answer: validateField("answer", formState.answer),
                            }));
                          }
                        }}
                        placeholder="Enter FAQ answer"
                      />
                    </div>
                    <ValidationAlert error={formErrors.answer} />
                  </Col>

                  <Col md="12" className="mb-4">
                    <FormGroup check className="mb-0">
                      <Input
                        type="checkbox"
                        id="faqIsActive"
                        name="isActive"
                        checked={formState.isActive}
                        onChange={handleCheckboxChange}
                        className="checkbox_animated"
                      />
                      <Label check for="faqIsActive" className="fw-medium">
                        Is Active
                      </Label>
                    </FormGroup>
                  </Col>
                </Row>

                <div className="d-flex justify-content-end gap-2">
                  <Button
                    type="button"
                    color="secondary"
                    outline
                    onClick={onClose}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    color="primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Saving..."
                      : isEditMode
                      ? "Update FAQ"
                      : "Add FAQ"}
                  </Button>
                </div>
              </Form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default FaqForm;
