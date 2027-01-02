import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setBreadcrumb } from "../slices/breadcrumbSlice";

const homeInsurancePartners = [
  { name: "Tata AIG General Insurance", logo: "tata-aig.png" },
  { name: "SBI General Insurance", logo: "sbi-general.png" },
  { name: "Star Health Insurance", logo: "star-health.png" },
  { name: "ICICI Lombard General Insurance", logo: "icici-lombard.png" },
  { name: "HDFC ERGO General Insurance", logo: "hdfc-ergo.png" },
];

const InsurancePartnersSection = () => {
  const dispatch = useDispatch();

  return (
    <section className="InsurancePartners-Home">
      <div className="container">
        <div className="row">
          <div className="col-lg-12 text-center mb-12">
            <h2 className="main-title-center">Insurance Partners</h2>
          </div>

          <div className="insurance-logo-grid">
            {homeInsurancePartners.map((partner) => (
              <div className="insurance-logo-card" key={partner.name}>
                <img
                  src={`/images/partners/${partner.logo}`}
                  alt={partner.name}
                  title={partner.name}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12 text-center mt-5">
            <Link
              to="/insurance-partners"
              onClick={() => {
                window.scrollTo(0, 0);
                dispatch(setBreadcrumb(["Home", "Insurance Partners"]));
              }}
              className="rounded-5 btn-primary inline-block no-underline"
              aria-label="View all insurance partners"
            >
              View All
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InsurancePartnersSection;