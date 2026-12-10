import Default from "../Components/Dashboard/Default";
import AddSlots from "../Components/SlotManagements/AddSlots";
import ManageSlots from "../Components/SlotManagements/ManageSlots";
import Doctors from "../Components/Doctors";
import Departments from "../Components/Departments";
import Appointments from "../Components/Appointments";
import Technologies from "../Components/Technologies";
import HealthPackages from "../Components/HealthPackages";
import Blog from "../Components/Blog";
import RolesPermissions from "../Components/RolesPermissions";
import Specialities from "../Components/Specialities";
import Patients from "../Components/Patients";
import MedicalRecords from "../Components/MedicalRocords";
import UserProfileCard from "../Components/UserProfile";
import Testimonials from "../Components/Testimonials";
import Treatments from "../Components/Treatments";
import FAQs from "../Components/FAQs";

export const routes = [
  { path: `/dashboard`, Component: <Default /> },
  { path: `/doctors`, Component: <Doctors /> },
  { path: `/patients`, Component: <Patients /> },
  { path: `/medical-records`, Component: <MedicalRecords /> },
  { path: `/specialities`, Component: <Specialities /> },
  { path: `/treatments`, Component: <Treatments /> },
  { path: `/slot-management/add-slots`, Component: <AddSlots /> },
  { path: `/slot-management/manage-slots`, Component: <ManageSlots /> },
  { path: `/departments`, Component: <Departments /> },
  { path: `/appointments`, Component: <Appointments /> },
  { path: `/technologies`, Component: <Technologies /> },
  { path: `/health-packages`, Component: <HealthPackages /> },
  { path: `/blog`, Component: <Blog /> },
  { path: `/testimonials`, Component: <Testimonials /> },
  { path: `/faqs`, Component: <FAQs /> },
  { path: `/roles-permissions`, Component: <RolesPermissions /> },
  { path: `/my-profile`, Component: <UserProfileCard /> },
];
