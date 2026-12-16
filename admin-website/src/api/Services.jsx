import axios from "axios";
import {
  LOGIN_URL,
  REGISTER_URL,
  VERIFY_MOBILE_RESET_URL,
  DOCTORS_API,
  USER_ROLES_API,
  USERS_API,
  MODULES_API,
  DEPARTMENTS_API,
  SPECIALITIES_API_DROPDOWN,
  SPECIALITIES_API,
  SPECIALITY_BY_ID_API,
  APPOINTMENTS_API,
  PATIENTS_API,
  HEALTH_PACKAGES_API,
  UpdatePassword_URL,
  SMS_API,
  TREATMENTS_API,
  FAQS_API
} from "./index";

// Add request interceptor to include auth token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("userDetails");
      localStorage.removeItem("login");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const fetchDataGet = async (url) => {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    // Handle error as needed
    throw error;
  }
};

export const fetchDataPost = async (url, data, options = {}) => {
  try {
    const response = await axios.post(url, data, options);
    return response.data;
  } catch (error) {
    // Handle error as needed
    throw error;
  }
};

export const fetchDataPut = async (url, data, options = {}) => {
  try {
    const response = await axios.put(url, data, options);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Auth - Update Password
export const updatePassword = async ({ currentPassword, newPassword, confirmPassword }) => {
  try {
    const response = await axios.put(
      `${UpdatePassword_URL}`,
      { currentPassword, newPassword, confirmPassword },
      {
        headers: {
          "Content-Type": "application/json",
          // Authorization header is injected by interceptor from localStorage token
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(LOGIN_URL, credentials, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Register new user
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(REGISTER_URL, userData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Verify Mobile for Password Reset
export const verifyMobileReset = async (mobile, countryCode) => {
  try {
    const response = await axios.post(VERIFY_MOBILE_RESET_URL, { mobile, countryCode }, {   
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Speciality CRUD API functions
export const fetchSpecialityById = async (id) => {
  try {
    const response = await axios.get(`${SPECIALITY_BY_ID_API}?specialityID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching speciality by ID:", error);
    throw error;
  }
};

export const createSpeciality = async (specialityData) => {
  try {
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(specialityData).forEach(key => {
      if (specialityData[key] !== null && specialityData[key] !== undefined) {
        if (key === 'icon' && specialityData[key] instanceof File) {
          formData.append(key, specialityData[key]);
        } else if (key === 'banner' && specialityData[key] instanceof File) {
          formData.append(key, specialityData[key]);
        } else if (Array.isArray(specialityData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(specialityData[key]));
        } else {
          formData.append(key, specialityData[key]);
        }
      }
    });

    const response = await axios.post(SPECIALITIES_API, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating speciality:", error);
    throw error;
  }
};

export const updateSpeciality = async (id, specialityData) => {
  try {
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(specialityData).forEach(key => {
      if (specialityData[key] !== null && specialityData[key] !== undefined) {
        if (key === 'icon' && specialityData[key] instanceof File) {
          formData.append(key, specialityData[key]);
        } else if (key === 'banner' && specialityData[key] instanceof File) {
          formData.append(key, specialityData[key]);
        } else if (Array.isArray(specialityData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(specialityData[key]));
        } else {
          formData.append(key, specialityData[key]);
        }
      }
    });

    const response = await axios.put(
      `${SPECIALITY_BY_ID_API}?specialityID=${id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating speciality:", error);
    throw error;
  }
};

export const deleteSpeciality = async (id) => {
  try {
    const response = await axios.delete(`${SPECIALITY_BY_ID_API}?specialityID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting speciality:", error);
    throw error;
  }
};

// Doctor-specific API functions
export const fetchDoctorById = async (id) => {
  try {
    const response = await axios.get(`${DOCTORS_API}/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createDoctor = async (doctorData) => {
  try {
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(doctorData).forEach(key => {
      if (doctorData[key] !== null && doctorData[key] !== undefined) {
        if (key === 'profilePicture' && doctorData[key] instanceof File) {
          formData.append(key, doctorData[key]);
        } else if (Array.isArray(doctorData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(doctorData[key]));
        } else {
          formData.append(key, doctorData[key]);
        }
      }
    });

    const response = await axios.post(DOCTORS_API, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateDoctor = async (id, doctorData) => {
  try {
    console.log("doctordataend", doctorData);
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(doctorData).forEach(key => {
      if (doctorData[key] !== null && doctorData[key] !== undefined) {
        if (key === 'profilePicture' && doctorData[key] instanceof File) {
          formData.append(key, doctorData[key]);
        } else if (Array.isArray(doctorData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(doctorData[key]));
        } else {
          formData.append(key, doctorData[key]);
        }
      }
    });

    const response = await axios.put(
      `${DOCTORS_API}?doctorID=${id}`, // Use query param instead of path param
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("DOCTOR response  ", response);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteDoctor = async (id) => {
  try {
    const response = await axios.delete(`${DOCTORS_API}/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Login Types and Modules API functions
export const fetchLoginTypes = async () => {
  try {
    const response = await axios.get(USER_ROLES_API);
    return response.data;
  } catch (error) {
    console.error("Error fetching login types:", error);
  }
};

export const fetchModules = async () => {
  try {
    const response = await axios.get(MODULES_API);
    return response.data;
  } catch (error) {
    console.error("Error fetching modules:", error);
  }
};

// User Roles CRUD API functions
export const fetchUserRoleById = async (id) => {
  try {
    const response = await axios.get(`${USERS_API}/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching user role by ID:", error);
    throw error;
  }
};

export const createUserRole = async (userRoleData) => {
  try {
    const response = await axios.post(USERS_API, userRoleData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating user role:", error);
    throw error;
  }
};

export const updateUserRole = async (id, userRoleData) => {
  try {
    console.log("updateUserRequest", userRoleData);
    const response = await axios.put(
      `${USERS_API}?userID=${id}`, // Use query param instead of path param
      userRoleData
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteUserRole = async (id) => {
  try {
    const response = await axios.delete(`${USER_ROLES_API}?roleID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting user role:", error);
    throw error;
  }
};

export const deleteUser = async (id) => {
  try {
    const response = await axios.delete(`${USERS_API}?userID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};

// Department and Speciality API functions
export const fetchDepartments = async () => {
  try {
    const response = await axios.get(DEPARTMENTS_API);
    return response.data;
  } catch (error) {
    console.error("Error fetching departments:", error);
    throw error;
  }
};

export const fetchSpecialities = async () => {
  try {
    const response = await axios.get(SPECIALITIES_API_DROPDOWN);
    return response.data;
  } catch (error) {
    console.error("Error fetching specialities:", error);
    throw error;
  }
};

export const fetchTreatmentList = async () => {
  try {
    const response = await axios.get(`${TREATMENTS_API}/treatmentList`);
    return response.data;
  } catch (error) {
    console.error("Error fetching treatment list:", error);
    throw error;
  }
};

export const appointmentsCount = async (date) => {
  const response = await axios.get(APPOINTMENTS_API);
  return {
    totalAppointments: response.data.count,
    cancelledAppointments: response.data.appointments.filter(
      (appointment) => appointment.status === "cancelled"
    ).length,
  };
};

// Medical Records Upload API function
export const uploadMedicalRecords = async (patientID, files) => {
  try {
    const formData = new FormData();
    
    // Append all files to FormData
    files.forEach((file) => {
      formData.append('medicalRecords', file);
    });

    const response = await axios.put(
      `${PATIENTS_API}?patientID=${patientID}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error uploading medical records:", error);
    throw error;
  }
};

export const deleteHealthPackage = async (id) => {
  try {
    const response = await axios.delete(`${HEALTH_PACKAGES_API}?packageID=${id}`);
    return response.data.message;
  } catch (error) {
    console.error("Error deleting user role:", error);
    throw error;
  }
};

export const createHealthPackage = async (packageData) => {
  try {
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(packageData).forEach(key => {
      if (packageData[key] !== null && packageData[key] !== undefined) {
        if (key === 'image' && packageData[key] instanceof File) {
          formData.append(key, packageData[key]);
        } else if (Array.isArray(packageData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(packageData[key]));
        } else {
          formData.append(key, packageData[key]);
        }
      }
    });

    const response = await axios.post(HEALTH_PACKAGES_API, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating health package:", error);
    throw error;
  }
};

export const updateHealthPackage = async (id, packageData) => {
  try {
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(packageData).forEach(key => {
      if (packageData[key] !== null && packageData[key] !== undefined) {
        if (key === 'image' && packageData[key] instanceof File) {
          formData.append(key, packageData[key]);
        } else if (Array.isArray(packageData[key])) {
          // Convert arrays to JSON strings
          formData.append(key, JSON.stringify(packageData[key]));
        } else {
          formData.append(key, packageData[key]);
        }
      }
    });

    const response = await axios.put(
      `${HEALTH_PACKAGES_API}?packageID=${id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating health package:", error);
    throw error;
  }
};

export const fetchHealthPackageById = async (id) => {
  try {
    const response = await axios.get(`${HEALTH_PACKAGES_API}?packageID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching health package by ID:", error);
    throw error;
  }
};

// Patient CRUD API functions
export const createPatient = async (patientData) => {
  try {
    const formData = new FormData();
    Object.keys(patientData).forEach(key => {
      if (patientData[key] !== null && patientData[key] !== undefined) {
        if (Array.isArray(patientData[key])) {
          formData.append(key, JSON.stringify(patientData[key]));
        } else {
          formData.append(key, patientData[key]);
        }
      }
    });
    const response = await axios.post(PATIENTS_API, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating patient:", error);
    throw error;
  }
};

export const updatePatient = async (id, patientData) => {
  try {
    const response = await axios.put(
      `${PATIENTS_API}?patientID=${id}`,
      patientData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating patient:", error);
    throw error;
  }
};

export const deletePatient = async (id) => {
  try {
    const response = await axios.delete(`${PATIENTS_API}?patientID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting patient:", error);
    throw error;
  }
};

export const fetchPatientById = async (id) => {
  try {
    const response = await axios.get(`${PATIENTS_API}?patientID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching patient by ID:", error);
    throw error;
  }
};

// Send SMS for various events
export const sendSMS = async (eventType, mobileNumber, additionalParam1 = null, additionalParam2 = null) => {
  try {
    const payload = {
      eventType,
      mobileNumber,
    };
    
    // Add optional parameters based on event type
    if(eventType === 'USER_REGISTERED') {
      if (additionalParam1) payload.name = additionalParam1;
    }
    else if (eventType === 'APPOINTMENT_BOOKED') {
      if (additionalParam1) payload.date = additionalParam1;
      if (additionalParam2) payload.time = additionalParam2;
    } else if (eventType === 'REPORT_READY') {
      if (additionalParam1) payload.reportName = additionalParam1;
      if (additionalParam2) payload.downloadUrl = additionalParam2;
    }else if (eventType === 'OTP_RESET') {
      if (additionalParam1) payload.otp = additionalParam1;
    }
    
    const response = await axios.post(SMS_API, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error sending SMS:", error);
    throw error;
  }
};

// Treatments API functions
export const createTreatment = async (treatmentData) => {
  try {
    const response = await axios.post(TREATMENTS_API, treatmentData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating treatment:", error);
    throw error;
  }
};

export const updateTreatment = async (id, treatmentData) => {
  try {
    const response = await axios.put(
      `${TREATMENTS_API}?treatmentID=${id}`,
      treatmentData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating treatment:", error);
    throw error;
  }
};

export const deleteTreatment = async (id) => {
  try {
    const response = await axios.delete(`${TREATMENTS_API}?treatmentID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting treatment:", error);
    throw error;
  }
};

// FAQs API functions
export const createFaq = async (faqData) => {
  try {
    const response = await axios.post(FAQS_API, faqData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error creating FAQ:", error);
    throw error;
  }
};

export const updateFaq = async (id, faqData) => {
  try {
    const response = await axios.put(
      `${FAQS_API}?faqID=${id}`,
      faqData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating FAQ:", error);
    throw error;
  }
};

export const deleteFaq = async (id) => {
  try {
    const response = await axios.delete(`${FAQS_API}?faqID=${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting FAQ:", error);
    throw error;
  }
};