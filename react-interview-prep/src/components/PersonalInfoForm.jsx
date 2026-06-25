import { useSelector, useDispatch } from "react-redux";
import { updatePersonalInfo } from "../redux/formSlice";
const PersonalInfoForm = ({ onNext }) => {
  const dispatch = useDispatch();
  const { firstName, lastName, email } = useSelector(
    (state) => state.form.personalInfo,
  );
  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updatePersonalInfo({ [name]: value }));
  };

  return (
    <div>
      <h2>Personal Information</h2>
      <form>
        <div>
          <label htmlFor="firstName">First Name:</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={firstName}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="lastName">Last Name:</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={lastName}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={handleChange}
          />
        </div>
        <button type="submit" onClick={onNext}>
          Next
        </button>
      </form>
    </div>
  );
};

export default PersonalInfoForm;
