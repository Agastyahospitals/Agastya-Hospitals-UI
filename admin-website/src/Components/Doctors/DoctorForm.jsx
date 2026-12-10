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
import ValidationAlert from "../Common/Component/ValidationAlert";
import { countryCodes } from "../../api/countryCode";
import {
  createDoctor,
  updateDoctor,
  fetchDepartments,
  fetchSpecialities,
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
});

const normalizeExperienceItem = (item) => {
  if (item && typeof item === "object") {
    const isCurrent = Boolean(item.isCurrent);
    return {
      ...(item.experienceID != null
        ? { experienceID: item.experienceID }
        : {}),
      ...(item.displayOrder != null
        ? { displayOrder: item.displayOrder }
        : {}),
      designation: item.designation || "",
      hospitalName: item.hospitalName || "",
      location: item.location || "",
      fromYear: item.fromYear != null ? String(item.fromYear) : "",
      toYear: isCurrent
        ? ""
        : item.toYear != null
          ? String(item.toYear)
          : "",
      isCurrent,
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
      ...(item.displayOrder != null
        ? { displayOrder: item.displayOrder }
        : {}),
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
      ...(item.displayOrder != null
        ? { displayOrder: item.displayOrder }
        : {}),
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
      ...(item.membershipID != null
        ? { membershipID: item.membershipID }
        : {}),
      ...(item.displayOrder != null
        ? { displayOrder: item.displayOrder }
        : {}),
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
  (_, index) => String(currentYear - index)
);

const initialFormState = {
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
  education: [createEmptyEducationItem()],
  qualification: [""],
  experienceDescription: [createEmptyExperienceItem()],
  awardsAndAchievements: [createEmptyAwardItem()],
  researchAndPublications: [createEmptyResearchItem()],
  professionalMemberships: [createEmptyMembershipItem()],
  opTimings: [""],
  profilePicture: null,
  countryCode: "+91",
  gender: "",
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
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError] = useState(null);
  const nextEducationKeyRef = useRef(1);
  const [educationKeys, setEducationKeys] = useState(["edu-0"]);
  const [educationFileResetKeys, setEducationFileResetKeys] = useState({});
  const nextExperienceKeyRef = useRef(1);
  const [experienceKeys, setExperienceKeys] = useState(["exp-0"]);
  const nextAwardKeyRef = useRef(1);
  const [awardKeys, setAwardKeys] = useState(["award-0"]);
  const nextResearchKeyRef = useRef(1);
  const [researchKeys, setResearchKeys] = useState(["research-0"]);
  const [researchFileResetKeys, setResearchFileResetKeys] = useState({});
  const nextMembershipKeyRef = useRef(1);
  const [membershipKeys, setMembershipKeys] = useState(["membership-0"]);

  // Fetch departments and specialities data
  const fetchData = async () => {
    try {
      setIsLoadingData(true);
      setDataError(null);
      const [departmentsData, specialitiesData] = await Promise.all([
        fetchDepartments(),
        fetchSpecialities(),
      ]);
      setDepartments(departmentsData);
      setSpecialities(specialitiesData);
    } catch (error) {
      console.error("Error fetching data:", error);
      setDataError(
        "Failed to load departments and specialities. Please refresh the page."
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
              (spec) => spec.specialityID === specialityId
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
        initialData.experienceDescription ?? initialData.experience
      );
      const normalizedAwards = normalizeAwardList(
        initialData.awardsAndAchievements
      );
      const normalizedResearch = normalizeResearchList(
        initialData.researchAndPublications
      );
      const normalizedMemberships = normalizeMembershipList(
        initialData.professionalMemberships
      );

      setFormState({
        ...initialFormState,
        ...initialData,
        speciality: mappedSpeciality,
        // Handle array fields properly
        education: normalizedEducation,
        experienceDescription: normalizedExperience,
        awardsAndAchievements: normalizedAwards,
        researchAndPublications: normalizedResearch,
        professionalMemberships: normalizedMemberships,
        qualification: initialData.qualification && initialData.qualification.length > 0 ? initialData.qualification : [""],
        opTimings: initialData.opTimings && initialData.opTimings.length > 0 ? initialData.opTimings : [""],
        languagesKnown: initialData.languagesKnown && initialData.languagesKnown.length > 0 ? initialData.languagesKnown : [""],
        servicesOffered: initialData.servicesOffered && initialData.servicesOffered.length > 0 ? initialData.servicesOffered : [""],
        about: initialData.about || "NA",
        // Map departmentID if it exists
        departmentID: initialData.departmentID || "",
      });
      setEducationKeys(
        normalizedEducation.map(() => `edu-${nextEducationKeyRef.current++}`)
      );
      setEducationFileResetKeys({});
      setExperienceKeys(
        normalizedExperience.map(() => `exp-${nextExperienceKeyRef.current++}`)
      );
      setAwardKeys(
        normalizedAwards.map(() => `award-${nextAwardKeyRef.current++}`)
      );
      setResearchKeys(
        normalizedResearch.map(() => `research-${nextResearchKeyRef.current++}`)
      );
      setResearchFileResetKeys({});
      setMembershipKeys(
        normalizedMemberships.map(
          () => `membership-${nextMembershipKeyRef.current++}`
        )
      );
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
    prefix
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
      "edu"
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
      "exp"
    );

  const removeExperienceField = (index) =>
    removeStructuredField("experienceDescription", index, setExperienceKeys);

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
      "award"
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
      "research"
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
      "membership"
    );

  const removeMembershipField = (index) =>
    removeStructuredField(
      "professionalMemberships",
      index,
      setMembershipKeys
    );

  const onSubmit = async (e, data) => {
    e.preventDefault();
    setIsSubmitted(true);
    setIsLoading(true);

    const newformErrors = {};
    Object.keys(formState).forEach((key) => {
      // if (
      //   key === "educationQualification" ||
      //   key === "opTimings" ||
      //   key === "languagesKnown" ||
      //   key === "servicesOffered"
      // ) {
      //   newformErrors[key] = formState[key].map((val, _i) =>
      //     validateField(key, val)
      //   );
      // } else if (
      //   key === "expertise" ||
      //   key === "awardsAndAchievements" ||
      //   key === "researchAndPublications" ||
      //   key === "experienceDescription"
      // ) {
      //   newformErrors[key] = validateQuillField(key, formState[key]);
      // } else {
      newformErrors[key] = validateField(key, formState[key]);
      // }
    });

    setFormErrors(newformErrors);

    const isValid = Object.values(newformErrors)
      .flat()
      .every((msg) => msg === "");

    if (isValid) {
      try {
        // Prepare data for API (remove profilePicture if it's a File object)
        const formattedName = (
          /^dr?\s*/i.test(formState.fullName)
            ? formState.fullName
            : `Dr ${formState.fullName}`
        ).replace(/\b\w/g, (c) => c.toUpperCase());
        const submitData = { ...formState };

        submitData.fullName = formattedName;

        // Format speciality data according to expected API format
        if (submitData.speciality) {
          // Find the speciality object that matches the selected speciality name
          const selectedSpeciality = specialities.find(
            (spec) => spec.specialityName === submitData.speciality
          );
          if (selectedSpeciality) {
            // Always use array format for both create and update APIs
            submitData.speciality = [selectedSpeciality.specialityID];
            console.log(
              "Speciality formatted as array:",
              submitData.speciality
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
            (lang) => lang.trim() !== ""
          );
        }
        if (submitData.servicesOffered) {
          submitData.servicesOffered = submitData.servicesOffered.filter(
            (service) => service.trim() !== ""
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
                Boolean(edu.image)
            );
        }
        if (submitData.qualification) {
          submitData.qualification = submitData.qualification.filter(
            (edu) => edu.trim() !== ""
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
                toYear:
                  normalized.isCurrent || !toYear ? null : Number(toYear),
                isCurrent: Boolean(normalized.isCurrent),
              };
            })
            .filter(
              (exp) =>
                exp.designation !== "" ||
                exp.hospitalName !== "" ||
                exp.location !== "" ||
                exp.fromYear !== null ||
                exp.toYear !== null ||
                exp.isCurrent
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
                award.year !== null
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
                  Boolean(research.image)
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
                  membership.organizationName !== ""
              )
              .map((membership, index) => ({
                ...membership,
                displayOrder: index + 1,
              }));
        }
        if (submitData.opTimings) {
          submitData.opTimings = submitData.opTimings.filter(
            (timing) => timing.trim() !== ""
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
                      <Label className="form-label" for="languagesKnown">
                        Languages Known
                      </Label>
                      {formState.languagesKnown.map((field, index) => (
                        <Fragment key={index}>
                          <div className="d-flex align-items-center mb-2">
                            <Input
                              // className={`form-control${
                              //   formErrors.languagesKnown[index]
                              //     ? " is-invalid"
                              //     : ""
                              // }`}
                              className="form-control"
                              type="text"
                              placeholder={
                                "Enter Language " + Number(index + 1)
                              }
                              name={`languagesKnown${index}`}
                              value={field}
                              onChange={(e) =>
                                handleArrayChange(
                                  "languagesKnown",
                                  index,
                                  e.target.value
                                )
                              }
                            // invalid={!!formErrors.languagesKnown[index]}
                            />
                            &nbsp;&nbsp;
                            <span
                              style={{
                                cursor: "pointer",
                                color: index === 0 ? "green" : "red",
                              }}
                              onClick={
                                index === 0
                                  ? () => {
                                    addArrayField("languagesKnown");
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      languagesKnown: [
                                        ...(prev.languagesKnown || []),
                                        "",
                                      ],
                                    }));
                                  }
                                  : () => {
                                    removeArrayField("languagesKnown", index);
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      languagesKnown: (
                                        prev.languagesKnown || []
                                      ).filter((_, i) => i !== index),
                                    }));
                                  }
                              }
                            >
                              {index === 0 ? <PlusSquare /> : <MinusSquare />}
                            </span>
                          </div>
                          {/* <ValidationAlert
                            error={formErrors.languagesKnown[index]}
                          /> */}
                        </Fragment>
                      ))}
                    </Col>
                    <Col md="12 mb-3">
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
                      // errors={
                      //   formErrors.expertise && (
                      //     <div className="text-danger">
                      //       {formErrors.expertise}
                      //     </div>
                      //   )
                      // }
                      />
                    </Col>
                    <Col md="6 mb-3">
                      <Label className="form-label" for="servicesOffered">
                        Services Offered
                      </Label>
                      {formState.servicesOffered.map((field, index) => (
                        <Fragment key={index}>
                          <div className="d-flex align-items-center mb-2">
                            <Input
                              // className={`form-control${
                              //   formErrors.servicesOffered[index]
                              //     ? " is-invalid"
                              //     : ""
                              // }`}
                              className="form-control"
                              type="text"
                              placeholder={"Enter Service " + Number(index + 1)}
                              name={`servicesOffered${index}`}
                              value={field}
                              onChange={(e) =>
                                handleArrayChange(
                                  "servicesOffered",
                                  index,
                                  e.target.value
                                )
                              }
                              invalid={!!formErrors.servicesOffered[index]}
                            />
                            &nbsp;&nbsp;
                            <span
                              style={{
                                cursor: "pointer",
                                color: index === 0 ? "green" : "red",
                              }}
                              onClick={
                                index === 0
                                  ? () => {
                                    addArrayField("servicesOffered");
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      servicesOffered: [
                                        ...(prev.servicesOffered || []),
                                        "",
                                      ],
                                    }));
                                  }
                                  : () => {
                                    removeArrayField(
                                      "servicesOffered",
                                      index
                                    );
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      servicesOffered: (
                                        prev.servicesOffered || []
                                      ).filter((_, i) => i !== index),
                                    }));
                                  }
                              }
                            >
                              {index === 0 ? <PlusSquare /> : <MinusSquare />}
                            </span>
                          </div>
                          {/* <ValidationAlert
                            error={formErrors.servicesOffered[index]}
                          /> */}
                        </Fragment>
                      ))}
                    </Col>
                    <Col md="6 mb-3">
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
                  </Row>
                  <Row>
                    <Col md="12 mb-3">
                      <Label className="form-label">Education</Label>
                      {formState.education.map((field, index) => {
                        const rowKey = educationKeys[index] || `edu-fallback-${index}`;
                        const eduItem = normalizeEducationItem(field);

                        return (
                          <div
                            key={rowKey}
                            className="border rounded-3 p-3 mb-2 bg-light"
                          >
                            <Row className="g-2 align-items-start">
                              <Col md="3" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="2" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="10">
                                <Label
                                  className="form-label small mb-1 text-black"
                                  for={`educationImage${index}`}
                                >
                                  Certificate / Document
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
                                      e.target.files?.[0] || null
                                    )
                                  }
                                />
                                {renderFileStatus(eduItem.image, () =>
                                  clearEducationFile(index, rowKey)
                                )}
                              </Col>
                              <Col
                                md="1"
                                sm="2"
                                className="d-flex flex-column align-items-md-center"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center justify-content-md-center"
                                  style={{ height: "38px" }}
                                >
                                  <span
                                    style={{
                                      cursor: "pointer",
                                      color: index === 0 ? "green" : "red",
                                    }}
                                    title={
                                      index === 0
                                        ? "Add Education"
                                        : "Remove Education"
                                    }
                                    onClick={
                                      index === 0
                                        ? addEducationField
                                        : () => removeEducationField(index)
                                    }
                                  >
                                    {index === 0 ? (
                                      <PlusSquare />
                                    ) : (
                                      <MinusSquare />
                                    )}
                                  </span>
                                </div>
                              </Col>
                            </Row>
                          </div>
                        );
                      })}
                    </Col>
                  </Row>
                  <Row>
                    <Col md="8 mb-3">
                      <Label>Qualification</Label>
                      {formState.qualification.map((field, index) => (
                        <Fragment key={index}>
                          <div className="d-flex align-items-center mb-2">
                            <Input
                              // className={`form-control${
                              //   formErrors.educationQualification[index]
                              //     ? " is-invalid"
                              //     : ""
                              // }`}
                              className="form-control"
                              type="text"
                              placeholder={
                                "Enter Qualification " + Number(index + 1)
                              }
                              name={`qualification${index}`}
                              value={field}
                              onChange={(e) =>
                                handleArrayChange(
                                  "qualification",
                                  index,
                                  e.target.value
                                )
                              }
                              invalid={!!formErrors.qualification[index]}
                            />
                            &nbsp;&nbsp;
                            <span
                              style={{
                                cursor: "pointer",
                                color: index === 0 ? "green" : "red",
                              }}
                              onClick={
                                index === 0
                                  ? () => {
                                    addArrayField("qualification");
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      qualification: [
                                        ...(prev.qualification || []),
                                        "",
                                      ],
                                    }));
                                  }
                                  : () => {
                                    removeArrayField("qualification", index);
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      qualification: (
                                        prev.qualification || []
                                      ).filter((_, i) => i !== index),
                                    }));
                                  }
                              }
                            >
                              {index === 0 ? <PlusSquare /> : <MinusSquare />}
                            </span>
                          </div>
                          {/* <ValidationAlert
                            error={formErrors.qualification[index]}
                          /> */}
                        </Fragment>
                      ))}
                    </Col>
                  </Row>
                  <Row>
                    <Col md="12 mb-3">
                      <Label className="form-label">Experience</Label>
                      {formState.experienceDescription?.map((field, index) => {
                        const rowKey =
                          experienceKeys[index] || `exp-fallback-${index}`;
                        const expItem = normalizeExperienceItem(field);
                        const toYearOptions = expItem.fromYear
                          ? YEAR_OPTIONS.filter(
                              (year) => Number(year) >= Number(expItem.fromYear)
                            )
                          : YEAR_OPTIONS;

                        return (
                          <div
                            key={rowKey}
                            className="border rounded-3 p-3 mb-2 bg-light"
                          >
                            <Row className="g-2 align-items-start">
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="10">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col
                                md="1"
                                sm="2"
                                className="d-flex flex-column align-items-md-center"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center justify-content-md-center"
                                  style={{ height: "38px" }}
                                >
                                  <span
                                    style={{
                                      cursor: "pointer",
                                      color: index === 0 ? "green" : "red",
                                    }}
                                    title={
                                      index === 0
                                        ? "Add Experience"
                                        : "Remove Experience"
                                    }
                                    onClick={
                                      index === 0
                                        ? addExperienceField
                                        : () => removeExperienceField(index)
                                    }
                                  >
                                    {index === 0 ? (
                                      <PlusSquare />
                                    ) : (
                                      <MinusSquare />
                                    )}
                                  </span>
                                </div>
                              </Col>
                              <Col md="4" sm="6">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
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
                              <Col md="4" sm="6">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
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
                              <Col
                                md="3"
                                sm="12"
                                className="d-flex flex-column"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center gap-2"
                                  style={{ minHeight: "38px" }}
                                >
                                  <input
                                    type="checkbox"
                                    id={`experienceIsCurrent${index}`}
                                    name={`experienceIsCurrent${index}`}
                                    checked={Boolean(expItem.isCurrent)}
                                    onChange={(e) =>
                                      handleExperienceChange(
                                        index,
                                        "isCurrent",
                                        e.target.checked
                                      )
                                    }
                                    style={{
                                      width: "16px",
                                      height: "16px",
                                      cursor: "pointer",
                                      flexShrink: 0,
                                      accentColor: "var(--theme-default, #7366ff)",
                                    }}
                                  />
                                  <Label
                                    className="small text-black mb-0 text-nowrap"
                                    for={`experienceIsCurrent${index}`}
                                    style={{ cursor: "pointer" }}
                                  >
                                    Currently Working
                                  </Label>
                                </div>
                              </Col>
                            </Row>
                          </div>
                        );
                      })}
                    </Col>
                    <Col md="12 mb-3">
                      <Label className="form-label">
                        Awards & Achievements
                      </Label>
                      {formState.awardsAndAchievements.map((field, index) => {
                        const rowKey =
                          awardKeys[index] || `award-fallback-${index}`;
                        const awardItem = normalizeAwardItem(field);

                        return (
                          <div
                            key={rowKey}
                            className="border rounded-3 p-3 mb-2 bg-light"
                          >
                            <Row className="g-2 align-items-start">
                              <Col md="3" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="2" sm="10">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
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
                              <Col
                                md="1"
                                sm="2"
                                className="d-flex flex-column align-items-md-center"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center justify-content-md-center"
                                  style={{ height: "38px" }}
                                >
                                  <span
                                    style={{
                                      cursor: "pointer",
                                      color: index === 0 ? "green" : "red",
                                    }}
                                    title={
                                      index === 0
                                        ? "Add Award"
                                        : "Remove Award"
                                    }
                                    onClick={
                                      index === 0
                                        ? addAwardField
                                        : () => removeAwardField(index)
                                    }
                                  >
                                    {index === 0 ? (
                                      <PlusSquare />
                                    ) : (
                                      <MinusSquare />
                                    )}
                                  </span>
                                </div>
                              </Col>
                            </Row>
                          </div>
                        );
                      })}
                    </Col>
                    <Col md="12 mb-3">
                      <Label className="form-label">
                        Research & Publications
                      </Label>
                      {formState.researchAndPublications?.map((field, index) => {
                        const rowKey =
                          researchKeys[index] || `research-fallback-${index}`;
                        const researchItem = normalizeResearchItem(field);

                        return (
                          <div
                            key={rowKey}
                            className="border rounded-3 p-3 mb-2 bg-light"
                          >
                            <Row className="g-2 align-items-start">
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="3" sm="10">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col
                                md="1"
                                sm="2"
                                className="d-flex flex-column align-items-md-center"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center justify-content-md-center"
                                  style={{ height: "38px" }}
                                >
                                  <span
                                    style={{
                                      cursor: "pointer",
                                      color: index === 0 ? "green" : "red",
                                    }}
                                    title={
                                      index === 0
                                        ? "Add Research & Publication"
                                        : "Remove Research & Publication"
                                    }
                                    onClick={
                                      index === 0
                                        ? addResearchField
                                        : () => removeResearchField(index)
                                    }
                                  >
                                    {index === 0 ? (
                                      <PlusSquare />
                                    ) : (
                                      <MinusSquare />
                                    )}
                                  </span>
                                </div>
                              </Col>
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
                                  for={`researchDescription${index}`}
                                >
                                  Description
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.files?.[0] || null
                                    )
                                  }
                                />
                                {renderFileStatus(researchItem.image, () =>
                                  clearResearchFile(index, rowKey)
                                )}
                              </Col>
                              <Col
                                md="3"
                                sm="12"
                                className="d-flex flex-column"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center gap-2"
                                  style={{ minHeight: "38px" }}
                                >
                                  <input
                                    type="checkbox"
                                    id={`researchShowOnUI${index}`}
                                    name={`researchShowOnUI${index}`}
                                    checked={Boolean(researchItem.showOnUI)}
                                    onChange={(e) =>
                                      handleResearchChange(
                                        index,
                                        "showOnUI",
                                        e.target.checked
                                      )
                                    }
                                    style={{
                                      width: "16px",
                                      height: "16px",
                                      cursor: "pointer",
                                      flexShrink: 0,
                                      accentColor:
                                        "var(--theme-default, #7366ff)",
                                    }}
                                  />
                                  <Label
                                    className="small text-black mb-0 text-nowrap"
                                    for={`researchShowOnUI${index}`}
                                    style={{ cursor: "pointer" }}
                                  >
                                    Show on UI
                                  </Label>
                                </div>
                              </Col>
                            </Row>
                          </div>
                        );
                      })}
                    </Col>
                    <Col md="12 mb-3">
                      <Label className="form-label">
                        Professional Memberships
                      </Label>
                      {formState.professionalMemberships.map((field, index) => {
                        const rowKey =
                          membershipKeys[index] ||
                          `membership-fallback-${index}`;
                        const membershipItem = normalizeMembershipItem(field);

                        return (
                          <div
                            key={rowKey}
                            className="border rounded-3 p-3 mb-2 bg-light"
                          >
                            <Row className="g-2 align-items-start">
                              <Col md="4" sm="12">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col md="7" sm="10">
                                <Label
                                  className="form-label small mb-1 text-black"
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
                                      e.target.value
                                    )
                                  }
                                />
                              </Col>
                              <Col
                                md="1"
                                sm="2"
                                className="d-flex flex-column align-items-md-center"
                              >
                                <Label className="form-label small mb-1 d-none d-md-block">
                                  &nbsp;
                                </Label>
                                <div
                                  className="d-flex align-items-center justify-content-md-center"
                                  style={{ height: "38px" }}
                                >
                                  <span
                                    style={{
                                      cursor: "pointer",
                                      color: index === 0 ? "green" : "red",
                                    }}
                                    title={
                                      index === 0
                                        ? "Add Membership"
                                        : "Remove Membership"
                                    }
                                    onClick={
                                      index === 0
                                        ? addMembershipField
                                        : () => removeMembershipField(index)
                                    }
                                  >
                                    {index === 0 ? (
                                      <PlusSquare />
                                    ) : (
                                      <MinusSquare />
                                    )}
                                  </span>
                                </div>
                              </Col>
                            </Row>
                          </div>
                        );
                      })}
                    </Col>
                    <Col md="8 mb-3">
                      <Label className="form-label" for="opTimings">
                        OP Timings
                      </Label>
                      {formState.opTimings.map((field, index) => (
                        <Fragment key={index}>
                          <div className="d-flex align-items-center mb-2">
                            <Input
                              // className={`form-control${
                              //   formErrors.opTimings[index] ? " is-invalid" : ""
                              // }`}
                              className="form-control"
                              type="text"
                              placeholder={
                                "Enter OP Timing " +
                                Number(index + 1) +
                                " (e.g., 9 AM - 5 PM)"
                              }
                              value={formState.opTimings[index]}
                              name={`opTimings${index}`}
                              onChange={(e) =>
                                handleArrayChange(
                                  "opTimings",
                                  index,
                                  e.target.value
                                )
                              }
                              invalid={!!formErrors.opTimings[index]}
                            />
                            &nbsp;&nbsp;
                            <span
                              style={{
                                cursor: "pointer",
                                color: index === 0 ? "green" : "red",
                              }}
                              onClick={
                                index === 0
                                  ? () => {
                                    addArrayField("opTimings");
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      opTimings: [
                                        ...(prev.opTimings || []),
                                        "",
                                      ],
                                    }));
                                  }
                                  : () => {
                                    removeArrayField("opTimings", index);
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      opTimings: (
                                        prev.opTimings || []
                                      ).filter((_, i) => i !== index),
                                    }));
                                  }
                              }
                            >
                              {index === 0 ? <PlusSquare /> : <MinusSquare />}
                            </span>
                          </div>
                          {/* <ValidationAlert
                            error={formErrors.opTimings[index]}
                          /> */}
                        </Fragment>
                      ))}
                    </Col>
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
                      <Col md="4 mb-3">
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
                                      formState.profilePicture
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
