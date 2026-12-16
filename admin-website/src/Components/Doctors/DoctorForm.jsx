import React, { Fragment, useEffect, useRef, useState } from "react";
import {
  Card,
  Col,
  Container,
  Form,
  InputGroup,
  InputGroupText,
  Input,
  CardBody,
  Label,
  Row,
  Button,
} from "reactstrap";
import { Breadcrumbs, Btn } from "../../AbstractElements";
import HTMLTextEditor from "../Common/Component/HTMLTextEditor";
import { MinusSquare, PlusSquare } from "react-feather";
import Select from "react-select";
import ValidationAlert from "../Common/Component/ValidationAlert";
import "./DoctorForm.css";
import { countryCodes } from "../../api/countryCode";
import {
  createDoctor,
  updateDoctor,
  fetchDepartments,
  fetchSpecialities,
  fetchTreatmentList,
} from "../../api/Services";
import { toasterConfig } from "../../utils";

const createEmptyEducationItem = () => ({
  educationType: "",
  institution: "",
  year: "",
  image: null,
});

const normalizeEducationItem = (item) => {
  if (typeof item === "string") {
    return {
      educationType: item,
      institution: "",
      year: "",
      image: null,
    };
  }
  if (item && typeof item === "object") {
    return {
      educationType: item.educationType || "",
      institution: item.institution ?? item.institutionName ?? "",
      year: item.year != null ? String(item.year) : "",
      image: item.image ?? item.file ?? null,
    };
  }
  return createEmptyEducationItem();
};

const normalizeEducationList = (educationData) => {
  if (!Array.isArray(educationData) || educationData.length === 0) {
    return [createEmptyEducationItem()];
  }

  return educationData.map(normalizeEducationItem);
};

const createEmptyExperienceItem = () => ({
  designation: "",
  hospitalName: "",
  location: "",
  fromYear: "",
  toYear: "",
  isCurrent: false,
  image: null,
});

const normalizeExperienceItem = (item) => {
  if (item && typeof item === "object") {
    const isCurrent = Boolean(item.isCurrent);
    return {
      ...(item.experienceID != null ? { experienceID: item.experienceID } : {}),
      ...(item.displayOrder != null ? { displayOrder: item.displayOrder } : {}),
      designation: item.designation || "",
      hospitalName: item.hospitalName || "",
      location: item.location || "",
      fromYear: item.fromYear != null ? String(item.fromYear) : "",
      toYear: isCurrent ? "" : item.toYear != null ? String(item.toYear) : "",
      isCurrent,
      image: item.image ?? null,
    };
  }
  return createEmptyExperienceItem();
};

const normalizeExperienceList = (experienceData) => {
  if (!Array.isArray(experienceData) || experienceData.length === 0) {
    return [createEmptyExperienceItem()];
  }

  return experienceData.map(normalizeExperienceItem);
};

const createEmptyAwardItem = () => ({
  title: "",
  description: "",
  organization: "",
  year: "",
});

const normalizeAwardItem = (item) => {
  if (item && typeof item === "object") {
    return {
      ...(item.achievementID != null
        ? { achievementID: item.achievementID }
        : {}),
      ...(item.displayOrder != null ? { displayOrder: item.displayOrder } : {}),
      title: item.title || "",
      description: item.description || "",
      organization: item.organization || "",
      year: item.year != null ? String(item.year) : "",
    };
  }
  return createEmptyAwardItem();
};

const normalizeAwardList = (awardsData) => {
  if (!Array.isArray(awardsData) || awardsData.length === 0) {
    return [createEmptyAwardItem()];
  }

  return awardsData.map(normalizeAwardItem);
};

const createEmptyResearchItem = () => ({
  journal: "",
  published: "",
  publicationLink: "",
  description: "",
  showOnUI: false,
  image: null,
});

const normalizeResearchItem = (item) => {
  if (item && typeof item === "object") {
    return {
      ...(item.publicationID != null
        ? { publicationID: item.publicationID }
        : {}),
      ...(item.displayOrder != null ? { displayOrder: item.displayOrder } : {}),
      journal: item.journal || "",
      published: item.published || "",
      publicationLink: item.publicationLink || "",
      description: item.description || "",
      showOnUI: Boolean(item.showOnUI),
      image: item.image || null,
    };
  }
  return createEmptyResearchItem();
};

const normalizeResearchList = (researchData) => {
  if (!Array.isArray(researchData) || researchData.length === 0) {
    return [createEmptyResearchItem()];
  }

  return researchData.map(normalizeResearchItem);
};

const createEmptyMembershipItem = () => ({
  abbreviation: "",
  organizationName: "",
});

const normalizeMembershipItem = (item) => {
  if (item && typeof item === "object") {
    return {
      ...(item.membershipID != null ? { membershipID: item.membershipID } : {}),
      ...(item.displayOrder != null ? { displayOrder: item.displayOrder } : {}),
      abbreviation: item.abbreviation || "",
      organizationName: item.organizationName || "",
    };
  }
  return createEmptyMembershipItem();
};

const normalizeMembershipList = (membershipsData) => {
  if (!Array.isArray(membershipsData) || membershipsData.length === 0) {
    return [createEmptyMembershipItem()];
  }

  return membershipsData.map(normalizeMembershipItem);
};

const stripHtml = (html = "") =>
  typeof html === "string" ? html.replace(/<[^>]+>/g, "").trim() : "";

const createEmptyFaqItem = (displayOrder = 1) => ({
  question: "",
  answer: "",
  displayOrder:
    displayOrder !== "" && displayOrder != null ? String(displayOrder) : "",
  isActive: true,
});

const normalizeFaqItem = (item) => {
  if (item && typeof item === "object") {
    return {
      ...(item.faqID != null ? { faqID: item.faqID } : {}),
      question: item.question || "",
      answer: item.answer || "",
      displayOrder: item.displayOrder != null ? String(item.displayOrder) : "",
      isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
    };
  }
  return createEmptyFaqItem();
};

const normalizeFaqList = (faqsData) => {
  if (!Array.isArray(faqsData) || faqsData.length === 0) {
    return [createEmptyFaqItem(1)];
  }

  return faqsData.map(normalizeFaqItem);
};

const renderFileStatus = (fileValue, onRemove) => {
  if (!fileValue) return null;
  const fileName =
    fileValue instanceof File
      ? fileValue.name
      : typeof fileValue === "string"
        ? fileValue.split("/").pop() || "Uploaded file"
        : "";

  return (
    <div className="d-flex align-items-center justify-content-between mt-1 gap-2">
      {typeof fileValue === "string" ? (
        <a
          href={fileValue}
          target="_blank"
          rel="noopener noreferrer"
          className="small text-primary text-truncate"
          title={fileName}
        >
          {fileName}
        </a>
      ) : (
        <small className="text-muted text-truncate" title={fileName}>
          {fileName}
        </small>
      )}
      <button
        type="button"
        className="btn btn-link btn-sm text-danger p-0 text-decoration-none flex-shrink-0"
        onClick={onRemove}
      >
        Remove
      </button>
    </div>
  );
};

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from(
  { length: currentYear - 1960 + 1 },
  (_, index) => String(currentYear - index),
);

const RepeatableSection = ({ title, count, addLabel, onAdd, children }) => (
  <div className="doctor-repeatable-section">
    <div className="doctor-repeatable-section__header">
      <div className="doctor-repeatable-section__title-group">
        <span className="doctor-repeatable-section__title">{title}</span>
        <span className="doctor-repeatable-section__count">{count}</span>
      </div>
      <span
        role="button"
        tabIndex={0}
        className="doctor-repeatable-icon-btn doctor-repeatable-icon-btn--add"
        style={{ cursor: "pointer", color: "green" }}
        onClick={onAdd}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onAdd();
          }
        }}
        title={addLabel}
        aria-label={addLabel}
      >
        <PlusSquare />
      </span>
    </div>
    <div className="doctor-repeatable-section__body">{children}</div>
  </div>
);

const RepeatableItemCard = ({
  itemLabel,
  index,
  canRemove,
  onRemove,
  removeTitle,
  children,
}) => (
  <div className="doctor-repeatable-card">
    <div className="doctor-repeatable-card__header">
      <span className="doctor-repeatable-card__badge">
        {itemLabel} #{index + 1}
      </span>
      {canRemove && (
        <span
          role="button"
          tabIndex={0}
          className="doctor-repeatable-icon-btn doctor-repeatable-icon-btn--remove"
          style={{ cursor: "pointer", color: "red" }}
          onClick={onRemove}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onRemove();
            }
          }}
          title={removeTitle}
          aria-label={removeTitle}
        >
          <MinusSquare />
        </span>
      )}
    </div>
    {children}
  </div>
);

const treatmentSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "42px",
    borderRadius: "10px",
    backgroundColor: state.isDisabled ? "#f1f5f9" : "#ffffff",
    borderColor: state.isFocused ? "#7366ff" : "#cbd5e1",
    boxShadow: state.isFocused
      ? "0 0 0 3px rgba(115, 102, 255, 0.14)"
      : "0 1px 2px rgba(15, 23, 42, 0.04)",
    padding: "2px 4px",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease",
    "&:hover": {
      borderColor: state.isFocused ? "#7366ff" : "#94a3b8",
    },
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "13.5px",
  }),
  valueContainer: (base) => ({
    ...base,
    gap: "6px",
    padding: "4px 6px",
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "rgba(115, 102, 255, 0.1)",
    border: "1px solid rgba(115, 102, 255, 0.24)",
    borderRadius: "999px",
    padding: "1px 4px",
    margin: 0,
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "#4f46e5",
    fontSize: "12.5px",
    fontWeight: 600,
    padding: "2px 6px",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "#6366f1",
    borderRadius: "999px",
    cursor: "pointer",
    paddingLeft: "4px",
    paddingRight: "4px",
    "&:hover": {
      backgroundColor: "rgba(220, 38, 38, 0.12)",
      color: "#dc2626",
    },
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.1)",
    overflow: "hidden",
    zIndex: 20,
  }),
  menuList: (base) => ({
    ...base,
    padding: "6px",
  }),
  option: (base, state) => ({
    ...base,
    borderRadius: "7px",
    fontSize: "13.5px",
    padding: "8px 12px",
    cursor: "pointer",
    backgroundColor: state.isSelected
      ? "#7366ff"
      : state.isFocused
        ? "rgba(115, 102, 255, 0.08)"
        : "transparent",
    color: state.isSelected ? "#ffffff" : "#1e293b",
    fontWeight: state.isSelected ? 600 : 400,
  }),
};

const initialFormState = {
  fullName: "",
  mobile: "",
  email: "",
  medicalRegNumber: "",
  departmentID: "",
  designation: "",
  about: "",
  speciality: "",
  treatmentIDs: [],
  languagesKnown: [""],
  expertise: "",
  servicesOffered: [""],
  consultingLocation: "",
  education: [createEmptyEducationItem()],
  qualification: [""],
  experienceDescription: [createEmptyExperienceItem()],
  awardsAndAchievements: [createEmptyAwardItem()],
  researchAndPublications: [createEmptyResearchItem()],
  professionalMemberships: [createEmptyMembershipItem()],
  faqs: [createEmptyFaqItem(1)],
  opTimings: [""],
  profilePicture: null,
  countryCode: "+91",
  gender: "",
  isActive: true,
  yearsOfExperience: "",
};

const initialFormErrors = {
  fullName: "",
  mobile: "",
  email: "",
  medicalRegNumber: "",
  departmentID: "",
  designation: "",
  about: "",
  speciality: "",
  languagesKnown: [""],
  expertise: "",
  servicesOffered: [""],
  consultingLocation: "",
  education: [""],
  qualification: [""],
  experienceDescription: [""],
  awardsAndAchievements: [""],
  researchAndPublications: [""],
  professionalMemberships: [""],
  faqs: [""],
  opTimings: [""],
  profilePicture: null,
  countryCode: "",
  gender: "",
  yearsOfExperience: "",
};

const DoctorForm = ({ onClose, initialData = null, isEditMode = false }) => {
  const [formState, setFormState] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState(initialFormErrors);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [specialities, setSpecialities] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError] = useState(null);
  const nextEducationKeyRef = useRef(1);
  const [educationKeys, setEducationKeys] = useState(["edu-0"]);
  const [educationFileResetKeys, setEducationFileResetKeys] = useState({});
  const nextExperienceKeyRef = useRef(1);
  const [experienceKeys, setExperienceKeys] = useState(["exp-0"]);
  const [experienceFileResetKeys, setExperienceFileResetKeys] = useState({});
  const nextAwardKeyRef = useRef(1);
  const [awardKeys, setAwardKeys] = useState(["award-0"]);
  const nextResearchKeyRef = useRef(1);
  const [researchKeys, setResearchKeys] = useState(["research-0"]);
  const [researchFileResetKeys, setResearchFileResetKeys] = useState({});
  const nextMembershipKeyRef = useRef(1);
  const [membershipKeys, setMembershipKeys] = useState(["membership-0"]);
  const nextFaqKeyRef = useRef(1);
  const [faqKeys, setFaqKeys] = useState(["faq-0"]);

  const treatmentOptions = treatments
    .filter(
      (treatment) =>
        treatment?.treatmentID !== undefined && treatment?.treatmentID !== null,
    )
    .map((treatment) => ({
      value: Number(treatment.treatmentID),
      label: treatment.treatmentName,
    }));

  const selectedTreatments = treatmentOptions.filter((option) =>
    (formState.treatmentIDs || []).includes(option.value),
  );

  // Fetch departments, specialities, and treatments data
  const fetchData = async () => {
    try {
      setIsLoadingData(true);
      setDataError(null);
      const [departmentsData, specialitiesData, treatmentsData] =
        await Promise.all([
          fetchDepartments(),
          fetchSpecialities(),
          fetchTreatmentList(),
        ]);
      setDepartments(departmentsData);
      setSpecialities(specialitiesData);
      setTreatments(treatmentsData);
    } catch (error) {
      console.error("Error fetching data:", error);
      setDataError(
        "Failed to load departments, specialities, or treatments. Please refresh the page.",
      );
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Load initial data when editing
  useEffect(() => {
    if (initialData && isEditMode) {
      // Handle speciality data mapping for edit mode
      let mappedSpeciality = initialData.speciality;

      if (initialData.speciality) {
        if (Array.isArray(initialData.speciality)) {
          // Handle array format [1] - find speciality name by ID
          if (initialData.speciality.length > 0) {
            const specialityId = initialData.speciality[0];
            const foundSpeciality = specialities.find(
              (spec) => spec.specialityID === specialityId,
            );
            if (foundSpeciality) {
              mappedSpeciality = foundSpeciality.specialityName;
            }
          }
        } else if (typeof initialData.speciality === "object") {
          // Handle object format {"1": "Cardiology"}
          const specialityValues = Object.values(initialData.speciality);
          if (specialityValues.length > 0) {
            mappedSpeciality = specialityValues[0];
          }
        }
      }

      const normalizedEducation = normalizeEducationList(initialData.education);
      const normalizedExperience = normalizeExperienceList(
        initialData.experienceDescription ?? initialData.experience,
      );
      const normalizedAwards = normalizeAwardList(
        initialData.awardsAndAchievements,
      );
      const normalizedResearch = normalizeResearchList(
        initialData.researchAndPublications,
      );
      const normalizedMemberships = normalizeMembershipList(
        initialData.professionalMemberships,
      );
      const normalizedFaqs = normalizeFaqList(initialData.faqs);

      setFormState({
        ...initialFormState,
        ...initialData,
        isActive:
          initialData.isActive !== undefined
            ? Boolean(initialData.isActive)
            : true,
        speciality: mappedSpeciality,
        treatmentIDs: Array.isArray(initialData.treatmentIDs)
          ? initialData.treatmentIDs
              .map(Number)
              .filter((id) => Number.isInteger(id) && id > 0)
          : [],
        // Handle array fields properly
        education: normalizedEducation,
        experienceDescription: normalizedExperience,
        awardsAndAchievements: normalizedAwards,
        researchAndPublications: normalizedResearch,
        professionalMemberships: normalizedMemberships,
        faqs: normalizedFaqs,
        qualification:
          initialData.qualification && initialData.qualification.length > 0
            ? initialData.qualification
            : [""],
        opTimings:
          initialData.opTimings && initialData.opTimings.length > 0
            ? initialData.opTimings
            : [""],
        languagesKnown:
          initialData.languagesKnown && initialData.languagesKnown.length > 0
            ? initialData.languagesKnown
            : [""],
        servicesOffered:
          initialData.servicesOffered && initialData.servicesOffered.length > 0
            ? initialData.servicesOffered
            : [""],
        about: initialData.about || "NA",
        // Map departmentID if it exists
        departmentID: initialData.departmentID || "",
      });
      setEducationKeys(
        normalizedEducation.map(() => `edu-${nextEducationKeyRef.current++}`),
      );
      setEducationFileResetKeys({});
      setExperienceKeys(
        normalizedExperience.map(() => `exp-${nextExperienceKeyRef.current++}`),
      );
      setExperienceFileResetKeys({});
      setAwardKeys(
        normalizedAwards.map(() => `award-${nextAwardKeyRef.current++}`),
      );
      setResearchKeys(
        normalizedResearch.map(
          () => `research-${nextResearchKeyRef.current++}`,
        ),
      );
      setResearchFileResetKeys({});
      setMembershipKeys(
        normalizedMemberships.map(
          () => `membership-${nextMembershipKeyRef.current++}`,
        ),
      );
      setFaqKeys(normalizedFaqs.map(() => `faq-${nextFaqKeyRef.current++}`));
    }
  }, [initialData, isEditMode, specialities]);

  const validateField = (name, value) => {
    switch (name) {
      case "fullName":
        if (value.trim() === "") {
          return "Full Name is required";
        }
        if (/[^A-Za-z\s]/.test(value)) {
          return "No special characters are allowed";
        }
        return "";
      case "mobile":
        return /^[0-9]\d{9}$/.test(value)
          ? ""
          : "Valid Mobile Number is required";
      case "email":
        return /\S+@\S+\.\S+/.test(value) ? "" : "Valid Email is required";
      case "departmentID":
        return value === "" ? "Department is required" : "";

      // case "medicalRegNumber":
      //   return value === "" ? "Medical Reg. Number is required" : "";
      // case "speciality":
      //   return value === "" ? "Speciality is required" : "";
      // case "designation":
      //   return value === "" ? "Designation is required" : "";
      // case "about":
      //   return value === "" ? "About doctor is required" : "";
      // case "educationQualification":
      // case "opTimings":
      // case "languagesKnown":
      // case "servicesOffered":
      //   return value === "" ? "This field is required" : "";
      // case "yearsOfExperience":
      //   return value === "" ? "Years of Experience is required" : "";
      // case "gender":
      //   return value === "" ? "Gender is required" : "";
      // case "consultingLocation":
      //   return value === "" ? "Location is required" : "";
      default:
        return "";
    }
  };

  const validateQuillField = (fieldName, value) => {
    const stripped = value.replace(/<[^>]+>/g, "").trim();
    return stripped === "" ? "This field is required" : "";
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
    if (isSubmitted) {
      const errorMsg = validateField(name, value);
      setFormErrors((prev) => ({ ...prev, [name]: errorMsg }));
    }

    setFormErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleTreatmentsChange = (selectedOptions) => {
    const treatmentIDs = Array.isArray(selectedOptions)
      ? selectedOptions.map((option) => Number(option.value))
      : [];
    setFormState((prev) => ({ ...prev, treatmentIDs }));
  };

  const handleQuillChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (isSubmitted) {
      const errMsg = validateQuillField(field, value);
      setFormErrors((prev) => ({ ...prev, [field]: errMsg }));
    }
  };

  const handleQuillBlur = (field) => {
    const errMsg = validateQuillField(field, formState[field]);
    setFormErrors((prev) => ({ ...prev, [field]: errMsg }));
  };

  const handleArrayChange = (name, index, value) => {
    const updatedErrors = [...formErrors[name]];
    setFormState((prev) => {
      const updatedArray = [...prev[name]];
      updatedArray[index] = value;
      return { ...prev, [name]: updatedArray };
    });
    if (isSubmitted) {
      updatedErrors[index] = validateField(name, value);
    }
    setFormErrors((prev) => ({ ...prev, [name]: updatedErrors }));
  };

  const addArrayField = (name) => {
    setFormState((prev) => ({
      ...prev,
      [name]: [...prev[name], ""],
    }));
    setFormErrors((prev) => ({
      ...prev,
      [name]: [...prev[name], ""],
    }));
  };

  const removeArrayField = (name, index) => {
    setFormState((prev) => ({
      ...prev,
      [name]: prev[name].filter((_, i) => i !== index),
    }));
    setFormErrors((prev) => ({
      ...prev,
      [name]: prev[name].filter((_, i) => i !== index),
    }));
  };

  const handleEducationChange = (index, fieldName, value) => {
    setFormState((prev) => {
      const updatedEducation = [...prev.education];
      const currentItem = normalizeEducationItem(updatedEducation[index]);

      updatedEducation[index] = {
        ...currentItem,
        [fieldName]: value,
      };
      return { ...prev, education: updatedEducation };
    });
  };

  const addStructuredField = (
    fieldName,
    createItem,
    setKeys,
    nextKeyRef,
    prefix,
  ) => {
    setFormState((prev) => ({
      ...prev,
      [fieldName]: [...prev[fieldName], createItem()],
    }));
    setFormErrors((prev) => ({
      ...prev,
      [fieldName]: [
        ...(Array.isArray(prev[fieldName]) ? prev[fieldName] : []),
        "",
      ],
    }));
    setKeys((prev) => [...prev, `${prefix}-${nextKeyRef.current++}`]);
  };

  const removeStructuredField = (fieldName, index, setKeys) => {
    setFormState((prev) => ({
      ...prev,
      [fieldName]: prev[fieldName].filter((_, i) => i !== index),
    }));
    setFormErrors((prev) => ({
      ...prev,
      [fieldName]: (Array.isArray(prev[fieldName])
        ? prev[fieldName]
        : []
      ).filter((_, i) => i !== index),
    }));
    setKeys((prev) => prev.filter((_, i) => i !== index));
  };

  const addEducationField = () =>
    addStructuredField(
      "education",
      createEmptyEducationItem,
      setEducationKeys,
      nextEducationKeyRef,
      "edu",
    );

  const removeEducationField = (index) =>
    removeStructuredField("education", index, setEducationKeys);

  const clearEducationFile = (index, rowKey) => {
    handleEducationChange(index, "image", null);
    setEducationFileResetKeys((prev) => ({
      ...prev,
      [rowKey]: (prev[rowKey] || 0) + 1,
    }));
  };

  const handleExperienceChange = (index, fieldName, value) => {
    setFormState((prev) => {
      const updatedExperience = [...prev.experienceDescription];
      const currentItem = normalizeExperienceItem(updatedExperience[index]);
      const nextItem = {
        ...currentItem,
        [fieldName]: value,
      };

      if (fieldName === "isCurrent" && value) {
        nextItem.toYear = "";
      }

      if (
        fieldName === "fromYear" &&
        value &&
        nextItem.toYear &&
        Number(value) > Number(nextItem.toYear)
      ) {
        nextItem.toYear = "";
      }

      updatedExperience[index] = nextItem;
      return { ...prev, experienceDescription: updatedExperience };
    });
  };

  const addExperienceField = () =>
    addStructuredField(
      "experienceDescription",
      createEmptyExperienceItem,
      setExperienceKeys,
      nextExperienceKeyRef,
      "exp",
    );

  const removeExperienceField = (index) =>
    removeStructuredField("experienceDescription", index, setExperienceKeys);

  const clearExperienceFile = (index, rowKey) => {
    handleExperienceChange(index, "image", null);
    setExperienceFileResetKeys((prev) => ({
      ...prev,
      [rowKey]: (prev[rowKey] || 0) + 1,
    }));
  };

  const handleAwardChange = (index, fieldName, value) => {
    setFormState((prev) => {
      const updatedAwards = [...prev.awardsAndAchievements];
      const currentItem = normalizeAwardItem(updatedAwards[index]);
      updatedAwards[index] = {
        ...currentItem,
        [fieldName]: value,
      };
      return { ...prev, awardsAndAchievements: updatedAwards };
    });
  };

  const addAwardField = () =>
    addStructuredField(
      "awardsAndAchievements",
      createEmptyAwardItem,
      setAwardKeys,
      nextAwardKeyRef,
      "award",
    );

  const removeAwardField = (index) =>
    removeStructuredField("awardsAndAchievements", index, setAwardKeys);

  const handleResearchChange = (index, fieldName, value) => {
    setFormState((prev) => {
      const updatedResearch = [...prev.researchAndPublications];
      const currentItem = normalizeResearchItem(updatedResearch[index]);
      updatedResearch[index] = {
        ...currentItem,
        [fieldName]: value,
      };
      return { ...prev, researchAndPublications: updatedResearch };
    });
  };

  const addResearchField = () =>
    addStructuredField(
      "researchAndPublications",
      createEmptyResearchItem,
      setResearchKeys,
      nextResearchKeyRef,
      "research",
    );

  const removeResearchField = (index) =>
    removeStructuredField("researchAndPublications", index, setResearchKeys);

  const clearResearchFile = (index, rowKey) => {
    handleResearchChange(index, "image", null);
    setResearchFileResetKeys((prev) => ({
      ...prev,
      [rowKey]: (prev[rowKey] || 0) + 1,
    }));
  };

  const handleMembershipChange = (index, fieldName, value) => {
    setFormState((prev) => {
      const updatedMemberships = [...prev.professionalMemberships];
      const currentItem = normalizeMembershipItem(updatedMemberships[index]);
      updatedMemberships[index] = {
        ...currentItem,
        [fieldName]: value,
      };
      return { ...prev, professionalMemberships: updatedMemberships };
    });
  };

  const addMembershipField = () =>
    addStructuredField(
      "professionalMemberships",
      createEmptyMembershipItem,
      setMembershipKeys,
      nextMembershipKeyRef,
      "membership",
    );

  const removeMembershipField = (index) =>
    removeStructuredField("professionalMemberships", index, setMembershipKeys);

  const validateFaqItem = (item) => {
    const normalized = normalizeFaqItem(item);
    const question = normalized.question.trim();
    const answerText = stripHtml(normalized.answer);
    const displayOrder = normalized.displayOrder.trim();

    if (!question && !answerText) {
      return "";
    }
    if (!question) {
      return "Question is required when answer is provided";
    }
    if (!answerText) {
      return "Answer is required when question is provided";
    }
    if (
      displayOrder !== "" &&
      (Number.isNaN(Number(displayOrder)) ||
        !Number.isInteger(Number(displayOrder)) ||
        Number(displayOrder) < 1)
    ) {
      return "Display order must be a positive whole number";
    }
    return "";
  };

  const handleFaqChange = (index, fieldName, value) => {
    const updatedFaqs = [...(formState.faqs || [])];
    const currentItem = normalizeFaqItem(updatedFaqs[index]);
    const nextItem = {
      ...currentItem,
      [fieldName]: value,
    };

    setFormState((prev) => {
      const prevFaqs = [...(prev.faqs || [])];
      const prevItem = normalizeFaqItem(prevFaqs[index]);
      prevFaqs[index] = {
        ...prevItem,
        [fieldName]: value,
      };
      return { ...prev, faqs: prevFaqs };
    });

    if (isSubmitted) {
      setFormErrors((prev) => {
        const nextFaqErrors = Array.isArray(prev.faqs) ? [...prev.faqs] : [];
        nextFaqErrors[index] = validateFaqItem(nextItem);
        return { ...prev, faqs: nextFaqErrors };
      });
    }
  };

  const addFaqField = () => {
    setFormState((prev) => {
      const currentFaqs = Array.isArray(prev.faqs) ? prev.faqs : [];
      const maxOrder = currentFaqs.reduce((max, item) => {
        const order = Number(normalizeFaqItem(item).displayOrder);
        return Number.isFinite(order) && order > max ? order : max;
      }, 0);
      return {
        ...prev,
        faqs: [...currentFaqs, createEmptyFaqItem(maxOrder + 1)],
      };
    });
    setFormErrors((prev) => ({
      ...prev,
      faqs: [...(Array.isArray(prev.faqs) ? prev.faqs : []), ""],
    }));
    setFaqKeys((prev) => [...prev, `faq-${nextFaqKeyRef.current++}`]);
  };

  const removeFaqField = (index) =>
    removeStructuredField("faqs", index, setFaqKeys);

  const renderInlineListField = ({
    name,
    label,
    colClass,
    addLabel,
    getPlaceholder,
    showInvalid = false,
  }) => {
    const items = Array.isArray(formState[name]) ? formState[name] : [""];

    return (
      <Col className={colClass}>
        <Label className="form-label" for={`${name}0`}>
          {label}
        </Label>
        {items.map((field, index) => (
          <Fragment key={`${name}-${index}`}>
            <div className="d-flex align-items-center mb-2">
              <Input
                className="form-control"
                type="text"
                id={`${name}${index}`}
                placeholder={getPlaceholder(index)}
                name={`${name}${index}`}
                value={field}
                onChange={(e) => handleArrayChange(name, index, e.target.value)}
                invalid={showInvalid ? !!formErrors[name]?.[index] : false}
              />
              &nbsp;&nbsp;
              <span
                style={{
                  cursor: "pointer",
                  color: index === 0 ? "green" : "red",
                }}
                title={index === 0 ? addLabel : `Remove ${label}`}
                onClick={
                  index === 0
                    ? () => addArrayField(name)
                    : () => removeArrayField(name, index)
                }
              >
                {index === 0 ? <PlusSquare /> : <MinusSquare />}
              </span>
            </div>
          </Fragment>
        ))}
      </Col>
    );
  };

  const onSubmit = async (e, data) => {
    e.preventDefault();
    setIsSubmitted(true);
    setIsLoading(true);

    const newformErrors = {};
    Object.keys(formState).forEach((key) => {
      if (key === "faqs") {
        newformErrors[key] = (formState.faqs || []).map((faq) =>
          validateFaqItem(faq),
        );
      } else {
        newformErrors[key] = validateField(key, formState[key]);
      }
    });

    setFormErrors(newformErrors);

    const isValid = Object.values(newformErrors)
      .flat()
      .every((msg) => msg === "");

    if (isValid) {
      try {
        // Prepare data for API (remove profilePicture if it's a File object)
        const trimmedName = formState.fullName.trim();
        const nameWithPrefix = /^dr(?:\.|\s|$)/i.test(trimmedName)
          ? trimmedName.replace(/^dr\.?\s*/i, "Dr ")
          : `Dr ${trimmedName}`;
        const formattedName = nameWithPrefix.replace(/\b\w/g, (c) =>
          c.toUpperCase(),
        );
        const submitData = { ...formState };

        submitData.fullName = formattedName;
        submitData.treatmentIDs = Array.isArray(submitData.treatmentIDs)
          ? submitData.treatmentIDs.map(Number)
          : [];

        // Format speciality data according to expected API format
        if (submitData.speciality) {
          // Find the speciality object that matches the selected speciality name
          const selectedSpeciality = specialities.find(
            (spec) => spec.specialityName === submitData.speciality,
          );
          if (selectedSpeciality) {
            // Always use array format for both create and update APIs
            submitData.speciality = [selectedSpeciality.specialityID];
            console.log(
              "Speciality formatted as array:",
              submitData.speciality,
            );
          }
        }

        // Format department data - departmentID is already set from the form
        if (submitData.departmentID) {
          const parsedDepartmentID = Number(submitData.departmentID);
          if (!Number.isNaN(parsedDepartmentID)) {
            submitData.departmentID = parsedDepartmentID;
          }
          delete submitData.departmentName; // Remove the old field
        }

        // Keep profilePicture file object for FormData submission

        // Filter out empty array items
        if (submitData.languagesKnown) {
          submitData.languagesKnown = submitData.languagesKnown.filter(
            (lang) => lang.trim() !== "",
          );
        }
        if (submitData.servicesOffered) {
          submitData.servicesOffered = submitData.servicesOffered.filter(
            (service) => service.trim() !== "",
          );
        }
        if (submitData.education) {
          submitData.education = submitData.education
            .map((edu) => {
              const normalized = normalizeEducationItem(edu);
              return {
                educationType: normalized.educationType.trim(),
                institution: normalized.institution.trim(),
                year: normalized.year.trim(),
                image: normalized.image || null,
              };
            })
            .filter(
              (edu) =>
                edu.educationType !== "" ||
                edu.institution !== "" ||
                edu.year !== "" ||
                Boolean(edu.image),
            );
        }
        if (submitData.qualification) {
          submitData.qualification = submitData.qualification.filter(
            (edu) => edu.trim() !== "",
          );
        }
        if (submitData.experienceDescription) {
          submitData.experienceDescription = submitData.experienceDescription
            .map((exp) => {
              const normalized = normalizeExperienceItem(exp);
              const fromYear = normalized.fromYear.trim();
              const toYear = normalized.toYear.trim();
              return {
                ...(normalized.experienceID != null
                  ? { experienceID: normalized.experienceID }
                  : {}),
                designation: normalized.designation.trim(),
                hospitalName: normalized.hospitalName.trim(),
                location: normalized.location.trim(),
                fromYear: fromYear ? Number(fromYear) : null,
                toYear: normalized.isCurrent || !toYear ? null : Number(toYear),
                isCurrent: Boolean(normalized.isCurrent),
                image: normalized.image || null,
              };
            })
            .filter(
              (exp) =>
                exp.designation !== "" ||
                exp.hospitalName !== "" ||
                exp.location !== "" ||
                exp.fromYear !== null ||
                exp.toYear !== null ||
                exp.isCurrent,
            )
            .map((exp, index) => ({
              ...exp,
              displayOrder: index + 1,
            }));
        }
        if (submitData.awardsAndAchievements) {
          submitData.awardsAndAchievements = submitData.awardsAndAchievements
            .map((award) => {
              const normalized = normalizeAwardItem(award);
              const year = normalized.year.trim();
              return {
                ...(normalized.achievementID != null
                  ? { achievementID: normalized.achievementID }
                  : {}),
                title: normalized.title.trim(),
                description: normalized.description.trim(),
                organization: normalized.organization.trim(),
                year: year ? Number(year) : null,
              };
            })
            .filter(
              (award) =>
                award.title !== "" ||
                award.description !== "" ||
                award.organization !== "" ||
                award.year !== null,
            )
            .map((award, index) => ({
              ...award,
              displayOrder: index + 1,
            }));
        }
        if (submitData.researchAndPublications) {
          submitData.researchAndPublications =
            submitData.researchAndPublications
              .map((research) => {
                const normalized = normalizeResearchItem(research);
                return {
                  ...(normalized.publicationID != null
                    ? { publicationID: normalized.publicationID }
                    : {}),
                  journal: normalized.journal.trim(),
                  published: normalized.published.trim(),
                  publicationLink: normalized.publicationLink.trim(),
                  description: normalized.description.trim(),
                  showOnUI: Boolean(normalized.showOnUI),
                  image: normalized.image || null,
                };
              })
              .filter(
                (research) =>
                  research.journal !== "" ||
                  research.published !== "" ||
                  research.publicationLink !== "" ||
                  research.description !== "" ||
                  research.showOnUI ||
                  Boolean(research.image),
              )
              .map((research, index) => ({
                ...research,
                displayOrder: index + 1,
              }));
        }
        if (submitData.professionalMemberships) {
          submitData.professionalMemberships =
            submitData.professionalMemberships
              .map((membership) => {
                const normalized = normalizeMembershipItem(membership);
                return {
                  ...(normalized.membershipID != null
                    ? { membershipID: normalized.membershipID }
                    : {}),
                  abbreviation: normalized.abbreviation.trim(),
                  organizationName: normalized.organizationName.trim(),
                };
              })
              .filter(
                (membership) =>
                  membership.abbreviation !== "" ||
                  membership.organizationName !== "",
              )
              .map((membership, index) => ({
                ...membership,
                displayOrder: index + 1,
              }));
        }
        if (submitData.faqs) {
          const filteredFaqs = submitData.faqs
            .map((faq) => {
              const normalized = normalizeFaqItem(faq);
              const parsedFaqId =
                normalized.faqID != null && normalized.faqID !== ""
                  ? Number(normalized.faqID)
                  : null;
              const parsedDisplayOrder =
                normalized.displayOrder.trim() !== ""
                  ? Number(normalized.displayOrder)
                  : null;

              const answerText = stripHtml(normalized.answer);

              return {
                ...(parsedFaqId != null && !Number.isNaN(parsedFaqId)
                  ? { faqID: parsedFaqId }
                  : {}),
                question: normalized.question.trim(),
                answer: answerText ? normalized.answer.trim() : "",
                displayOrder:
                  parsedDisplayOrder != null &&
                  !Number.isNaN(parsedDisplayOrder)
                    ? parsedDisplayOrder
                    : null,
                isActive: Boolean(normalized.isActive),
              };
            })
            .filter((faq) => faq.question !== "" || faq.answer !== "");

          let nextFaqId =
            filteredFaqs.reduce(
              (maxId, faq) =>
                faq.faqID != null && faq.faqID > maxId ? faq.faqID : maxId,
              0,
            ) + 1;

          submitData.faqs = filteredFaqs.map((faq, index) => ({
            faqID: faq.faqID != null ? faq.faqID : nextFaqId++,
            question: faq.question,
            answer: faq.answer,
            displayOrder:
              faq.displayOrder != null ? faq.displayOrder : index + 1,
            isActive: Boolean(faq.isActive),
          }));
        }
        if (submitData.opTimings) {
          submitData.opTimings = submitData.opTimings.filter(
            (timing) => timing.trim() !== "",
          );
        }

        if (isEditMode && initialData?.doctorID) {
          // Update existing doctor
          console.log("Submitting doctor data:", submitData);
          const response = await updateDoctor(initialData.doctorID, submitData);
          console.log("Doctor updated successfully", response);
          toasterConfig("success", "Doctor updated successfully");
        } else {
          // Create new doctor
          await createDoctor(submitData);
          console.log("success", "Doctor created successfully");
          toasterConfig("success", "Doctor created successfully");
        }
        // Close form and refresh data
        if (onClose) {
          onClose();
        }
      } catch (error) {
        console.error("Error saving doctor:", error);
        toasterConfig("error", "Failed to save doctor data");
        // You can add error handling here (show toast, etc.)
      } finally {
        setIsSubmitted(false);
        setIsLoading(false);
      }
    } else {
      console.log("Validation failed");
      setIsLoading(false);
    }
  };

  return (
    <>
      <Breadcrumbs
        mainTitle={isEditMode ? "Edit Doctor" : "Add Doctor"}
        buttonTitle={"Cancel"}
        btnColor={"secondary"}
        onClick={onClose}
      />
      <Container fluid={true}>
        <Row>
          <Col sm="12">
            <Card>
              <CardBody>
                <Form
                  className="needs-validation"
                  noValidate=""
                  onSubmit={(e) => onSubmit(e, formState)}
                >
                  {isLoadingData && (
                    <Row>
                      <Col md="12" className="mb-3">
                        <div className="alert alert-info text-center">
                          <i className="fa fa-spinner fa-spin me-2"></i>
                          Loading departments and specialities...
                        </div>
                      </Col>
                    </Row>
                  )}
                  {dataError && (
                    <Row>
                      <Col md="12" className="mb-3">
                        <div className="alert alert-danger text-center">
                          <i className="fa fa-exclamation-triangle me-2"></i>
                          {dataError}
                          <br />
                          <Button
                            color="primary"
                            size="sm"
                            className="mt-2"
                            onClick={() => {
                              setDataError(null);
                              setIsLoadingData(true);
                              fetchData();
                            }}
                          >
                            <i className="fa fa-refresh me-1"></i>
                            Retry
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  )}
                  <Row>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="fullName">
                        Full name
                      </Label>
                      <InputGroup
                        className={formErrors.fullName ? " is-invalid" : ""}
                      >
                        <InputGroupText>{"Dr "}</InputGroupText>
                        <Input
                          type="text"
                          name="fullName"
                          id="fullName"
                          value={formState.fullName
                            .replace(/^(Dr)\s*/, "")
                            .replace(/[^a-zA-Z\s]/g, "")}
                          onChange={handleChange}
                          placeholder="Enter full name"
                          invalid={!!formErrors.fullName}
                        />
                      </InputGroup>
                      <ValidationAlert error={formErrors.fullName} />
                    </Col>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="mobileNumber">
                        Mobile
                      </Label>
                      <InputGroup
                        className={formErrors.mobile ? " is-invalid" : ""}
                      >
                        <Input
                          type="select"
                          name="countryCode"
                          value={formState.countryCode}
                          onChange={handleChange}
                          style={{ maxWidth: "100px" }}
                          // invalid={!!formErrors.countryCode}
                        >
                          <option value="">Code</option>
                          {countryCodes.map((code) => (
                            <option value={code.dial_code} key={code.code}>
                              {code.dial_code}
                            </option>
                          ))}
                        </Input>
                        <Input
                          type="text"
                          name="mobile"
                          id="mobileNumber"
                          value={formState.mobile}
                          onChange={handleChange}
                          placeholder="Enter mobile number"
                          invalid={!!formErrors.mobile}
                          maxLength={10}
                        />
                      </InputGroup>
                      <ValidationAlert error={formErrors.mobile} />
                    </Col>
                    <Col md="4 mb-3">
                      <Label htmlFor="email">Email</Label>
                      <InputGroup>
                        <InputGroupText>{"@"}</InputGroupText>
                        <Input
                          type="email"
                          name="email"
                          id="email"
                          value={formState.email}
                          onChange={handleChange}
                          invalid={!!formErrors.email}
                          placeholder="Enter email address"
                        />
                      </InputGroup>
                      <ValidationAlert error={formErrors.email} />
                    </Col>
                  </Row>
                  <Row>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="medicalRegNumber">
                        Medical Reg. Number
                      </Label>
                      <Input
                        type="text"
                        name="medicalRegNumber"
                        value={formState.medicalRegNumber}
                        onChange={handleChange}
                        placeholder="Enter medical reg. number"
                        // invalid={!!formErrors.medicalRegNumber}
                      />
                      {/* <ValidationAlert error={formErrors.medicalRegNumber} /> */}
                    </Col>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="department">
                        Department
                      </Label>
                      <Input
                        type="select"
                        name="departmentID"
                        id="department"
                        className="form-control digits"
                        invalid={!!formErrors.departmentID}
                        value={formState.departmentID}
                        onChange={handleChange}
                        disabled={isLoadingData}
                      >
                        <option value="">
                          {isLoadingData
                            ? "Loading departments..."
                            : "Select Department"}
                        </option>
                        {departments.map((department) => (
                          <option
                            key={department._id}
                            value={department.departmentID}
                          >
                            {department.departmentName}
                          </option>
                        ))}
                      </Input>
                      <ValidationAlert error={formErrors.departmentID} />
                    </Col>
                    <Col md="4" className="mb-3">
                      <Label>Designation</Label>
                      <Input
                        type="text"
                        name="designation"
                        value={formState.designation}
                        onChange={handleChange}
                        placeholder="Enter designation"
                        // invalid={!!formErrors.designation}
                      />
                      {/* <ValidationAlert error={formErrors.designation} /> */}
                    </Col>
                    <Col md="4" className="mb-3">
                      <Label>About Doctor</Label>
                      <Input
                        type="textarea"
                        name="about"
                        value={formState.about}
                        onChange={handleChange}
                        placeholder="Enter about doctor"
                        // invalid={!!formErrors.about}
                      />
                      {/* <ValidationAlert error={formErrors.about} /> */}
                    </Col>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="speciality">
                        Speciality
                      </Label>
                      <Input
                        type="select"
                        name="speciality"
                        id="speciality"
                        value={formState.speciality}
                        onChange={handleChange}
                        className="form-control digits"
                        // invalid={!!formErrors.speciality}
                        disabled={isLoadingData}
                      >
                        <option value="">
                          {isLoadingData
                            ? "Loading specialities..."
                            : "Select Speciality"}
                        </option>
                        {specialities.map((speciality) => (
                          <option
                            key={speciality._id}
                            value={speciality.specialityName}
                          >
                            {speciality.specialityName}
                          </option>
                        ))}
                      </Input>
                      {/* <ValidationAlert error={formErrors.speciality} /> */}
                    </Col>

                    <Col md="4 mb-3">
                      <Label className="form-label" for="yearsOfExperience">
                        Years of Experience
                      </Label>
                      <Input
                        type="text"
                        name="yearsOfExperience"
                        value={formState.yearsOfExperience}
                        onChange={handleChange}
                        placeholder="Enter years of experience"
                        // invalid={!!formErrors.yearsOfExperience}
                      />
                      {/* <ValidationAlert error={formErrors.yearsOfExperience} /> */}
                    </Col>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="gender">
                        Gender
                      </Label>
                      <Input
                        type="select"
                        name="gender"
                        value={formState.gender}
                        onChange={handleChange}
                        // invalid={!!formErrors.gender}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </Input>
                      {/* <ValidationAlert error={formErrors.gender} /> */}
                    </Col>
                    <Col md="4 mb-3">
                      <Label className="form-label" for="consultingLocation">
                        Consulting Location
                      </Label>
                      <Input
                        type="text"
                        name="consultingLocation"
                        value={formState.consultingLocation}
                        onChange={handleChange}
                        placeholder="Enter location"
                        // invalid={!!formErrors.consultingLocation}
                      />
                      {/* <ValidationAlert error={formErrors.consultingLocation} /> */}
                    </Col>
                    <Col md="4" className="mb-3 d-flex flex-column">
                      <Label className="form-label d-none d-md-block">
                        Status
                      </Label>
                      <div className="doctor-repeatable-checkbox-wrap">
                        <input
                          type="checkbox"
                          className="doctor-repeatable-checkbox"
                          id="doctorIsActive"
                          name="isActive"
                          checked={Boolean(formState.isActive)}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              isActive: e.target.checked,
                            }))
                          }
                        />
                        <Label
                          className="doctor-repeatable-checkbox-label"
                          for="doctorIsActive"
                        >
                          Is Active
                        </Label>
                      </div>
                    </Col>
                    {renderInlineListField({
                      name: "languagesKnown",
                      label: "Languages Known",
                      colClass: "col-md-4 mb-3",
                      addLabel: "Add Language",
                      getPlaceholder: (index) => `Enter Language ${index + 1}`,
                    })}
                    {/* <Col md="12 mb-3">
                      <Label className="form-label" for="expertise">
                        Areas of Expertise
                      </Label>
                      <HTMLTextEditor
                        name="expertise"
                        state={formState.expertise}
                        handleChange={(value) =>
                          handleQuillChange("expertise", value)
                        }
                        placeholder="Enter areas of expertise"
                        onBlur={() => handleQuillBlur("expertise")}
                    
                      />
                    </Col> */}
                    {renderInlineListField({
                      name: "qualification",
                      label: "Qualification",
                      colClass: "col-md-6 mb-3",
                      addLabel: "Add Qualification",
                      getPlaceholder: (index) =>
                        `Enter Qualification ${index + 1}`,
                      showInvalid: true,
                    })}
                  </Row>
                  <Row>
                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="Education"
                        count={(formState.education || []).length}
                        addLabel="Add Education"
                        onAdd={addEducationField}
                      >
                        {(formState.education || []).map((field, index) => {
                          const rowKey =
                            educationKeys[index] || `edu-fallback-${index}`;
                          const eduItem = normalizeEducationItem(field);

                          return (
                            <RepeatableItemCard
                              key={rowKey}
                              itemLabel="Education"
                              index={index}
                              canRemove={(formState.education || []).length > 1}
                              onRemove={() => removeEducationField(index)}
                              removeTitle="Remove Education"
                            >
                              <Row className="g-3 align-items-start">
                                <Col md="3" sm="12">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`educationType${index}`}
                                  >
                                    Education Type
                                  </Label>
                                  <Input
                                    className="form-control"
                                    type="text"
                                    id={`educationType${index}`}
                                    name={`educationType${index}`}
                                    placeholder="e.g., MBBS, MD, Fellowship"
                                    value={eduItem.educationType || ""}
                                    onChange={(e) =>
                                      handleEducationChange(
                                        index,
                                        "educationType",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </Col>
                                <Col md="4" sm="12">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`educationInstitution${index}`}
                                  >
                                    Institution / College Name
                                  </Label>
                                  <Input
                                    className="form-control"
                                    type="text"
                                    id={`educationInstitution${index}`}
                                    name={`educationInstitution${index}`}
                                    placeholder="Enter institution or college name"
                                    value={eduItem.institution || ""}
                                    onChange={(e) =>
                                      handleEducationChange(
                                        index,
                                        "institution",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </Col>
                                <Col md="2" sm="6">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`educationYear${index}`}
                                  >
                                    Year
                                  </Label>
                                  <Input
                                    className="form-control"
                                    type="text"
                                    inputMode="numeric"
                                    id={`educationYear${index}`}
                                    name={`educationYear${index}`}
                                    placeholder="e.g., 2018"
                                    value={eduItem.year || ""}
                                    onChange={(e) =>
                                      handleEducationChange(
                                        index,
                                        "year",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </Col>
                                <Col md="3" sm="6">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`educationImage${index}`}
                                  >
                                    College/Institute Image
                                  </Label>
                                  <Input
                                    key={`educationImage-${rowKey}-${educationFileResetKeys[rowKey] || 0}`}
                                    className="form-control"
                                    type="file"
                                    id={`educationImage${index}`}
                                    name={`educationImage${index}`}
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,image/*"
                                    onChange={(e) =>
                                      handleEducationChange(
                                        index,
                                        "image",
                                        e.target.files?.[0] || null,
                                      )
                                    }
                                  />
                                  {renderFileStatus(eduItem.image, () =>
                                    clearEducationFile(index, rowKey),
                                  )}
                                </Col>
                              </Row>
                            </RepeatableItemCard>
                          );
                        })}
                      </RepeatableSection>
                    </Col>
                  </Row>

                  <Row>
                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="Professional Experience"
                        count={(formState.experienceDescription || []).length}
                        addLabel="Add Experience"
                        onAdd={addExperienceField}
                      >
                        {(formState.experienceDescription || []).map(
                          (field, index) => {
                            const rowKey =
                              experienceKeys[index] || `exp-fallback-${index}`;
                            const expItem = normalizeExperienceItem(field);
                            const toYearOptions = expItem.fromYear
                              ? YEAR_OPTIONS.filter(
                                  (year) =>
                                    Number(year) >= Number(expItem.fromYear),
                                )
                              : YEAR_OPTIONS;

                            return (
                              <RepeatableItemCard
                                key={rowKey}
                                itemLabel="Experience"
                                index={index}
                                canRemove={
                                  (formState.experienceDescription || [])
                                    .length > 1
                                }
                                onRemove={() => removeExperienceField(index)}
                                removeTitle="Remove Experience"
                              >
                                <Row className="g-3 align-items-start">
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceDesignation${index}`}
                                    >
                                      Designation
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`experienceDesignation${index}`}
                                      name={`experienceDesignation${index}`}
                                      placeholder="e.g., Senior Consultant"
                                      value={expItem.designation || ""}
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "designation",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceHospitalName${index}`}
                                    >
                                      Hospital Name
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`experienceHospitalName${index}`}
                                      name={`experienceHospitalName${index}`}
                                      placeholder="Enter hospital name"
                                      value={expItem.hospitalName || ""}
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "hospitalName",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceLocation${index}`}
                                    >
                                      Location
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`experienceLocation${index}`}
                                      name={`experienceLocation${index}`}
                                      placeholder="Enter location"
                                      value={expItem.location || ""}
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "location",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="3" sm="6">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceFromYear${index}`}
                                    >
                                      From Year
                                    </Label>
                                    <Input
                                      className="form-control digits"
                                      type="select"
                                      id={`experienceFromYear${index}`}
                                      name={`experienceFromYear${index}`}
                                      value={expItem.fromYear || ""}
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "fromYear",
                                          e.target.value,
                                        )
                                      }
                                    >
                                      <option value="">Select From Year</option>
                                      {YEAR_OPTIONS.map((year) => (
                                        <option key={year} value={year}>
                                          {year}
                                        </option>
                                      ))}
                                    </Input>
                                  </Col>
                                  <Col md="3" sm="6">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceToYear${index}`}
                                    >
                                      To Year
                                    </Label>
                                    <Input
                                      className="form-control digits"
                                      type="select"
                                      id={`experienceToYear${index}`}
                                      name={`experienceToYear${index}`}
                                      value={
                                        expItem.isCurrent
                                          ? ""
                                          : expItem.toYear || ""
                                      }
                                      disabled={Boolean(expItem.isCurrent)}
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "toYear",
                                          e.target.value,
                                        )
                                      }
                                    >
                                      <option value="">
                                        {expItem.isCurrent
                                          ? "Present"
                                          : "Select To Year"}
                                      </option>
                                      {toYearOptions.map((year) => (
                                        <option key={year} value={year}>
                                          {year}
                                        </option>
                                      ))}
                                    </Input>
                                  </Col>
                                  <Col md="3" sm="6">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`experienceImage${index}`}
                                    >
                                      Image
                                    </Label>
                                    <Input
                                      key={`experienceImage-${rowKey}-${experienceFileResetKeys[rowKey] || 0}`}
                                      className="form-control"
                                      type="file"
                                      id={`experienceImage${index}`}
                                      name={`experienceImage${index}`}
                                      accept="image/*"
                                      onChange={(e) =>
                                        handleExperienceChange(
                                          index,
                                          "image",
                                          e.target.files?.[0] || null,
                                        )
                                      }
                                    />
                                    {renderFileStatus(expItem.image, () =>
                                      clearExperienceFile(index, rowKey),
                                    )}
                                  </Col>
                                  <Col
                                    md="3"
                                    sm="6"
                                    className="d-flex flex-column"
                                  >
                                    <Label className="doctor-repeatable-label d-none d-md-block">
                                      &nbsp;
                                    </Label>
                                    <div className="doctor-repeatable-checkbox-wrap">
                                      <input
                                        type="checkbox"
                                        className="doctor-repeatable-checkbox"
                                        id={`experienceIsCurrent${index}`}
                                        name={`experienceIsCurrent${index}`}
                                        checked={Boolean(expItem.isCurrent)}
                                        onChange={(e) =>
                                          handleExperienceChange(
                                            index,
                                            "isCurrent",
                                            e.target.checked,
                                          )
                                        }
                                      />
                                      <Label
                                        className="doctor-repeatable-checkbox-label"
                                        for={`experienceIsCurrent${index}`}
                                      >
                                        Currently Working
                                      </Label>
                                    </div>
                                  </Col>
                                </Row>
                              </RepeatableItemCard>
                            );
                          },
                        )}
                      </RepeatableSection>
                    </Col>
                    {renderInlineListField({
                      name: "servicesOffered",
                      label: "Areas of Expertise",
                      colClass: "col-md-6 mb-3",
                      addLabel: "Add Expertise",
                      getPlaceholder: (index) => `Enter Service ${index + 1}`,
                      showInvalid: true,
                    })}
                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="Awards & Achievements"
                        count={(formState.awardsAndAchievements || []).length}
                        addLabel="Add Award"
                        onAdd={addAwardField}
                      >
                        {(formState.awardsAndAchievements || []).map(
                          (field, index) => {
                            const rowKey =
                              awardKeys[index] || `award-fallback-${index}`;
                            const awardItem = normalizeAwardItem(field);

                            return (
                              <RepeatableItemCard
                                key={rowKey}
                                itemLabel="Award"
                                index={index}
                                canRemove={
                                  (formState.awardsAndAchievements || [])
                                    .length > 1
                                }
                                onRemove={() => removeAwardField(index)}
                                removeTitle="Remove Award"
                              >
                                <Row className="g-3 align-items-start">
                                  <Col md="3" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`awardTitle${index}`}
                                    >
                                      Title
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`awardTitle${index}`}
                                      name={`awardTitle${index}`}
                                      placeholder="Enter award title"
                                      value={awardItem.title || ""}
                                      onChange={(e) =>
                                        handleAwardChange(
                                          index,
                                          "title",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`awardDescription${index}`}
                                    >
                                      Description
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`awardDescription${index}`}
                                      name={`awardDescription${index}`}
                                      placeholder="Enter description"
                                      value={awardItem.description || ""}
                                      onChange={(e) =>
                                        handleAwardChange(
                                          index,
                                          "description",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="3" sm="8">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`awardOrganization${index}`}
                                    >
                                      Organization
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`awardOrganization${index}`}
                                      name={`awardOrganization${index}`}
                                      placeholder="Enter organization"
                                      value={awardItem.organization || ""}
                                      onChange={(e) =>
                                        handleAwardChange(
                                          index,
                                          "organization",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="2" sm="4">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`awardYear${index}`}
                                    >
                                      Year
                                    </Label>
                                    <Input
                                      className="form-control digits"
                                      type="select"
                                      id={`awardYear${index}`}
                                      name={`awardYear${index}`}
                                      value={awardItem.year || ""}
                                      onChange={(e) =>
                                        handleAwardChange(
                                          index,
                                          "year",
                                          e.target.value,
                                        )
                                      }
                                    >
                                      <option value="">Select Year</option>
                                      {YEAR_OPTIONS.map((year) => (
                                        <option key={year} value={year}>
                                          {year}
                                        </option>
                                      ))}
                                    </Input>
                                  </Col>
                                </Row>
                              </RepeatableItemCard>
                            );
                          },
                        )}
                      </RepeatableSection>
                    </Col>
                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="Professional Memberships"
                        count={(formState.professionalMemberships || []).length}
                        addLabel="Add Membership"
                        onAdd={addMembershipField}
                      >
                        {(formState.professionalMemberships || []).map(
                          (field, index) => {
                            const rowKey =
                              membershipKeys[index] ||
                              `membership-fallback-${index}`;
                            const membershipItem =
                              normalizeMembershipItem(field);

                            return (
                              <RepeatableItemCard
                                key={rowKey}
                                itemLabel="Membership"
                                index={index}
                                canRemove={
                                  (formState.professionalMemberships || [])
                                    .length > 1
                                }
                                onRemove={() => removeMembershipField(index)}
                                removeTitle="Remove Membership"
                              >
                                <Row className="g-3 align-items-start">
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`membershipAbbreviation${index}`}
                                    >
                                      Abbreviation
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`membershipAbbreviation${index}`}
                                      name={`membershipAbbreviation${index}`}
                                      placeholder="e.g., IAA, IAS"
                                      value={membershipItem.abbreviation || ""}
                                      onChange={(e) =>
                                        handleMembershipChange(
                                          index,
                                          "abbreviation",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="8" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`membershipOrganizationName${index}`}
                                    >
                                      Organization Name
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`membershipOrganizationName${index}`}
                                      name={`membershipOrganizationName${index}`}
                                      placeholder="Enter organization name"
                                      value={
                                        membershipItem.organizationName || ""
                                      }
                                      onChange={(e) =>
                                        handleMembershipChange(
                                          index,
                                          "organizationName",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                </Row>
                              </RepeatableItemCard>
                            );
                          },
                        )}
                      </RepeatableSection>
                    </Col>
                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="Research & Publications"
                        count={(formState.researchAndPublications || []).length}
                        addLabel="Add Publication"
                        onAdd={addResearchField}
                      >
                        {(formState.researchAndPublications || []).map(
                          (field, index) => {
                            const rowKey =
                              researchKeys[index] ||
                              `research-fallback-${index}`;
                            const researchItem = normalizeResearchItem(field);

                            return (
                              <RepeatableItemCard
                                key={rowKey}
                                itemLabel="Publication"
                                index={index}
                                canRemove={
                                  (formState.researchAndPublications || [])
                                    .length > 1
                                }
                                onRemove={() => removeResearchField(index)}
                                removeTitle="Remove Research & Publication"
                              >
                                <Row className="g-3 align-items-start">
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`researchDescription${index}`}
                                    >
                                      Title
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`researchDescription${index}`}
                                      name={`researchDescription${index}`}
                                      placeholder="Enter description"
                                      value={researchItem.description || ""}
                                      onChange={(e) =>
                                        handleResearchChange(
                                          index,
                                          "description",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`researchJournal${index}`}
                                    >
                                      Journal
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`researchJournal${index}`}
                                      name={`researchJournal${index}`}
                                      placeholder="Enter journal name"
                                      value={researchItem.journal || ""}
                                      onChange={(e) =>
                                        handleResearchChange(
                                          index,
                                          "journal",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`researchPublished${index}`}
                                    >
                                      Published
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`researchPublished${index}`}
                                      name={`researchPublished${index}`}
                                      placeholder="e.g., 2024 or Jan 2024"
                                      value={researchItem.published || ""}
                                      onChange={(e) =>
                                        handleResearchChange(
                                          index,
                                          "published",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>
                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`researchPublicationLink${index}`}
                                    >
                                      Publication Link
                                    </Label>
                                    <Input
                                      className="form-control"
                                      type="text"
                                      id={`researchPublicationLink${index}`}
                                      name={`researchPublicationLink${index}`}
                                      placeholder="Enter publication link"
                                      value={researchItem.publicationLink || ""}
                                      onChange={(e) =>
                                        handleResearchChange(
                                          index,
                                          "publicationLink",
                                          e.target.value,
                                        )
                                      }
                                    />
                                  </Col>

                                  <Col md="4" sm="12">
                                    <Label
                                      className="doctor-repeatable-label"
                                      for={`researchImage${index}`}
                                    >
                                      Image
                                    </Label>
                                    <Input
                                      key={`researchImage-${rowKey}-${researchFileResetKeys[rowKey] || 0}`}
                                      className="form-control"
                                      type="file"
                                      id={`researchImage${index}`}
                                      name={`researchImage${index}`}
                                      accept="image/*"
                                      onChange={(e) =>
                                        handleResearchChange(
                                          index,
                                          "image",
                                          e.target.files?.[0] || null,
                                        )
                                      }
                                    />
                                    {renderFileStatus(researchItem.image, () =>
                                      clearResearchFile(index, rowKey),
                                    )}
                                  </Col>
                                  <Col
                                    md="3"
                                    sm="12"
                                    className="d-flex flex-column"
                                  >
                                    <Label className="doctor-repeatable-label d-none d-md-block">
                                      &nbsp;
                                    </Label>
                                    <div className="doctor-repeatable-checkbox-wrap">
                                      <input
                                        type="checkbox"
                                        className="doctor-repeatable-checkbox"
                                        id={`researchShowOnUI${index}`}
                                        name={`researchShowOnUI${index}`}
                                        checked={Boolean(researchItem.showOnUI)}
                                        onChange={(e) =>
                                          handleResearchChange(
                                            index,
                                            "showOnUI",
                                            e.target.checked,
                                          )
                                        }
                                      />
                                      <Label
                                        className="doctor-repeatable-checkbox-label"
                                        for={`researchShowOnUI${index}`}
                                      >
                                        Show on UI
                                      </Label>
                                    </div>
                                  </Col>
                                </Row>
                              </RepeatableItemCard>
                            );
                          },
                        )}
                      </RepeatableSection>
                    </Col>

                    <Col md="12 mb-3">
                      <div className="doctor-repeatable-section">
                        <div className="doctor-repeatable-section__header">
                          <div className="doctor-repeatable-section__title-group">
                            <Label
                              className="doctor-repeatable-section__title mb-0"
                              for="treatmentIDs"
                            >
                              Treatments
                            </Label>
                            <span className="doctor-repeatable-section__count">
                              {selectedTreatments.length}
                            </span>
                          </div>
                          {selectedTreatments.length > 0 && (
                            <button
                              type="button"
                              className="doctor-select-clear-btn"
                              onClick={() => handleTreatmentsChange([])}
                            >
                              Clear all
                            </button>
                          )}
                        </div>
                        <Select
                          inputId="treatmentIDs"
                          isMulti
                          options={treatmentOptions}
                          value={selectedTreatments}
                          onChange={handleTreatmentsChange}
                          styles={treatmentSelectStyles}
                          placeholder={
                            isLoadingData
                              ? "Loading treatments..."
                              : "Select treatments"
                          }
                          isDisabled={isLoadingData}
                          closeMenuOnSelect={false}
                          isClearable={false}
                          noOptionsMessage={() => "No treatments available"}
                        />
                      </div>
                    </Col>

                    <Col md="12 mb-3">
                      <RepeatableSection
                        title="FAQs"
                        count={(formState.faqs || []).length}
                        addLabel="Add FAQ"
                        onAdd={addFaqField}
                      >
                        {(formState.faqs || []).map((field, index) => {
                          const rowKey =
                            faqKeys[index] || `faq-fallback-${index}`;
                          const faqItem = normalizeFaqItem(field);
                          const faqError = formErrors.faqs?.[index] || "";
                          const isQuestionInvalid =
                            Boolean(faqError) && faqItem.question.trim() === "";
                          const isAnswerInvalid =
                            Boolean(faqError) &&
                            stripHtml(faqItem.answer) === "";
                          const isDisplayOrderInvalid =
                            Boolean(faqError) &&
                            faqItem.question.trim() !== "" &&
                            stripHtml(faqItem.answer) !== "";

                          return (
                            <RepeatableItemCard
                              key={rowKey}
                              itemLabel="FAQ"
                              index={index}
                              canRemove={(formState.faqs || []).length > 1}
                              onRemove={() => removeFaqField(index)}
                              removeTitle="Remove FAQ"
                            >
                              <Row className="g-3 align-items-start">
                                <Col md="7" sm="12">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`faqQuestion${index}`}
                                  >
                                    Question
                                  </Label>
                                  <Input
                                    className="form-control"
                                    type="text"
                                    id={`faqQuestion${index}`}
                                    name={`faqQuestion${index}`}
                                    placeholder="Enter FAQ question"
                                    value={faqItem.question || ""}
                                    invalid={isQuestionInvalid}
                                    onChange={(e) =>
                                      handleFaqChange(
                                        index,
                                        "question",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </Col>
                                <Col md="3" sm="6">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`faqDisplayOrder${index}`}
                                  >
                                    Display Order
                                  </Label>
                                  <Input
                                    className="form-control"
                                    type="number"
                                    min="1"
                                    id={`faqDisplayOrder${index}`}
                                    name={`faqDisplayOrder${index}`}
                                    placeholder="e.g., 1"
                                    value={faqItem.displayOrder ?? ""}
                                    invalid={isDisplayOrderInvalid}
                                    onChange={(e) =>
                                      handleFaqChange(
                                        index,
                                        "displayOrder",
                                        e.target.value,
                                      )
                                    }
                                  />
                                </Col>
                                <Col
                                  md="2"
                                  sm="6"
                                  className="d-flex flex-column"
                                >
                                  <Label className="doctor-repeatable-label d-none d-md-block">
                                    &nbsp;
                                  </Label>
                                  <div className="doctor-repeatable-checkbox-wrap">
                                    <input
                                      type="checkbox"
                                      className="doctor-repeatable-checkbox"
                                      id={`faqIsActive${index}`}
                                      name={`faqIsActive${index}`}
                                      checked={Boolean(faqItem.isActive)}
                                      onChange={(e) =>
                                        handleFaqChange(
                                          index,
                                          "isActive",
                                          e.target.checked,
                                        )
                                      }
                                    />
                                    <Label
                                      className="doctor-repeatable-checkbox-label"
                                      for={`faqIsActive${index}`}
                                    >
                                      Is Active
                                    </Label>
                                  </div>
                                </Col>
                                <Col md="12" sm="12">
                                  <Label
                                    className="doctor-repeatable-label"
                                    for={`faqAnswer${index}`}
                                  >
                                    Answer
                                  </Label>
                                  <div
                                    className={`doctor-faq-editor ${
                                      isAnswerInvalid ? "is-invalid" : ""
                                    }`}
                                  >
                                    <HTMLTextEditor
                                      name={`faqAnswer${index}`}
                                      state={faqItem.answer || ""}
                                      handleChange={(value) =>
                                        handleFaqChange(index, "answer", value)
                                      }
                                      placeholder="Enter FAQ answer"
                                    />
                                  </div>
                                </Col>
                              </Row>
                              {faqError && <ValidationAlert error={faqError} />}
                            </RepeatableItemCard>
                          );
                        })}
                      </RepeatableSection>
                    </Col>

                    {renderInlineListField({
                      name: "opTimings",
                      label: "OP Timings",
                      colClass: "col-md-8 mb-3",
                      addLabel: "Add Timing",
                      getPlaceholder: (index) =>
                        `Enter OP Timing ${index + 1} (e.g., 9 AM - 5 PM)`,
                      showInvalid: true,
                    })}
                    <Col md="6 mb-3">
                      <Label className="form-label" for="profilePicture">
                        Profile Photo
                      </Label>
                      <Input
                        type="file"
                        name="profilePicture"
                        id="profilePicture"
                        onChange={handleChange}
                        placeholder="Enter profile photo"
                        // invalid={!!formErrors.profilePicture}
                      />
                      {/* <ValidationAlert error={formErrors.profilePicture} /> */}
                    </Col>
                    {formState.profilePicture && (
                      <Col md="6 mb-3">
                        <Card className="shadow-lg p-4">
                          <Label className="form-label" for="profilePicture">
                            <h6>Preview</h6>
                          </Label>
                          <div className="text-center">
                            {formState.profilePicture ? (
                              <img
                                src={
                                  formState.profilePicture instanceof File
                                    ? URL.createObjectURL(
                                        formState.profilePicture,
                                      )
                                    : formState.profilePicture // already a URL string
                                }
                                alt="Profile Preview"
                                style={{ width: "50%", height: "auto" }}
                                className="rounded-3"
                              />
                            ) : null}
                          </div>
                        </Card>
                      </Col>
                    )}
                  </Row>
                  <Btn
                    attrBtn={{
                      color: "primary",
                      type: "submit",
                      disabled: isLoading,
                    }}
                  >
                    {isLoading
                      ? "Saving..."
                      : isEditMode
                        ? "Update Doctor"
                        : "Save Doctor"}
                  </Btn>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default DoctorForm;
