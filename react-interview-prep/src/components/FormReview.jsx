import { useSelector } from "react-redux";
const FormReview = ({ onSubmit, onPrevious }) => {
  const { personalInfo, shippingInfo } = useSelector((state) => state.form);
  return (
    <div>
      <h2>Form Review</h2>
      <h3>Personal Information</h3>
      <p>First Name: {personalInfo.firstName}</p>
      <p>Last Name: {personalInfo.lastName}</p>
      <p>Email: {personalInfo.email}</p>

      <h3>Shipping Information</h3>
      <p>Address: {shippingInfo.address}</p>
      <p>City: {shippingInfo.city}</p>
      <p>State: {shippingInfo.state}</p>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button onClick={onPrevious}>Previous</button>
        <button onClick={onSubmit}>Submit</button>
      </div>
    </div>
  );
};

export default FormReview;
