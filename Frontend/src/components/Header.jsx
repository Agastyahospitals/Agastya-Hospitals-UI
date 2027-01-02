import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { setBreadcrumb } from "../slices/breadcrumbSlice";
import { fetchSpecialties } from "../slices/specialtySlice";
import { fetchTreatments } from "../slices/treatmentSlice";
import { useEffect, useRef } from "react";
import SideMenu from "./common/SideMenu";

import React, { useState } from "react";

const Header = () => {
  // Add these two states
  const [isSticky, setIsSticky] = useState(false);
  const [hideTop, setHideTop] = useState(false);

  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      // Desktop only
      if (window.innerWidth <= 991) {
        setIsSticky(false);
        setHideTop(false);
        return;
      }

      if (window.scrollY > 80) {
        setHideTop(true);
        setIsSticky(true);
      } else {
        setHideTop(false);
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { specialties, loading: isLoading } = useSelector(
    (state) => state.specialties,
  );
  const { treatments } = useSelector((state) => state.treatments);

  useEffect(() => {
    if (!specialties?.data?.length) {
      dispatch(fetchSpecialties());
    }
    if (!treatments?.data?.length) {
      dispatch(fetchTreatments());
    }
  }, [dispatch]);

  const sortedData = Array.isArray(specialties?.data)
    ? [...specialties?.data].map((item) => {
        return {
          path: item.specialityName
            .toLowerCase()
            .replace(/&/g, "and")
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-"),
          label: item.specialityName,
          id: item.specialityID,
          isNavigationDisplay: item.isNavigationDisplay,
        };
      })
    : [];

  const rawTreatments = Array.isArray(treatments?.data)
    ? treatments.data
    : Array.isArray(treatments?.data?.data)
      ? treatments.data.data
      : [];

  const sortedTreatments = rawTreatments
    .filter((item) => item?.isActive !== false && item?.showOnUI !== false)
    .map((item) => ({
      path:
        item.slug ||
        (item.treatmentName || "")
          .toLowerCase()
          .replace(/&/g, "and")
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-"),
      label: item.treatmentName,
      id: item.treatmentID,
      showLinkOnUI: item.showOnNav,
    }))
    .filter((item) => item.path && item.label);
  const { pathname } = useLocation();
  console.log("PATHNAME::: ", pathname);

  const trail = useSelector((state) => state.breadcrumb.trail) || [];
  const title = useSelector((state) => state.breadcrumb.title) || "";

  // Navigation items
  const navItems = [
    { path: "/", label: "Home" },
    { path: "/about", label: "About Us" },
    { path: "/specialties", label: "Specialties" },
    // { path: "/treatments", label: "Treatments" },
    { path: "/find-doctor", label: "Find a Doctor" },
    { path: "/international-patient", label: "International Patients" },
    { path: "/health-packages", label: "Health Packages" },
    { path: "/blog", label: "Blog" },
    { path: "/contact-us", label: "Contact Us" },
    //{ path: "/careers", label: "Careers" },
  ];

  const nonHeaderPaths = [
    { path: "/patient", label: "Patient Services" },
    { path: "/book-appointment", label: "Book Appointment" },
    { path: "/patient-care", label: "Patient Care" },
    { path: "/news-and-updates", label: "News & Updates" },
    { path: "/contact-us", label: "Contact Us" },
    { path: "/privacy-policy", label: "Privacy Policy" },
    { path: "/terms-and-conditions", label: "Terms & Conditions" },
    { path: "/free-second-opinion", label: "Get Expert Second Opinion" },
    { path: "/medical-reports", label: "Medical Reports" },
    { path: `/doctor/`, label: "Doctor Profile" },
    { path: "/leadership-team", label: "Leadership Team" },
    { path: "/insurance-partners", label: "Insurance Partners" },
    { path: "/achievements", label: "Achievements" },
    { path: "/awards-recognition", label: "Awards & Recognition" },
    { path: "/gallery", label: "Gallery" },
    { path: "/blog/", label: "Blog Details" },
    { path: "/specialty/", label: "Specialty Details" },
    { path: "/treatment/", label: "Treatment Details" },
  ];

  const aboutDropdown = [
    { path: "/leadership-team", label: "Leadership Team" },
    { path: "/achievements", label: "Achievements" },
    { path: "/awards-recognition", label: "Awards & Recognition" },
    { path: "/gallery", label: "Gallery" },
  ];

  const specialtiesDropdown = sortedData.length > 0 ? sortedData : [];
  const treatmentsDropdown = sortedTreatments.filter(
    (item) => item.showLinkOnUI !== false,
  );
  const dropdownItems = {
    "About Us": aboutDropdown,
    Specialties: specialtiesDropdown,
    Treatments: treatmentsDropdown,
  };

  const allNavItems = [
    ...navItems,
    ...nonHeaderPaths,
    ...aboutDropdown,
    ...sortedData,
    ...sortedTreatments,
  ];

  // Derive page title from pathname
  const currentPage =
    allNavItems.find((item) => item.path === pathname)?.label ||
    sortedTreatments.find(
      (item) =>
        `/treatment/${item.path}` === pathname ||
        `/treatments/${item.path}` === pathname,
    )?.label ||
    (pathname.startsWith("/doctor/") || pathname.startsWith("/doctors/")
      ? "Doctor Profile"
      : "") ||
    (pathname.startsWith("/specialty/") || pathname.startsWith("/specialties/")
      ? "Specialty Details"
      : "") ||
    (pathname.startsWith("/treatment/") || pathname.startsWith("/treatments/")
      ? "Treatment Details"
      : "") ||
    (pathname.startsWith("/blog/") || pathname.startsWith("/blogs/")
      ? title || "Blog"
      : "");

  console.log("CURRENT PAGE::: ", currentPage);

  useEffect(() => {
    // Reset breadcrumb to Home if on root, or set based on pathname
    if (pathname === "/") {
      dispatch(setBreadcrumb(["Home"]));
    } else {
      // Find label for current path
      const allNavItems = [
        ...navItems,
        ...nonHeaderPaths,
        ...aboutDropdown,
        ...sortedData,
        ...sortedTreatments,
      ];
      let label = "";

      // exact match first
      const match = allNavItems.find((item) => item.path === pathname);
      if (match) {
        label = match.label;
      }

      // dynamic doctor profile route
      else if (pathname.startsWith("/doctor/")) {
        label = "Doctor Profile";
      } else if (pathname.startsWith("/specialty/")) {
        label = "Specialty Details";
      } else if (
        pathname.startsWith("/treatment/") ||
        pathname.startsWith("/treatments/")
      ) {
        const slugPart = pathname.split("/")[2] || "";
        const matchedTreatment = sortedTreatments.find(
          (item) => item.path === slugPart,
        );
        // Let TreatmentDetails set the fetched treatment name when not yet in store
        label = matchedTreatment?.label || "";
      } else if (pathname.startsWith("/blog/")) {
        // Don't set breadcrumb here — BlogDetails component will set it
        // with the actual blog title after fetching data
        label = "";
      }

      if (label) {
        dispatch(setBreadcrumb(["Home", label]));
      }
      // const current = allNavItems.find(
      //   (item) => item.path === location.pathname
      // );
      // if (current) {
      //   dispatch(setBreadcrumb(["Home", current.label]));
      // }
    }
  }, [pathname]);

  return (
    <header className="bg-white shadow-sm">
      {/* Top Bar */}
      <div className={`top-main-navigation ${hideTop ? "hide" : ""}`}>
        <div className="py-2 top-main-navigation">
          <div className="container d-flex justify-between items-center top-infonavigation">
            <div className="d-flex items-center space-x-4">
              <span className="appointment-details">
                <span>24x7 Appointment Helpline - </span>
                040 65 108 108, &nbsp;+91 9459 108 108
              </span>
            </div>
            <div className="d-flex items-center space-x-4 mobile-topbooking-nav">
              <Link
                // to="/patient"
                className="patientlogin"
                // onClick={() => {
                //   dispatch(setBreadcrumb(["Home", "Patient Login"]));
                //   window.scrollTo({ top: 0, behavior: "smooth" });
                // }}
                to="#"
                onClick={(e) => {
                  e.preventDefault();
                  dispatch(setBreadcrumb(["Home"]));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  window.open(
                    "https://dashboard.agastyahospitals.com",
                    "_blank",
                  );
                }}
              >
                <img src="https://res.cloudinary.com/sdk28cdn/image/upload/v1758392814/agastya/patient-login.svg" />
                Patient Login
              </Link>
              <button
                className="bookappointment d-flex items-center space-x-1"
                onClick={() => {
                  dispatch(setBreadcrumb(["Home", "Book Appointment"]));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  navigate("/book-appointment");
                }}
              >
                <i className="lni lni-calendar-days icon"></i>
                <span>Book Appointment</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className={`main-navigation ${isSticky ? "sticky" : ""}`}>
        <nav
          className={`container-fluid mx-auto px-2 pb-3 main-navigation ${
            // currentPage && currentPage !== "Home"
            trail.some((nav) => nav !== "Home") ? "banner" : ""
          }`}
        >
          <div className="container d-flex justify-between items-center position-relative z-3">
            {/* Logo */}
            <div className="d-flex items-center">
              <Link
                to="/"
                className="text-2xl font-bold text-hospital-blue"
                onClick={() => {
                  dispatch(setBreadcrumb(["Home"]));
                }}
              >
                <img
                  className="site-logo"
                  src="https://res.cloudinary.com/sdk28cdn/image/upload/v1756301086/agastya/agastyahospitals-logo.svg"
                  alt="Agastya Hospitals"
                />
              </Link>
            </div>
            <SideMenu
              navItems={navItems}
              dropdownItems={dropdownItems}
              pathname={pathname}
            />

            {/* Navigation Links */}
            <div className="side_menu_responsive_desktop">
              <ul className="d-flex items-center space-x-5 xl:space-x-6">
                {navItems.map(({ path, label }) => (
                  <li
                    key={path}
                    className={`nav-item position-relative ${
                      label === "About Us" ||
                      label === "Specialties" ||
                      label === "Treatments"
                        ? "dropdown"
                        : ""
                    }`}
                  >
                    <Link
                      to={path}
                      className={`hover:text-blue-600 inline-flex align-items-center whitespace-nowrap ${
                        pathname === path ? "font-semibold text-blue-700" : ""
                      }`}
                      onClick={() => {
                        dispatch(setBreadcrumb(["Home", label]));
                      }}
                    >
                      <span>{label}</span>
                      {(label === "About Us" ||
                        label === "Specialties" ||
                        label === "Treatments") && (
                        <>
                          &nbsp;&nbsp;
                          <span>
                            <FaChevronDown className="text-muted" />
                          </span>
                        </>
                      )}
                    </Link>
                    {label === "About Us" && (
                      <ul className="dropdown-menu shadow">
                        {dropdownItems[label].map((item) => (
                          <li key={item.path}>
                            <Link
                              to={item.path}
                              className="dropdown-item"
                              onClick={() => {
                                dispatch(
                                  setBreadcrumb([
                                    "Home",
                                    "About Us",
                                    item.label,
                                  ]),
                                );
                              }}
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {label === "Specialties" && (
                      <div className="row m-0 specialties-list dropdown-menu shadow">
                        {dropdownItems[label].map((item) => {
                          return (
                            <>
                              {item.isNavigationDisplay && (
                                <div
                                  className="col-lg-6 col-md-6 col-sm-6 col-xs-12"
                                  key={item.path}
                                >
                                  <Link
                                    to={`/specialty/${item.path}`}
                                    className="dropdown-item"
                                    onClick={() => {
                                      dispatch(
                                        setBreadcrumb(["Home", item.label]),
                                      );
                                    }}
                                  >
                                    {item.label}
                                  </Link>
                                </div>
                              )}
                            </>
                          );
                        })}
                      </div>
                    )}
                    {label === "Treatments" && (
                      <div className="row m-0 specialties-list dropdown-menu shadow">
                        {dropdownItems[label].map((item) => (
                          <div
                            className="col-lg-6 col-md-6 col-sm-6 col-xs-12"
                            key={item.path}
                          >
                            <Link
                              to={`/treatment/${item.path}`}
                              className="dropdown-item"
                              onClick={() => {
                                dispatch(setBreadcrumb(["Home", item.label]));
                              }}
                            >
                              {item.label}
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Banner & Breadcrumb */}
          {currentPage !== "Home" && (
            <div className="container hideinnertitleonscroll">
              <div className="row">
                <div className="col-lg-12 col-md-12 col-sm-12 col-xs-12 text-center">
                  <h1 className="banner-title mt-5 mb-4">
                    {title || currentPage}
                  </h1>
                </div>
                <div className="col-lg-12 col-md-12 col-sm-12 col-xs-12 ">
                  <div className="breadcrumb">
                    {Array.isArray(trail) &&
                      trail.map((crumb, index) => (
                        <span key={index} className="flex items-center gap-2">
                          {index < trail.length - 1 ? (
                            <Link
                              to="/"
                              onClick={() => dispatch(setBreadcrumb(["Home"]))}
                            >
                              {crumb}
                            </Link>
                          ) : (
                            <span className="f-w-600">{crumb}</span>
                          )}
                          {index < trail.length - 1 && <span>/</span>}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
