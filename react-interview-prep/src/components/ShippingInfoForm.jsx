import { useSelector, useDispatch } from "react-redux";
import { updateShippingInfo } from "../redux/formSlice";
const ShippingInfoForm = ({ onPrevious, onNext }) => {
  const dispatch = useDispatch();
  const { address, city, state } = useSelector(
    (state) => state.form.shippingInfo,
  );
  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updateShippingInfo({ [name]: value }));
  };
  return (
    <div>
      <h2>Shipping Information</h2>
      <form>
        <div>
          <label htmlFor="address">Address:</label>
          <input
            type="text"
            id="address"
            name="address"
            value={address}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="city">City:</label>
          <input
            type="text"
            id="city"
            name="city"
            value={city}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="state">State:</label>
          <input
            type="text"
            id="state"
            name="state"
            value={state}
            onChange={handleChange}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button type="submit" onClick={onPrevious}>
            Previous
          </button>
          <button type="submit" onClick={onNext}>
            Next
          </button>
        </div>
      </form>
    </div>
  );
};

export default ShippingInfoForm;
