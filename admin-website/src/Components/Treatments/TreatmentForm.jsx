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
import {
  createTreatment,
  fetchSpecialities,
  updateTreatment,
} from "../../api/Services";
import { toasterConfig } from "../../utils";
import { FaTimes } from "react-icons/fa";

const generateSlug = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripHtml = (html = "") => html.replace(/<[^>]+>/g, "").trim();

const initialFormState = {
  treatmentName: "",
  slug: "",
  description: "",
  image: "",
  specialityID: [],
  isActive: true,
  showLinkOnUI: true,
};

const TreatmentForm = ({
  initialData = null,
  isEditMode = false,
  specialities = [],
  nextTreatmentID = 1,
  onClose,
  onSuccess,
}) => {
  const [formState, setFormState] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [availableSpecialities, setAvailableSpecialities] =
    useState(specialities);
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    if (isEditMode && initialData) {
      setFormState({
        treatmentName: initialData.treatmentName || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        image: initialData.image || "",
        specialityID: Array.isArray(initialData.specialityID)
          ? initialData.specialityID.map((id) => Number(id))
          : [],
        isActive:
          initialData.isActive !== undefined
            ? Boolean(initialData.isActive)
            : true,
        showLinkOnUI:
          initialData.showLinkOnUI !== undefined
            ? Boolean(initialData.showLinkOnUI)
            : true,
      });
      setSlugManuallyEdited(Boolean(initialData.slug));
      setFormErrors({});
      setIsSubmitted(false);
    } else {
      setFormState(initialFormState);
      setSlugManuallyEdited(false);
      setFormErrors({});
      setIsSubmitted(false);
    }
  }, [isEditMode, initialData]);

  useEffect(() => {
    if (Array.isArray(specialities) && specialities.length > 0) {
      setAvailableSpecialities(specialities);
      return;
    }

    const loadDropdownSpecialities = async () => {
      try {
        const list = await fetchSpecialities();
        if (Array.isArray(list)) {
          setAvailableSpecialities(list);
        }
      } catch (error) {
        console.error("Error fetching specialities dropdown:", error);
      }
    };

    loadDropdownSpecialities();
  }, [specialities]);

  const specialityOptions = useMemo(
    () =>
      availableSpecialities
        .filter(
          (spec) =>
            spec?.specialityID !== undefined && spec?.specialityID !== null
        )
        .map((spec) => ({
          value: Number(spec.specialityID),
          label: spec.specialityName,
        })),
    [availableSpecialities]
  );

  const selectedSpecialityOptions = useMemo(
    () =>
      specialityOptions.filter((option) =>
        formState.specialityID.includes(option.value)
      ),
    [specialityOptions, formState.specialityID]
  );

  const validateField = (name, value) => {
    switch (name) {
      case "treatmentName":
        return !value || !value.trim() ? "Treatment name is required" : "";
      case "slug":
        return !value || !value.trim() ? "Slug is required" : "";
      case "description":
        return !stripHtml(value) ? "Description is required" : "";
      case "specialityID":
        return !Array.isArray(value) || value.length === 0
          ? "Please select at least one specialty"
          : "";
      default:
        return "";
    }
  };

  const handleTextChange = (e) => {
    const { name, value } = e.target;

    if (name === "treatmentName") {
      const nextSlug = slugManuallyEdited
        ? formState.slug
        : generateSlug(value);
      setFormState((prev) => ({
        ...prev,
        treatmentName: value,
        slug: nextSlug,
      }));
      if (isSubmitted) {
        setFormErrors((prev) => ({
          ...prev,
          treatmentName: validateField("treatmentName", value),
          slug: validateField("slug", nextSlug),
        }));
      }
      return;
    }

    if (name === "slug") {
      setSlugManuallyEdited(value.trim() !== "");
    }

    setFormState((prev) => ({ ...prev, [name]: value }));
    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  };

  const handleDescriptionChange = (value) => {
    setFormState((prev) => ({ ...prev, description: value }));
    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        description: validateField("description", value),
      }));
    }
  };

  const handleSpecialitiesChange = (selectedOptions) => {
    const selectedIds = Array.isArray(selectedOptions)
      ? selectedOptions.map((opt) => Number(opt.value))
      : [];

    setFormState((prev) => ({
      ...prev,
      specialityID: selectedIds,
    }));

    if (isSubmitted) {
      setFormErrors((prev) => ({
        ...prev,
        specialityID: validateField("specialityID", selectedIds),
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toasterConfig("warning", "Please select a valid image file");
      return;
    }

    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      toasterConfig("warning", "Image size must be 5 MB or less");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormState((prev) => ({
        ...prev,
        image: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setFormState((prev) => ({ ...prev, image: "" }));
    setFileInputKey((prev) => prev + 1);
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitted(true);

    const errors = {
      treatmentName: validateField("treatmentName", formState.treatmentName),
      slug: validateField("slug", formState.slug),
      description: validateField("description", formState.description),
      specialityID: validateField("specialityID", formState.specialityID),
    };
    setFormErrors(errors);

    const isValid = Object.values(errors).every((msg) => msg === "");
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      const basePayload = {
        specialityID: formState.specialityID.map((id) => Number(id)),
        treatmentName: formState.treatmentName.trim(),
        slug: formState.slug.trim() || generateSlug(formState.treatmentName),
        description: formState.description,
        image: formState.image || "",
        isActive: Boolean(formState.isActive),
        showLinkOnUI: Boolean(formState.showLinkOnUI),
      };

      if (isEditMode && initialData?.treatmentID !== undefined) {
        await updateTreatment(initialData.treatmentID, basePayload);
        toasterConfig("success", "Treatment updated successfully");
      } else {
        await createTreatment({
          treatmentID: Number(nextTreatmentID) || 1,
          ...basePayload,
        });
        toasterConfig("success", "Treatment added successfully");
      }

      setFormState(initialFormState);
      setSlugManuallyEdited(false);
      setFileInputKey((prev) => prev + 1);
      if (onSuccess) {
        onSuccess();
      } else if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Error saving treatment:", error);
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (isEditMode
          ? "Failed to update treatment. Please try again."
          : "Failed to add treatment. Please try again.");
      toasterConfig("danger", errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "38px",
      borderColor: formErrors.specialityID
        ? "#dc3545"
        : state.isFocused
        ? "#7366ff"
        : "#ced4da",
      boxShadow: state.isFocused
        ? "0 0 0 0.2rem rgba(115, 102, 255, 0.2)"
        : "none",
      "&:hover": {
        borderColor: formErrors.specialityID ? "#dc3545" : "#7366ff",
      },
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: "#eef2ff",
      borderRadius: "6px",
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: "#4f46e5",
      fontWeight: 500,
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: "#4f46e5",
      ":hover": {
        backgroundColor: "#7366ff",
        color: "#ffffff",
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
                    <Label className="form-label" for="treatmentName">
                      Treatment Name <span className="text-danger">*</span>
                    </Label>
                    <Input
                      type="text"
                      name="treatmentName"
                      id="treatmentName"
                      value={formState.treatmentName}
                      onChange={handleTextChange}
                      placeholder="Enter treatment name"
                      invalid={!!formErrors.treatmentName}
                    />
                    <ValidationAlert error={formErrors.treatmentName} />
                  </Col>

                  <Col md="6" className="mb-3">
                    <Label className="form-label" for="slug">
                      Slug <span className="text-danger">*</span>
                    </Label>
                    <Input
                      type="text"
                      name="slug"
                      id="slug"
                      value={formState.slug}
                      onChange={handleTextChange}
                      placeholder="pain-management"
                      invalid={!!formErrors.slug}
                    />
                    <ValidationAlert error={formErrors.slug} />
                  </Col>

                  <Col md="6" className="mb-3">
                    <Label className="form-label" for="specialityID">
                      Specialties <span className="text-danger">*</span>
                    </Label>
                    <Select
                      inputId="specialityID"
                      isMulti
                      options={specialityOptions}
                      value={selectedSpecialityOptions}
                      onChange={handleSpecialitiesChange}
                      placeholder="Select specialties..."
                      styles={selectStyles}
                      closeMenuOnSelect={false}
                      noOptionsMessage={() => "No specialties available"}
                    />
                    <ValidationAlert error={formErrors.specialityID} />
                  </Col>

                  <Col md="6" className="mb-3">
                    <Label className="form-label" for="treatmentImage">
                      Image Upload
                    </Label>
                    <Input
                      key={fileInputKey}
                      type="file"
                      name="image"
                      id="treatmentImage"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    {formState.image && (
                      <div className="treatment-form-preview mt-2">
                        <img
                          src={formState.image}
                          alt="Treatment preview"
                          className="treatment-form-preview__img"
                        />
                        <button
                          type="button"
                          className="treatment-form-preview__remove"
                          onClick={handleRemoveImage}
                          title="Remove image"
                          aria-label="Remove image"
                        >
                          <FaTimes size={11} />
                        </button>
                      </div>
                    )}
                  </Col>

                  <Col md="12" className="mb-3">
                    <Label className="form-label">
                      Description <span className="text-danger">*</span>
                    </Label>
                    <div
                      className={`treatment-editor-wrapper ${
                        formErrors.description ? "is-invalid" : ""
                      }`}
                    >
                      <HTMLTextEditor
                        name="description"
                        state={formState.description}
                        handleChange={handleDescriptionChange}
                        onBlur={() => {
                          if (isSubmitted) {
                            setFormErrors((prev) => ({
                              ...prev,
                              description: validateField(
                                "description",
                                formState.description
                              ),
                            }));
                          }
                        }}
                        placeholder="Enter treatment description"
                      />
                    </div>
                    <ValidationAlert error={formErrors.description} />
                  </Col>

                  <Col md="12" className="mb-4">
                    <div className="d-flex flex-wrap gap-4">
                      <FormGroup check className="mb-0">
                        <Input
                          type="checkbox"
                          id="isActive"
                          name="isActive"
                          checked={formState.isActive}
                          onChange={handleCheckboxChange}
                          className="checkbox_animated"
                        />
                        <Label check for="isActive" className="fw-medium">
                          Is Active
                        </Label>
                      </FormGroup>

                      <FormGroup check className="mb-0">
                        <Input
                          type="checkbox"
                          id="showLinkOnUI"
                          name="showLinkOnUI"
                          checked={formState.showLinkOnUI}
                          onChange={handleCheckboxChange}
                          className="checkbox_animated"
                        />
                        <Label check for="showLinkOnUI" className="fw-medium">
                          Show Link On UI
                        </Label>
                      </FormGroup>
                    </div>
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
                      ? "Update Treatment"
                      : "Add Treatment"}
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

export default TreatmentForm;
