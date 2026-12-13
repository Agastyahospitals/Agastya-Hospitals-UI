import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchTreatments } from "../slices/treatmentSlice";
import { Link } from "react-router-dom";
import { setBreadcrumb } from "../slices/breadcrumbSlice";
import SEO from "../components/SEO";

const stripHtml = (html) => {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
};

const getTreatmentSlug = (item) =>
  item?.slug ||
  (item?.treatmentName || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

const Treatments = () => {
  const dispatch = useDispatch();
  const { treatments, loading: isLoading } = useSelector(
    (state) => state.treatments
  );

  const hasFetched = useRef(false);
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    dispatch(fetchTreatments());
  }, [dispatch]);

  const rawTreatments = Array.isArray(treatments?.data)
    ? treatments.data
    : Array.isArray(treatments?.data?.data)
      ? treatments.data.data
      : [];

  const sortedData = [...rawTreatments]
    .filter((item) => item?.isActive !== false && item?.showOnUI !== false)
    .sort((a, b) =>
      (a.treatmentName || "").localeCompare(b.treatmentName || "")
    );

  return (
    <div>
      <SEO
        title="Treatments - Best Super Specialty Hospital in LB Nagar, Hyderabad"
        description="Explore advanced medical and surgical treatments at Agastya Hospitals, LB Nagar, Hyderabad. Personalized, evidence-based care across specialties."
        canonical="/treatments"
      />
      <div className="container py-5">
        {isLoading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              style={{ width: "3rem", height: "3rem" }}
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading treatments...</p>
          </div>
        ) : (
          <div className="row">
            <div className="col-lg-12 text-center mb-12">
              <h2 className="main-title-center">
                Advanced Treatments &amp; Procedures at Agastya Hospitals
              </h2>
            </div>

            <div className="col-lg-12">
              <p className="mb-3">
                Agastya Hospitals in LB Nagar, Hyderabad offers comprehensive,
                evidence-based treatments and minimally invasive procedures
                across multiple super specialties under one roof.
              </p>
              <p className="mb-5">
                Our experienced specialists combine modern diagnostics, advanced
                surgical infrastructure, and personalized rehabilitation plans
                to support safe recovery and lasting clinical outcomes.
              </p>
            </div>

            {sortedData.length > 0 ? (
              sortedData.map((treatment) => {
                const slug = getTreatmentSlug(treatment);
                const descText =
                  treatment.shortDescription || stripHtml(treatment.description);
                const imgSrc =
                  treatment.icon ||
                  treatment.image ||
                  (Array.isArray(treatment.banner) && treatment.banner[0]) ||
                  "";

                return (
                  <div
                    key={treatment._id || treatment.treatmentID || slug}
                    className="col-lg-3 col-md-6 mb-4 d-flex"
                  >
                    <div
                      className="specialtypage-card w-100 mb-0"
                      style={{ display: "flex", flexDirection: "column" }}
                    >
                      <div className="mb-3">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={treatment.treatmentName}
                            className="specialtypage-icon"
                            style={{
                              width: 50,
                              height: 50,
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <svg
                            className="bd-placeholder-img rounded-circle"
                            width="50"
                            height="50"
                            xmlns="http://www.w3.org/2000/svg"
                            role="img"
                            aria-label="Treatment icon"
                            preserveAspectRatio="xMidYMid slice"
                            focusable="false"
                          >
                            <rect
                              width="100%"
                              height="100%"
                              fill="#e3e6ea"
                            ></rect>
                            <text
                              x="50%"
                              y="55%"
                              textAnchor="middle"
                              fill="#adb5bd"
                              fontSize="18"
                            >
                              <tspan>:)</tspan>
                            </text>
                          </svg>
                        )}
                      </div>
                      <h5 className="specialtypage-name">
                        {treatment.treatmentName}
                      </h5>
                      <p
                        className="specialtypage-desc line-clamp-3 leading-snug"
                        style={{ minHeight: 58 }}
                      >
                        {descText}
                      </p>

                      <div className="specialtypage-btn mt-auto mb-0 pt-2">
                        <Link
                          className="f-12 text-primary cursor-pointer"
                          to={`/treatment/${slug}`}
                          onClick={() => {
                            dispatch(
                              setBreadcrumb(["Home", treatment.treatmentName])
                            );
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Know more
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-muted py-5">
                No Treatments available...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Treatments;
