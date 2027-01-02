import React from "react";
import SEO from "../components/SEO";
const InsurancePartnersJsonLd = {
"@context": "https://schema.org",
"@type": "MedicalOrganization",
"name": "Cashless Hospital in LB Nagar, Hyderabad - Agastya Hospitals",
"url": "https://agastyahospitals.com/insurance-partners/",
"description": "Looking for cashless treatment in LB Nagar? Agastya Hospitals offers insurance assistance and empanelment support for eligible patients. Contact us today.",
};

// Insurance partner logos
const insurancePartners = [
  { name: "ACKO General Insurance", logo: "acko.png" },
  { name: "Bajaj General Insurance", logo: "bajaj-general.png" },
  { name: "Galaxy Health Insurance", logo: "galaxy-health.png" },
  { name: "ICICI Lombard General Insurance", logo: "icici-lombard.png" },
  { name: "Star Health Insurance", logo: "star-health.png" },
  { name: "HDFC ERGO General Insurance", logo: "hdfc-ergo.png" },
  { name: "Tata AIG General Insurance", logo: "tata-aig.png" },
  { name: "SBI General Insurance", logo: "sbi-general.png" },
  { name: "United India Insurance", logo: "united-india.png" },
  { name: "The New India Assurance", logo: "new-india-assurance.png" },
  { name: "Oriental Insurance", logo: "oriental-insurance.png" },
  { name: "National Insurance", logo: "national-insurance-company.png" },
  { name: "IndusInd General Insurance", logo: "indusind.png" },
  { name: "Aditya Birla Health Insurance", logo: "aditya-birla-health.png" },
  { name: "Magma General Insurance", logo: "magma-hdi-general.png" },
  { name: "Zurich Kotak General Insurance", logo: "zurich-kotak.png" },
  { name: "Liberty General Insurance", logo: "liberty-general.png" },
  { name: "Zuno General Insurance", logo: "zuno-general-insurance.png" },
  { name: "Navi General Insurance", logo: "navi.png" },
  { name: "Universal Sompo General Insurance", logo: "universal-sompo.png" },
];


const InsurancePartners = () => {
return (
<div>
	<SEO
	title="Cashless Hospital in LB Nagar, Hyderabad | Agastya Hospitals"
	description="Looking for cashless treatment in LB Nagar? Agastya Hospitals offers insurance assistance and empanelment support for eligible patients. Contact us today."
	canonical="/leadership-team"
	jsonLd={InsurancePartnersJsonLd}
	/>
	<div className="container py-5">
		<div className="row">
			<div className="col-lg-12 text-left mb-12">
				<h2 className="main-title">Insurance Partners & Cashless Treatment at Agastya Hospitals</h2>
				<h4 className="booking-form-title">Access Quality Healthcare with Cashless Treatment Facilities </h4>
				<p className="mb-3">At Agastya Hospitals, LB Nagar, Hyderabad, we believe that access to quality healthcare should be convenient and hassle-free. To make medical care more accessible, we facilitate cashless treatment for eligible patients through our associated health insurance partners and approved government and corporate healthcare empanelments.</p>
				<p className="mb-3">Our insurance and empanelment support team assists patients with insurance verification, documentation, pre-authorisation and claim coordination, helping simplify the hospital admission and billing process.</p>
				<p className="mb-3">Whether you are covered under an individual health insurance policy, a family health plan, a corporate medical policy or an eligible government healthcare scheme, our team can help you understand the applicable benefits and treatment approval process.</p>
			</div>
		</div>
		<div className="row">
			<div className="col-lg-12 text-left mb-12">
				<h2 className="main-title">Our Health Insurance Partners</h2>
				<p>Agastya Hospitals' insurance partner list, as represented in the current hospital creative,
				includes: </p>
			</div>
			<div className="col-lg-12">
				<div className="insurance-logo-grid">
            {insurancePartners.map((partner) => (
              <div
                className="insurance-logo-card"
                key={partner.name}
              >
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
		</div>
		
		<div className="insurance-schemes pb-4">
			<div className="row g-3">

				<div className="col-lg-12 text-left">
					<h2 className="main-title">Government & Corporate Healthcare Empanelments </h2>
				</div>

				
				<div className="col-lg-6 col-md-6">
					<div className="scheme-card h-100">
						<div className="scheme-header">
							<h5>Government Schemes</h5>
						</div>
						<div className="scheme-body">
							<div className="scheme-items">
								<p className="scheme-item">CGHS</p>
								<p className="scheme-item">EHS </p>
								<p className="scheme-item">ESIC</p>
							</div>
						</div>
					</div>
				</div>
				<div className="col-lg-6 col-md-6">
					<div className="scheme-card h-100">
						<div className="scheme-header">
							<h5>Telangana Power Sector Organisations</h5>
						</div>
						<div className="scheme-body">
							<div className="scheme-items">
								<p className="scheme-item">TGTRANSCO</p>
								<p className="scheme-item">TGGENCO </p>
								<p className="scheme-item">TGSPDCL </p>
								<p className="scheme-item">TGNPDCL </p>
							</div>
						</div>
					</div>
				</div>

				<p className="f-14">Eligible employees, beneficiaries and dependants can contact our team to verify their healthcare benefits, applicable treatment packages and authorisation requirements. </p>
				
			</div>
		</div>



		<div className="row g-3 py-4">

			<div className="col-lg-12 text-left InsuranceHowitWorks">
					<h2 className="main-title">How Does Cashless Treatment Work?</h2>
					<ol>
						<li><b>Insurance Verification:</b> Share your health insurance card or policy details for network and eligibility verification. </li>
						<li><b>Medical Consultation:</b> Consult the appropriate doctor for clinical assessment and treatment recommendations. </li>
						<li><b>Documentation:</b> Submit the required identity proof, policy details, medical records and other supporting documents. </li>
						<li><b>Pre-Authorisation:</b> Our team coordinates with the insurer, TPA or relevant authority for approval, wherever required. </li>
						<li><b>Treatment & Billing:</b> Once approved, eligible treatment expenses are processed according to the applicable insurance or empanelment terms. </li>
						<li><b>Discharge:</b> The hospital coordinates the applicable settlement formalities. Non-covered expenses, if any, are payable by the patient.</li>
					</ol>
				</div>
		</div>



{/* Documents Required & Why Choose Agastya Hospitals */}
<div className="insurance-info-cards py-4">
  <div className="row g-4">

    {/* Documents Required */}
    <div className="col-lg-6 col-md-6">
      <div className="insurance-info-card h-100">
        <h3>Documents Required for Cashless Admission</h3>

        <p>
          Patients may be required to carry the following documents
          for a smooth insurance verification and admission process:
        </p>

        <ul>
          <li>Health insurance card</li>
          <li>Government-issued ID proof</li>
          <li>Employee ID (where applicable)</li>
          <li>Policy details</li>
          <li>Doctor's prescription</li>
          <li>Previous medical records</li>
          <li>Diagnostic reports</li>
          <li>Referral or authorisation documents, wherever required</li>
        </ul>
      </div>
    </div>

    {/* Why Choose Agastya */}
    <div className="col-lg-6 col-md-6">
      <div className="insurance-info-card h-100">
        <h3>Why Choose Agastya Hospitals?</h3>

        <p>
          With convenient access at LB Nagar, Hyderabad,
          Agastya Hospitals aims to simplify healthcare access
          through insurance assistance, government scheme
          coordination and patient-focused support.
        </p>

        <p>
          Our team helps patients understand applicable coverage
          and admission procedures so they can focus on their
          healthcare needs.
        </p>
      </div>
    </div>

  </div>
</div>





{/* Insurance Contact Section */}
<div className="insurance-contact-section">

  <div className="insurance-contact-main">

    <div className="row align-items-center g-4">

      {/* Left Content */}
      <div className="col-lg-7">
        <span className="insurance-contact-eyebrow">
          INSURANCE ASSISTANCE
        </span>

        <h2>
        Contact Our 
          <span> Insurance & Empanelment Desk</span>
        </h2>

        <p className="insurance-contact-description">
          Planning a hospital admission or treatment under your
          health insurance policy? Contact Agastya Hospitals to
          verify your eligibility, insurance network availability
          and cashless treatment requirements.
        </p>

        {/* <a
          href="tel:9459108108"
          className="insurance-contact-cta"
        >
          Get Insurance Assistance
          <span>→</span>
        </a> */}
      </div>

      {/* Right Contact Details */}
      <div className="col-lg-5">
        <div className="insurance-contact-details">

          <h3>Agastya Hospitals</h3>

          <p className="insurance-contact-address">
            Omkar Nagar, Nagarjuna Sagar Road,
            LB Nagar, Hyderabad.
          </p>

          <div className="insurance-contact-divider"></div>

          <div className="insurance-contact-item">
            <span>CALL US</span>
            <a href="tel:9459108108">9459 108 108</a>
            <a href="tel:04065108108">040 65 108 108</a>
          </div>

          <div className="insurance-contact-item">
            <span>WEBSITE</span>
            <a
              href="https://www.agastyahospitals.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.agastyahospitals.com
            </a>
          </div>

        </div>
      </div>

    </div>

  </div>

  {/* Bottom Disclaimer */}
  <div className="insurance-contact-footer">
    <h5>Important Information</h5>

    <p>
      Cashless treatment is subject to active network arrangements,
      policy coverage, medical necessity, pre-authorisation,
      approved package limits and insurer/TPA guidelines. Final
      approval rests with the concerned insurer, TPA or scheme
      authority. Non-covered expenses and applicable patient
      contributions must be borne by the patient.
    </p>
  </div>

</div>


		
	</div>
</div>
);
};
export default InsurancePartners;